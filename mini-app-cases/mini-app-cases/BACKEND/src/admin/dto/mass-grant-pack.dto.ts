import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsInt, Min } from 'class-validator';
import { PackType } from '@prisma/client';

export class MassGrantPackDto {
  @ApiProperty({ enum: PackType })
  @IsEnum(PackType)
  packType: PackType;

  @ApiProperty({ minimum: 1, description: 'Сколько «открытий» пака добавить каждому' })
  @IsInt()
  @Min(1)
  count: number;
}
