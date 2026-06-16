import { ApiProperty } from '@nestjs/swagger';
import { IsNumber, Min } from 'class-validator';
import { MIN_DEPOSIT_USD } from '../payment-policies';

export class CreateInvoiceDto {
  @ApiProperty({
    description: 'Amount to be paid in USD',
    example: 49.99,
    minimum: MIN_DEPOSIT_USD,
  })
  @IsNumber()
  @Min(MIN_DEPOSIT_USD, {
    message: `Минимальное пополнение $${MIN_DEPOSIT_USD}`,
  })
  amount: number;
}
