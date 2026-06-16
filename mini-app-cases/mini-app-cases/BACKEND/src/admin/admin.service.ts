import { HttpException, HttpStatus, Injectable, Logger } from '@nestjs/common';
import { PrismaService } from 'src/shared/services/prisma.service';
import { ReferralService } from 'src/shared/services/referral.service';
import { UpdateReferralSettingsDto } from './dto/update-referral-settings.dto';
import { UpdateGiveawayDto } from './dto/update-giveaway.dto';
import { ToggleGiveawayDto } from './dto/toggle-giveaway.dto';
import { UpdateGiveawayStepsDto } from './dto/update-giveaway-steps.dto';
import {
  AuctionStatus,
  GiveawayStatus,
  Level,
  MarketListingStatus,
  PackType,
  PaymentProviderKey,
  PaymentStatus,
  PayoutStatus,
  Prisma,
  ReferralSettingsName,
  Role,
  SystemSettingsName,
  ValueType,
} from '@prisma/client';
import { PaymentReloadCoordinator } from 'src/payment/payment-reload.coordinator';
import { PaymentCredentialsService } from 'src/shared/services/payment-credentials.service';
import { UpdatePaymentProviderDto } from './dto/update-payment-provider.dto';
import {
  collectionPrizeCycleKeyUtc,
  nextCraftTableResetUtc,
} from 'src/collection/collection-cycle';
import { GiveawayService } from 'src/giveaway/giveaway.service';
import { GiveawaySteps } from 'src/giveaway/types/steps.types';
import { CollectionService } from 'src/collection/collection.service';
import { isVisible } from 'src/collection/types/is-visible.types';

@Injectable()
export class AdminService {
  private readonly logger = new Logger(AdminService.name);
  constructor(
    private prisma: PrismaService,
    private referralService: ReferralService,
    private giveawayService: GiveawayService,
    private collectionService: CollectionService,
    private readonly paymentReload: PaymentReloadCoordinator,
  ) {}
  async getWinnersChoices() {
    try {
      const winners = await this.prisma.winner.findMany({
        where: { isFinished: false },
        include: {
          user: {
            select: {
              id: true,
              telegramId: true,
              username: true,
            },
          },
          giveaway: {
            include: {
              gift: {
                select: {
                  id: true,
                  name: true,
                  rarity: true,
                },
              },
            },
          },
        },
        orderBy: {
          createdAt: 'desc',
        },
      });

      return winners;
    } catch (error) {
      this.logger.error('Failed to fetch winners for admin:', error);
      throw new HttpException(
        'Failed to fetch winners for admin',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  async getReferralSettings() {
    try {
      return this.referralService.getAllSettings();
    } catch (error) {
      this.logger.error('Failed to fetch referral settings:', error);
      throw new HttpException(
        'Failed to fetch referral settings',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  async updateReferralSettings(data: UpdateReferralSettingsDto) {
    try {
      const updated = await this.prisma.referralSettings.upsert({
        where: { name: data.name },
        update: {
          type: data.type,
          value: data.value,
        },
        create: {
          name: data.name,
          type: data.type,
          value: data.value,
        },
      });

      // Reload settings in ReferralService
      await this.referralService.loadSettings();

      this.logger.log(
        `Referral setting updated: ${data.name} = ${data.value} (${data.type})`,
      );

      return updated;
    } catch (error) {
      this.logger.error('Failed to update referral settings:', error);
      throw new HttpException(
        'Failed to update referral settings',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  async getAllGiveaways() {
    try {
      const giveaways = await this.prisma.giveaway.findMany({
        include: {
          gift: {
            select: {
              id: true,
              name: true,
              rarity: true,
              url: true,
            },
          },
          winners: {
            select: {
              id: true,
              userId: true,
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

      return giveaways;
    } catch (error) {
      this.logger.error('Failed to get all giveaways:', error);
      throw new HttpException(
        'Failed to get all giveaways',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  async updateGiveaway(giveawayId: string, data: UpdateGiveawayDto) {
    try {
      const giveaway = await this.prisma.giveaway.findUnique({
        where: { id: giveawayId },
      });

      if (!giveaway) {
        throw new HttpException('Giveaway not found', HttpStatus.NOT_FOUND);
      }

      const updateData: any = {};

      if (data.startAt) {
        updateData.startAt = new Date(data.startAt);
      }

      if (data.endsAt) {
        updateData.endsAt = new Date(data.endsAt);
      }

      if (data.status) {
        updateData.status = data.status;
      }

      const updated = await this.prisma.giveaway.update({
        where: { id: giveawayId },
        data: updateData,
        include: {
          gift: true,
        },
      });

      this.logger.log(`Giveaway ${giveawayId} updated`);

      return updated;
    } catch (error) {
      if (error instanceof HttpException) throw error;
      this.logger.error('Failed to update giveaway:', error);
      throw new HttpException(
        'Failed to update giveaway',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  async toggleGiveaway(giveawayId: string, data: ToggleGiveawayDto) {
    try {
      const giveaway = await this.prisma.giveaway.findUnique({
        where: { id: giveawayId },
      });

      if (!giveaway) {
        throw new HttpException('Giveaway not found', HttpStatus.NOT_FOUND);
      }

      const newStatus = data.active
        ? GiveawayStatus.ACTIVE
        : GiveawayStatus.CANCELLED;

      const updated = await this.prisma.giveaway.update({
        where: { id: giveawayId },
        data: { status: newStatus },
        include: {
          gift: true,
        },
      });

      this.logger.log(`Giveaway ${giveawayId} toggled to ${newStatus}`);

      return updated;
    } catch (error) {
      if (error instanceof HttpException) throw error;
      this.logger.error('Failed to toggle giveaway:', error);
      throw new HttpException(
        'Failed to toggle giveaway',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  async getGiveawaySteps() {
    try {
      const settings = await this.prisma.systemSettings.findUnique({
        where: { name: SystemSettingsName.GIVEAWAY_STEPS },
      });

      if (settings) {
        return settings.value as GiveawaySteps;
      }

      return { steps: 30 }; // Default value
    } catch (error) {
      this.logger.error('Failed to get giveaway steps:', error);
      throw new HttpException(
        'Failed to get giveaway steps',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  async updateGiveawaySteps(data: UpdateGiveawayStepsDto) {
    try {
      const updated = await this.prisma.systemSettings.upsert({
        where: { name: SystemSettingsName.GIVEAWAY_STEPS },
        update: {
          value: { steps: data.steps },
        },
        create: {
          name: SystemSettingsName.GIVEAWAY_STEPS,
          value: { steps: data.steps },
        },
      });

      await this.giveawayService.loadGiveawaySteps();

      this.logger.log(`Giveaway steps updated to: ${data.steps}`);

      return updated.value as GiveawaySteps;
    } catch (error) {
      this.logger.error('Failed to update giveaway steps:', error);
      throw new HttpException(
        'Failed to update giveaway steps',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  async getCollectionVisible() {
    try {
      const settings = await this.prisma.systemSettings.findUnique({
        where: { name: SystemSettingsName.COLLECTION_VISIBLE },
      });

      if (settings) {
        return settings.value as isVisible;
      }

      return { isVisible: true }; // Default value
    } catch (error) {
      this.logger.error('Failed to get collection visibility:', error);
      throw new HttpException(
        'Failed to get collection visibility',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  async toggleCollectionVisible(isVisible: boolean) {
    try {
      const updated = await this.prisma.systemSettings.upsert({
        where: { name: SystemSettingsName.COLLECTION_VISIBLE },
        update: {
          value: { isVisible },
        },
        create: {
          name: SystemSettingsName.COLLECTION_VISIBLE,
          value: { isVisible },
        },
      });

      await this.collectionService.reloadCollectionVisibility();

      this.logger.log(`Collection visibility updated to: ${isVisible}`);

      return updated.value as isVisible;
    } catch (error) {
      this.logger.error('Failed to update collection visibility:', error);
      throw new HttpException(
        'Failed to update collection visibility',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  async archiveUserItems(userId: string) {
    try {
      // Verify user exists
      const user = await this.prisma.user.findUnique({
        where: { id: userId },
        select: { id: true, telegramId: true },
      });

      if (!user) {
        throw new HttpException('User not found', HttpStatus.NOT_FOUND);
      }

      let archivedCount = 0;
      let deletedCount = 0;

      await this.prisma.$transaction(async (tx) => {
        // Get all items for this specific user
        const items = await tx.item.findMany({
          where: { userId },
        });

        this.logger.log(
          `Found ${items.length} items to archive for user ${userId}`,
        );

        if (items.length > 0) {
          // Copy all items to History table
          await tx.history.createMany({
            data: items.map((item) => ({
              userId: item.userId,
              giftId: item.giftId,
              level: item.level,
              quantity: item.quantity,
              isTradeable: item.isTradeable,
              itemCreatedAt: item.createdAt,
              itemUpdatedAt: item.updatedAt,
            })),
          });

          archivedCount = items.length;
          this.logger.log(
            `Archived ${archivedCount} items to history for user ${userId}`,
          );

          // Delete all items for this user
          const result = await tx.item.deleteMany({
            where: { userId },
          });

          deletedCount = result.count;
          this.logger.log(
            `Deleted ${deletedCount} items from inventory for user ${userId}`,
          );
        }
      });

      return {
        success: true,
        userId,
        telegramId: user.telegramId,
        archivedCount,
        deletedCount,
        message: `Successfully archived ${archivedCount} items for user ${user.telegramId}`,
      };
    } catch (error) {
      if (error instanceof HttpException) throw error;
      this.logger.error('Failed to archive user items:', error);
      throw new HttpException(
        'Failed to archive user items',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  async archiveAllUsersItems() {
    try {
      let archivedCount = 0;
      let deletedCount = 0;

      await this.prisma.$transaction(async (tx) => {
        // Get all items from the Item table
        const items = await tx.item.findMany();

        this.logger.log(`Found ${items.length} items to archive`);

        if (items.length > 0) {
          // Copy all items to History table
          await tx.history.createMany({
            data: items.map((item) => ({
              userId: item.userId,
              giftId: item.giftId,
              level: item.level,
              quantity: item.quantity,
              isTradeable: item.isTradeable,
              itemCreatedAt: item.createdAt,
              itemUpdatedAt: item.updatedAt,
            })),
          });

          archivedCount = items.length;
          this.logger.log(`Archived ${archivedCount} items to history`);

          // Delete all items from the Item table
          const result = await tx.item.deleteMany();
          deletedCount = result.count;
          this.logger.log(`Deleted ${deletedCount} items from inventory`);
        }
      });

      return {
        success: true,
        archivedCount,
        deletedCount,
        message: `Successfully archived all items from ${archivedCount} users`,
      };
    } catch (error) {
      this.logger.error('Failed to archive all users items:', error);
      throw new HttpException(
        'Failed to archive all users items',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  async toggleUserBan(
    userId: string,
    isBanned: boolean,
    bannedUntilIso?: string,
  ) {
    try {
      const user = await this.prisma.user.findUnique({
        where: { id: userId },
        select: {
          id: true,
          telegramId: true,
          isBanned: true,
          role: true,
        },
      });

      if (!user) {
        throw new HttpException('User not found', HttpStatus.NOT_FOUND);
      }

      if (user.role === 'ADMIN') {
        throw new HttpException(
          'Cannot ban admin users',
          HttpStatus.BAD_REQUEST,
        );
      }

      let bannedUntil: Date | null = null;
      if (isBanned && bannedUntilIso?.trim()) {
        bannedUntil = new Date(bannedUntilIso.trim());
        if (Number.isNaN(bannedUntil.getTime())) {
          throw new HttpException(
            'Некорректная дата bannedUntil',
            HttpStatus.BAD_REQUEST,
          );
        }
        if (bannedUntil <= new Date()) {
          throw new HttpException(
            'bannedUntil должен быть в будущем',
            HttpStatus.BAD_REQUEST,
          );
        }
      }

      const updatedUser = await this.prisma.user.update({
        where: { id: userId },
        data: isBanned
          ? { isBanned: true, bannedUntil }
          : { isBanned: false, bannedUntil: null },
        select: {
          id: true,
          telegramId: true,
          isBanned: true,
          bannedUntil: true,
          role: true,
        },
      });

      this.logger.log(
        `User ${updatedUser.telegramId} ${isBanned ? 'banned' : 'unbanned'}`,
      );

      return {
        success: true,
        user: {
          ...updatedUser,
          bannedUntil: updatedUser.bannedUntil?.toISOString() ?? null,
        },
        message: `User ${updatedUser.telegramId} ${isBanned ? 'banned' : 'unbanned'} successfully`,
      };
    } catch (error) {
      if (error instanceof HttpException) throw error;
      this.logger.error('Failed to toggle user ban:', error);
      throw new HttpException(
        'Failed to toggle user ban',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  async deleteUser(userId: string) {
    try {
      // Verify user exists
      const user = await this.prisma.user.findUnique({
        where: { id: userId },
        select: {
          id: true,
          telegramId: true,
          role: true,
        },
      });

      if (!user) {
        throw new HttpException('User not found', HttpStatus.NOT_FOUND);
      }

      // Prevent deleting admin users
      if (user.role === 'ADMIN') {
        throw new HttpException(
          'Cannot delete admin users',
          HttpStatus.BAD_REQUEST,
        );
      }

      // Delete user (cascade will handle related records)
      await this.prisma.user.delete({
        where: { id: userId },
      });

      this.logger.log(`User ${user.telegramId} deleted successfully`);

      return {
        success: true,
        deletedUserId: userId,
        telegramId: user.telegramId,
        message: `User ${user.telegramId} deleted successfully`,
      };
    } catch (error) {
      if (error instanceof HttpException) throw error;
      this.logger.error('Failed to delete user:', error);
      throw new HttpException(
        'Failed to delete user',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  async updateUserBalance(userId: string, balance: number) {
    try {
      // Verify user exists
      const user = await this.prisma.user.findUnique({
        where: { id: userId },
        select: {
          id: true,
          telegramId: true,
          balance: true,
        },
      });

      if (!user) {
        throw new HttpException('User not found', HttpStatus.NOT_FOUND);
      }

      const oldBalance = user.balance;

      // Update user balance
      const updatedUser = await this.prisma.user.update({
        where: { id: userId },
        data: { balance },
        select: {
          id: true,
          telegramId: true,
          balance: true,
        },
      });

      this.logger.log(
        `User ${updatedUser.telegramId} balance updated from ${oldBalance} to ${balance}`,
      );

      return {
        success: true,
        user: updatedUser,
        oldBalance: oldBalance.toString(),
        newBalance: updatedUser.balance.toString(),
        message: `User ${updatedUser.telegramId} balance updated successfully`,
      };
    } catch (error) {
      if (error instanceof HttpException) throw error;
      this.logger.error('Failed to update user balance:', error);
      throw new HttpException(
        'Failed to update user balance',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  async resetAllBalances() {
    try {
      // Reset all users' balances to 0
      const result = await this.prisma.user.updateMany({
        data: { balance: 0 },
      });

      this.logger.log(`Reset balances for ${result.count} users to 0`);

      return {
        success: true,
        affectedUsers: result.count,
        message: `Successfully reset balances for ${result.count} users`,
      };
    } catch (error) {
      this.logger.error('Failed to reset all balances:', error);
      throw new HttpException(
        'Failed to reset all balances',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  async getUserDetail(userId: string) {
    try {
      const user = await this.prisma.user.findUnique({
        where: { id: userId },
        select: {
          id: true,
          telegramId: true,
          username: true,
          role: true,
          balance: true,
          isBanned: true,
          bannedUntil: true,
          referredBy: true,
          cryptoWallet: true,
          tonWalletAddress: true,
          lastCompletedDepositAt: true,
          createdAt: true,
          updatedAt: true,
          email: { select: { email: true, isVerified: true } },
        },
      });

      if (!user) {
        throw new HttpException('User not found', HttpStatus.NOT_FOUND);
      }

      const [referrer, directReferrals, payments, payouts, referralLinks, invAgg] =
        await Promise.all([
          user.referredBy
            ? this.prisma.user.findUnique({
                where: { id: user.referredBy },
                select: {
                  id: true,
                  telegramId: true,
                  username: true,
                },
              })
            : Promise.resolve(null),
          this.prisma.user.findMany({
            where: { referredBy: userId },
            select: { id: true },
          }),
          this.prisma.payment.findMany({
            where: { userId },
            orderBy: { createdAt: 'desc' },
            take: 100,
          }),
          this.prisma.payout.findMany({
            where: { userId },
            orderBy: { createdAt: 'desc' },
            take: 100,
          }),
          this.prisma.referralLink.findMany({
            where: { userId },
            orderBy: { createdAt: 'asc' },
          }),
          this.prisma.item.aggregate({
            where: { userId },
            _sum: { quantity: true },
          }),
        ]);

      const directIds = directReferrals.map((r) => r.id);
      const level2Count =
        directIds.length === 0
          ? 0
          : await this.prisma.user.count({
              where: { referredBy: { in: directIds } },
            });

      return {
        user: {
          ...user,
          balance: user.balance.toString(),
          bannedUntil: user.bannedUntil?.toISOString() ?? null,
        },
        referrer,
        referralMetrics: {
          directCount: directIds.length,
          level2ReferralsCount: level2Count,
        },
        referralLinks,
        inventoryTotalCards: invAgg._sum.quantity ?? 0,
        deposits: payments.map((p) => ({
          id: p.id,
          amount: p.amount.toString(),
          provider: p.provider,
          status: p.status,
          externalId: p.externalId,
          createdAt: p.createdAt,
          updatedAt: p.updatedAt,
        })),
        withdrawals: payouts.map((p) => ({
          id: p.id,
          amount: p.amount.toString(),
          status: p.status,
          externalId: p.externalId,
          debitedFromBalance: p.debitedFromBalance?.toString() ?? null,
          createdAt: p.createdAt,
          updatedAt: p.updatedAt,
        })),
      };
    } catch (error) {
      if (error instanceof HttpException) throw error;
      this.logger.error('Failed to get user detail:', error);
      throw new HttpException(
        'Failed to get user detail',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  async updateUserWallets(
    userId: string,
    data: { tonWalletAddress?: string | null; cryptoWallet?: string | null },
  ) {
    try {
      const user = await this.prisma.user.findUnique({
        where: { id: userId },
        select: { id: true, telegramId: true },
      });
      if (!user) {
        throw new HttpException('User not found', HttpStatus.NOT_FOUND);
      }

      const patch: Prisma.UserUpdateInput = {};
      if (data.tonWalletAddress !== undefined) {
        patch.tonWalletAddress =
          data.tonWalletAddress === '' || data.tonWalletAddress === null
            ? null
            : data.tonWalletAddress.trim();
      }
      if (data.cryptoWallet !== undefined) {
        patch.cryptoWallet =
          data.cryptoWallet === '' || data.cryptoWallet === null
            ? null
            : data.cryptoWallet.trim();
      }

      const updated = await this.prisma.user.update({
        where: { id: userId },
        data: patch,
        select: {
          id: true,
          telegramId: true,
          tonWalletAddress: true,
          cryptoWallet: true,
        },
      });

      return {
        success: true,
        user: updated,
        message: `Wallets updated for ${updated.telegramId}`,
      };
    } catch (error) {
      if (error instanceof HttpException) throw error;
      this.logger.error('Failed to update user wallets:', error);
      throw new HttpException(
        'Failed to update user wallets',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  async listDeposits(
    take = 100,
    skip = 0,
    opts?: { status?: PaymentStatus; userId?: string },
  ) {
    try {
      const limit = Math.min(Math.max(take, 1), 500);
      const offset = Math.max(skip, 0);
      const where: Prisma.PaymentWhereInput = {};
      if (opts?.status) where.status = opts.status;
      if (opts?.userId) where.userId = opts.userId;

      const [rows, total] = await Promise.all([
        this.prisma.payment.findMany({
          where,
          take: limit,
          skip: offset,
          orderBy: { createdAt: 'desc' },
          include: {
            user: {
              select: {
                id: true,
                telegramId: true,
                username: true,
              },
            },
          },
        }),
        this.prisma.payment.count({ where }),
      ]);

      return {
        deposits: rows.map((p) => ({
          id: p.id,
          userId: p.userId,
          amount: p.amount.toString(),
          provider: p.provider,
          status: p.status,
          externalId: p.externalId,
          createdAt: p.createdAt,
          updatedAt: p.updatedAt,
          user: p.user
            ? {
                telegramId: p.user.telegramId,
                username: p.user.username,
              }
            : null,
        })),
        total,
        take: limit,
        skip: offset,
      };
    } catch (error) {
      this.logger.error('Failed to list deposits:', error);
      throw new HttpException(
        'Failed to list deposits',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  /**
   * Финансовая нагрузка по выводам: сегодня (UTC), произвольный период, число заявок.
   */
  async getWithdrawalsFinanceLoad(fromIso?: string, toIso?: string) {
    try {
      const now = new Date();
      const startToday = new Date(
        Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()),
      );
      const endToday = new Date(startToday);
      endToday.setUTCDate(endToday.getUTCDate() + 1);

      let periodFrom = fromIso ? new Date(fromIso) : new Date(now.getTime() - 30 * 86400000);
      let periodTo = toIso ? new Date(toIso) : now;
      if (Number.isNaN(periodFrom.getTime())) periodFrom = new Date(now.getTime() - 30 * 86400000);
      if (Number.isNaN(periodTo.getTime())) periodTo = now;

      const todayWhere: Prisma.PayoutWhereInput = {
        createdAt: { gte: startToday, lt: endToday },
      };
      const periodWhere: Prisma.PayoutWhereInput = {
        createdAt: { gte: periodFrom, lte: periodTo },
      };

      const [
        todaySum,
        todayCount,
        periodSum,
        periodCount,
      ] = await Promise.all([
        this.prisma.payout.aggregate({
          where: todayWhere,
          _sum: { amount: true },
        }),
        this.prisma.payout.count({ where: todayWhere }),
        this.prisma.payout.aggregate({
          where: periodWhere,
          _sum: { amount: true },
        }),
        this.prisma.payout.count({ where: periodWhere }),
      ]);

      return {
        todayUtc: {
          from: startToday.toISOString(),
          to: endToday.toISOString(),
          totalAmount: todaySum._sum.amount?.toString() ?? '0',
          requestCount: todayCount,
        },
        period: {
          from: periodFrom.toISOString(),
          to: periodTo.toISOString(),
          totalAmount: periodSum._sum.amount?.toString() ?? '0',
          requestCount: periodCount,
        },
      };
    } catch (error) {
      this.logger.error('Failed to get withdrawals finance load:', error);
      throw new HttpException(
        'Failed to get withdrawals finance load',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  async listUsers(q?: string, take = 50, skip = 0) {
    try {
      const limit = Math.min(Math.max(take, 1), 200);
      const offset = Math.max(skip, 0);
      const where: Prisma.UserWhereInput = {};

      const trimmed = q?.trim();
      if (trimmed) {
        const or: Prisma.UserWhereInput[] = [
          { telegramId: { contains: trimmed, mode: 'insensitive' } },
          { username: { contains: trimmed, mode: 'insensitive' } },
        ];
        if (
          /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
            trimmed,
          )
        ) {
          or.push({ id: trimmed });
        }
        where.OR = or;
      }

      const [users, total] = await Promise.all([
        this.prisma.user.findMany({
          where,
          take: limit,
          skip: offset,
          orderBy: { createdAt: 'desc' },
          select: {
            id: true,
            telegramId: true,
            username: true,
            role: true,
            balance: true,
            isBanned: true,
            bannedUntil: true,
            createdAt: true,
            updatedAt: true,
            tonWalletAddress: true,
            cryptoWallet: true,
            email: { select: { email: true, isVerified: true } },
            _count: { select: { inventory: true } },
          },
        }),
        this.prisma.user.count({ where }),
      ]);

      return {
        users: users.map((u) => ({
          ...u,
          balance: u.balance.toString(),
          bannedUntil: u.bannedUntil?.toISOString() ?? null,
        })),
        total,
        take: limit,
        skip: offset,
      };
    } catch (error) {
      this.logger.error('Failed to list users:', error);
      throw new HttpException(
        'Failed to list users',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  async listPayouts(take = 100, skip = 0) {
    try {
      const limit = Math.min(Math.max(take, 1), 500);
      const offset = Math.max(skip, 0);
      const [payouts, total] = await Promise.all([
        this.prisma.payout.findMany({
          take: limit,
          skip: offset,
          orderBy: { createdAt: 'desc' },
          include: {
            user: {
              select: {
                id: true,
                telegramId: true,
                username: true,
                tonWalletAddress: true,
                cryptoWallet: true,
                email: { select: { email: true } },
              },
            },
          },
        }),
        this.prisma.payout.count(),
      ]);

      return {
        payouts: payouts.map((p) => ({
          id: p.id,
          userId: p.userId,
          amount: p.amount.toString(),
          status: p.status,
          payoutWalletAddress: p.payoutWalletAddress ?? null,
          externalId: p.externalId,
          debitedFromBalance: p.debitedFromBalance?.toString() ?? null,
          createdAt: p.createdAt,
          updatedAt: p.updatedAt,
          user: p.user
            ? {
                telegramId: p.user.telegramId,
                username: p.user.username,
                tonWalletAddress: p.user.tonWalletAddress,
                cryptoWallet: p.user.cryptoWallet,
                email: p.user.email?.email ?? null,
              }
            : null,
        })),
        total,
        take: limit,
        skip: offset,
      };
    } catch (error) {
      this.logger.error('Failed to list payouts:', error);
      throw new HttpException(
        'Failed to list payouts',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  async listPayoutInitiatorWallets() {
    try {
      const rows = await this.prisma.payout.findMany({
        where: {
          status: {
            in: [PayoutStatus.PENDING, PayoutStatus.PROCESSING],
          },
          payoutWalletAddress: {
            not: null,
          },
        },
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          userId: true,
          amount: true,
          status: true,
          payoutWalletAddress: true,
          createdAt: true,
          user: {
            select: {
              telegramId: true,
              username: true,
            },
          },
        },
      });

      const walletsMap = new Map<
        string,
        {
          walletAddress: string;
          requestCount: number;
          totalAmount: Prisma.Decimal;
          lastRequestedAt: Date;
          requests: Array<{
            payoutId: string;
            userId: string;
            telegramId: string | null;
            username: string | null;
            amount: string;
            status: PayoutStatus;
            createdAt: Date;
          }>;
        }
      >();

      for (const row of rows) {
        const wallet = row.payoutWalletAddress?.trim();
        if (!wallet) continue;

        const existing = walletsMap.get(wallet);
        if (!existing) {
          walletsMap.set(wallet, {
            walletAddress: wallet,
            requestCount: 1,
            totalAmount: row.amount,
            lastRequestedAt: row.createdAt,
            requests: [
              {
                payoutId: row.id,
                userId: row.userId,
                telegramId: row.user?.telegramId ?? null,
                username: row.user?.username ?? null,
                amount: row.amount.toString(),
                status: row.status,
                createdAt: row.createdAt,
              },
            ],
          });
          continue;
        }

        existing.requestCount += 1;
        existing.totalAmount = existing.totalAmount.plus(row.amount);
        if (row.createdAt > existing.lastRequestedAt) {
          existing.lastRequestedAt = row.createdAt;
        }
        existing.requests.push({
          payoutId: row.id,
          userId: row.userId,
          telegramId: row.user?.telegramId ?? null,
          username: row.user?.username ?? null,
          amount: row.amount.toString(),
          status: row.status,
          createdAt: row.createdAt,
        });
      }

      const wallets = [...walletsMap.values()]
        .sort((a, b) => b.lastRequestedAt.getTime() - a.lastRequestedAt.getTime())
        .map((item) => ({
          walletAddress: item.walletAddress,
          requestCount: item.requestCount,
          totalAmount: item.totalAmount.toString(),
          lastRequestedAt: item.lastRequestedAt,
          requests: item.requests.sort(
            (a, b) => b.createdAt.getTime() - a.createdAt.getTime(),
          ),
        }));

      return {
        wallets,
        totalWallets: wallets.length,
        totalRequests: rows.length,
      };
    } catch (error) {
      this.logger.error('Failed to list payout initiator wallets:', error);
      throw new HttpException(
        'Failed to list payout initiator wallets',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  async getOverview() {
    try {
      const from = new Date(Date.now() - 14 * 86400000);
      const [
        userCount,
        bannedCount,
        giftCount,
        itemCount,
        activeGiveaways,
        pendingPayouts,
        paymentSum,
        completedPaymentsCount,
        dailyUsers,
        dailyPay,
        dailyPo,
        statsRow,
      ] = await Promise.all([
        this.prisma.user.count(),
        this.prisma.user.count({ where: { isBanned: true } }),
        this.prisma.gift.count(),
        this.prisma.item.count(),
        this.prisma.giveaway.count({ where: { status: GiveawayStatus.ACTIVE } }),
        this.prisma.payout.count({
          where: {
            status: { in: [PayoutStatus.PENDING, PayoutStatus.PROCESSING] },
          },
        }),
        this.prisma.payment.aggregate({
          where: { status: PaymentStatus.COMPLETED },
          _sum: { amount: true },
        }),
        this.prisma.payment.count({
          where: { status: PaymentStatus.COMPLETED },
        }),
        this.prisma.$queryRaw<{ d: Date; c: bigint }[]>`
          SELECT date_trunc('day', "createdAt") AS d, COUNT(*)::bigint AS c
          FROM "User"
          WHERE "createdAt" >= ${from}
          GROUP BY 1 ORDER BY 1 ASC`,
        this.prisma.$queryRaw<{ d: Date; total: unknown }[]>`
          SELECT date_trunc('day', "createdAt") AS d,
                 COALESCE(SUM("amount"), 0) AS total
          FROM "Payment"
          WHERE "status" = 'COMPLETED' AND "createdAt" >= ${from}
          GROUP BY 1 ORDER BY 1 ASC`,
        this.prisma.$queryRaw<{ d: Date; total: unknown }[]>`
          SELECT date_trunc('day', "createdAt") AS d,
                 COALESCE(SUM("amount"), 0) AS total
          FROM "Payout"
          WHERE "createdAt" >= ${from}
          GROUP BY 1 ORDER BY 1 ASC`,
        this.prisma.systemSettings.findUnique({
          where: { name: SystemSettingsName.ADMIN_STATS_DISPLAY },
        }),
      ]);

      type DayAgg = {
        newUsers: number;
        depositsUsd: string;
        withdrawalsUsd: string;
      };
      const byDay = new Map<string, DayAgg>();
      const touch = (d: Date): DayAgg => {
        const k = d.toISOString().slice(0, 10);
        let cur = byDay.get(k);
        if (!cur) {
          cur = { newUsers: 0, depositsUsd: '0', withdrawalsUsd: '0' };
          byDay.set(k, cur);
        }
        return cur;
      };
      for (const row of dailyUsers) {
        touch(row.d).newUsers = Number(row.c);
      }
      for (const row of dailyPay) {
        touch(row.d).depositsUsd =
          row.total != null ? String(row.total) : '0';
      }
      for (const row of dailyPo) {
        touch(row.d).withdrawalsUsd =
          row.total != null ? String(row.total) : '0';
      }
      const daily = [...byDay.entries()]
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([date, v]) => ({ date, ...v }));

      const displayRaw =
        statsRow?.value &&
        typeof statsRow.value === 'object' &&
        statsRow.value !== null
          ? (statsRow.value as Record<string, unknown>)
          : {};
      const displayDeltas: Record<string, number> = {};
      for (const [k, v] of Object.entries(displayRaw)) {
        const n = typeof v === 'number' ? v : Number(v);
        if (Number.isFinite(n)) displayDeltas[k] = n;
      }

      return {
        userCount,
        bannedCount,
        giftCount,
        itemCount,
        activeGiveaways,
        pendingPayouts,
        completedPaymentsTotal: paymentSum._sum.amount?.toString() ?? '0',
        completedPaymentsCount,
        daily,
        displayDeltas,
      };
    } catch (error) {
      this.logger.error('Failed to get admin overview:', error);
      throw new HttpException(
        'Failed to get admin overview',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  async getAdminStatsDisplay() {
    const row = await this.prisma.systemSettings.findUnique({
      where: { name: SystemSettingsName.ADMIN_STATS_DISPLAY },
    });
    const value =
      row?.value && typeof row.value === 'object' && row.value !== null
        ? (row.value as Record<string, unknown>)
        : {};
    return { value };
  }

  async updateAdminStatsDisplay(body: Record<string, number>) {
    const cleaned: Record<string, number> = {};
    for (const [k, v] of Object.entries(body)) {
      if (!k.trim()) continue;
      if (typeof v === 'number' && Number.isFinite(v)) cleaned[k.trim()] = v;
    }
    await this.prisma.systemSettings.upsert({
      where: { name: SystemSettingsName.ADMIN_STATS_DISPLAY },
      create: {
        name: SystemSettingsName.ADMIN_STATS_DISPLAY,
        value: cleaned,
      },
      update: { value: cleaned },
    });
    return { success: true, value: cleaned };
  }

  async getCollectionSeasonAdmin() {
    try {
      const row = await this.prisma.systemSettings.findUnique({
        where: { name: SystemSettingsName.COLLECTION_SEASON },
      });
      let lastResetAt: string | null = null;
      if (
        row?.value &&
        typeof row.value === 'object' &&
        row.value !== null &&
        'lastResetAt' in row.value
      ) {
        const v = (row.value as { lastResetAt?: unknown }).lastResetAt;
        if (typeof v === 'string') lastResetAt = v;
      }

      return {
        seasonId: collectionPrizeCycleKeyUtc(),
        lastResetAt,
        nextCraftTableResetAt: nextCraftTableResetUtc().toISOString(),
        raw: row?.value ?? null,
      };
    } catch (error) {
      this.logger.error('Failed to get collection season admin:', error);
      throw new HttpException(
        'Failed to get collection season admin',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  async listVerticalPrices() {
    try {
      const rows = await this.prisma.verticalPrice.findMany({
        orderBy: { level: 'asc' },
      });
      return rows.map((r) => ({
        id: r.id,
        level: r.level,
        price: r.price.toString(),
        updatedAt: r.updatedAt,
      }));
    } catch (error) {
      this.logger.error('Failed to list vertical prices:', error);
      throw new HttpException(
        'Failed to list vertical prices',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  async updateVerticalPrice(level: Level, price: number) {
    try {
      const updated = await this.prisma.verticalPrice.update({
        where: { level },
        data: { price },
      });
      await this.collectionService.reloadPriceTables();
      this.logger.log(`Vertical price updated: ${level} = ${price}`);
      return {
        id: updated.id,
        level: updated.level,
        price: updated.price.toString(),
        updatedAt: updated.updatedAt,
      };
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2025'
      ) {
        throw new HttpException('Price row not found', HttpStatus.NOT_FOUND);
      }
      this.logger.error('Failed to update vertical price:', error);
      throw new HttpException(
        'Failed to update vertical price',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  private static readonly PAID_PROMO_PACKS: PackType[] = [
    PackType.COMMON_PACK,
    PackType.RARE_PACK,
    PackType.EPIC_PACK,
    PackType.LEGENDARY_PACK,
  ];

  async listHolidayPackPromotions() {
    try {
      return await this.prisma.holidayPackPromotion.findMany({
        orderBy: [{ sortOrder: 'asc' }, { createdAt: 'desc' }],
      });
    } catch (error) {
      this.logger.error('Failed to list holiday promotions:', error);
      throw new HttpException(
        'Failed to list holiday promotions',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  async createHolidayPackPromotion(data: {
    title: string;
    description?: string;
    packType: PackType;
    discountPercent: number;
    startsAt?: Date | null;
    endsAt?: Date | null;
    isActive?: boolean;
    sortOrder?: number;
  }) {
    if (!AdminService.PAID_PROMO_PACKS.includes(data.packType)) {
      throw new HttpException(
        'packType must be a paid pack (COMMON/RARE/EPIC/LEGENDARY)',
        HttpStatus.BAD_REQUEST,
      );
    }
    const d = Math.min(100, Math.max(0, Math.floor(data.discountPercent)));
    try {
      return await this.prisma.holidayPackPromotion.create({
        data: {
          title: data.title.trim(),
          description: data.description?.trim() || null,
          packType: data.packType,
          discountPercent: d,
          startsAt: data.startsAt ?? null,
          endsAt: data.endsAt ?? null,
          isActive: data.isActive ?? true,
          sortOrder: data.sortOrder ?? 0,
        },
      });
    } catch (error) {
      this.logger.error('Failed to create holiday promotion:', error);
      throw new HttpException(
        'Failed to create holiday promotion',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  async updateHolidayPackPromotion(
    id: string,
    data: Partial<{
      title: string;
      description: string | null;
      packType: PackType;
      discountPercent: number;
      startsAt: Date | null;
      endsAt: Date | null;
      isActive: boolean;
      sortOrder: number;
    }>,
  ) {
    if (
      data.packType !== undefined &&
      !AdminService.PAID_PROMO_PACKS.includes(data.packType)
    ) {
      throw new HttpException(
        'packType must be a paid pack',
        HttpStatus.BAD_REQUEST,
      );
    }
    try {
      const patch: Record<string, unknown> = {};
      if (data.title !== undefined) patch.title = data.title.trim();
      if (data.description !== undefined)
        patch.description = data.description;
      if (data.packType !== undefined) patch.packType = data.packType;
      if (data.discountPercent !== undefined) {
        patch.discountPercent = Math.min(
          100,
          Math.max(0, Math.floor(data.discountPercent)),
        );
      }
      if (data.startsAt !== undefined) patch.startsAt = data.startsAt;
      if (data.endsAt !== undefined) patch.endsAt = data.endsAt;
      if (data.isActive !== undefined) patch.isActive = data.isActive;
      if (data.sortOrder !== undefined) patch.sortOrder = data.sortOrder;

      return await this.prisma.holidayPackPromotion.update({
        where: { id },
        data: patch as Prisma.HolidayPackPromotionUpdateInput,
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2025'
      ) {
        throw new HttpException('Promotion not found', HttpStatus.NOT_FOUND);
      }
      this.logger.error('Failed to update holiday promotion:', error);
      throw new HttpException(
        'Failed to update holiday promotion',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  async deleteHolidayPackPromotion(id: string) {
    try {
      await this.prisma.holidayPackPromotion.delete({ where: { id } });
      return { success: true, id };
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2025'
      ) {
        throw new HttpException('Promotion not found', HttpStatus.NOT_FOUND);
      }
      throw new HttpException(
        'Failed to delete promotion',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  /** Создать строки реферальных настроек по умолчанию, если БД пустая. */
  async seedReferralDefaults() {
    try {
      const defaults: {
        name: ReferralSettingsName;
        type: ValueType;
        value: number;
      }[] = [
        {
          name: ReferralSettingsName.REFERRAL_FIRST_LEVEL,
          type: ValueType.PERCENTAGE,
          value: 4,
        },
        {
          name: ReferralSettingsName.REFERRAL_SECOND_LEVEL,
          type: ValueType.PERCENTAGE,
          value: 2,
        },
        {
          name: ReferralSettingsName.REFERRAL_FULL_COLLECTION,
          type: ValueType.FIXED,
          value: 22.5,
        },
      ];

      for (const row of defaults) {
        await this.prisma.referralSettings.upsert({
          where: { name: row.name },
          create: {
            name: row.name,
            type: row.type,
            value: row.value,
          },
          update: {},
        });
      }

      await this.referralService.loadSettings();
      return this.prisma.referralSettings.findMany({
        orderBy: { name: 'asc' },
      });
    } catch (error) {
      this.logger.error('Failed to seed referral defaults:', error);
      throw new HttpException(
        'Failed to seed referral defaults',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  private parsePaymentProviderKey(raw: string): PaymentProviderKey {
    const u = raw.trim().toUpperCase().replace(/-/g, '_');
    const map: Record<string, PaymentProviderKey> = {
      NOWPAYMENTS: PaymentProviderKey.NOWPAYMENTS,
      TON: PaymentProviderKey.TON,
      CRYPTOBOT: PaymentProviderKey.CRYPTOBOT,
      TELEGRAM: PaymentProviderKey.TELEGRAM,
      PUBLIC_URLS: PaymentProviderKey.PUBLIC_URLS,
      ANYPAY: PaymentProviderKey.ANYPAY,
    };
    const k = map[u];
    if (!k) {
      throw new HttpException(
        `Неизвестный провайдер: ${raw}. Допустимо: ${Object.keys(map).join(', ')}`,
        HttpStatus.BAD_REQUEST,
      );
    }
    return k;
  }

  private maskStr(s: unknown): { preview: string | null; set: boolean } {
    if (typeof s !== 'string' || !s.trim()) return { preview: null, set: false };
    const t = s.trim();
    if (t.length <= 8) return { preview: '••••••••', set: true };
    return { preview: `${t.slice(0, 4)}…${t.slice(-4)}`, set: true };
  }

  private maskSecretsForAdmin(
    key: PaymentProviderKey,
    secrets: Record<string, unknown>,
  ): Record<string, unknown> {
    const out: Record<string, unknown> = { ...secrets };
    if (key === PaymentProviderKey.NOWPAYMENTS) {
      const a = this.maskStr(secrets['apiKey']);
      const i = this.maskStr(secrets['ipnSecret']);
      const pe = this.maskStr(secrets['payoutEmail']);
      const pp = this.maskStr(secrets['payoutPassword']);
      const pc = secrets['payoutCurrency'];
      const av = this.maskStr(secrets['payoutAutoVerifyCode']);
      return {
        enabled: secrets['enabled'] !== false,
        apiKeyPreview: a.preview,
        apiKeySet: a.set,
        ipnSecretPreview: i.preview,
        ipnSecretSet: i.set,
        payoutEmailPreview: pe.preview,
        payoutEmailSet: pe.set,
        payoutPasswordSet: pp.set,
        payoutCurrency:
          typeof pc === 'string' && pc.trim() ? pc.trim() : 'usdtton',
        payoutAutoVerifySet: av.set,
      };
    }
    if (key === PaymentProviderKey.TON) {
      const a = this.maskStr(secrets['apiKey']);
      const w = this.maskStr(secrets['walletAddress']);
      return {
        enabled: secrets['enabled'] !== false,
        apiKeyPreview: a.preview,
        apiKeySet: a.set,
        walletAddressPreview: w.preview,
        walletAddressSet: w.set,
      };
    }
    if (key === PaymentProviderKey.CRYPTOBOT) {
      const t = this.maskStr(secrets['apiToken']);
      return {
        enabled: secrets['enabled'] !== false,
        apiTokenPreview: t.preview,
        apiTokenSet: t.set,
        useTestnet: Boolean(secrets['useTestnet']),
      };
    }
    if (key === PaymentProviderKey.TELEGRAM) {
      const b = this.maskStr(secrets['botToken']);
      const stars = secrets['starsPerUsd'];
      return {
        enabled: secrets['enabled'] !== false,
        botTokenPreview: b.preview,
        botTokenSet: b.set,
        starsPerUsd:
          typeof stars === 'number'
            ? stars
            : typeof stars === 'string'
              ? Number(stars) || null
              : null,
      };
    }
    if (key === PaymentProviderKey.PUBLIC_URLS) {
      return {
        paymentSuccessUrl: secrets['paymentSuccessUrl'] ?? '',
        paymentCancelUrl: secrets['paymentCancelUrl'] ?? '',
        paymentCallbackBaseUrl: secrets['paymentCallbackBaseUrl'] ?? '',
      };
    }
    if (key === PaymentProviderKey.ANYPAY) {
      const mid = this.maskStr(secrets['merchantId']);
      const sk = this.maskStr(secrets['secretKey']);
      return {
        enabled: secrets['enabled'] !== false,
        merchantIdPreview: mid.preview,
        merchantIdSet: mid.set,
        secretKeySet: sk.set,
        currency:
          typeof secrets['currency'] === 'string' && secrets['currency'].trim()
            ? String(secrets['currency']).trim().toUpperCase()
            : 'USD',
        description:
          typeof secrets['description'] === 'string'
            ? secrets['description']
            : '',
        defaultMethod:
          typeof secrets['defaultMethod'] === 'string'
            ? secrets['defaultMethod']
            : '',
        lang:
          typeof secrets['lang'] === 'string' && secrets['lang'].trim()
            ? secrets['lang']
            : 'ru',
        skipIpCheck: Boolean(secrets['skipIpCheck']),
      };
    }
    return out;
  }

  async getPaymentProvidersMasked() {
    const rows = await this.prisma.paymentProviderCredentials.findMany();
    const by = new Map(rows.map((r) => [r.provider, r]));
    const all = Object.values(PaymentProviderKey);
    return {
      providers: all.map((key) => {
        const row = by.get(key);
        const secrets = (row?.secrets as Record<string, unknown>) ?? {};
        return {
          provider: key,
          updatedAt: row?.updatedAt ?? null,
          display: this.maskSecretsForAdmin(key, secrets),
        };
      }),
    };
  }

  private whitelistPatch(
    key: PaymentProviderKey,
    body: Record<string, unknown>,
  ): Record<string, unknown> {
    const allow: Record<PaymentProviderKey, string[]> = {
      [PaymentProviderKey.NOWPAYMENTS]: [
        'enabled',
        'apiKey',
        'ipnSecret',
        'payoutEmail',
        'payoutPassword',
        'payoutCurrency',
        'payoutAutoVerifyCode',
      ],
      [PaymentProviderKey.TON]: ['enabled', 'apiKey', 'walletAddress'],
      [PaymentProviderKey.CRYPTOBOT]: ['enabled', 'apiToken', 'useTestnet'],
      [PaymentProviderKey.TELEGRAM]: ['enabled', 'botToken', 'starsPerUsd'],
      [PaymentProviderKey.PUBLIC_URLS]: [
        'paymentSuccessUrl',
        'paymentCancelUrl',
        'paymentCallbackBaseUrl',
      ],
      [PaymentProviderKey.ANYPAY]: [
        'enabled',
        'merchantId',
        'secretKey',
        'currency',
        'description',
        'defaultMethod',
        'lang',
        'skipIpCheck',
      ],
    };
    const keys = allow[key];
    const patch: Record<string, unknown> = {};
    for (const k of keys) {
      if (!(k in body)) continue;
      const v = body[k];
      if (v === undefined) continue;
      if (k === 'enabled') {
        if (typeof v === 'boolean') patch[k] = v;
        else if (v === 'true') patch[k] = true;
        else if (v === 'false') patch[k] = false;
        continue;
      }
      if (typeof v === 'string' && v.trim() === '') continue;
      if (k === 'useTestnet') {
        if (typeof v === 'boolean') patch[k] = v;
        else if (v === 'true') patch[k] = true;
        else if (v === 'false') patch[k] = false;
        continue;
      }
      if (k === 'starsPerUsd') {
        const n = typeof v === 'number' ? v : Number(v);
        if (Number.isFinite(n) && n > 0) patch[k] = Math.floor(n);
        continue;
      }
      if (k === 'skipIpCheck') {
        if (typeof v === 'boolean') patch[k] = v;
        else if (v === 'true') patch[k] = true;
        else if (v === 'false') patch[k] = false;
        continue;
      }
      patch[k] = v;
    }
    return patch;
  }

  async updatePaymentProvider(
    providerRaw: string,
    body: UpdatePaymentProviderDto,
  ) {
    const key = this.parsePaymentProviderKey(providerRaw);
    const patch = this.whitelistPatch(
      key,
      body as unknown as Record<string, unknown>,
    );
    if (Object.keys(patch).length === 0) {
      throw new HttpException(
        'Нет полей для обновления (отправьте непустые значения)',
        HttpStatus.BAD_REQUEST,
      );
    }

    const existing = await this.prisma.paymentProviderCredentials.findUnique({
      where: { provider: key },
    });
    const prev =
      (existing?.secrets as Record<string, unknown> | null) &&
      typeof existing.secrets === 'object'
        ? (existing.secrets as Record<string, unknown>)
        : {};
    const merged = PaymentCredentialsService.mergeSecrets(
      prev,
      patch,
    ) as Prisma.InputJsonValue;

    await this.prisma.paymentProviderCredentials.upsert({
      where: { provider: key },
      create: {
        provider: key,
        secrets: merged,
      },
      update: { secrets: merged },
    });

    await this.paymentReload.reloadAll();

    const row = await this.prisma.paymentProviderCredentials.findUnique({
      where: { provider: key },
    });
    const secrets = (row?.secrets as Record<string, unknown>) ?? {};
    return {
      provider: key,
      updatedAt: row?.updatedAt,
      display: this.maskSecretsForAdmin(key, secrets),
      message: 'Сохранено и применено к работающему серверу',
    };
  }

  async createManualUser(
    telegramId: string,
    username?: string | null,
    referredBy?: string | null,
  ) {
    const tid = telegramId.trim();
    const exists = await this.prisma.user.findUnique({
      where: { telegramId: tid },
    });
    if (exists) {
      throw new HttpException('Пользователь с таким Telegram ID уже есть', HttpStatus.CONFLICT);
    }
    if (referredBy?.trim()) {
      const ref = await this.prisma.user.findUnique({
        where: { id: referredBy.trim() },
      });
      if (!ref) {
        throw new HttpException('Реферер не найден', HttpStatus.BAD_REQUEST);
      }
    }
    const u = await this.prisma.user.create({
      data: {
        telegramId: tid,
        username: username?.trim() || null,
        referredBy: referredBy?.trim() || undefined,
        role: Role.USER,
      },
      select: {
        id: true,
        telegramId: true,
        username: true,
        balance: true,
        createdAt: true,
      },
    });
    return {
      success: true,
      user: { ...u, balance: u.balance.toString() },
    };
  }

  async addToAllUserBalances(delta: number) {
    if (!Number.isFinite(delta) || delta === 0) {
      throw new HttpException('delta должен быть числом ≠ 0', HttpStatus.BAD_REQUEST);
    }
    const d = new Prisma.Decimal(delta);
    const r = await this.prisma.user.updateMany({
      data: { balance: { increment: d } },
    });
    return { success: true, affectedUsers: r.count, delta };
  }

  async getUserBalanceLedger(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { id: true },
    });
    if (!user) {
      throw new HttpException('User not found', HttpStatus.NOT_FOUND);
    }
    const [payments, payouts, earnings] = await Promise.all([
      this.prisma.payment.findMany({
        where: { userId, status: PaymentStatus.COMPLETED },
        orderBy: { createdAt: 'desc' },
        take: 200,
        select: { id: true, amount: true, provider: true, createdAt: true },
      }),
      this.prisma.payout.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' },
        take: 200,
        select: { id: true, amount: true, status: true, createdAt: true },
      }),
      this.prisma.referralEarning.findMany({
        where: { beneficiaryId: userId },
        orderBy: { createdAt: 'desc' },
        take: 200,
        select: { id: true, amount: true, kind: true, createdAt: true },
      }),
    ]);
    const entries: {
      at: string;
      type: string;
      amount: string;
      ref: string;
      detail: Record<string, unknown>;
    }[] = [];
    for (const p of payments) {
      entries.push({
        at: p.createdAt.toISOString(),
        type: 'deposit',
        amount: p.amount.toString(),
        ref: p.id,
        detail: { provider: p.provider },
      });
    }
    for (const p of payouts) {
      entries.push({
        at: p.createdAt.toISOString(),
        type: 'withdrawal',
        amount: p.amount.toString(),
        ref: p.id,
        detail: { status: p.status },
      });
    }
    for (const e of earnings) {
      entries.push({
        at: e.createdAt.toISOString(),
        type: 'referral_earning',
        amount: e.amount.toString(),
        ref: e.id,
        detail: { kind: e.kind },
      });
    }
    entries.sort((a, b) => (a.at < b.at ? 1 : a.at > b.at ? -1 : 0));
    return { entries };
  }

  async getUserActivityLog(userId: string, take: number, skip: number) {
    const safeTake = Math.min(Math.max(take, 1), 500);
    const safeSkip = Math.max(skip, 0);
    const [total, rows] = await Promise.all([
      this.prisma.userActivityLog.count({ where: { userId } }),
      this.prisma.userActivityLog.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' },
        take: safeTake,
        skip: safeSkip,
      }),
    ]);
    return {
      total,
      take: safeTake,
      skip: safeSkip,
      logs: rows.map((r) => ({
        id: r.id,
        kind: r.kind,
        giftName: r.giftName,
        rarity: r.rarity,
        createdAt: r.createdAt,
      })),
    };
  }

  async getUserInventory(userId: string, take: number, skip: number) {
    const safeTake = Math.min(Math.max(take, 1), 500);
    const safeSkip = Math.max(skip, 0);

    const all = await this.prisma.item.groupBy({
      by: ['giftId', 'level', 'isTradeable'],
      where: { userId },
      _sum: { quantity: true },
      orderBy: [{ giftId: 'asc' }, { level: 'asc' }],
    });

    const giftIds = Array.from(new Set(all.map((r) => r.giftId)));
    const gifts = await this.prisma.gift.findMany({
      where: { id: { in: giftIds } },
      select: { id: true, name: true, rarity: true, url: true },
    });
    const giftMap = new Map(gifts.map((g) => [g.id, g] as const));

    const rows = all.map((r) => {
      const gift = giftMap.get(r.giftId);
      return {
        giftId: r.giftId,
        giftName: gift?.name ?? 'Unknown',
        giftRarity: gift?.rarity ?? null,
        giftUrl: gift?.url ?? null,
        level: r.level,
        isTradeable: r.isTradeable,
        quantity: Number(r._sum.quantity ?? 0),
      };
    });

    const total = rows.length;
    const page = rows.slice(safeSkip, safeSkip + safeTake);
    return { total, take: safeTake, skip: safeSkip, items: page };
  }

  async listMarketListingsAdmin(
    take = 100,
    skip = 0,
    status?: string,
  ) {
    const limit = Math.min(Math.max(take, 1), 300);
    const offset = Math.max(skip, 0);
    const where: Prisma.MarketListingWhereInput = {};
    if (
      status &&
      (Object.values(MarketListingStatus) as string[]).includes(status)
    ) {
      where.status = status as MarketListingStatus;
    }
    const [rows, total] = await Promise.all([
      this.prisma.marketListing.findMany({
        where,
        take: limit,
        skip: offset,
        orderBy: { createdAt: 'desc' },
        include: {
          gift: { select: { id: true, name: true, rarity: true } },
          seller: { select: { id: true, telegramId: true, username: true } },
        },
      }),
      this.prisma.marketListing.count({ where }),
    ]);
    return {
      listings: rows.map((l) => ({
        id: l.id,
        sellerId: l.sellerId,
        giftId: l.giftId,
        level: l.level,
        basePrice: l.basePrice.toString(),
        listPrice: l.listPrice.toString(),
        status: l.status,
        buyerId: l.buyerId,
        createdAt: l.createdAt,
        updatedAt: l.updatedAt,
        gift: l.gift,
        seller: l.seller,
      })),
      total,
      take: limit,
      skip: offset,
    };
  }

  async updateMarketListingAdmin(
    id: string,
    data: { listPrice?: number; status?: MarketListingStatus },
  ) {
    const row = await this.prisma.marketListing.findUnique({ where: { id } });
    if (!row) {
      throw new HttpException('Listing not found', HttpStatus.NOT_FOUND);
    }
    const patch: Prisma.MarketListingUpdateInput = {};
    if (data.listPrice !== undefined) {
      if (!Number.isFinite(data.listPrice) || data.listPrice < 0) {
        throw new HttpException('Некорректная цена', HttpStatus.BAD_REQUEST);
      }
      patch.listPrice = data.listPrice;
    }
    if (data.status !== undefined) {
      patch.status = data.status;
    }
    if (Object.keys(patch).length === 0) {
      throw new HttpException('Нет полей', HttpStatus.BAD_REQUEST);
    }
    const updated = await this.prisma.marketListing.update({
      where: { id },
      data: patch,
      include: {
        gift: { select: { id: true, name: true } },
      },
    });
    return {
      id: updated.id,
      listPrice: updated.listPrice.toString(),
      status: updated.status,
      gift: updated.gift,
    };
  }

  async grantUserItem(data: {
    userId: string;
    giftId: string;
    level: Level;
    quantity: number;
    isTradeable: boolean;
  }) {
    const u = await this.prisma.user.findUnique({ where: { id: data.userId } });
    if (!u) {
      throw new HttpException('User not found', HttpStatus.NOT_FOUND);
    }
    const g = await this.prisma.gift.findUnique({ where: { id: data.giftId } });
    if (!g) {
      throw new HttpException('Gift not found', HttpStatus.NOT_FOUND);
    }
    const item = await this.prisma.item.upsert({
      where: {
        userId_giftId_level_isTradeable: {
          userId: data.userId,
          giftId: data.giftId,
          level: data.level,
          isTradeable: data.isTradeable,
        },
      },
      update: { quantity: { increment: data.quantity } },
      create: {
        userId: data.userId,
        giftId: data.giftId,
        level: data.level,
        isTradeable: data.isTradeable,
        quantity: data.quantity,
      },
    });
    return {
      success: true,
      item: {
        id: item.id,
        quantity: item.quantity,
        giftId: item.giftId,
        level: item.level,
        isTradeable: item.isTradeable,
      },
    };
  }

  async removeUserItems(data: {
    userId: string;
    giftId?: string;
    level?: Level;
    isTradeable?: boolean;
  }) {
    const where: Prisma.ItemWhereInput = { userId: data.userId };
    if (data.giftId) where.giftId = data.giftId;
    if (data.level !== undefined) where.level = data.level;
    if (data.isTradeable !== undefined) where.isTradeable = data.isTradeable;
    const r = await this.prisma.item.deleteMany({ where });
    return { success: true, deletedCount: r.count };
  }

  async massGrantPackToAll(packType: PackType, count: number) {
    if (!AdminService.PAID_PROMO_PACKS.includes(packType)) {
      throw new HttpException(
        'Только платные типы паков (COMMON/RARE/EPIC/LEGENDARY)',
        HttpStatus.BAD_REQUEST,
      );
    }
    const users = await this.prisma.user.findMany({ select: { id: true } });
    let n = 0;
    for (const u of users) {
      await this.prisma.packPurchaseProgress.upsert({
        where: {
          userId_packType: { userId: u.id, packType },
        },
        update: { count: { increment: count } },
        create: { userId: u.id, packType, count },
      });
      n++;
    }
    return { success: true, affectedUsers: n, packType, count };
  }

  async createReferralLinkForUser(
    userId: string,
    slug: string,
    label: string,
  ) {
    const u = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!u) {
      throw new HttpException('User not found', HttpStatus.NOT_FOUND);
    }
    const existing = await this.prisma.referralLink.count({
      where: { userId },
    });
    if (existing >= 10) {
      throw new HttpException('У пользователя уже 10 ссылок (максимум)', HttpStatus.BAD_REQUEST);
    }
    const s = slug.trim().toLowerCase();
    try {
      const link = await this.prisma.referralLink.create({
        data: {
          userId,
          slug: s,
          label: label.trim(),
        },
      });
      return { success: true, link };
    } catch (e) {
      if (
        e instanceof Prisma.PrismaClientKnownRequestError &&
        e.code === 'P2002'
      ) {
        throw new HttpException('Такой slug уже занят', HttpStatus.CONFLICT);
      }
      throw e;
    }
  }

  async updateReferralLinkAdmin(
    id: string,
    patch: { slug?: string; label?: string },
  ) {
    const row = await this.prisma.referralLink.findUnique({ where: { id } });
    if (!row) {
      throw new HttpException('Ссылка не найдена', HttpStatus.NOT_FOUND);
    }
    const data: Prisma.ReferralLinkUpdateInput = {};
    if (patch.label !== undefined) data.label = patch.label.trim();
    if (patch.slug !== undefined) {
      data.slug = patch.slug.trim().toLowerCase();
    }
    if (Object.keys(data).length === 0) {
      throw new HttpException('Нет полей', HttpStatus.BAD_REQUEST);
    }
    try {
      const link = await this.prisma.referralLink.update({
        where: { id },
        data,
      });
      return { success: true, link };
    } catch (e) {
      if (
        e instanceof Prisma.PrismaClientKnownRequestError &&
        e.code === 'P2002'
      ) {
        throw new HttpException('Такой slug уже занят', HttpStatus.CONFLICT);
      }
      throw e;
    }
  }

  async deleteReferralLinkAdmin(id: string) {
    try {
      await this.prisma.referralLink.delete({ where: { id } });
    } catch (e) {
      if (
        e instanceof Prisma.PrismaClientKnownRequestError &&
        e.code === 'P2025'
      ) {
        throw new HttpException('Ссылка не найдена', HttpStatus.NOT_FOUND);
      }
      throw e;
    }
    return { success: true, id };
  }

  async resetUserCollectionGrid(userId: string) {
    const u = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!u) {
      throw new HttpException('User not found', HttpStatus.NOT_FOUND);
    }
    const [craft, claims] = await this.prisma.$transaction([
      this.prisma.craftItem.deleteMany({ where: { userId } }),
      this.prisma.collectionPrizeClaim.deleteMany({ where: { userId } }),
    ]);
    this.logger.warn(
      `Admin reset collection grid for user ${userId}: craft=${craft.count} claims=${claims.count}`,
    );
    return {
      success: true,
      userId,
      deletedCraftItems: craft.count,
      deletedPrizeClaims: claims.count,
    };
  }

  async resetAllCollectionGrid() {
    const [craft, claims] = await this.prisma.$transaction([
      this.prisma.craftItem.deleteMany({}),
      this.prisma.collectionPrizeClaim.deleteMany({}),
    ]);
    this.logger.warn(
      `Admin GLOBAL collection grid reset: craft=${craft.count} claims=${claims.count}`,
    );
    return {
      success: true,
      deletedCraftItems: craft.count,
      deletedPrizeClaims: claims.count,
    };
  }

  async listAuctionsAdmin(take: number, skip: number, status?: string) {
    const where: Prisma.AuctionWhereInput = {};
    if (
      status &&
      (Object.values(AuctionStatus) as string[]).includes(status)
    ) {
      where.status = status as AuctionStatus;
    }
    const [auctions, total] = await Promise.all([
      this.prisma.auction.findMany({
        where,
        take,
        skip,
        orderBy: { createdAt: 'desc' },
        include: {
          user: { select: { id: true, telegramId: true, username: true } },
          gift: { select: { id: true, name: true, rarity: true } },
          _count: { select: { bids: true } },
        },
      }),
      this.prisma.auction.count({ where }),
    ]);
    return { auctions, total, take, skip };
  }

  async updateAuctionAdmin(
    id: string,
    patch: { status?: AuctionStatus; current?: string },
  ) {
    const a = await this.prisma.auction.findUnique({ where: { id } });
    if (!a) {
      throw new HttpException('Auction not found', HttpStatus.NOT_FOUND);
    }
    const data: Prisma.AuctionUpdateInput = {};
    if (patch.status !== undefined) {
      data.status = patch.status;
    }
    if (patch.current !== undefined) {
      data.current = new Prisma.Decimal(patch.current);
    }
    if (Object.keys(data).length === 0) {
      throw new HttpException('No fields', HttpStatus.BAD_REQUEST);
    }
    const auction = await this.prisma.auction.update({
      where: { id },
      data,
      include: {
        user: { select: { telegramId: true, username: true } },
        gift: { select: { name: true } },
        _count: { select: { bids: true } },
      },
    });
    return { success: true, auction };
  }
}
