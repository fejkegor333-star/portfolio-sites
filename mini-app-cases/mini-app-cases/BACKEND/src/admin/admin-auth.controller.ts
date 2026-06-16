import { Body, Controller, Post } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { AdminOtpService } from './admin-otp.service';
import { VerifyAdminOtpDto } from './dto/verify-admin-otp.dto';

@ApiTags('Admin auth')
@Controller('admin/auth')
export class AdminAuthController {
  constructor(private readonly adminOtp: AdminOtpService) {}

  @Post('email/request-code')
  @Throttle({ default: { limit: 8, ttl: 3_600_000 } })
  @ApiOperation({
    summary: 'Отправить код подтверждения на почту администратора',
    description:
      'Код приходит на ADMIN_PANEL_OTP_EMAIL.',
  })
  async requestEmailCode() {
    return this.adminOtp.requestCode();
  }

  @Post('email/verify')
  @Throttle({ default: { limit: 30, ttl: 900_000 } })
  @ApiOperation({
    summary: 'Проверить код и получить токен сессии админ-панели',
    description:
      'Возвращает adminOtpToken — передавайте в заголовке X-Admin-Otp-Token ко всем запросам /admin/*',
  })
  async verifyEmailCode(@Body() body: VerifyAdminOtpDto) {
    return this.adminOtp.verifyAndIssueSessionToken(body.code);
  }
}
