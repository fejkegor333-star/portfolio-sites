import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsBoolean,
  IsNumber,
  IsOptional,
  IsString,
  Min,
} from 'class-validator';

/** Частичное обновление секретов одного провайдера (отправляйте только нужные поля). */
export class UpdatePaymentProviderDto {
  @ApiPropertyOptional({ description: 'false — отключить приём платежей этим провайдером' })
  @IsOptional()
  @IsBoolean()
  enabled?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  apiKey?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  ipnSecret?: string;

  @ApiPropertyOptional({
    description:
      'NOWPayments: email личного кабинета (JWT для массовых выплат /payout)',
  })
  @IsOptional()
  @IsString()
  payoutEmail?: string;

  @ApiPropertyOptional({
    description: 'NOWPayments: пароль кабинета (для POST /v1/auth)',
  })
  @IsOptional()
  @IsString()
  payoutPassword?: string;

  @ApiPropertyOptional({
    example: 'usdtton',
    description: 'Код валюты выплаты в API NOWPayments',
  })
  @IsOptional()
  @IsString()
  payoutCurrency?: string;

  @ApiPropertyOptional({
    description:
      'Опционально: код 2FA для POST /payout/:id/verify сразу после создания батча',
  })
  @IsOptional()
  @IsString()
  payoutAutoVerifyCode?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  walletAddress?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  apiToken?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  useTestnet?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  botToken?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  starsPerUsd?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  paymentSuccessUrl?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  paymentCancelUrl?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  paymentCallbackBaseUrl?: string;

  @ApiPropertyOptional({ description: 'AnyPay: ID проекта (merchant_id)' })
  @IsOptional()
  @IsString()
  merchantId?: string;

  @ApiPropertyOptional({ description: 'AnyPay: секретный ключ для подписи' })
  @IsOptional()
  @IsString()
  secretKey?: string;

  @ApiPropertyOptional({ example: 'USD', description: 'Валюта платежа AnyPay' })
  @IsOptional()
  @IsString()
  currency?: string;

  @ApiPropertyOptional({ description: 'Описание платежа (до 150 символов)' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({
    description: 'Метод оплаты AnyPay (card, sbp, usdt, …) или пусто',
  })
  @IsOptional()
  @IsString()
  defaultMethod?: string;

  @ApiPropertyOptional({ description: 'ru | en' })
  @IsOptional()
  @IsString()
  lang?: string;

  @ApiPropertyOptional({
    description: 'Не проверять IP вебхука (только для отладки)',
  })
  @IsOptional()
  @IsBoolean()
  skipIpCheck?: boolean;
}
