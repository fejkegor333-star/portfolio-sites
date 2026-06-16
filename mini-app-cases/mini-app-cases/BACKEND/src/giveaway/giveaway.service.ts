import {
  HttpException,
  HttpStatus,
  Injectable,
  Logger,
  OnModuleInit,
} from '@nestjs/common';
import { PrismaService } from 'src/shared/services/prisma.service';
import {
  GiveawayStatus,
  Level,
  PackType,
  Prisma,
  Rarity,
  SystemSettingsName,
  WinnerChoice,
} from '@prisma/client';
import { prizeCountFromEntries } from './giveaway-thresholds';
import { GetGiveawaysDto } from './dto/get-giveaways.dto';
import { BotService } from 'src/shared/services/bot.service';
import { EnterGiveawayDto } from './dto/enter-giveaway.dto';
import { GiftService } from 'src/gift/gift.service';
import { GetGiveawaysWinnerDto } from './dto/get-giveaways-winner.dto';
import { GiveawaySteps } from './types/steps.types';
import { GetHallOfFameDto } from './dto/get-hall-of-fame.dto';
import {
  daysRemainingInCycle,
  getHallOfFameCycleBoundsByOffset,
  isHallOfFameCycleCurrent,
} from './hall-of-fame-cycle';
import { isGiveawayEntryPausedUtc } from './giveaway-cycle';

@Injectable()
export class GiveawayService implements OnModuleInit {
  private readonly logger = new Logger(GiveawayService.name);
  private steps: number = 30; // Default value

  constructor(
    private readonly prisma: PrismaService,
    private readonly botService: BotService,
    private readonly giftService: GiftService,
  ) {}

  async onModuleInit() {
    await this.loadGiveawaySteps();
    try {
      const r = await this.createMonthlyGiveaways();
      if (r && 'count' in r && r.count > 0) {
        this.logger.log(
          `Bootstrap: ensured monthly giveaways (created ${r.count})`,
        );
      }
    } catch (e) {
      this.logger.error('Bootstrap createMonthlyGiveaways failed:', e);
    }
    try {
      const activated = await this.activatePendingGiveawaysIfDue();
      if (activated > 0) {
        this.logger.log(
          `Bootstrap: activated ${activated} giveaway(s) (PENDING → ACTIVE after startAt)`,
        );
      }
    } catch (e) {
      this.logger.error('Bootstrap activatePendingGiveawaysIfDue failed:', e);
    }
  }

  /**
   * Розыгрыши, созданные до наступления 2-го 00:01 UTC, оставались в PENDING без cron — переводим в ACTIVE.
   */
  async activatePendingGiveawaysIfDue(): Promise<number> {
    const now = new Date();
    const r = await this.prisma.giveaway.updateMany({
      where: {
        status: GiveawayStatus.PENDING,
        startAt: { lte: now },
        endsAt: { gt: now },
      },
      data: { status: GiveawayStatus.ACTIVE },
    });
    return r.count;
  }

  /**
   * Load giveaway steps from database and cache in memory
   */
  async loadGiveawaySteps() {
    try {
      const settings = await this.prisma.systemSettings.findUnique({
        where: { name: SystemSettingsName.GIVEAWAY_STEPS },
      });

      if (settings) {
        this.steps = (settings.value as GiveawaySteps).steps;
        this.logger.log(`Loaded giveaway steps: ${this.steps}`);
      } else {
        // Initialize with default value if not exists
        await this.prisma.systemSettings.create({
          data: {
            name: SystemSettingsName.GIVEAWAY_STEPS,
            value: { steps: 30 },
          },
        });
        this.steps = 30;
        this.logger.log('Initialized giveaway steps with default value: 30');
      }
    } catch (error) {
      this.logger.error(
        'Failed to load giveaway steps, using default (30):',
        error,
      );
      this.steps = 30;
    }
  }

  /**
   * Get current giveaway steps value
   */
  getGiveawaySteps(): number {
    return this.steps;
  }

  async getGiveaways(query: GetGiveawaysDto) {
    try {
      await this.activatePendingGiveawaysIfDue();
      const now = new Date();
      const where: Prisma.GiveawayWhereInput = query.status
        ? { status: query.status }
        : {
            status: {
              in: [GiveawayStatus.ACTIVE, GiveawayStatus.PENDING],
            },
            endsAt: { gt: now },
          };

      const giveaways = await this.prisma.giveaway.findMany({
        where,
        include: {
          gift: {
            select: {
              id: true,
              name: true,
              rarity: true,
              url: true,
            },
          },
          _count: {
            select: {
              entries: true,
            },
          },
        },
        orderBy: {
          startAt: 'asc',
        },
      });

      return giveaways.map((g) => ({
        id: g.id,
        status: g.status,
        startAt: g.startAt,
        endsAt: g.endsAt,
        gift: g.gift,
        entriesCount: g._count.entries,
      }));
    } catch (error) {
      this.logger.error('Failed to get giveaways:', error);
      throw new HttpException(
        'Failed to get giveaways',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  async getGiveawayById(giveawayId: string) {
    try {
      const giveaway = await this.prisma.giveaway.findUnique({
        where: { id: giveawayId },
        include: {
          gift: true,
          winners: true,
          entries: {
            take: 100,
            orderBy: { createdAt: 'desc' },
            include: {
              user: {
                select: { id: true, username: true, photo: true },
              },
            },
          },
          _count: {
            select: {
              entries: true,
            },
          },
        },
      });

      if (!giveaway) {
        throw new HttpException('Giveaway not found', HttpStatus.NOT_FOUND);
      }

      return giveaway;
    } catch (error) {
      if (error instanceof HttpException) throw error;
      this.logger.error('Failed to get giveaway:', error);
      throw new HttpException(
        'Failed to get giveaway',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  /**
   * Enter a user into a giveaway
   */
  async enterGiveaway(userId: string, data: EnterGiveawayDto) {
    try {
      await this.activatePendingGiveawaysIfDue();
      const giveaway = await this.prisma.giveaway.findUnique({
        where: { id: data.giveawayId },
      });

      if (!giveaway) {
        throw new HttpException('Giveaway not found', HttpStatus.NOT_FOUND);
      }

      if (giveaway.status !== GiveawayStatus.ACTIVE) {
        throw new HttpException(
          'Giveaway is not active',
          HttpStatus.BAD_REQUEST,
        );
      }

      if (isGiveawayEntryPausedUtc()) {
        throw new HttpException(
          'Пауза внесения L10: с 1-го числа 00:01 UTC до 2-го числа 00:01 UTC.',
          HttpStatus.BAD_REQUEST,
        );
      }

      if (giveaway.giftId !== data.giftId) {
        throw new HttpException(
          'L10 должна соответствовать подарку этого розыгрыша',
          HttpStatus.BAD_REQUEST,
        );
      }

      const item = await this.prisma.item.findFirst({
        where: { userId: userId, giftId: data.giftId, level: Level.L10 },
        orderBy: {
          isTradeable: 'asc',
        },
        select: {
          id: true,
          level: true,
          isTradeable: true,
          quantity: true,
        },
      });

      if (!item) {
        throw new HttpException(
          'User does not own the required item to enter the giveaway',
          HttpStatus.BAD_REQUEST,
        );
      }

      const entry = await this.prisma.$transaction(async (tx) => {
        if (item.quantity > 1) {
          await tx.item.update({
            where: { id: item.id },
            data: { quantity: item.quantity - 1 },
          });
        } else {
          await tx.item.delete({ where: { id: item.id } });
        }
        return await tx.entry.create({
          data: {
            giveawayId: data.giveawayId,
            userId,
            giftId: data.giftId,
            isTradeable: item.isTradeable,
          },
          include: {
            giveaway: {
              include: {
                gift: true,
              },
            },
          },
        });
      });

      const giftName = entry.giveaway.gift.name.replace(/[<>&]/g, '');
      void this.botService.sendNotifyByUserId(
        userId,
        `\ud83c\udfb0 \u0412\u0430\u0448\u0430 \u043a\u0430\u0440\u0442\u0430 \u00ab${giftName}\u00bb L10 \u0432\u043d\u0435\u0441\u0435\u043d\u0430 \u0432 \u0440\u043e\u0437\u044b\u0433\u0440\u044b\u0448!`,
      );

      return entry;
    } catch (error) {
      if (error instanceof HttpException) throw error;
      this.logger.error('Failed to enter giveaway:', error);
      throw new HttpException(
        'Failed to enter giveaway',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  /**
   * Get user's giveaway entries
   */
  async getUserEntries(userId: string) {
    try {
      const entries = await this.prisma.entry.findMany({
        where: { userId },
        include: {
          giveaway: {
            include: {
              gift: true,
              _count: {
                select: {
                  entries: true,
                },
              },
            },
          },
        },
        orderBy: {
          createdAt: 'desc',
        },
      });

      return entries;
    } catch (error) {
      this.logger.error('Failed to get user entries:', error);
      throw new HttpException(
        'Failed to get user entries',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  async getTopWinners(query: GetGiveawaysWinnerDto) {
    try {
      const where: Prisma.GiveawayWhereInput = {
        status: GiveawayStatus.FINISHED,
      };

      if (query.id) {
        where.id = query.id;
      }

      if (query.rarity) {
        where.gift = {
          rarity: query.rarity,
        };
      }

      const stats = await this.prisma.winner.groupBy({
        by: ['userId'],
        where: {
          giveaway: where,
        },
        _count: {
          userId: true,
        },
        orderBy: {
          _count: {
            userId: 'desc',
          },
        },
      });

      if (stats.length === 0) {
        return [];
      }

      const winnerIds = stats.map((stat) => stat.userId);

      const winnerWhere: Prisma.WinnerWhereInput = {
        giveaway: where,
      };

      const users = await this.prisma.user.findMany({
        where: { id: { in: winnerIds } },
        select: {
          id: true,
          telegramId: true,
          photo: true,
          username: true,
          winnings: {
            where: winnerWhere,
            include: {
              giveaway: {
                include: {
                  gift: {
                    select: {
                      id: true,
                      name: true,
                      rarity: true,
                      url: true,
                    },
                  },
                },
              },
            },
            orderBy: { createdAt: 'desc' },
          },
        },
      });

      const result = stats.map((stat) => {
        const user = users.find((u) => u.id === stat.userId);

        // Count wins by rarity
        const winsByRarity = {
          [Rarity.COMMON]: 0,
          [Rarity.RARE]: 0,
          [Rarity.EPIC]: 0,
          [Rarity.LEGENDARY]: 0,
          [Rarity.MYTHIC]: 0,
        };

        user?.winnings.forEach((winning) => {
          const rarity = winning.giveaway.gift.rarity;
          winsByRarity[rarity]++;
        });

        return {
          user: {
            id: user?.id,
            telegramId: user?.telegramId,
            photo: user?.photo,
            username: user?.username,
          },
          totalWins: stat._count.userId,
          winsByRarity,
          winnings: user?.winnings ?? [],
        };
      });

      return result;
    } catch (error) {
      this.logger.error('Failed to fetch winners:', error);
      throw new HttpException(
        'Failed to fetch winners',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  async getHallOfFame(query: GetHallOfFameDto) {
    try {
      const limit = query.limit || 20;
      const latest = await this.prisma.giveaway.findMany({
        where: {
          status: GiveawayStatus.FINISHED,
        },
        orderBy: {
          endsAt: 'desc',
        },
        take: limit,
        select: {
          id: true,
        },
      });

      if (latest.length === 0) {
        return [];
      }

      const giveawayIds = latest.map((g) => g.id);

      const winners = await this.prisma.winner.findMany({
        where: {
          giveawayId: {
            in: giveawayIds,
          },
        },
        include: {
          user: {
            select: {
              username: true,
              photo: true,
            },
          },
          giveaway: {
            include: {
              gift: {
                select: {
                  name: true,
                  rarity: true,
                  url: true,
                },
              },
            },
          },
        },
        orderBy: {
          createdAt: 'desc',
        },
      });

      const result = winners.map((winner) => ({
        username: winner.user.username,
        photo: winner.user.photo,
        gift: {
          name: winner.giveaway.gift.name,
          rarity: winner.giveaway.gift.rarity,
          url: winner.giveaway.gift.url,
        },
      }));

      return result;
    } catch (error) {
      this.logger.error('Failed to fetch hall of fame:', error);
      throw new HttpException(
        'Failed to fetch hall of fame',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  /**
   * Зал славы: фиксированные полугодия UTC (6 мес).
   * В категории победитель — макс. выигрышей в редкости; при равенстве — макс. всего выигрышей за цикл.
   */
  async getHallOfFameSeasonal(cycleOffset: number) {
    try {
      const now = new Date();
      const bounds = getHallOfFameCycleBoundsByOffset(cycleOffset, now);
      const { cycleStart, cycleEndExclusive, label } = bounds;

      const winners = await this.prisma.winner.findMany({
        where: {
          createdAt: {
            gte: cycleStart,
            lt: cycleEndExclusive,
          },
          giveaway: { status: GiveawayStatus.FINISHED },
        },
        include: {
          user: {
            select: { id: true, username: true, photo: true, telegramId: true },
          },
          giveaway: {
            include: {
              gift: {
                select: { id: true, name: true, rarity: true, url: true },
              },
            },
          },
        },
        orderBy: { createdAt: 'asc' },
      });

      type WinRow = {
        wonAt: Date;
        gift: { id: string; name: string; rarity: Rarity; url: string };
      };

      type UserAgg = {
        userId: string;
        username: string | null;
        photo: string | null;
        totalWins: number;
        winsByRarity: Record<Rarity, number>;
        winsDetail: Record<Rarity, WinRow[]>;
      };

      const users = new Map<string, UserAgg>();

      const emptyRarity = (): Record<Rarity, number> => ({
        [Rarity.COMMON]: 0,
        [Rarity.RARE]: 0,
        [Rarity.EPIC]: 0,
        [Rarity.LEGENDARY]: 0,
        [Rarity.MYTHIC]: 0,
      });

      for (const w of winners) {
        const uid = w.userId;
        const rarity = w.giveaway.gift.rarity;
        const row: WinRow = {
          wonAt: w.createdAt,
          gift: {
            id: w.giveaway.gift.id,
            name: w.giveaway.gift.name,
            rarity: w.giveaway.gift.rarity,
            url: w.giveaway.gift.url,
          },
        };

        let u = users.get(uid);
        if (!u) {
          u = {
            userId: uid,
            username: w.user.username,
            photo: w.user.photo,
            totalWins: 0,
            winsByRarity: emptyRarity(),
            winsDetail: {
              [Rarity.COMMON]: [],
              [Rarity.RARE]: [],
              [Rarity.EPIC]: [],
              [Rarity.LEGENDARY]: [],
              [Rarity.MYTHIC]: [],
            },
          };
          users.set(uid, u);
        }
        u.totalWins += 1;
        u.winsByRarity[rarity] += 1;
        u.winsDetail[rarity].push(row);
        u.username = w.user.username ?? u.username;
        u.photo = w.user.photo ?? u.photo;
      }

      const userTotals = [...users.values()]
        .map((u) => ({
          userId: u.userId,
          username: u.username,
          photo: u.photo,
          totalWins: u.totalWins,
          winsByRarity: u.winsByRarity,
        }))
        .sort((a, b) => {
          if (b.totalWins !== a.totalWins) return b.totalWins - a.totalWins;
          return a.userId.localeCompare(b.userId);
        });

      const rarities: Rarity[] = [
        Rarity.COMMON,
        Rarity.RARE,
        Rarity.EPIC,
        Rarity.LEGENDARY,
        Rarity.MYTHIC,
      ];

      const categories = rarities.map((rarity) => {
        const participants = [...users.values()].filter(
          (u) => u.winsByRarity[rarity] > 0,
        );
        if (participants.length === 0) {
          return { rarity, highlighted: false, winner: null, rankings: [] };
        }

        participants.sort((a, b) => {
          const wa = a.winsByRarity[rarity];
          const wb = b.winsByRarity[rarity];
          if (wb !== wa) return wb - wa;
          if (b.totalWins !== a.totalWins) return b.totalWins - a.totalWins;
          return a.userId.localeCompare(b.userId);
        });

        const rankings = participants.map((u, idx) => {
          const detail = [...u.winsDetail[rarity]].sort(
            (x, y) => y.wonAt.getTime() - x.wonAt.getTime(),
          );
          const latest = detail[0];
          return {
            userId: u.userId,
            username: u.username,
            photo: u.photo,
            winsInCategory: u.winsByRarity[rarity],
            totalWinsInCycle: u.totalWins,
            isCategoryLeader: idx === 0,
            winnings: detail.map((d) => ({
              wonAt: d.wonAt.toISOString(),
              gift: d.gift,
            })),
            gift: latest.gift,
          };
        });

        const top = rankings[0];
        return {
          rarity,
          highlighted: true,
          winner: {
            userId: top.userId,
            username: top.username,
            photo: top.photo,
            wins: top.winsInCategory,
            gift: top.gift,
          },
          rankings,
        };
      });

      const ledger = winners
        .map((w) => ({
          userId: w.userId,
          username: w.user.username,
          photo: w.user.photo,
          wonAt: w.createdAt.toISOString(),
          rarity: w.giveaway.gift.rarity,
          gift: {
            id: w.giveaway.gift.id,
            name: w.giveaway.gift.name,
            rarity: w.giveaway.gift.rarity,
            url: w.giveaway.gift.url,
          },
        }))
        .sort((a, b) => b.wonAt.localeCompare(a.wonAt));

      const isCurrent = isHallOfFameCycleCurrent(bounds, now);

      return {
        cycleLabel: label,
        cycleStart: cycleStart.toISOString(),
        cycleEndExclusive: cycleEndExclusive.toISOString(),
        isCurrentCycle: isCurrent,
        daysRemaining: isCurrent ? daysRemainingInCycle(bounds, now) : 0,
        /** @deprecated оставлено для совместимости со старыми клиентами */
        periodMonths: 6,
        periodStart: cycleStart.toISOString(),
        categories,
        userTotals,
        ledger,
      };
    } catch (error) {
      this.logger.error('Failed to fetch seasonal hall of fame:', error);
      throw new HttpException(
        'Failed to fetch hall of fame',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  /**
   * Create monthly giveaways for all 20 gifts
   * Called by cron on the 2nd of each month at 00:01 UTC
   */
  async createMonthlyGiveaways() {
    try {
      this.logger.log('Creating monthly giveaways...');

      // Get all gifts
      const gifts = await this.giftService.getAllGifts();

      if (gifts.length === 0) {
        this.logger.warn('No gifts found for giveaways');
        return { count: 0 };
      }

      if (gifts.length !== 20) {
        this.logger.warn(
          `Expected 20 gifts for monthly giveaways, found ${gifts.length}`,
        );
      }

      // Calculate start and end dates
      const now = new Date();
      const startAt = new Date(
        Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 2, 0, 1, 0, 0),
      );

      // End on the 1st of next month at 00:01 UTC
      const endsAt = new Date(
        Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 1, 0, 1, 0, 0),
      );

      const existing = await this.prisma.giveaway.findMany({
        where: { startAt },
        select: { giftId: true },
      });
      const have = new Set(existing.map((e) => e.giftId));
      const toCreate = gifts.filter((g) => !have.has(g.id));
      if (toCreate.length === 0) {
        this.logger.log(
          'Monthly giveaways for this startAt already exist, skipping',
        );
        return { count: 0 };
      }

      /** До наступления 2-го 00:01 UTC — PENDING (как при ручном create), иначе сразу ACTIVE */
      const cycleStatus =
        startAt.getTime() > now.getTime()
          ? GiveawayStatus.PENDING
          : GiveawayStatus.ACTIVE;

      const giveaways = await this.prisma.giveaway.createMany({
        data: toCreate.map((gift) => ({
          giftId: gift.id,
          status: cycleStatus,
          startAt,
          endsAt,
        })),
      });

      this.logger.log(`Created ${giveaways.count} monthly giveaways`);

      return giveaways;
    } catch (error) {
      this.logger.error('Failed to create monthly giveaways:', error);
      throw error;
    }
  }

  /**
   * Finish all active giveaways and select winners
   * Called by cron on the 1st of each month at 00:01 UTC
   */
  async finishMonthlyGiveaways() {
    try {
      this.logger.log('Finishing monthly giveaways...');

      const giveaways = await this.prisma.giveaway.findMany({
        where: {
          status: GiveawayStatus.ACTIVE,
        },
        select: {
          id: true,
        },
      });

      for (const giveaway of giveaways) {
        await this.finishGiveaway(giveaway.id);
      }
    } catch (error) {
      this.logger.error('Failed to finish monthly giveaways:', error);
      throw error;
    }
  }

  async finishGiveaway(giveawayId: string) {
    try {
      const {
        winners,
        entries,
        finalStatus,
        giftName,
        entryCount,
        prizeSlots,
        winningEntryIds,
      } = await this.prisma.$transaction(
        async (tx) => {
          const giveaway = await tx.giveaway.findUnique({
            where: { id: giveawayId },
            select: {
              status: true,
              gift: {
                select: { id: true, name: true, rarity: true },
              },
              entries: {
                select: {
                  id: true,
                  user: {
                    select: { id: true, telegramId: true },
                  },
                  giftId: true,
                  isTradeable: true,
                  gift: {
                    select: { rarity: true },
                  },
                },
              },
            },
          });

          if (!giveaway || giveaway.status !== GiveawayStatus.ACTIVE) {
            throw new HttpException('Giveaway not found', HttpStatus.NOT_FOUND);
          }

          if (giveaway.entries.length < this.steps) {
            for (const entry of giveaway.entries) {
              await tx.item.upsert({
                where: {
                  userId_giftId_level_isTradeable: {
                    userId: entry.user.id,
                    giftId: entry.giftId,
                    level: Level.L10,
                    isTradeable: entry.isTradeable,
                  },
                },
                update: { quantity: { increment: 1 } },
                create: {
                  userId: entry.user.id,
                  giftId: entry.giftId,
                  level: Level.L10,
                  isTradeable: entry.isTradeable,
                  quantity: 1,
                },
              });
            }
            await tx.giveaway.update({
              where: { id: giveawayId },
              data: {
                status: GiveawayStatus.CANCELLED,
              },
            });
            return {
              winners: [],
              entries: giveaway.entries,
              winningEntryIds: [] as string[],
              finalStatus: GiveawayStatus.CANCELLED,
              giftName: giveaway.gift.name,
              entryCount: giveaway.entries.length,
              prizeSlots: 0,
            };
          } else {
            const numberOfWinners = prizeCountFromEntries(
              giveaway.entries.length,
              this.steps,
            );
            const selectedWinners = this.pickUniqueWinnerEntries(
              giveaway.entries,
              numberOfWinners,
            );

            const winners = await Promise.all(
              selectedWinners.map((winner) =>
                tx.winner.create({
                  data: {
                    giveawayId,
                    userId: winner.user.id,
                    choice: WinnerChoice.PENDING,
                    isFinished: false,
                  },
                  select: {
                    id: true,
                    user: {
                      select: {
                        id: true,
                        telegramId: true,
                      },
                    },
                    giveaway: {
                      select: {
                        gift: {
                          select: {
                            name: true,
                            rarity: true,
                          },
                        },
                      },
                    },
                  },
                }),
              ),
            );

            await tx.giveaway.update({
              where: { id: giveawayId },
              data: {
                status: GiveawayStatus.FINISHED,
              },
            });

            return {
              winners: winners,
              entries: giveaway.entries,
              winningEntryIds: selectedWinners.map((e) => e.id),
              finalStatus: GiveawayStatus.FINISHED,
              giftName: giveaway.gift.name,
              entryCount: giveaway.entries.length,
              prizeSlots: numberOfWinners,
            };
          }
        },
      );

      this.logger.log(
        `Giveaway draw id=${giveawayId} gift=${giftName} status=${finalStatus} entries=${entryCount} prizeSlots=${prizeSlots} winnerUserIds=${winners.map((w) => w.user.id).join(',')}`,
      );

      // Send notifications to winners
      for (const winner of winners) {
        this.logger.log(
          `Notifying winner ${winner.user.telegramId} for giveaway ${giveawayId}`,
        );
        await this.botService.sendWinnerNotification(
          winner.user.telegramId,
          winner.id,
          winner.giveaway.gift.name,
          winner.giveaway.gift.rarity,
        );
      }

      // Compensation packs: за каждую внесённую L10, кроме билетов, выбранных как призы (ТЗ §9)
      if (finalStatus === GiveawayStatus.FINISHED) {
        const winningTickets = new Set(winningEntryIds);
        for (const entry of entries) {
          if (winningTickets.has(entry.id)) continue;
          try {
            const { packType, amount } = this.getCompensationByRarity(
              entry.gift.rarity,
            );
            await this.giveCompensation(entry.user.id, packType, amount);
            this.logger.log(
              `Gave compensation to user ${entry.user.id}: ${amount}x ${packType} (based on ${entry.gift.rarity} gift)`,
            );
          } catch (error) {
            this.logger.error(
              `Failed to give compensation to user ${entry.user.id}:`,
              error,
            );
          }
        }
      }

      this.logger.log(`Finished giveaway ${giveawayId}`);
    } catch (error) {
      this.logger.error('Failed to finish giveaway:', error);
      throw error;
    }
  }

  /**
   * Get compensation pack type and amount based on gift rarity
   */
  private getCompensationByRarity(rarity: Rarity): {
    packType: PackType;
    amount: number;
  } {
    const map = {
      [Rarity.COMMON]: { packType: PackType.COMMON_PACK, amount: 3 },
      [Rarity.RARE]: { packType: PackType.RARE_PACK, amount: 4 },
      [Rarity.EPIC]: { packType: PackType.EPIC_PACK, amount: 6 },
      [Rarity.LEGENDARY]: { packType: PackType.LEGENDARY_PACK, amount: 3 },
      [Rarity.MYTHIC]: { packType: PackType.LEGENDARY_PACK, amount: 12 },
    };

    return map[rarity];
  }

  async giveCompensation(userId: string, packType: PackType, amount: number) {
    try {
      await this.prisma.compensation.create({
        data: {
          userId: userId,
          type: packType,
          amount: amount,
        },
      });
    } catch (error) {
      this.logger.error('Failed to give compensation:', error);
      throw new HttpException(
        'Failed to give compensation',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  private getRandomItems<T>(arr: T[], n: number): T[] {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy.slice(0, n);
  }

  /** Не более одного выигрыша на пользователя в одном розыгрыше (ТЗ §7). */
  private pickUniqueWinnerEntries<
    T extends { user: { id: string } },
  >(entries: T[], n: number): T[] {
    const shuffled = this.getRandomItems(entries, entries.length);
    const out: T[] = [];
    const seen = new Set<string>();
    for (const e of shuffled) {
      if (out.length >= n) break;
      if (seen.has(e.user.id)) continue;
      seen.add(e.user.id);
      out.push(e);
    }
    return out;
  }

  /**
   * Админ: создать розыгрыш вручную.
   * Если startAt в будущем — статус PENDING, иначе ACTIVE.
   */
  async createGiveaway(giftId: string, startAt?: Date, endsAt?: Date) {
    try {
      const gift = await this.prisma.gift.findUnique({
        where: { id: giftId },
      });

      if (!gift) {
        throw new HttpException('Gift not found', HttpStatus.NOT_FOUND);
      }

      const now = new Date();
      const start = startAt ?? now;
      const end =
        endsAt ?? new Date(start.getTime() + 30 * 24 * 60 * 60 * 1000);

      if (end.getTime() <= start.getTime()) {
        throw new HttpException(
          'endsAt must be after startAt',
          HttpStatus.BAD_REQUEST,
        );
      }

      const status =
        start.getTime() > now.getTime()
          ? GiveawayStatus.PENDING
          : GiveawayStatus.ACTIVE;

      const giveaway = await this.prisma.giveaway.create({
        data: {
          giftId,
          status,
          startAt: start,
          endsAt: end,
        },
        include: {
          gift: {
            select: { id: true, name: true, rarity: true, url: true },
          },
        },
      });

      this.logger.log(
        `Admin created giveaway ${giveaway.id} gift=${giftId} status=${status}`,
      );

      return giveaway;
    } catch (error) {
      if (error instanceof HttpException) throw error;
      this.logger.error('Failed to create giveaway:', error);
      throw new HttpException(
        'Failed to create giveaway',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  /**
   * Админ: удалить розыгрыш (только черновик / отменённый / активный без участников).
   */
  async deleteGiveaway(giveawayId: string) {
    try {
      const g = await this.prisma.giveaway.findUnique({
        where: { id: giveawayId },
        select: {
          status: true,
          _count: { select: { entries: true, winners: true } },
        },
      });

      if (!g) {
        throw new HttpException('Giveaway not found', HttpStatus.NOT_FOUND);
      }

      if (g.status === GiveawayStatus.FINISHED) {
        throw new HttpException(
          'Cannot delete a finished giveaway',
          HttpStatus.BAD_REQUEST,
        );
      }

      if (
        g.status === GiveawayStatus.ACTIVE &&
        (g._count.entries > 0 || g._count.winners > 0)
      ) {
        throw new HttpException(
          'Cannot delete an active giveaway that already has entries or winners. Cancel or finish it first.',
          HttpStatus.BAD_REQUEST,
        );
      }

      await this.prisma.giveaway.delete({
        where: { id: giveawayId },
      });

      this.logger.log(`Admin deleted giveaway ${giveawayId}`);

      return { success: true, id: giveawayId };
    } catch (error) {
      if (error instanceof HttpException) throw error;
      this.logger.error('Failed to delete giveaway:', error);
      throw new HttpException(
        'Failed to delete giveaway',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  /** Админ: вручную добавить победителя (у пользователя должен быть билет). */
  async addManualWinner(giveawayId: string, userId: string) {
    const giveaway = await this.prisma.giveaway.findUnique({
      where: { id: giveawayId },
      include: {
        gift: { select: { name: true, rarity: true } },
        entries: {
          where: { userId },
          select: { id: true },
          take: 1,
        },
      },
    });
    if (!giveaway) {
      throw new HttpException('Giveaway not found', HttpStatus.NOT_FOUND);
    }
    if (giveaway.status === GiveawayStatus.CANCELLED) {
      throw new HttpException('Розыгрыш отменён', HttpStatus.BAD_REQUEST);
    }
    if (giveaway.entries.length === 0) {
      throw new HttpException(
        'У пользователя нет билета в этом розыгрыше',
        HttpStatus.BAD_REQUEST,
      );
    }
    const dup = await this.prisma.winner.findFirst({
      where: { giveawayId, userId },
    });
    if (dup) {
      throw new HttpException(
        'Пользователь уже в списке победителей',
        HttpStatus.BAD_REQUEST,
      );
    }
    const w = await this.prisma.winner.create({
      data: {
        giveawayId,
        userId,
        choice: WinnerChoice.PENDING,
        isFinished: false,
      },
      include: {
        user: { select: { telegramId: true } },
      },
    });
    try {
      await this.botService.sendWinnerNotification(
        w.user.telegramId,
        w.id,
        giveaway.gift.name,
        giveaway.gift.rarity,
      );
    } catch (e) {
      this.logger.warn('sendWinnerNotification failed for manual winner', e);
    }
    return { success: true, winnerId: w.id };
  }
}
