import {
  BadRequestException,
  HttpException,
  HttpStatus,
  Injectable,
  Logger,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { randomInt } from 'crypto';
import { EmailService } from 'src/shared/services/email.service';

type PendingOtp = {
  code: string;
  expiresAt: number;
};

/** Интервал между отправками кода на одного админа (мс). */
const RESEND_COOLDOWN_MS = 60_000;
/** Срок жизни кода (мс). */
const OTP_TTL_MS = 10 * 60_000;

@Injectable()
export class AdminOtpService {
  private readonly logger = new Logger(AdminOtpService.name);
  private pending: PendingOtp | null = null;
  private lastRequestAt = 0;

  constructor(
    private readonly config: ConfigService,
    private readonly jwtService: JwtService,
    private readonly email: EmailService,
  ) {}

  private getOtpJwtSecret(): string {
    return (
      this.config.get<string>('ADMIN_OTP_JWT_SECRET')?.trim() ||
      this.config.getOrThrow<string>('JWT_SECRET')
    );
  }

  private getDestinationEmail(): string {
    const to = this.config.get<string>('ADMIN_PANEL_OTP_EMAIL')?.trim();
    if (!to) {
      throw new BadRequestException(
        'ADMIN_PANEL_OTP_EMAIL не задан в .env — куда отправлять код входа в админ-панель',
      );
    }
    return to;
  }

  async requestCode(): Promise<{ ok: true; cooldownSec?: number }> {
    const now = Date.now();
    if (now - this.lastRequestAt < RESEND_COOLDOWN_MS) {
      const waitSec = Math.ceil(
        (RESEND_COOLDOWN_MS - (now - this.lastRequestAt)) / 1000,
      );
      throw new HttpException(
        `Повторная отправка через ${waitSec} с.`,
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }

    const to = this.getDestinationEmail();
    const code = String(randomInt(0, 1_000_000)).padStart(6, '0');

    this.pending = {
      code,
      expiresAt: now + OTP_TTL_MS,
    };
    this.lastRequestAt = now;

    await this.email.sendAdminPanelOtpEmail(to, code);
    this.logger.log(`Admin panel OTP requested, email sent to ${to}`);

    return { ok: true };
  }

  async verifyAndIssueSessionToken(rawCode: string): Promise<{ adminOtpToken: string }> {
    const code = rawCode.trim();
    if (!/^\d{6}$/.test(code)) {
      throw new UnauthorizedException('Неверный формат кода');
    }

    const pending = this.pending;
    if (!pending || Date.now() > pending.expiresAt) {
      this.pending = null;
      throw new UnauthorizedException('Код истёк или не запрашивался. Запросите новый.');
    }

    if (pending.code !== code) {
      throw new UnauthorizedException('Неверный код');
    }

    this.pending = null;
    const dest = this.getDestinationEmail();

    const adminOtpToken = await this.jwtService.signAsync(
      { typ: 'admin_otp', aud: 'admin_panel', email: dest },
      { secret: this.getOtpJwtSecret(), expiresIn: '8h' },
    );

    return { adminOtpToken };
  }

  async verifySessionToken(token: string): Promise<boolean> {
    try {
      const payload = await this.jwtService.verifyAsync<{
        typ: string;
        aud?: string;
        email?: string;
      }>(token, { secret: this.getOtpJwtSecret() });
      const dest = this.getDestinationEmail();
      return (
        payload.typ === 'admin_otp' &&
        payload.aud === 'admin_panel' &&
        payload.email === dest
      );
    } catch {
      return false;
    }
  }
}
