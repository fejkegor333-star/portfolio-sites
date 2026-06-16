import { Controller, Get } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { PackService } from './pack.service';

@ApiTags('Pack')
@Controller('pack')
export class PackPublicController {
  constructor(private readonly packService: PackService) {}

  @Get('holiday-promotions')
  @ApiOperation({
    summary: 'Активные праздничные акции на паки (публично, для витрины)',
  })
  async holidayPromotions() {
    return this.packService.listPublicHolidayPromotions();
  }
}
