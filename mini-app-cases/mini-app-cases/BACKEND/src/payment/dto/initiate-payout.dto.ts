import {
  IsNumber,
  Min,
  IsOptional,
  IsString,
  MaxLength,
  IsIn,
} from 'class-validator';
import {
  MIN_WITHDRAW_NET_USD,
  NOWPAYOUT_USDT_CURRENCIES,
} from '../payment-policies';

export class InitiatePayoutDto {
  @IsNumber()
  @Min(MIN_WITHDRAW_NET_USD)
  amount: number;

  /** Адрес для этой выплаты; иначе берётся cryptoWallet из профиля */
  @IsOptional()
  @IsString()
  @MaxLength(256)
  address?: string;

  /** Сеть USDT TON (NOWPayments, usdtton); иначе payoutCurrency из настроек */
  @IsOptional()
  @IsString()
  @IsIn([...NOWPAYOUT_USDT_CURRENCIES])
  payoutCurrency?: string;
}
