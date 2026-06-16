import { ApiProperty } from '@nestjs/swagger';
import { Level } from '@prisma/client';
import { IsEnum, IsNumber, Min } from 'class-validator';

export class UpdateVerticalPriceDto {
  @ApiProperty({ enum: Level, example: Level.L1 })
  @IsEnum(Level)
  level: Level;

  @ApiProperty({ example: 12.5, minimum: 0 })
  @IsNumber()
  @Min(0)
  price: number;
}
