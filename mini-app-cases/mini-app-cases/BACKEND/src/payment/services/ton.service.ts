import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import { TonApiClient } from '@ton-api/client';
import { Address } from '@ton/core';
import { CacheKeys, CacheTtl } from 'src/shared/redis/cache-keys';
import { RedisCacheService } from 'src/shared/redis/redis-cache.service';
import { PaymentCredentialsService } from 'src/shared/services/payment-credentials.service';

@Injectable()
export class TonService implements OnModuleInit {
  private price = 0;
  private address: Address | null = null;
  private readonly logger = new Logger(TonService.name);
  private ton: TonApiClient | null = null;
  private lastProcessedLt: bigint = BigInt(0);
  private onTransactionCallback: (
    txHash: string,
    from: string,
    amount: number,
    comment: string,
  ) => Promise<void>;
  private appliedVersion = -1;

  constructor(
    private readonly creds: PaymentCredentialsService,
    private readonly cache: RedisCacheService,
  ) {}

  private syncClient(): boolean {
    const v = this.creds.version;
    if (v === this.appliedVersion && this.ton && this.address) return true;

    const { apiKey, walletAddress } = this.creds.getTon();
    if (!apiKey || !walletAddress) {
      this.ton = null;
      this.address = null;
      this.appliedVersion = v;
      this.logger.warn('TON: нет apiKey или walletAddress в настройках');
      return false;
    }
    try {
      this.address = Address.parseFriendly(walletAddress).address;
      this.ton = new TonApiClient({
        baseUrl: 'https://tonapi.io',
        apiKey: apiKey,
      });
      this.appliedVersion = v;
      this.lastProcessedLt = BigInt(0);
      return true;
    } catch (e) {
      this.logger.error('TON: неверный адрес кошелька', e);
      this.ton = null;
      this.address = null;
      this.appliedVersion = v;
      return false;
    }
  }

  rebuildClient(): void {
    this.appliedVersion = -1;
    this.syncClient();
  }

  setTransactionCallback(
    callback: (
      txHash: string,
      from: string,
      amount: number,
      comment: string,
    ) => Promise<void>,
  ) {
    this.onTransactionCallback = callback;
  }

  async onModuleInit() {
    if (this.syncClient()) {
      await this.getTonPrice();
    }
  }

  async getPrice(): Promise<number> {
    if (this.price > 0) {
      return this.price;
    }
    const cached = await this.cache.getJson<{ price: number }>(
      CacheKeys.tonPriceUsd(),
    );
    if (cached && typeof cached.price === 'number' && cached.price > 0) {
      this.price = cached.price;
      return this.price;
    }
    await this.getTonPrice();
    return this.price;
  }

  async convertToUSD(amount: number): Promise<number> {
    const price = await this.getPrice();
    return amount * price;
  }

  /** Курс TON — каждые 5 минут (раньше: раз в минуту). */
  @Cron('*/5 * * * *')
  async getTonPrice(): Promise<number> {
    if (!this.syncClient() || !this.ton) return this.price;
    try {
      const response = await this.ton.rates.getRates({
        tokens: ['ton'],
        currencies: ['usd'],
      });
      this.price = response.rates['TON'].prices['USD'];
      if (this.price > 0) {
        await this.cache.setJson(
          CacheKeys.tonPriceUsd(),
          { price: this.price },
          CacheTtl.tonPriceUsd,
        );
      }
    } catch (error) {
      this.logger.error('Failed to fetch TON price', error);
    }
    return this.price;
  }

  async getTransactions(lt: number) {
    if (!this.syncClient() || !this.ton || !this.address) return null;
    try {
      return await this.ton.blockchain.getBlockchainAccountTransactions(
        this.address,
        { after_lt: BigInt(lt) },
      );
    } catch (error) {
      this.logger.error('Failed to fetch TON transactions', error);
      return null;
    }
  }

  /** Сверка входящих TON — каждые 2 минуты (раньше: каждые 30 с). */
  @Cron('*/2 * * * *')
  async monitorTransactions() {
    if (!this.syncClient() || !this.ton || !this.address) return;
    try {
      const response =
        await this.ton.blockchain.getBlockchainAccountTransactions(
          this.address,
          { limit: 10 },
        );

      if (!response?.transactions?.length) return;

      const newTransactions = response.transactions.filter(
        (tx) => BigInt(tx.lt) > this.lastProcessedLt,
      );
      if (newTransactions.length === 0) return;

      for (const tx of newTransactions.reverse()) {
        if (!tx.inMsg) continue;
        const amount = Number(tx.inMsg.value) / 1e9;
        if (amount <= 0) continue;
        const from = tx.inMsg.source?.address?.toString() || 'unknown';
        const comment = tx.inMsg.decodedBody?.text || '';
        const txHash = tx.hash;
        this.logger.log(
          `New TON transaction: ${txHash}, from: ${from}, amount: ${amount} TON, comment: ${comment}`,
        );
        if (this.onTransactionCallback && comment) {
          await this.onTransactionCallback(txHash, from, amount, comment);
        }
        this.lastProcessedLt = BigInt(tx.lt);
      }
    } catch (error) {
      this.logger.error('Failed to monitor TON transactions', error);
    }
  }
}
