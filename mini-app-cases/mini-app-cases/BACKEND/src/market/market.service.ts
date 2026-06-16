import { HttpException, Injectable, Logger } from '@nestjs/common';
import {
  Level,
  MarketListingStatus,
  Prisma,
  Rarity,
} from '@prisma/client';
import { GiftService } from 'src/gift/gift.service';
import { CacheKeys, CacheTtl } from 'src/shared/redis/cache-keys';
import { RedisCacheService } from 'src/shared/redis/redis-cache.service';
import { BotService } from 'src/shared/services/bot.service';
import { PrismaService } from 'src/shared/services/prisma.service';
import { CreateMarketListingDto } from './dto/create-listing.dto';
import { ExchangeCardsDto } from './dto/exchange.dto';

const LIST_MULT = new Prisma.Decimal('1.5');
const EXCHANGE_MULT = new Prisma.Decimal('1.5');

const DEFAULT_MARKET_LISTINGS_LIMIT = 300;
const MAX_MARKET_LISTINGS_LIMIT = 500;
const MY_LISTINGS_LIMIT = 200;

/** ТЗ: 3 Epic — случайный 1 из 3 */
const EXCHANGE_EPIC_GIFT_NAMES = [
  'Heroic Helmet',
  'Mighty Arm',
  'Precious Peach',
] as const;

function levelNumber(level: Level): number {
  return Number.parseInt(level.replace('L', ''), 10);
}

type MarketListRow = Prisma.MarketListingGetPayload<{
  include: {
    gift: true;
    seller: { select: { id: true; username: true; photo: true } };
  };
}>;

type MarketListingCacheRow = {
  id: string;
  sellerId: string;
  giftId: string;
  level: Level;
  basePrice: string;
  listPrice: string;
  status: MarketListingStatus;
  buyerId: string | null;
  createdAt: string;
  updatedAt: string;
  gift: {
    id: string;
    name: string;
    rarity: Rarity;
    url: string;
    createdAt: string;
    updatedAt: string;
  };
  seller: { id: string; username: string | null; photo: string | null };
};

@Injectable()
export class MarketService {
  private readonly logger = new Logger(MarketService.name);

  constructor(
    private prisma: PrismaService,
    private giftService: GiftService,
    private botService: BotService,
    private readonly cache: RedisCacheService,
  ) {}

  private listingToCacheRow(row: MarketListRow): MarketListingCacheRow {
    return {
      id: row.id,
      sellerId: row.sellerId,
      giftId: row.giftId,
      level: row.level,
      basePrice: row.basePrice.toFixed(),
      listPrice: row.listPrice.toFixed(),
      status: row.status,
      buyerId: row.buyerId ?? null,
      createdAt: row.createdAt.toISOString(),
      updatedAt: row.updatedAt.toISOString(),
      gift: {
        id: row.gift.id,
        name: row.gift.name,
        rarity: row.gift.rarity,
        url: row.gift.url,
        createdAt: row.gift.createdAt.toISOString(),
        updatedAt: row.gift.updatedAt.toISOString(),
      },
      seller: row.seller,
    };
  }

  private listingFromCacheRow(row: MarketListingCacheRow): MarketListRow {
    return {
      id: row.id,
      sellerId: row.sellerId,
      giftId: row.giftId,
      level: row.level,
      basePrice: new Prisma.Decimal(row.basePrice),
      listPrice: new Prisma.Decimal(row.listPrice),
      status: row.status,
      buyerId: row.buyerId,
      createdAt: new Date(row.createdAt),
      updatedAt: new Date(row.updatedAt),
      gift: {
        id: row.gift.id,
        name: row.gift.name,
        rarity: row.gift.rarity,
        url: row.gift.url,
        createdAt: new Date(row.gift.createdAt),
        updatedAt: new Date(row.gift.updatedAt),
      },
      seller: row.seller,
    };
  }

  async listListings(giftId?: string, level?: Level, limit?: number) {
    const where: Prisma.MarketListingWhereInput = {
      status: MarketListingStatus.ACTIVE,
    };
    if (giftId) where.giftId = giftId;
    if (level) where.level = level;

    const take = Math.min(
      MAX_MARKET_LISTINGS_LIMIT,
      Math.max(1, limit ?? DEFAULT_MARKET_LISTINGS_LIMIT),
    );

    const cacheKey = CacheKeys.marketListings(
      `${giftId ?? ''}|${level ?? ''}|${take}`,
    );
    const hit = await this.cache.getJson<MarketListingCacheRow[]>(cacheKey);
    if (hit) {
      return hit.map((r) => this.listingFromCacheRow(r));
    }

    const rows = await this.prisma.marketListing.findMany({
      where,
      take,
      include: {
        gift: true,
        seller: { select: { id: true, username: true, photo: true } },
      },
      orderBy: { createdAt: 'asc' },
    });

    await this.cache.setJson(
      cacheKey,
      rows.map((r) => this.listingToCacheRow(r)),
      CacheTtl.marketListings,
    );
    return rows;
  }

  async createListing(userId: string, dto: CreateMarketListingDto) {
    const item = await this.prisma.item.findUnique({
      where: { id: dto.itemId },
      include: { gift: true },
    });

    if (!item || item.userId !== userId) {
      throw new HttpException('Item not found', 404);
    }
    if (!item.isTradeable) {
      throw new HttpException('Item is not tradeable', 400);
    }
    if (levelNumber(item.level) < 5) {
      throw new HttpException(
        'Only cards level L5 and above can be listed on the market',
        400,
      );
    }
    if (item.quantity < 1) {
      throw new HttpException('Insufficient quantity', 400);
    }

    const basePrice = await this.giftService.getGiftPrice(
      item.gift.rarity,
      item.level,
    );
    const listPrice = basePrice.mul(LIST_MULT);

    try {
      const created = await this.prisma.$transaction(async (tx) => {
        if (item.quantity > 1) {
          await tx.item.update({
            where: { id: item.id },
            data: { quantity: { decrement: 1 } },
          });
        } else {
          await tx.item.delete({ where: { id: item.id } });
        }

        return tx.marketListing.create({
          data: {
            sellerId: userId,
            giftId: item.giftId,
            level: item.level,
            basePrice,
            listPrice,
            status: MarketListingStatus.ACTIVE,
          },
          include: { gift: true },
        });
      });
      void this.cache.invalidateMarketListings();
      return created;
    } catch (e) {
      this.logger.error(e);
      throw new HttpException('Failed to create listing', 500);
    }
  }

  async cancelListing(userId: string, listingId: string) {
    const listing = await this.prisma.marketListing.findUnique({
      where: { id: listingId },
    });
    if (!listing) throw new HttpException('Listing not found', 404);
    if (listing.sellerId !== userId) {
      throw new HttpException('Forbidden', 403);
    }
    if (listing.status !== MarketListingStatus.ACTIVE) {
      throw new HttpException('Listing is not active', 400);
    }

    await this.prisma.$transaction(async (tx) => {
      const u = await tx.marketListing.updateMany({
        where: { id: listingId, status: MarketListingStatus.ACTIVE },
        data: { status: MarketListingStatus.CANCELLED },
      });
      if (u.count !== 1) {
        throw new HttpException('Listing unavailable', 409);
      }

      await tx.item.upsert({
        where: {
          userId_giftId_level_isTradeable: {
            userId: listing.sellerId,
            giftId: listing.giftId,
            level: listing.level,
            isTradeable: true,
          },
        },
        create: {
          userId: listing.sellerId,
          giftId: listing.giftId,
          level: listing.level,
          quantity: 1,
          isTradeable: true,
        },
        update: { quantity: { increment: 1 } },
      });
    });

    void this.cache.invalidateMarketListings();
    return { message: 'Listing cancelled' };
  }

  async buyListing(buyerId: string, listingId: string) {
    const pre = await this.prisma.marketListing.findUnique({
      where: { id: listingId },
      select: { sellerId: true, status: true },
    });
    if (!pre || pre.status !== MarketListingStatus.ACTIVE) {
      throw new HttpException('Listing not available', 409);
    }
    if (pre.sellerId === buyerId) {
      throw new HttpException('Cannot buy your own listing', 400);
    }

    return this.prisma.$transaction(async (tx) => {
      const rows = await tx.$queryRaw<
        Array<{
          listPrice: Prisma.Decimal;
          basePrice: Prisma.Decimal;
          sellerId: string;
          giftId: string;
          level: Level;
        }>
      >(Prisma.sql`
        UPDATE "MarketListing"
        SET
          "status" = 'SOLD'::"MarketListingStatus",
          "buyerId" = ${buyerId},
          "updatedAt" = CURRENT_TIMESTAMP
        WHERE "id" = ${listingId}
          AND "status" = 'ACTIVE'::"MarketListingStatus"
          AND "sellerId" != ${buyerId}
        RETURNING "listPrice", "basePrice", "sellerId", "giftId", "level"
      `);

      if (rows.length !== 1) {
        throw new HttpException('Listing not available', 409);
      }

      const row = rows[0];
      const listPrice = row.listPrice.toNumber();
      const sellerCredit = row.basePrice.toNumber() * 0.9;

      const paid = await tx.user.updateMany({
        where: { id: buyerId, balance: { gte: listPrice } },
        data: { balance: { decrement: listPrice } },
      });
      if (paid.count !== 1) {
        throw new HttpException('Insufficient balance', 400);
      }

      await tx.user.update({
        where: { id: row.sellerId },
        data: { balance: { increment: sellerCredit } },
      });

      await tx.item.upsert({
        where: {
          userId_giftId_level_isTradeable: {
            userId: buyerId,
            giftId: row.giftId,
            level: row.level,
            isTradeable: false,
          },
        },
        create: {
          userId: buyerId,
          giftId: row.giftId,
          level: row.level,
          quantity: 1,
          isTradeable: false,
        },
        update: { quantity: { increment: 1 } },
      });

      const buyer = await tx.user.findUnique({
        where: { id: buyerId },
        select: { balance: true },
      });

      const [giftRow, sellerRow] = await Promise.all([
        tx.gift.findUnique({
          where: { id: row.giftId },
          select: { name: true },
        }),
        tx.user.findUnique({
          where: { id: row.sellerId },
          select: { telegramId: true },
        }),
      ]);

      return {
        message: 'Purchase successful',
        spent: listPrice,
        sellerReceived: sellerCredit,
        balance: buyer!.balance.toNumber(),
        _sellerNotify: {
          sellerId: row.sellerId,
          telegramId: sellerRow?.telegramId,
          giftName: giftRow?.name ?? 'Карта',
          level: row.level,
          sellerReceived: sellerCredit,
        },
      };
    }).then((result) => {
      void this.cache.invalidateMarketListings();
      const { _sellerNotify, ...rest } = result;
      if (_sellerNotify?.telegramId) {
        void this.notifySellerMarketSale(_sellerNotify);
      }
      if (_sellerNotify?.giftName && _sellerNotify?.level) {
        const name = _sellerNotify.giftName.replace(/[<>&]/g, '');
        void this.botService.sendNotifyByUserId(
          buyerId,
          `🛒 Вы купили карту «${name}» (${_sellerNotify.level}) за <b>$${rest.spent.toFixed(2)}</b>`,
        );
      }
      return rest;
    });
  }

  private async notifySellerMarketSale(params: {
    sellerId: string;
    telegramId: string;
    giftName: string;
    level: Level;
    sellerReceived: number;
  }): Promise<void> {
    const name = params.giftName.replace(/[<>&]/g, '');
    const text = `🛒 Вашу карточку «${name}» (${params.level}) купили.\nНа баланс зачислено $${params.sellerReceived.toFixed(2)}.`;
    try {
      await this.botService.sendNotifyByUserId(params.sellerId, text);
    } catch {
      /* бот выключен или лимиты API */
    }
  }

  async exchange(userId: string, dto: ExchangeCardsDto) {
    if (dto.targetLevel === Level.L0) {
      throw new HttpException('Invalid target level', 400);
    }
    const tn = levelNumber(dto.targetLevel);
    if (tn < 1 || tn > 10) {
      throw new HttpException('Target level must be L1–L10', 400);
    }

    const merged = new Map<string, number>();
    for (const c of dto.contributions) {
      merged.set(c.itemId, (merged.get(c.itemId) ?? 0) + c.quantity);
    }
    const contributions = [...merged.entries()].map(([itemId, quantity]) => ({
      itemId,
      quantity,
    }));

    const requiredBase = await this.giftService.getGiftPrice(
      Rarity.EPIC,
      dto.targetLevel,
    );
    const requiredTotal = requiredBase.mul(EXCHANGE_MULT);

    return this.prisma.$transaction(async (tx) => {
      let sum = new Prisma.Decimal(0);

      for (const c of contributions) {
        const item = await tx.item.findUnique({
          where: { id: c.itemId },
          include: { gift: true },
        });
        if (!item || item.userId !== userId) {
          throw new HttpException('Item not found', 404);
        }
        if (!item.isTradeable) {
          throw new HttpException(
            'Non-tradeable cards cannot be used in exchange',
            400,
          );
        }
        if (
          item.gift.rarity !== Rarity.COMMON &&
          item.gift.rarity !== Rarity.RARE
        ) {
          throw new HttpException('Only Common and Rare cards are allowed', 400);
        }
        const lnum = levelNumber(item.level);
        if (lnum < 1 || lnum > 4) {
          throw new HttpException(
            'Only levels L1–L4 are allowed for exchange input',
            400,
          );
        }
        if (c.quantity < 1 || c.quantity > item.quantity) {
          throw new HttpException('Invalid quantity', 400);
        }
        const unitBase = await this.giftService.getGiftPrice(
          item.gift.rarity,
          item.level,
        );
        sum = sum.add(unitBase.mul(c.quantity));
      }

      if (sum.lt(requiredTotal)) {
        throw new HttpException(
          `Insufficient value: need at least ${requiredTotal.toString()} (150% of Epic base at target level). Offered: ${sum.toString()}`,
          400,
        );
      }

      for (const c of contributions) {
        const item = await tx.item.findUnique({ where: { id: c.itemId } });
        if (!item || item.userId !== userId || item.quantity < c.quantity) {
          throw new HttpException('Item changed, retry', 409);
        }
        if (item.quantity > c.quantity) {
          await tx.item.update({
            where: { id: c.itemId },
            data: { quantity: { decrement: c.quantity } },
          });
        } else {
          await tx.item.delete({ where: { id: c.itemId } });
        }
      }

      const epicGifts = await tx.gift.findMany({
        where: {
          rarity: Rarity.EPIC,
          name: { in: [...EXCHANGE_EPIC_GIFT_NAMES] },
        },
      });
      if (epicGifts.length === 0) {
        throw new HttpException(
          'Exchange Epic pool not configured (need Heroic Helmet, Mighty Arm, Precious Peach in DB)',
          500,
        );
      }
      const chosen = epicGifts[Math.floor(Math.random() * epicGifts.length)];
      if (!chosen) {
        throw new HttpException('Exchange Epic selection failed', 500);
      }

      await tx.item.upsert({
        where: {
          userId_giftId_level_isTradeable: {
            userId,
            giftId: chosen.id,
            level: dto.targetLevel,
            isTradeable: false,
          },
        },
        create: {
          userId,
          giftId: chosen.id,
          level: dto.targetLevel,
          quantity: 1,
          isTradeable: false,
        },
        update: { quantity: { increment: 1 } },
      });

      if (dto.targetLevel === Level.L10) {
        await tx.userActivityLog.create({
          data: {
            userId,
            kind: 'L10_EXCHANGE',
            giftName: chosen.name,
            rarity: chosen.rarity,
          },
        });
      }

      return {
        message: 'Exchange complete',
        received: {
          id: chosen.id,
          name: chosen.name,
          rarity: chosen.rarity,
          level: dto.targetLevel,
          url: chosen.url,
        },
      };
    }).then((result) => {
      if (result.received.level === Level.L10) {
        const name = result.received.name.replace(/[<>&]/g, '');
        void this.botService.sendNotifyByUserId(
          userId,
          `🔄 Обмен завершён! Вы получили карту L10: «${name}» · ${result.received.rarity}`,
        );
      }
      return result;
    });
  }

  async myListings(userId: string) {
    return this.prisma.marketListing.findMany({
      where: {
        sellerId: userId,
        status: MarketListingStatus.ACTIVE,
      },
      take: MY_LISTINGS_LIMIT,
      include: { gift: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  async exchangeQuote(targetLevel: Level) {
    if (targetLevel === Level.L0) {
      throw new HttpException('Invalid target level', 400);
    }
    const base = await this.giftService.getGiftPrice(
      Rarity.EPIC,
      targetLevel,
    );
    const requiredSum = base.mul(EXCHANGE_MULT);
    return {
      targetLevel,
      epicBase: base.toNumber(),
      requiredSum: requiredSum.toNumber(),
    };
  }
}
