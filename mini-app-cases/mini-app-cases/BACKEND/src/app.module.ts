import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { SharedModule } from './shared/shared.module';
import { ConfigModule } from '@nestjs/config';
import { ScheduleModule } from '@nestjs/schedule';
import { UserModule } from './user/user.module';
import { AdminModule } from './admin/admin.module';
import { AuctionModule } from './auction/auction.module';
import { CollectionModule } from './collection/collection.module';
import { GiftModule } from './gift/gift.module';
import { GiveawayModule } from './giveaway/giveaway.module';
import { PackModule } from './pack/pack.module';
import { PaymentModule } from './payment/payment.module';
import { MarketModule } from './market/market.module';
import { StatsModule } from './stats/stats.module';
import { RecipeModule } from './recipe/recipe.module';
import * as Joi from 'joi';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      cache: true,
      expandVariables: true,
      envFilePath: ['.env'],
      validationSchema: Joi.object({
        NODE_ENV: Joi.string()
          .valid('development', 'test', 'production')
          .default('development'),
        PORT: Joi.number().default(6001),
        DATABASE_URL: Joi.string().uri().required(),
        WEBAPP_URL: Joi.string().uri().required(),
        JWT_SECRET: Joi.string().min(10).required(),
        /** Почта, на которую уходит код входа в админ-панель (можно сменить в .env) */
        ADMIN_PANEL_OTP_EMAIL: Joi.string().email().optional(),
        /** Отдельный секрет для JWT сессии после OTP (иначе используется JWT_SECRET) */
        ADMIN_OTP_JWT_SECRET: Joi.string().min(10).optional(),
        EMAIL_HOST: Joi.string().optional(),
        SMTP_HOST: Joi.string().optional(),
        EMAIL_PORT: Joi.alternatives().try(Joi.string(), Joi.number()).optional(),
        SMTP_PORT: Joi.alternatives().try(Joi.string(), Joi.number()).optional(),
        /** Redis (Docker: redis://redis:6379). Пусто — in-memory fallback в одном процессе. */
        REDIS_URL: Joi.string().uri().optional().allow(''),
      }),
      validationOptions: { allowUnknown: true, abortEarly: true },
    }),
    ThrottlerModule.forRoot([
      {
        ttl: 60_000,
        limit: 100,
      },
    ]),
    ScheduleModule.forRoot(),
    SharedModule,
    UserModule,
    AdminModule,
    AuctionModule,
    CollectionModule,
    GiftModule,
    GiveawayModule,
    PackModule,
    PaymentModule,
    MarketModule,
    StatsModule,
    RecipeModule,
  ],
  providers: [
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
  ],
})
export class AppModule {}
