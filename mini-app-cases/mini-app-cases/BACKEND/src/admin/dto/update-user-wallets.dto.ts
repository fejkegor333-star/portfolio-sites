import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, IsUUID, MaxLength } from 'class-validator';

export class UpdateUserWalletsDto {
  @ApiProperty({ description: 'User UUID' })
  @IsUUID()
  userId: string;

  @ApiPropertyOptional({ description: 'TON wallet address (empty to clear)' })
  @IsOptional()
  @IsString()
  @MaxLength(256)
  tonWalletAddress?: string | null;

  @ApiPropertyOptional({ description: 'Crypto wallet (empty to clear)' })
  @IsOptional()
  @IsString()
  @MaxLength(512)
  cryptoWallet?: string | null;
}
