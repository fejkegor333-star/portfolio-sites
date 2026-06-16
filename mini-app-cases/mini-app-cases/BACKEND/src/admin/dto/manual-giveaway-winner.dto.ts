import { ApiProperty } from '@nestjs/swagger';
import { IsUUID } from 'class-validator';

export class ManualGiveawayWinnerDto {
  @ApiProperty()
  @IsUUID()
  userId: string;
}
