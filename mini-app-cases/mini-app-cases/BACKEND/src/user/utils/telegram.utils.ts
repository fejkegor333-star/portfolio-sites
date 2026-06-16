import { HttpException } from '@nestjs/common';
import * as crypto from 'crypto';
import {
  ExpiredError,
  parse as parseTmaInitData,
  validate as validateTmaInitData,
} from '@tma.js/init-data-node';

/** Сравнение hex-хеша Telegram (без утечки по времени и с нормализацией регистра). */
function assertTelegramInitDataHash(
  calculatedHex: string,
  providedHex: string,
): void {
  const norm = providedHex.trim().toLowerCase();
  try {
    const a = Buffer.from(calculatedHex, 'hex');
    const b = Buffer.from(norm, 'hex');
    if (a.length !== b.length || a.length === 0) {
      throw new HttpException('Invalid hash - data integrity check failed', 400);
    }
    if (!crypto.timingSafeEqual(a, b)) {
      throw new HttpException('Invalid hash - data integrity check failed', 400);
    }
  } catch (e) {
    if (e instanceof HttpException) throw e;
    throw new HttpException('Invalid hash - data integrity check failed', 400);
  }
}

export interface TelegramUser {
  id: number;
  first_name?: string;
  last_name?: string;
  username?: string;
  language_code?: string;
  is_premium?: boolean;
  allows_write_to_pm?: boolean;
  photo_url?: string;
}

export interface ParsedInitData {
  user: TelegramUser;
  auth_date: number;
  hash: string;
  query_id?: string;
  signature?: string;
  /** Telegram Mini App deep link param (`startapp` / `start_param`) */
  start_param?: string;
  [key: string]: any;
}

export function parseReferralSlug(startParam?: string): string | null {
  if (!startParam || typeof startParam !== 'string') return null;
  const t = startParam.trim();
  if (!t) return null;
  const lower = t.toLowerCase();
  if (lower.startsWith('ref_')) return lower.slice(4);
  if (lower.startsWith('gift_')) return null;
  return lower;
}

/** `startapp=gift_<uuid>` — приглашение с конкретным подарком (L1 торгуемая при первой регистрации). */
export function parseGiftInviteIdFromStartParam(startParam?: string): string | null {
  if (!startParam || typeof startParam !== 'string') return null;
  const t = startParam.trim();
  if (!t) return null;
  const lower = t.toLowerCase();
  if (!lower.startsWith('gift_')) return null;
  const raw = t.slice(5).trim();
  const uuidRe =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  if (!uuidRe.test(raw)) return null;
  return raw;
}

/**
 * Validates Telegram Login Widget data
 * @param initData - The initData string from Telegram Login Widget
 * @param botToken - The bot token from Telegram
 * @returns Parsed data if valid, throws error if invalid
 */
export function validateTelegramLoginWidget(
  initData: string,
  botToken: string,
): ParsedInitData {
  // Decode the initData if it's URL-encoded
  let decodedInitData = initData;
  if (initData.includes('%')) {
    decodedInitData = decodeURIComponent(initData);
  }

  const params: Map<string, string> = new Map();
  const pairs = decodedInitData.split('&');

  let hash = '';

  for (const pair of pairs) {
    const [key, ...valueParts] = pair.split('=');
    const value = valueParts.join('=');

    if (key === 'hash') {
      hash = value;
    } else {
      // Decode the value once more if it contains URL encoding
      const decodedValue = value.includes('%')
        ? decodeURIComponent(value)
        : value;
      params.set(key, decodedValue);
    }
  }

  if (!hash) {
    throw new HttpException('Hash is missing from initData', 400);
  }

  // For Login Widget, use SHA256 directly on the bot token
  const secretKey = crypto.createHash('sha256').update(botToken).digest();

  // Sort keys and create data check string
  const sortedKeys = Array.from(params.keys()).sort();
  const dataCheckString = sortedKeys
    .map((key) => `${key}=${params.get(key)}`)
    .join('\n');

  // Calculate hash using HMAC-SHA256
  const calculatedHash = crypto
    .createHmac('sha256', secretKey)
    .update(dataCheckString)
    .digest('hex');

  assertTelegramInitDataHash(calculatedHash, hash);

  // Parse the result
  const result: ParsedInitData = {
    user: {} as TelegramUser,
    auth_date: 0,
    hash,
  };

  params.forEach((value, key) => {
    if (key === 'user') {
      try {
        result.user = JSON.parse(value);
      } catch (error) {
        throw new HttpException('Invalid user data format', 400);
      }
    } else if (key === 'auth_date') {
      result.auth_date = parseInt(value, 10);
    } else {
      result[key] = value;
    }
  });

  // Validate auth_date (within 24 hours)
  const authDate = result.auth_date * 1000;
  const currentTime = Date.now();
  const maxAge = 24 * 60 * 60 * 1000;

  if (currentTime - authDate > maxAge) {
    throw new HttpException('Auth data is too old', 401);
  }

  return result;
}

/**
 * Validates Telegram Web App initData
 * @param initData - The initData string from Telegram Web App
 * @param botToken - The bot token from Telegram
 * @returns Parsed data if valid, throws error if invalid
 */
export function validateTelegramWebAppData(
  initData: string,
  botToken: string,
): ParsedInitData {
  if (!initData?.trim()) {
    throw new HttpException('initData is empty', 400);
  }
  if (!botToken?.trim()) {
    throw new HttpException('bot token is empty', 400);
  }

  /**
   * Проверка подписи через @tma.js/init-data-node (Telegram Mini Apps / tma.js).
   * expiresIn — секунды (72 ч).
   * @see https://docs.telegram-mini-apps.com/packages/tma-js-init-data-node
   */
  try {
    validateTmaInitData(initData, botToken, { expiresIn: 72 * 60 * 60 });
  } catch (e) {
    if (e instanceof ExpiredError) {
      throw new HttpException('Auth data is too old', 401);
    }
    throw new HttpException('Invalid hash - data integrity check failed', 400);
  }

  const data = parseTmaInitData(initData);
  const hash = data.hash;
  const authDateSec = Math.floor(data.auth_date.getTime() / 1000);

  if (!data.user?.id) {
    throw new HttpException('Invalid user data', 400);
  }

  const result: ParsedInitData = {
    user: data.user as TelegramUser,
    auth_date: authDateSec,
    hash,
  };
  if (data.query_id) result.query_id = String(data.query_id);
  if (data.start_param != null) result.start_param = String(data.start_param);
  if (data.signature) result.signature = String(data.signature);

  return result;
}

/**
 * Только для отладки: разбор initData без HMAC и без проверки auth_date.
 * Любой может подставить чужой user.id — включай только с TELEGRAM_INITDATA_TRUST_INSECURE=true.
 */
export function parseTelegramWebAppInitDataInsecure(initData: string): ParsedInitData {
  let decodedInitData = initData;
  if (initData.includes('%')) {
    decodedInitData = decodeURIComponent(initData);
  }

  const params: Map<string, string> = new Map();
  const pairs = decodedInitData.split('&');

  let hash = '';

  for (const pair of pairs) {
    const [key, ...valueParts] = pair.split('=');
    const value = valueParts.join('=');
    if (!key) continue;

    if (key === 'hash') {
      hash = value;
    } else if (key !== 'signature') {
      const decodedValue = value.includes('%')
        ? decodeURIComponent(value)
        : value;
      params.set(key, decodedValue);
    }
  }

  const result: ParsedInitData = {
    user: {} as TelegramUser,
    auth_date: 0,
    hash,
  };

  params.forEach((value, key) => {
    if (key === 'user') {
      try {
        result.user = JSON.parse(value);
      } catch {
        throw new HttpException('Invalid user data format', 400);
      }
    } else if (key === 'auth_date') {
      result.auth_date = parseInt(value, 10);
    } else {
      result[key] = value;
    }
  });

  if (!result.user?.id) {
    throw new HttpException('Invalid user data', 400);
  }

  return result;
}
