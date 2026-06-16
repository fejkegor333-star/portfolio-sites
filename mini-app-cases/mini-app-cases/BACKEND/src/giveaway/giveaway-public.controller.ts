import { Controller, Get, Query } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { GiveawayService } from './giveaway.service';
import { GetHallOfFameSeasonalDto } from './dto/get-hall-of-fame-seasonal.dto';

/**
 * Публичные эндпоинты розыгрышей (без JWT) — витрина на главной мини-приложения.
 */
@ApiTags('Giveaway')
@Controller('giveaway')
export class GiveawayPublicController {
  constructor(private readonly giveawayService: GiveawayService) {}

  @Get('hall-of-fame/seasonal')
  @ApiOperation({
    summary: 'Hall of Fame — текущий/прошлый цикл (публично)',
    description:
      'Те же данные, что у авторизованного клиента; не требует токена.',
  })
  async getHallOfFameSeasonal(@Query() query: GetHallOfFameSeasonalDto) {
    return this.giveawayService.getHallOfFameSeasonal(query.cycleOffset ?? 0);
  }
}
