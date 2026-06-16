import { ApiProperty } from '@nestjs/swagger';
import { IsUUID } from 'class-validator';

export class CreateMarketListingDto {
  @ApiProperty()
  @IsUUID()
  itemId: string;
}
