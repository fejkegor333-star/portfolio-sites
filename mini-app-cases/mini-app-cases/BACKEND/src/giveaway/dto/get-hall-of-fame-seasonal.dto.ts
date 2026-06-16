import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsInt, IsOptional, Max, Min } from 'class-validator';

export class GetHallOfFameSeasonalDto {
  /**
   * 0 — текущий полугодовой цикл UTC, 1 — предыдущий, …
   * (скользящее окно periodMonths больше не используется для Зала славы.)
   */
  @ApiPropertyOptional({ default: 0, minimum: 0, maximum: 48 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(48)
  cycleOffset?: number = 0;

  /** @deprecated Игнорируется; цикл фиксированный (H1/H2 UTC). */
  @ApiPropertyOptional({ deprecated: true })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(24)
  periodMonths?: number;
}
