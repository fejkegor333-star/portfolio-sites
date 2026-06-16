import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean } from 'class-validator';

export class UpdateNotificationsDto {
  @ApiProperty({
    description: 'Включены ли Telegram-уведомления',
    example: true,
  })
  @IsBoolean()
  enabled!: boolean;
}
