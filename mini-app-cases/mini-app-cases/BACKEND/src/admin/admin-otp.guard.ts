import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { AdminOtpService } from './admin-otp.service';

/**
 * Требуется заголовок X-Admin-Otp-Token
 * (выдаётся после ввода кода из письма на ADMIN_PANEL_OTP_EMAIL).
 */
@Injectable()
export class AdminOtpGuard implements CanActivate {
  constructor(private readonly adminOtp: AdminOtpService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = context
      .switchToHttp()
      .getRequest<{ headers: Record<string, string | string[] | undefined> }>();

    const raw = req.headers['x-admin-otp-token'];
    const token = Array.isArray(raw) ? raw[0] : raw;
    if (!token || typeof token !== 'string') {
      throw new ForbiddenException(
        'Требуется подтверждение по коду из письма (заголовок X-Admin-Otp-Token)',
      );
    }

    const ok = await this.adminOtp.verifySessionToken(token);
    if (!ok) {
      throw new ForbiddenException(
        'Сессия админ-панели недействительна или истекла. Введите код из письма снова.',
      );
    }
    return true;
  }
}
