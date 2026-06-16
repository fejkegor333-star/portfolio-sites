import { IsNumber, Min } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { MIN_DEPOSIT_USD } from '../payment-policies';

export class InitiateTonPaymentDto {
  @ApiProperty({
    description: 'Payment amount in USD',
    example: 10.99,
    minimum: MIN_DEPOSIT_USD,
  })
  @IsNumber()
  @Min(MIN_DEPOSIT_USD)
  amount: number;
}
