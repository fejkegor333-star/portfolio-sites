import { ApiProperty } from '@nestjs/swagger';
import { IsNumber } from 'class-validator';

export class AddToAllBalancesDto {
  @ApiProperty({ description: 'Сумма к добавлению каждому пользователю (может быть отрицательной)' })
  @IsNumber()
  delta: number;
}
