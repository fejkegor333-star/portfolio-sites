import { Controller, Get } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { SkipThrottle } from '@nestjs/throttler';
import { StatsService } from './stats.service';

@ApiTags('Stats')
@Controller('stats')
export class StatsController {
  constructor(private readonly statsService: StatsService) {}

  @SkipThrottle()
  @Get('public')
  @ApiOperation({
    summary: 'Публичная статистика для главной',
    description:
      'Без авторизации: число L10 (крафт L10_CRAFT + обмен L10_EXCHANGE).',
  })
  getPublic() {
    return this.statsService.getPublicStats();
  }
}
