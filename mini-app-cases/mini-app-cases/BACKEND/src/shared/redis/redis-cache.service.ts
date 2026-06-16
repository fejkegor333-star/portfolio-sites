import {
  Injectable,
  Logger,
  OnModuleDestroy,
  OnModuleInit,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Redis from 'ioredis';
import { CACHE_PREFIX } from './cache-keys';

type MemEntry = { value: string; expiresAtMs: number };

/**
 * Кэш через Redis (Docker) с in-memory fallback, если REDIS_URL не задан.
 * Значения — JSON-строки; для Prisma Decimal сериализуйте до записи.
 */
@Injectable()
export class RedisCacheService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(RedisCacheService.name);
  private client: Redis | null = null;
  private readonly memory = new Map<string, MemEntry>();
  private readonly enabled: boolean;

  constructor(private readonly config: ConfigService) {
    const url = this.config.get<string>('REDIS_URL')?.trim();
    this.enabled = Boolean(url);
    if (this.enabled && url) {
      this.client = new Redis(url, {
        maxRetriesPerRequest: 2,
        enableReadyCheck: true,
        lazyConnect: false,
      });
      this.client.on('error', (err) => {
        this.logger.warn(`Redis: ${err.message}`);
      });
    } else {
      this.logger.log(
        'REDIS_URL не задан — кэш in-memory (один инстанс, без репликации между подами).',
      );
    }
  }

  async onModuleInit(): Promise<void> {
    if (!this.client) return;
    try {
      await this.client.ping();
      this.logger.log('Redis: подключение установлено');
    } catch (e) {
      this.logger.error(
        'Redis: не удалось подключиться, операции кэша будут пропускаться',
        e,
      );
    }
  }

  async onModuleDestroy(): Promise<void> {
    if (this.client) {
      await this.client.quit();
      this.client = null;
    }
    this.memory.clear();
  }

  isRedis(): boolean {
    return this.client !== null;
  }

  async get(key: string): Promise<string | null> {
    if (this.client) {
      try {
        return await this.client.get(key);
      } catch {
        return null;
      }
    }
    const row = this.memory.get(key);
    if (!row) return null;
    if (row.expiresAtMs <= Date.now()) {
      this.memory.delete(key);
      return null;
    }
    return row.value;
  }

  async set(key: string, value: string, ttlSec: number): Promise<void> {
    const ttl = Math.max(1, Math.floor(ttlSec));
    if (this.client) {
      try {
        await this.client.set(key, value, 'EX', ttl);
      } catch {
        /* ignore */
      }
      return;
    }
    this.memory.set(key, {
      value,
      expiresAtMs: Date.now() + ttl * 1000,
    });
  }

  async del(key: string): Promise<void> {
    if (this.client) {
      try {
        await this.client.del(key);
      } catch {
        /* ignore */
      }
    }
    this.memory.delete(key);
  }

  async getJson<T>(key: string): Promise<T | null> {
    const raw = await this.get(key);
    if (!raw) return null;
    try {
      return JSON.parse(raw) as T;
    } catch {
      return null;
    }
  }

  async setJson(key: string, value: unknown, ttlSec: number): Promise<void> {
    await this.set(key, JSON.stringify(value), ttlSec);
  }

  /** Сброс кэша маркета (после сделки / создания лота — вызывать из сервиса). */
  async invalidateMarketListings(): Promise<void> {
    const pattern = `${CACHE_PREFIX}:market:listings:*`;
    if (!this.client) {
      for (const k of [...this.memory.keys()]) {
        if (k.startsWith(`${CACHE_PREFIX}:market:listings:`)) {
          this.memory.delete(k);
        }
      }
      return;
    }
    try {
      let cursor = '0';
      do {
        const [next, keys] = await this.client.scan(
          cursor,
          'MATCH',
          pattern,
          'COUNT',
          200,
        );
        cursor = next;
        if (keys.length) await this.client.del(...keys);
      } while (cursor !== '0');
    } catch {
      /* ignore */
    }
  }
}
