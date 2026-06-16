import { HttpException, Injectable, Logger } from '@nestjs/common';
import axios, { AxiosInstance } from 'axios';
import { PaymentCredentialsService } from 'src/shared/services/payment-credentials.service';
import {
  CreateNowpaymentInvoice,
  CreateNowpaymentPayout,
} from '../dto/nowpayment.dto';
import * as crypto from 'crypto';

export type NowpaymentsPayoutCreateResult = {
  batchWithdrawalId: string;
  raw: Record<string, unknown>;
};

@Injectable()
export class NowpaymentService {
  private readonly logger = new Logger(NowpaymentService.name);
  private nowpayment: AxiosInstance | null = null;
  private ipnKey = '';
  private appliedVersion = -1;

  private jwtToken: string | null = null;
  private jwtExpiresAtMs = 0;

  constructor(private readonly creds: PaymentCredentialsService) {}

  private syncClient(): void {
    const v = this.creds.version;
    if (v === this.appliedVersion && this.nowpayment) return;

    const { apiKey, ipnSecret } = this.creds.getNowpayments();
    this.ipnKey = ipnSecret;
    this.clearJwt();
    if (!apiKey) {
      this.nowpayment = null;
      this.appliedVersion = v;
      return;
    }
    this.nowpayment = axios.create({
      baseURL: 'https://api.nowpayments.io/v1',
      headers: {
        'x-api-key': apiKey,
        'Content-Type': 'application/json',
      },
      timeout: 20000,
    });
    this.appliedVersion = v;
  }

  private clearJwt(): void {
    this.jwtToken = null;
    this.jwtExpiresAtMs = 0;
  }

  /** Вызывается после обновления настроек из админки */
  rebuildHttpClient(): void {
    this.appliedVersion = -1;
    this.syncClient();
  }

  private requireClient(): AxiosInstance {
    this.syncClient();
    if (!this.nowpayment) {
      throw new HttpException(
        'NOWPayments не настроен (нет API ключа). Укажите в админке или NOWPAYMENTS_API_KEY в .env',
        503,
      );
    }
    return this.nowpayment;
  }

  /**
   * Массовые выплаты / fee / validate-address требуют JWT (POST /auth, срок ~5 мин).
   */
  private async ensurePayoutJwt(): Promise<string> {
    const { payoutEmail, payoutPassword } = this.creds.getNowpayments();
    if (!payoutEmail?.trim() || !payoutPassword?.trim()) {
      throw new HttpException(
        'NOWPayments: для выводов укажите в админке email и пароль личного кабинета (те же, что для входа на nowpayments.io). Они нужны для JWT при POST /v1/payout.',
        503,
      );
    }
    const skewMs = 45_000;
    if (this.jwtToken && Date.now() < this.jwtExpiresAtMs - skewMs) {
      return this.jwtToken;
    }
    const client = this.requireClient();
    try {
      const { data } = await client.post<{ token?: string }>('/auth', {
        email: payoutEmail.trim(),
        password: payoutPassword,
      });
      if (!data?.token) {
        throw new Error('NOWPayments /auth: нет token в ответе');
      }
      this.jwtToken = data.token;
      this.jwtExpiresAtMs = Date.now() + 4.5 * 60 * 1000;
      return this.jwtToken;
    } catch (e) {
      this.clearJwt();
      const msg = this.extractNpMessage(e);
      this.logger.warn(`NOWPayments auth failed: ${msg}`);
      throw new HttpException(
        `NOWPayments: не удалось получить JWT для выплат (${msg}). Проверьте email/пароль кабинета (регистр важен).`,
        502,
      );
    }
  }

  private extractNpMessage(error: unknown): string {
    if (axios.isAxiosError(error)) {
      const d = error.response?.data as Record<string, unknown> | string;
      if (d && typeof d === 'object') {
        const m = d['message'];
        if (typeof m === 'string') return m;
        const code = d['code'];
        if (typeof code === 'string') return code;
      }
      return error.message || 'HTTP error';
    }
    if (error instanceof Error) return error.message;
    return String(error);
  }

  async createInvoice(data: CreateNowpaymentInvoice) {
    try {
      const client = this.requireClient();
      const response = await client.post('/invoice', data);
      return { url: response.data.invoice_url };
    } catch (error) {
      throw new HttpException(
        `Failed to create invoice: ${this.extractNpMessage(error)}`,
        500,
      );
    }
  }

  /**
   * POST /v1/payout — массовая выплата (здесь один элемент в withdrawals).
   * После создания в кабинете может потребоваться 2FA: POST /v1/payout/:id/verify
   */
  async createPayout(
    data: CreateNowpaymentPayout,
  ): Promise<NowpaymentsPayoutCreateResult> {
    const token = await this.ensurePayoutJwt();
    const client = this.requireClient();
    const currency =
      (data.currency && String(data.currency).trim()) ||
      this.creds.getNowpayments().payoutCurrency;
    const amountStr = Number(data.amount.toFixed(6)).toString();

    try {
      const response = await client.post(
        '/payout',
        {
          ipn_callback_url: data.ipn_callback_url,
          withdrawals: [
            {
              address: data.address,
              currency,
              amount: amountStr,
              unique_external_id: data.unique_external_id,
            },
          ],
        },
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );

      const body = response.data as Record<string, unknown>;
      const batchId =
        body['id'] != null
          ? String(body['id'])
          : body['batch_withdrawal_id'] != null
            ? String(body['batch_withdrawal_id'])
            : '';
      if (!batchId) {
        this.logger.error('NOWPayments /payout unexpected body', body);
        throw new HttpException(
          'NOWPayments: пустой id батча в ответе /payout',
          502,
        );
      }

      return { batchWithdrawalId: batchId, raw: body };
    } catch (error) {
      if (error instanceof HttpException) throw error;
      throw new HttpException(
        `NOWPayments payout failed: ${this.extractNpMessage(error)}`,
        502,
      );
    }
  }

  /** Если в секретах задан payoutAutoVerifyCode — POST /payout/:id/verify (опционально). */
  async tryAutoVerifyBatch(batchWithdrawalId: string): Promise<void> {
    const { payoutAutoVerifyCode } = this.creds.getNowpayments();
    const code = payoutAutoVerifyCode?.trim();
    if (!code) return;
    await this.verifyPayoutBatch(batchWithdrawalId, code);
    this.logger.log(`NOWPayments batch ${batchWithdrawalId} verify requested (auto)`);
  }

  /** Подтверждение батча кодом 2FA (Google Authenticator / email), если включено в аккаунте NOWPayments */
  async verifyPayoutBatch(
    batchWithdrawalId: string,
    verificationCode: string,
  ): Promise<void> {
    const token = await this.ensurePayoutJwt();
    const client = this.requireClient();
    try {
      await client.post(
        `/payout/${batchWithdrawalId}/verify`,
        { verification_code: verificationCode },
        { headers: { Authorization: `Bearer ${token}` } },
      );
    } catch (error) {
      throw new HttpException(
        `NOWPayments verify payout failed: ${this.extractNpMessage(error)}`,
        502,
      );
    }
  }

  async getPayoutFee(amount: number, currencyOverride?: string): Promise<number> {
    const token = await this.ensurePayoutJwt();
    const client = this.requireClient();
    const currency =
      (currencyOverride && currencyOverride.trim()) ||
      this.creds.getNowpayments().payoutCurrency;
    try {
      const { data } = await client.get('/payout/fee', {
        params: {
          currency,
          amount: Number(amount.toFixed(6)),
        },
        headers: { Authorization: `Bearer ${token}` },
      });
      const fee = (data as { fee?: number }).fee;
      if (typeof fee !== 'number' || !Number.isFinite(fee)) {
        this.logger.warn('NOWPayments /payout/fee unexpected', data);
        throw new Error('invalid fee in response');
      }
      return fee;
    } catch (error) {
      throw new HttpException(
        `Failed to get payout fee: ${this.extractNpMessage(error)}`,
        500,
      );
    }
  }

  async verifySignature(params: any, signature: string): Promise<boolean> {
    this.syncClient();
    const sortedParams = this.sortObject(params);
    const hmac = crypto.createHmac('sha512', this.ipnKey || '');
    hmac.update(JSON.stringify(sortedParams));
    const expectedSignature = hmac.digest('hex');
    const sig = (signature || '').trim().toLowerCase();
    try {
      const a = Buffer.from(expectedSignature, 'hex');
      const b = Buffer.from(sig, 'hex');
      if (a.length !== b.length || a.length === 0) return false;
      return crypto.timingSafeEqual(a, b);
    } catch {
      return false;
    }
  }

  async validate(address: string, currencyOverride?: string): Promise<boolean> {
    try {
      const token = await this.ensurePayoutJwt();
      const client = this.requireClient();
      const currency =
        (currencyOverride && currencyOverride.trim()) ||
        this.creds.getNowpayments().payoutCurrency;
      await client.post(
        '/payout/validate-address',
        { address, currency },
        { headers: { Authorization: `Bearer ${token}` } },
      );
      return true;
    } catch (error) {
      this.logger.debug(
        `NOWPayments validate-address failed: ${this.extractNpMessage(error)}`,
      );
      return false;
    }
  }

  private sortObject(obj: any): any {
    return Object.keys(obj)
      .sort()
      .reduce((result, key) => {
        result[key] =
          obj[key] && typeof obj[key] === 'object'
            ? this.sortObject(obj[key])
            : obj[key];
        return result;
      }, {} as any);
  }
}
