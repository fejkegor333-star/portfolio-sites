import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsIn, IsInt, IsOptional, Max, Min } from 'class-validator';
import { PackType } from '../types/pack.types';

export class BuyPackDto {
  @ApiProperty({
    description: 'Type of pack to purchase',
    enum: ['COMMON_PACK', 'RARE_PACK', 'EPIC_PACK', 'LEGENDARY_PACK'],
    example: 'COMMON_PACK',
  })
  @IsIn(['COMMON_PACK', 'RARE_PACK', 'EPIC_PACK', 'LEGENDARY_PACK'])
  type: Omit<PackType, 'FREE_DAILY' | 'FREE_STREAK'>;

  @ApiPropertyOptional({
    description: 'How many packs to buy in one request (1–50)',
    default: 1,
    minimum: 1,
    maximum: 50,
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(50)
  quantity?: number;
}
