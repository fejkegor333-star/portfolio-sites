import { ApiProperty } from '@nestjs/swagger';
import { IsString, MaxLength, MinLength } from 'class-validator';

export class CreateReferralLinkDto {
  @ApiProperty({ example: 'myteam' })
  @IsString()
  @MinLength(3)
  @MaxLength(32)
  slug!: string;

  @ApiProperty({ example: 'YouTube' })
  @IsString()
  @MinLength(1)
  @MaxLength(64)
  label!: string;
}
