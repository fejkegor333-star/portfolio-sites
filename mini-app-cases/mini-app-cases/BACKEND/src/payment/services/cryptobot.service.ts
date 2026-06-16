import { HttpException, Injectable, Logger } from '@nestjs/common';
import axios, { AxiosInstance } from 'axios';
import * as crypto from 'crypto';
import { PaymentCredentialsService } from 'src/shared/services/payment-credentials.service';

@Injectable()
export class CryptoBotService {
  private readonly logger = new Logger(CryptoBotService.name);
  private client: AxiosInstance | null = null;
  private apiToken = '';
  private appliedVersion = -1;

  constructor(private readonly creds: PaymentCredentialsService) {}

  private syncClient(): void {
    const v = this.creds.version;
    if (v === this.appliedVersion && this.client) return;

    const { apiToken, useTestnet } = this.creds.getCryptobot();
    this.apiToken = apiToken;
    if (!apiToken) {
      this.client = null;
      this.appliedVersion = v;
      return;
    }
    const base = useTestnet
      ? 'https://testnet-pay.crypt.bot'
      : 'https://pay.crypt.bot';
    this.client = axios.create({
      baseURL: base + '/api',
      headers: { 'Crypto-Pay-API-Token': apiToken },
      timeout: 15000,
    });
    this.appliedVersion = v;
  }

  rebuildClient(): void {
    this.appliedVersion = -1;
    this.syncClient();
  }

  isConfigured(): boolean {
    this.syncClient();
    return this.apiToken.length > 0;
  }

  private requireClient(): AxiosInstance {
    this.syncClient();
    if (!this.client) {
      throw new HttpException('Crypto Bot не настроен', 503);
    }
    return this.client;
  }

  async createUsdtInvoice(params: {
    amountUsd: number;
    payload: string;
  }): Promise<{
    invoiceId: number;
    webPayUrl?: string;
    botInvoiceUrl?: string;
    miniAppInvoiceUrl?: string;
  }> {
    if (!this.isConfigured()) {
      throw new HttpException('Crypto Bot не настроен', 503);
    }
    const amountStr = Number(params.amountUsd.toFixed(2)).toString();
    try {
      const http = this.requireClient();
      const { data } = await http.post('/createInvoice', {
        asset: 'USDT',
        amount: amountStr,
        description: 'MergeVerse — пополнение баланса',
        payload: params.payload,
        allow_comments: false,
        expires_in: 3600,
      });
      if (!data?.ok || !data?.result) {
        this.logger.warn('createInvoice unexpected response', data);
        throw new HttpException('Crypto Bot: ошибка создания счёта', 502);
      }
      const r = data.result;
      return {
        invoiceId: r.invoice_id,
        webPayUrl: typeof r.pay_url === 'string' ? r.pay_url : undefined,
        botInvoiceUrl:
          typeof r.bot_invoice_url === 'string' ? r.bot_invoice_url : undefined,
        miniAppInvoiceUrl:
          typeof r.mini_app_invoice_url === 'string'
            ? r.mini_app_invoice_url
            : undefined,
      };
    } catch (e) {
      if (e instanceof HttpException) throw e;
      this.logger.error('createInvoice failed', e);
      throw new HttpException('Crypto Bot: сеть недоступна', 502);
    }
  }

  verifyWebhookSignature(
    rawBody: string,
    signatureHeader: string | undefined,
  ): boolean {
    this.syncClient();
    if (!signatureHeader || !this.apiToken) return false;
    const secret = crypto.createHash('sha256').update(this.apiToken).digest();
    const hmac = crypto
      .createHmac('sha256', secret)
      .update(rawBody)
      .digest('hex');
    const sig = signatureHeader.trim().toLowerCase();
    try {
      const a = Buffer.from(hmac, 'hex');
      const b = Buffer.from(sig, 'hex');
      if (a.length !== b.length || a.length === 0) return false;
      return crypto.timingSafeEqual(a, b);
    } catch {
      return false;
    }
  }
}
