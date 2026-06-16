import { ApiProperty } from '@nestjs/swagger';
import { IsObject } from 'class-validator';

/** Ключ — имя метрики, значение — смещение для отображения в админке */
export class UpdateAdminStatsDisplayDto {
  @ApiProperty({
    example: { userCount: 100, completedPaymentsTotal: 0 },
  })
  @IsObject()
  value: Record<string, number>;
}
