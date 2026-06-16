import { createHash, timingSafeEqual } from 'crypto';
import { Injectable } from '@nestjs/common';

/** Официальные IP AnyPay для вебхуков */
export const ANYPAY_WEBHOOK_IPS = new Set([
  '185.162.128.38',
  '185.162.128.39',
  '185.162.128.88',
]);

@Injectable()
export class AnypayService {
  /** Подпись формы оплаты: merchant_id:pay_id:amount:currency:desc:success_url:fail_url:secret */
  buildFormSign(params: {
    merchantId: string;
    payId: string;
    amount: string;
    currency: string;
    desc: string;
    successUrl: string;
    failUrl: string;
    secretKey: string;
  }): string {
    const parts = [
      params.merchantId,
      params.payId,
      params.amount,
      params.currency,
      params.desc,
      params.successUrl,
      params.failUrl,
      params.secretKey,
    ];
    return createHash('sha256').update(parts.join(':')).digest('hex');
  }

  /** Подпись IPN: currency:amount:pay_id:merchant_id:status:secret */
  verifyIpnSign(params: {
    currency: string;
    amount: string;
    payId: string;
    merchantId: string;
    status: string;
    secretKey: string;
  }, receivedSign: string): boolean {
    if (!receivedSign || typeof receivedSign !== 'string') return false;
    const norm = receivedSign.trim().toLowerCase();
    const parts = [
      params.currency,
      params.amount,
      params.payId,
      params.merchantId,
      params.status,
      params.secretKey,
    ];
    const expected = createHash('sha256').update(parts.join(':')).digest('hex');
    if (norm.length !== expected.length || norm.length !== 64) return false;
    try {
      return timingSafeEqual(Buffer.from(expected, 'hex'), Buffer.from(norm, 'hex'));
    } catch {
      return false;
    }
  }

  normalizeClientIp(req: {
    ip?: string;
    headers?: Record<string, string | string[] | undefined>;
    socket?: { remoteAddress?: string };
  }): string {
    const xf = req.headers?.['x-forwarded-for'];
    const raw =
      (typeof xf === 'string' ? xf.split(',')[0]?.trim() : undefined) ||
      (Array.isArray(xf) ? xf[0]?.split(',')[0]?.trim() : undefined) ||
      req.ip ||
      req.socket?.remoteAddress ||
      '';
    return raw.replace(/^::ffff:/, '');
  }

  isTrustedWebhookIp(ip: string, skipCheck: boolean): boolean {
    if (skipCheck) return true;
    if (!ip) return false;
    return ANYPAY_WEBHOOK_IPS.has(ip);
  }
}
