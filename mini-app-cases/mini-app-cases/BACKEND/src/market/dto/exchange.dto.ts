import { ApiProperty } from '@nestjs/swagger';
import { Level } from '@prisma/client';
import { Type } from 'class-transformer';
import {
  IsArray,
  ArrayMinSize,
  IsEnum,
  IsInt,
  IsUUID,
  Min,
  ValidateNested,
} from 'class-validator';

export class ExchangeContributionDto {
  @ApiProperty()
  @IsInt()
  @Min(1)
  quantity: number;

  @ApiProperty()
  @IsUUID()
  itemId: string;
}

export class ExchangeCardsDto {
  @ApiProperty({ enum: Level })
  @IsEnum(Level)
  targetLevel: Level;

  @ApiProperty({ type: [ExchangeContributionDto] })
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => ExchangeContributionDto)
  contributions: ExchangeContributionDto[];
}
