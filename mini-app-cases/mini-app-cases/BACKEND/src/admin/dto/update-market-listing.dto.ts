import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsNumber, IsOptional, Min } from 'class-validator';
import { MarketListingStatus } from '@prisma/client';

export class UpdateMarketListingDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  @Min(0)
  listPrice?: number;

  @ApiPropertyOptional({ enum: MarketListingStatus })
  @IsOptional()
  @IsEnum(MarketListingStatus)
  status?: MarketListingStatus;
}
