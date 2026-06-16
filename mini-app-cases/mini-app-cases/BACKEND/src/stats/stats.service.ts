import { Injectable } from '@nestjs/common';
import { CacheKeys, CacheTtl } from 'src/shared/redis/cache-keys';
import { RedisCacheService } from 'src/shared/redis/redis-cache.service';
import { PrismaService } from 'src/shared/services/prisma.service';

@Injectable()
export class StatsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly cache: RedisCacheService,
  ) {}

  /** Сколько раз в системе зафиксирован крафт / получение L10 (см. UserActivityLog L10_CRAFT). */
  async getPublicStats() {
    const key = CacheKeys.statsPublic();
    const hit = await this.cache.getJson<{ l10CardsCreated: number }>(key);
    if (hit && typeof hit.l10CardsCreated === 'number') {
      return hit;
    }

    const l10CardsCreated = await this.prisma.userActivityLog.count({
      where: { kind: { in: ['L10_CRAFT', 'L10_EXCHANGE'] } },
    });
    const out = { l10CardsCreated };
    await this.cache.setJson(key, out, CacheTtl.statsPublic);
    return out;
  }
}
