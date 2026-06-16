import {
  HttpException,
  HttpStatus,
  Injectable,
  Logger,
} from '@nestjs/common';
import { Gift, Level, Price, Prisma, Rarity } from '@prisma/client';
import { CacheKeys, CacheTtl } from 'src/shared/redis/cache-keys';
import { RedisCacheService } from 'src/shared/redis/redis-cache.service';
import { PrismaService } from 'src/shared/services/prisma.service';
import { GetRandomGifts } from './dto/get-random-gifts.dto';

type GiftCacheRow = Omit<Gift, 'createdAt' | 'updatedAt'> & {
  createdAt: string;
  updatedAt: string;
};

type PriceCacheRow = Omit<Price, 'price' | 'createdAt' | 'updatedAt'> & {
  price: string;
  createdAt: string;
  updatedAt: string;
};

@Injectable()
export class GiftService {
  private readonly logger = new Logger(GiftService.name);
  private gifts: Gift[] = [];
  private prices: Price[] = [];
  constructor(
    private prisma: PrismaService,
    private readonly cache: RedisCacheService,
  ) {
    this.hydrateGifts().catch((error) => {
      this.logger.error(error);
    });
    this.hydratePrices().catch((error) => {
      this.logger.error(error);
    });
  }

  private reviveGifts(rows: GiftCacheRow[]): Gift[] {
    return rows.map(
      (g) =>
        ({
          ...g,
          createdAt: new Date(g.createdAt),
          updatedAt: new Date(g.updatedAt),
        }) as Gift,
    );
  }

  private serializeGifts(gifts: Gift[]): GiftCacheRow[] {
    return gifts.map((g) => ({
      ...g,
      createdAt: g.createdAt.toISOString(),
      updatedAt: g.updatedAt.toISOString(),
    }));
  }

  private revivePrices(rows: PriceCacheRow[]): Price[] {
    return rows.map(
      (p) =>
        ({
          ...p,
          price: new Prisma.Decimal(p.price),
          createdAt: new Date(p.createdAt),
          updatedAt: new Date(p.updatedAt),
        }) as Price,
    );
  }

  private serializePrices(prices: Price[]): PriceCacheRow[] {
    return prices.map((p) => ({
      ...p,
      price: p.price.toFixed(),
      createdAt: p.createdAt.toISOString(),
      updatedAt: p.updatedAt.toISOString(),
    }));
  }

  /** Загрузка из БД + запись в Redis (без read-through из кэша). */
  private async loadGiftsFromDatabase(): Promise<void> {
    await this.prisma.ensureConnected();
    try {
      this.gifts = await this.prisma.gift.findMany();
      if (this.gifts.length) {
        await this.cache.setJson(
          CacheKeys.giftsCatalog(),
          this.serializeGifts(this.gifts),
          CacheTtl.giftsCatalog,
        );
      }
    } catch (error) {
      this.logger.error('Failed to get all gifts: ', error);
    }
  }

  /** Память → Redis → БД. */
  private async hydrateGifts(): Promise<void> {
    if (this.gifts.length) return;
    await this.prisma.ensureConnected();
    try {
      const cached = await this.cache.getJson<GiftCacheRow[]>(
        CacheKeys.giftsCatalog(),
      );
      if (cached?.length) {
        this.gifts = this.reviveGifts(cached);
        return;
      }
      await this.loadGiftsFromDatabase();
    } catch (error) {
      this.logger.error('Failed to hydrate gifts: ', error);
    }
  }

  private async loadPricesFromDatabase(): Promise<void> {
    await this.prisma.ensureConnected();
    try {
      this.prices = await this.prisma.price.findMany();
      if (this.prices.length) {
        await this.cache.setJson(
          CacheKeys.giftsPrices(),
          this.serializePrices(this.prices),
          CacheTtl.giftsPrices,
        );
      }
    } catch (error) {
      this.logger.error('Failed to get all prices: ', error);
    }
  }

  private async hydratePrices(): Promise<void> {
    if (this.prices.length) return;
    await this.prisma.ensureConnected();
    try {
      const cached = await this.cache.getJson<PriceCacheRow[]>(
        CacheKeys.giftsPrices(),
      );
      if (cached?.length) {
        this.prices = this.revivePrices(cached);
        return;
      }
      await this.loadPricesFromDatabase();
    } catch (error) {
      this.logger.error('Failed to hydrate prices: ', error);
    }
  }

  private async getByRarity(rarity: Rarity) {
    if (!this.gifts || this.gifts.length === 0) {
      await this.hydrateGifts();
    }

    return this.gifts.filter((g) => g.rarity === rarity);
  }

  private getRandomItems<T>(arr: T[], n: number): T[] {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy.slice(0, n);
  }

  /** N случайных подарков с повторениями — всегда ровно `amount`, если пул не пуст (как в реальном паке). */
  private pickRandomWithReplacement<T>(arr: T[], n: number): T[] {
    const out: T[] = [];
    for (let i = 0; i < n; i++) {
      out.push(arr[Math.floor(Math.random() * arr.length)]);
    }
    return out;
  }

  /** Обновить кэш подарков из БД (после сидов / без рестарта). */
  async reloadGifts(): Promise<void> {
    await Promise.all([
      this.cache.del(CacheKeys.giftsCatalog()),
      this.cache.del(CacheKeys.giftsPrices()),
    ]);
    await Promise.all([
      this.loadGiftsFromDatabase(),
      this.loadPricesFromDatabase(),
    ]);
  }

  /** Один запрос к БД только если кэш пуст (без полного reload на каждый пак). */
  async ensureGiftsLoaded(): Promise<void> {
    if (!this.gifts?.length) {
      await this.hydrateGifts();
    }
  }

  async ensurePricesLoaded(): Promise<void> {
    if (!this.prices?.length) {
      await this.hydratePrices();
    }
  }

  /** Пул подарков редкости (после reloadGifts / setGifts). */
  async getGiftPoolByRarity(rarity: Rarity): Promise<Gift[]> {
    if (!this.gifts || this.gifts.length === 0) {
      await this.hydrateGifts();
    }
    return this.gifts.filter((g) => g.rarity === rarity);
  }

  async getRandomGiftsByRarity(query: GetRandomGifts) {
    const giftsByRarity = await this.getByRarity(query.rarity);
    const n = Math.max(0, Math.floor(Number(query.amount)));
    if (n === 0) {
      return [];
    }
    if (giftsByRarity.length === 0) {
      this.logger.error(`No gifts in DB for rarity ${query.rarity}`);
      throw new HttpException(
        `No gifts configured for rarity ${query.rarity}. Run: npm run seed:tz (BACKEND).`,
        HttpStatus.SERVICE_UNAVAILABLE,
      );
    }
    return this.pickRandomWithReplacement(giftsByRarity, n);
  }

  async getGiftPrice(rarity: Rarity, level: Level) {
    const instance = this.prices.find(
      (p) => p.rarity === rarity && p.level === level,
    );
    if (!instance) {
      throw new HttpException(
        `Нет цены в БД для ${rarity} ${level}. Запустите сидер (npm run seed / seed:tz).`,
        HttpStatus.SERVICE_UNAVAILABLE,
      );
    }
    return instance.price;
  }

  async getAllGifts() {
    try {
      if (!this.gifts || this.gifts.length === 0) {
        await this.hydrateGifts();
      }
      return this.gifts;
    } catch (error) {
      this.logger.error('Failed to get all gifts: ', error);
      throw error;
    }
  }

  async getUserGifts(
    userId: string,
    opts?: { forCollectionGrid?: boolean },
  ) {
    try {
      await this.ensurePricesLoaded();

      const now = new Date();
      const collection = await this.prisma.item.findMany({
        where: {
          userId: userId,
          ...(opts?.forCollectionGrid
            ? {
                OR: [
                  { collectionGridEligibleFrom: null },
                  { collectionGridEligibleFrom: { lte: now } },
                ],
              }
            : {}),
        },
        select: {
          id: true,
          quantity: true,
          level: true,
          isTradeable: true,
          collectionGridEligibleFrom: true,
          gift: {
            select: {
              id: true,
              rarity: true,
              name: true,
              url: true,
            },
          },
        },
      });

      const priceByRarityLevel = new Map(
        this.prices.map((p) => [
          `${p.rarity}|${p.level}`,
          p.price.toNumber(),
        ] as const),
      );
      return collection.map((row) => ({
        ...row,
        basePriceUsd:
          priceByRarityLevel.get(`${row.gift.rarity}|${row.level}`) ?? 0,
      }));
    } catch (error) {
      if (error instanceof HttpException) throw error;
      this.logger.error('Failed to get user gifts: ', error);
      throw error;
    }
  }
}
