import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PaymentProviderKey, Prisma } from '@prisma/client';
import { PrismaService } from './prisma.service';

function pick(v: unknown, fb: string | undefined): string {
  if (typeof v === 'string' && v.trim()) return v.trim();
  return (fb ?? '').trim();
}

function pickBool(v: unknown, fb: boolean): boolean {
  if (typeof v === 'boolean') return v;
  if (v === 'true') return true;
  if (v === 'false') return false;
  return fb;
}

export type NowpaymentsEffective = {
  apiKey: string;
  ipnSecret: string;
  /** Логин кабинета NOWPayments (JWT для /v1/payout, /v1/payout/fee, validate-address) */
  payoutEmail: string;
  payoutPassword: string;
  /** Код валюты выплаты NOWPayments, напр. usdtton (USDT TON) */
  payoutCurrency: string;
  /**
   * Если задан — после POST /payout вызывается POST /payout/:id/verify (код 2FA).
   * Для TOTP не подходит; только если в NOWPayments настроен фиксированный сценарий / тест.
   */
  payoutAutoVerifyCode: string;
};

export type TonEffective = {
  apiKey: string;
  walletAddress: string;
};

export type CryptobotEffective = {
  apiToken: string;
  useTestnet: boolean;
};

export type TelegramEffective = {
  botToken: string;
  starsPerUsd: number;
};

export type PublicUrlsEffective = {
  paymentSuccessUrl: string;
  paymentCancelUrl: string;
  paymentCallbackBaseUrl: string;
};

export type AnypayEffective = {
  merchantId: string;
  secretKey: string;
  /** RUB, USD, EUR, … */
  currency: string;
  /** Описание платежа в форме AnyPay */
  description: string;
  /** card, sbp, usdt, … — пусто = любой метод */
  defaultMethod: string;
  lang: string;
  /** В dev / при true — не проверять IP вебхука */
  skipIpCheck: boolean;
};

/**
 * Учётные данные платежей: значения из БД перекрывают .env (если в БД непустая строка).
 * Версия увеличивается после refresh() — клиенты NOWPayments/TON/CryptoBot пересобирают HTTP.
 */
@Injectable()
export class PaymentCredentialsService implements OnModuleInit {
  private readonly logger = new Logger(PaymentCredentialsService.name);
  /** Монотонно растёт при каждом refresh */
  version = 0;

  private nowpayments: NowpaymentsEffective = {
    apiKey: '',
    ipnSecret: '',
    payoutEmail: '',
    payoutPassword: '',
    payoutCurrency: 'usdtton',
    payoutAutoVerifyCode: '',
  };
  private ton: TonEffective = { apiKey: '', walletAddress: '' };
  private cryptobot: CryptobotEffective = { apiToken: '', useTestnet: false };
  private telegram: TelegramEffective = { botToken: '', starsPerUsd: 50 };
  private publicUrls: PublicUrlsEffective = {
    paymentSuccessUrl: '',
    paymentCancelUrl: '',
    paymentCallbackBaseUrl: '',
  };

  private nowpaymentsEnabled = true;
  private tonEnabled = true;
  private cryptobotEnabled = true;
  private telegramPayEnabled = true;
  private anypayEnabled = true;
  private anypay: AnypayEffective = {
    merchantId: '',
    secretKey: '',
    currency: 'USD',
    description: 'MergeVerse balance',
    defaultMethod: '',
    lang: 'ru',
    skipIpCheck: false,
  };

  private loaded = false;

  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService,
  ) {}

  async onModuleInit() {
    await this.refresh();
    this.loaded = true;
  }

  async ensureLoaded(): Promise<void> {
    if (!this.loaded) await this.refresh();
  }

  getNowpayments(): NowpaymentsEffective {
    return { ...this.nowpayments };
  }

  getTon(): TonEffective {
    return { ...this.ton };
  }

  getCryptobot(): CryptobotEffective {
    return { ...this.cryptobot };
  }

  getTelegram(): TelegramEffective {
    return { ...this.telegram };
  }

  getTelegramBotToken(): string {
    return this.telegram.botToken;
  }

  getStarsPerUsd(): number {
    return this.telegram.starsPerUsd;
  }

  getPublicUrls(): PublicUrlsEffective {
    return { ...this.publicUrls };
  }

  isNowpaymentsEnabled(): boolean {
    return this.nowpaymentsEnabled;
  }

  isTonPaymentsEnabled(): boolean {
    return this.tonEnabled;
  }

  isCryptobotEnabled(): boolean {
    return this.cryptobotEnabled;
  }

  isTelegramStarsPaymentsEnabled(): boolean {
    return this.telegramPayEnabled;
  }

  getAnypay(): AnypayEffective {
    return { ...this.anypay };
  }

  isAnypayEnabled(): boolean {
    return this.anypayEnabled;
  }

  async refresh(): Promise<void> {
    const rows = await this.prisma.paymentProviderCredentials.findMany();
    const byProv = new Map<PaymentProviderKey, Record<string, unknown>>();
    for (const r of rows) {
      const s = r.secrets as Record<string, unknown>;
      byProv.set(r.provider, s && typeof s === 'object' ? s : {});
    }

    const np = byProv.get(PaymentProviderKey.NOWPAYMENTS) ?? {};
    this.nowpaymentsEnabled = np['enabled'] !== false;
    const payoutCurr = pick(
      np['payoutCurrency'],
      this.config.get<string>('NOWPAYMENTS_PAYOUT_CURRENCY'),
    );
    this.nowpayments = {
      apiKey: pick(
        np['apiKey'],
        this.config.get<string>('NOWPAYMENTS_API_KEY'),
      ),
      ipnSecret: pick(
        np['ipnSecret'],
        this.config.get<string>('NOWPAYMENT_IPN_KEY') ||
          this.config.get<string>('NOWPAYMENTS_IPN_SECRET'),
      ),
      payoutEmail: pick(
        np['payoutEmail'],
        this.config.get<string>('NOWPAYMENTS_PAYOUT_EMAIL'),
      ),
      payoutPassword: pick(
        np['payoutPassword'],
        this.config.get<string>('NOWPAYMENTS_PAYOUT_PASSWORD'),
      ),
      payoutCurrency: payoutCurr || 'usdtton',
      payoutAutoVerifyCode: pick(
        np['payoutAutoVerifyCode'],
        this.config.get<string>('NOWPAYMENTS_PAYOUT_AUTO_VERIFY_CODE'),
      ),
    };

    const t = byProv.get(PaymentProviderKey.TON) ?? {};
    this.tonEnabled = t['enabled'] !== false;
    this.ton = {
      apiKey: pick(t['apiKey'], this.config.get<string>('TON_API_KEY')),
      walletAddress: pick(
        t['walletAddress'],
        this.config.get<string>('TON_WALLET_ADDRESS'),
      ),
    };

    const cb = byProv.get(PaymentProviderKey.CRYPTOBOT) ?? {};
    this.cryptobotEnabled = cb['enabled'] !== false;
    this.cryptobot = {
      apiToken: pick(cb['apiToken'], this.config.get<string>('CRYPTOBOT_API_TOKEN')),
      useTestnet: pickBool(
        cb['useTestnet'],
        this.config.get<string>('CRYPTOBOT_TESTNET') === 'true' ||
          this.config.get<string>('CRYPTOBOT_USE_TESTNET') === 'true',
      ),
    };

    const tg = byProv.get(PaymentProviderKey.TELEGRAM) ?? {};
    this.telegramPayEnabled = tg['enabled'] !== false;
    const starsRaw = tg['starsPerUsd'];
    let stars = 50;
    if (typeof starsRaw === 'number' && Number.isFinite(starsRaw) && starsRaw > 0) {
      stars = Math.floor(starsRaw);
    } else if (typeof starsRaw === 'string' && starsRaw.trim()) {
      const n = Number(starsRaw);
      if (Number.isFinite(n) && n > 0) stars = Math.floor(n);
    } else {
      const envStars = this.config.get<string>('STARS_PER_USD');
      if (envStars) {
        const n = Number(envStars);
        if (Number.isFinite(n) && n > 0) stars = Math.floor(n);
      }
    }
    this.telegram = {
      botToken: pick(tg['botToken'], this.config.get<string>('TELEGRAM_BOT_TOKEN')),
      starsPerUsd: stars,
    };

    const pu = byProv.get(PaymentProviderKey.PUBLIC_URLS) ?? {};
    const defaultCallback =
      this.config.get<string>('PAYMENT_CALLBACK_BASE_URL') ||
      'https://merge-verse-backend-production.up.railway.app/api/payment';
    this.publicUrls = {
      paymentSuccessUrl: pick(
        pu['paymentSuccessUrl'],
        this.config.get<string>('PAYMENT_SUCCESS_URL'),
      ),
      paymentCancelUrl: pick(
        pu['paymentCancelUrl'],
        this.config.get<string>('PAYMENT_CANCEL_URL'),
      ),
      paymentCallbackBaseUrl: pick(
        pu['paymentCallbackBaseUrl'],
        defaultCallback,
      ),
    };

    const ap = byProv.get(PaymentProviderKey.ANYPAY) ?? {};
    this.anypayEnabled = ap['enabled'] !== false;
    this.anypay = {
      merchantId: pick(ap['merchantId'], this.config.get<string>('ANYPAY_MERCHANT_ID')),
      secretKey: pick(ap['secretKey'], this.config.get<string>('ANYPAY_SECRET_KEY')),
      currency: (pick(ap['currency'], this.config.get<string>('ANYPAY_CURRENCY')) || 'USD').toUpperCase(),
      description: pick(
        ap['description'],
        this.config.get<string>('ANYPAY_DESCRIPTION'),
      ) || 'MergeVerse balance',
      defaultMethod: pick(ap['defaultMethod'], this.config.get<string>('ANYPAY_METHOD')) || '',
      lang: pick(ap['lang'], this.config.get<string>('ANYPAY_LANG')) || 'ru',
      skipIpCheck: pickBool(
        ap['skipIpCheck'],
        this.config.get<string>('ANYPAY_SKIP_IP_CHECK') === 'true',
      ),
    };

    this.version += 1;
    this.logger.log(`Payment credentials refreshed (version=${this.version})`);
  }

  /** Глубокое слияние объектов на верхнем уровне ключей */
  static mergeSecrets(
    prev: Record<string, unknown>,
    patch: Record<string, unknown>,
  ): Prisma.InputJsonValue {
    const out: Record<string, unknown> = { ...prev };
    for (const [k, v] of Object.entries(patch)) {
      if (v === undefined) continue;
      if (
        v &&
        typeof v === 'object' &&
        !Array.isArray(v) &&
        typeof out[k] === 'object' &&
        out[k] !== null &&
        !Array.isArray(out[k])
      ) {
        out[k] = {
          ...(out[k] as object),
          ...(v as object),
        };
      } else {
        out[k] = v;
      }
    }
    return out as Prisma.InputJsonValue;
  }
}
