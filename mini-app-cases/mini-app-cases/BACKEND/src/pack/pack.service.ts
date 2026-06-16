import { HttpException, HttpStatus, Injectable, Logger } from '@nestjs/common';
import {
  Gift,
  Level,
  PackType as DbPackType,
  Prisma,
  Rarity,
} from '@prisma/client';
import { GiftService } from 'src/gift/gift.service';
import { PrismaService } from 'src/shared/services/prisma.service';
import { Pack } from './const/pack.const';
import { collectionGridEligibleFromAfterTwoUtcMonths } from 'src/collection/collection-cycle';
import { PackType } from './types/pack.types';
import { BuyPackDto } from './dto/buy-pack.dto';

function baseRecipeRarityForPaidPack(packType: DbPackType): Rarity | null {
  switch (packType) {
    case DbPackType.COMMON_PACK:
      return Rarity.COMMON;
    case DbPackType.RARE_PACK:
      return Rarity.RARE;
    case DbPackType.EPIC_PACK:
      return Rarity.EPIC;
    case DbPackType.LEGENDARY_PACK:
      return Rarity.LEGENDARY;
    default:
      return null;
  }
}

function rollRecipeDrop(): boolean {
  // 2% шанс
  return Math.random() < 0.02;
}

function utcDayStart(ms: number): number {
  const d = new Date(ms);
  return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate());
}

function shuffleInPlace<T>(arr: T[]): void {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
}

/**
 * Собирает ровно N карт по composition: случаен только порядок выдачи.
 * Внутри каждой редкости сначала без повторов (пока хватает уникальных в БД), затем с повтором.
 */
async function buildFairPackForComposition(
  giftService: GiftService,
  composition: Record<string, number>,
): Promise<Gift[]> {
  const slots: Rarity[] = [];
  for (const [rarityStr, count] of Object.entries(composition)) {
    const rarity = rarityStr as Rarity;
    const n = Math.max(0, Math.floor(Number(count)));
    for (let i = 0; i < n; i++) slots.push(rarity);
  }
  shuffleInPlace(slots);

  const poolCache = new Map<Rarity, Gift[]>();
  const used = new Map<Rarity, Set<string>>();
  const out: Gift[] = [];

  for (const rarity of slots) {
    if (!poolCache.has(rarity)) {
      const pool = await giftService.getGiftPoolByRarity(rarity);
      if (pool.length === 0) {
        throw new HttpException(
          `No gifts for rarity ${rarity}. Run: npm run seed:tz (BACKEND) against this database.`,
          HttpStatus.SERVICE_UNAVAILABLE,
        );
      }
      poolCache.set(rarity, pool);
      used.set(rarity, new Set());
    }
    const pool = poolCache.get(rarity)!;
    const usedSet = used.get(rarity)!;
    const unused = pool.filter((g) => !usedSet.has(g.id));
    let pick: Gift;
    if (unused.length > 0) {
      pick = unused[Math.floor(Math.random() * unused.length)];
      usedSet.add(pick.id);
    } else {
      pick = pool[Math.floor(Math.random() * pool.length)];
    }
    out.push(pick);
  }

  return out;
}

const PAID_DB_PACK_TYPES: DbPackType[] = [
  DbPackType.COMMON_PACK,
  DbPackType.RARE_PACK,
  DbPackType.EPIC_PACK,
  DbPackType.LEGENDARY_PACK,
];

@Injectable()
export class PackService {
  private readonly logger = new Logger(PackService.name);
  constructor(
    private prisma: PrismaService,
    private giftService: GiftService,
  ) {}

  /** Скидка праздничной акции на платный пак (только при покупке за баланс). */
  private async applyHolidayPackPrice(
    packType: DbPackType,
    basePrice: number,
  ): Promise<{ price: number; promotionTitle: string | null }> {
    if (!PAID_DB_PACK_TYPES.includes(packType) || basePrice <= 0) {
      return { price: basePrice, promotionTitle: null };
    }
    const now = new Date();
    const promo = await this.prisma.holidayPackPromotion.findFirst({
      where: {
        packType,
        isActive: true,
        AND: [
          { OR: [{ startsAt: null }, { startsAt: { lte: now } }] },
          { OR: [{ endsAt: null }, { endsAt: { gte: now } }] },
        ],
      },
      orderBy: [{ sortOrder: 'asc' }, { createdAt: 'desc' }],
    });
    if (!promo || promo.discountPercent <= 0) {
      return { price: basePrice, promotionTitle: null };
    }
    const d = Math.min(100, Math.max(0, promo.discountPercent));
    const price = Math.round(((basePrice * (100 - d)) / 100) * 100) / 100;
    return { price, promotionTitle: promo.title };
  }

  async getFreePack(userId: string) {
    try {
      const user = await this.prisma.user.findUnique({
        where: { id: userId },
        select: { streak: true, activeAt: true },
      });

      const todayU = utcDayStart(Date.now());

      if (user.activeAt) {
        const lastU = utcDayStart(new Date(user.activeAt).getTime());
        if (lastU === todayU) {
          return {
            isClaimed: true,
            streak: user.streak,
            pack: [],
          };
        }
      }

      let streak = user.streak;
      if (user.activeAt) {
        const lastU = utcDayStart(new Date(user.activeAt).getTime());
        const yesterdayU = todayU - 86400000;
        if (lastU !== yesterdayU) {
          streak = 0;
        }
      } else {
        streak = 0;
      }

      const newStreak = streak + 1;
      const isComplete = newStreak >= 7;
      const { pack, config } = await this.getPackByType(
        isComplete ? 'FREE_STREAK' : 'FREE_DAILY',
        { applyPromotions: false },
      );

      const updated = await this.prisma.$transaction(async (tx) => {
        const updated = await tx.user.update({
          where: { id: userId },
          data: {
            activeAt: new Date(),
            streak: isComplete ? 0 : newStreak,
          },
          select: { streak: true },
        });

        await Promise.all(
          pack.map((gift) =>
            tx.item.upsert({
              where: {
                userId_giftId_level_isTradeable: {
                  userId,
                  giftId: gift.id,
                  isTradeable: config.tradeable,
                  level: config.level,
                },
              },
              create: {
                userId,
                giftId: gift.id,
                quantity: 1,
                level: config.level,
                isTradeable: config.tradeable,
              },
              update: {
                quantity: { increment: 1 },
              },
            }),
          ),
        );

        return updated;
      });

      return {
        isClaimed: false,
        pack: this.serializeGifts(pack, config.level),
        streak: updated.streak,
      };
    } catch (error) {
      this.logger.log(
        `Error in getting free pack for user ${userId}: ${error.message}`,
      );
      throw new HttpException('Internal server error', 500);
    }
  }

  async getPaidPacks(userId: string) {
    const entries = Object.entries(Pack).filter(
      ([type]) => !['FREE_DAILY', 'FREE_STREAK'].includes(type),
    );
    const packs = await Promise.all(
      entries.map(async ([type, config]) => {
        const adj = await this.applyHolidayPackPrice(
          type as DbPackType,
          config.price,
        );
        return {
          type,
          basePrice: config.price,
          price: adj.price,
          promotionTitle: adj.promotionTitle,
          level: config.level,
          total: config.total,
          tradeable: config.tradeable,
          composition: config.composition,
        };
      }),
    );

    const progressRows = await this.prisma.packPurchaseProgress.findMany({
      where: { userId },
    });
    const purchaseProgress: Record<string, number> = {};
    for (const row of progressRows) {
      purchaseProgress[row.packType] = row.count;
    }

    return { packs, purchaseProgress };
  }

  /**
   * Публичный список праздничных акций (по датам и isActive), с ценой после скидки.
   */
  async listPublicHolidayPromotions() {
    const now = new Date();
    const where: Prisma.HolidayPackPromotionWhereInput = {
      isActive: true,
      AND: [
        { OR: [{ startsAt: null }, { startsAt: { lte: now } }] },
        { OR: [{ endsAt: null }, { endsAt: { gte: now } }] },
      ],
    };
    const rows = await this.prisma.holidayPackPromotion.findMany({
      where,
      orderBy: [{ sortOrder: 'asc' }, { createdAt: 'desc' }],
    });

    const promotions = rows
      .map((p) => {
        const baseCfg = Pack[p.packType as PackType];
        if (!baseCfg || baseCfg.price <= 0) return null;
        const basePrice = baseCfg.price;
        const d = Math.min(100, Math.max(0, p.discountPercent));
        const price =
          Math.round(((basePrice * (100 - d)) / 100) * 100) / 100;
        return {
          id: p.id,
          title: p.title,
          description: p.description,
          packType: p.packType,
          discountPercent: p.discountPercent,
          basePrice,
          price,
          startsAt: p.startsAt,
          endsAt: p.endsAt,
        };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);

    return { promotions };
  }

  async buyPack(userId: string, data: BuyPackDto) {
    try {
      const user = await this.prisma.user.findUnique({
        where: { id: userId },
        select: { balance: true },
      });

      if (!user) {
        throw new HttpException('User not found', HttpStatus.NOT_FOUND);
      }

      const packType = data.type as DbPackType;
      const qty = Math.min(50, Math.max(1, data.quantity ?? 1));

      const basePrice = Pack[data.type as PackType].price;
      const cachedHoliday = await this.applyHolidayPackPrice(
        packType,
        basePrice,
      );
      const totalCost = cachedHoliday.price * qty;
      if (user.balance.toNumber() < totalCost) {
        throw new HttpException('Insufficient balance', 400);
      }

      const progressRow = await this.prisma.packPurchaseProgress.findUnique({
        where: {
          userId_packType: { userId, packType },
        },
        select: { count: true },
      });
      const startCount = progressRow?.count ?? 0;

      const mainPackResults = [];
      for (let i = 0; i < qty; i++) {
        mainPackResults.push(
          await this.getPackByType(data.type as PackType, {
            applyPromotions: true,
            cachedPromotion: cachedHoliday,
          }),
        );
      }

      // Рецепты: выпадают только из платных паков, шанс 2%, без срока, дубликаты разрешены.
      const recipesToGrant: Array<{ giftId: string; rarity: Rarity }> = [];
      const recipeRarity = baseRecipeRarityForPaidPack(packType);
      if (recipeRarity) {
        await this.giftService.ensureGiftsLoaded();
        const pool = await this.giftService.getGiftPoolByRarity(recipeRarity);
        for (let i = 0; i < qty; i++) {
          if (!rollRecipeDrop()) continue;
          const pick = pool[Math.floor(Math.random() * pool.length)];
          recipesToGrant.push({ giftId: pick.id, rarity: recipeRarity });
        }
      }

      const bonusPackResults = [];
      for (let step = 1; step <= qty; step++) {
        const newCount = startCount + step;
        if (newCount > 0 && newCount % 10 === 0) {
          bonusPackResults.push(
            await this.getPackByType(packType as PackType, {
              applyPromotions: false,
            }),
          );
        }
      }

      const trxResult = await this.prisma.$transaction(async (tx) => {
        await tx.user.update({
          where: { id: userId },
          data: {
            balance: { decrement: totalCost },
          },
        });

        for (const { pack, config: packCfg } of mainPackResults) {
          await Promise.all(
            pack.map((gift) =>
              tx.item.upsert({
                where: {
                  userId_giftId_level_isTradeable: {
                    userId,
                    giftId: gift.id,
                    level: packCfg.level,
                    isTradeable: packCfg.tradeable,
                  },
                },
                create: {
                  userId,
                  giftId: gift.id,
                  quantity: 1,
                  level: packCfg.level,
                  isTradeable: packCfg.tradeable,
                },
                update: {
                  quantity: { increment: 1 },
                },
              }),
            ),
          );
        }

        await tx.packPurchaseProgress.upsert({
          where: {
            userId_packType: { userId, packType },
          },
          create: { userId, packType, count: qty },
          update: { count: { increment: qty } },
        });

        if (recipesToGrant.length > 0) {
          await tx.recipe.createMany({
            data: recipesToGrant.map((r) => ({
              userId,
              giftId: r.giftId,
              rarity: r.rarity,
            })),
          });
        }

        for (const { pack, config: bonusCfg } of bonusPackResults) {
          await Promise.all(
            pack.map((gift) =>
              tx.item.upsert({
                where: {
                  userId_giftId_level_isTradeable: {
                    userId,
                    giftId: gift.id,
                    level: bonusCfg.level,
                    isTradeable: bonusCfg.tradeable,
                  },
                },
                create: {
                  userId,
                  giftId: gift.id,
                  quantity: 1,
                  level: bonusCfg.level,
                  isTradeable: bonusCfg.tradeable,
                },
                update: {
                  quantity: { increment: 1 },
                },
              }),
            ),
          );
        }

        const u = await tx.user.findUnique({
          where: { id: userId },
          select: { balance: true },
        });

        const createdRecipes =
          recipesToGrant.length > 0
            ? await tx.recipe.findMany({
                where: { userId },
                orderBy: [{ createdAt: 'desc' }],
                take: recipesToGrant.length,
                include: { gift: true },
              })
            : [];

        return {
          balance: u!.balance.toNumber(),
          recipes: createdRecipes,
        };
      });

      const allMainSerialized = mainPackResults.flatMap(({ pack, config: c }) =>
        this.serializeGifts(pack, c.level),
      );
      const allBonusSerialized = bonusPackResults.flatMap(({ pack, config: c }) =>
        this.serializeGifts(pack, c.level),
      );

      return {
        pack: allMainSerialized,
        spent: totalCost,
        balance: trxResult.balance,
        bonusPack:
          allBonusSerialized.length > 0 ? allBonusSerialized : undefined,
        bonusGranted: allBonusSerialized.length > 0,
        recipes:
          trxResult.recipes?.map((r) => ({
            id: r.id,
            rarity: r.rarity,
            gift: {
              id: r.gift.id,
              name: r.gift.name,
              rarity: r.gift.rarity,
              url: r.gift.url,
            },
            createdAt: r.createdAt,
          })) ?? [],
      };
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }
      this.logger.log(
        `Error in buying pack for user ${userId}: ${error.message}`,
      );
      throw new HttpException('Internal server error', 500);
    }
  }

  private serializeGift(gift: Gift, level: Level | string) {
    const lvl = typeof level === 'string' ? level : String(level);
    return {
      id: gift.id,
      name: gift.name,
      rarity: gift.rarity,
      url: gift.url,
      level: lvl,
    };
  }

  private serializeGifts(gifts: Gift[], level: Level | string) {
    return gifts.map((g) => this.serializeGift(g, level));
  }

  private async getPackByType(
    type: PackType,
    opts?: {
      applyPromotions?: boolean;
      /** Уже посчитанная цена акции — без повторных запросов к БД в цикле покупки. */
      cachedPromotion?: { price: number; promotionTitle: string | null };
    },
  ) {
    const base = Pack[type];
    let price = base.price;
    if (opts?.cachedPromotion) {
      price = opts.cachedPromotion.price;
    } else if (opts?.applyPromotions) {
      const adj = await this.applyHolidayPackPrice(type as DbPackType, base.price);
      price = adj.price;
    }
    const config = { ...base, price };
    await this.giftService.ensureGiftsLoaded();
    const pack = await buildFairPackForComposition(
      this.giftService,
      config.composition as Record<string, number>,
    );
    return { pack, config };
  }

  async getPendingCompensations(userId: string) {
    return this.prisma.compensation.findMany({
      where: { userId },
      orderBy: { createdAt: 'asc' },
    });
  }

  /**
   * Компенсационные паки из розыгрышей — только NT (неторгуемые), по ТЗ.
   */
  async claimCompensationPacks(userId: string) {
    const rows = await this.prisma.compensation.findMany({
      where: { userId },
      orderBy: { createdAt: 'asc' },
    });
    if (rows.length === 0) {
      return { pack: [], claimedRows: 0, packsGranted: 0 };
    }

    await this.giftService.ensureGiftsLoaded();

    const allGifts: { gift: Gift; level: Level }[] = [];
    let packsGranted = 0;

    const gridEligibleFrom = collectionGridEligibleFromAfterTwoUtcMonths();

    await this.prisma.$transaction(async (tx) => {
      for (const row of rows) {
        const key = row.type as PackType;
          for (let i = 0; i < row.amount; i++) {
          const { pack, config } = await this.getPackByType(key, {
            applyPromotions: false,
          });
          packsGranted += 1;
          for (const gift of pack) {
            allGifts.push({ gift, level: config.level });
            const compound = {
              userId_giftId_level_isTradeable: {
                userId,
                giftId: gift.id,
                level: config.level,
                isTradeable: false,
              },
            };
            const found = await tx.item.findUnique({ where: compound });
            const mergedEligible = found?.collectionGridEligibleFrom
              ? new Date(
                  Math.max(
                    found.collectionGridEligibleFrom.getTime(),
                    gridEligibleFrom.getTime(),
                  ),
                )
              : gridEligibleFrom;
            await tx.item.upsert({
              where: compound,
              create: {
                userId,
                giftId: gift.id,
                quantity: 1,
                level: config.level,
                isTradeable: false,
                collectionGridEligibleFrom: mergedEligible,
              },
              update: {
                quantity: { increment: 1 },
                collectionGridEligibleFrom: mergedEligible,
              },
            });
          }
        }
        await tx.compensation.delete({ where: { id: row.id } });
      }
    });

    return {
      pack: allGifts.map(({ gift, level }) => this.serializeGift(gift, level)),
      claimedRows: rows.length,
      packsGranted,
    };
  }
}
