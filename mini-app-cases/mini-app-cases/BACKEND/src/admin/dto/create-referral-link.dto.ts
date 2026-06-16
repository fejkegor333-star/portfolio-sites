import { ApiProperty } from '@nestjs/swagger';
import { IsString, Matches, MaxLength, MinLength } from 'class-validator';

export class CreateReferralLinkDto {
  @ApiProperty({ example: 'my-promo' })
  @IsString()
  @MinLength(2)
  @MaxLength(64)
  @Matches(/^[a-z0-9_-]+$/i, {
    message: 'slug: только буквы, цифры, - и _',
  })
  slug: string;

  @ApiProperty()
  @IsString()
  @MinLength(1)
  @MaxLength(128)
  label: string;
}
