import { IsUUID } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class ResetCollectionUserDto {
  @ApiProperty({ description: 'UUID пользователя' })
  @IsUUID()
  userId: string;
}
