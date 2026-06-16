import { forwardRef, Global, Module } from '@nestjs/common';
import { PrismaService } from './services/prisma.service';
import { CronService } from './services/cron.service';
import { JwtStrategy } from './strategies/jwt.strategy';
import { JwtModule, JwtService } from '@nestjs/jwt';
import { BotService } from './services/bot.service';
import { DatabaseBackupService } from './services/database-backup.service';
import { UserBanService } from './services/user-ban.service';
import { ConfigService } from '@nestjs/config';
import { GiveawayModule } from 'src/giveaway/giveaway.module';
import { ReferralService } from './services/referral.service';
import { EmailService } from './services/email.service';
import { PaymentCredentialsService } from './services/payment-credentials.service';
import { RedisCacheModule } from './redis/redis-cache.module';

@Global()
@Module({
  imports: [
    RedisCacheModule,
    JwtModule.registerAsync({
      useFactory: (configService: ConfigService) => ({
        secret: configService.getOrThrow<string>('JWT_SECRET'),
        signOptions: { expiresIn: '8h' },
      }),
      inject: [ConfigService],
    }),
    forwardRef(() => GiveawayModule),
  ],
  providers: [
    PrismaService,
    PaymentCredentialsService,
    BotService,
    DatabaseBackupService,
    UserBanService,
    CronService,
    JwtStrategy,
    ReferralService,
    EmailService,
  ],
  exports: [
    PrismaService,
    PaymentCredentialsService,
    BotService,
    DatabaseBackupService,
    UserBanService,
    CronService,
    JwtStrategy,
    JwtModule,
    ReferralService,
    EmailService,
  ],
})
export class SharedModule {}
