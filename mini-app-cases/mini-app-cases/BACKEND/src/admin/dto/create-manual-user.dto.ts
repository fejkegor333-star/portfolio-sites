import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsString, Matches, MaxLength } from 'class-validator';

export class CreateManualUserDto {
  @ApiProperty({ example: '123456789' })
  @IsString()
  @IsNotEmpty()
  @Matches(/^\d{5,20}$/, { message: 'telegramId: только цифры, 5–20 символов' })
  telegramId: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(64)
  username?: string | null;

  @ApiPropertyOptional({ description: 'UUID реферера' })
  @IsOptional()
  @IsString()
  referredBy?: string | null;
}
