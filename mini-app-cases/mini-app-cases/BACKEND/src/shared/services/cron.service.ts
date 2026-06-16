import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Cron, CronExpression } from '@nestjs/schedule';
import { PrismaService } from './prisma.service';
import { GiveawayService } from 'src/giveaway/giveaway.service';
import { PaymentStatus, Prisma, SystemSettingsName } from '@prisma/client';
import { ReferralService } from './referral.service';
import { DatabaseBackupService } from './database-backup.service';

@Injectable()
export class CronService {
  private readonly logger = new Logger(CronService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly giveawayService: GiveawayService,
    private readonly referralService: ReferralService,
    private readonly config: ConfigService,
    private readonly databaseBackup: DatabaseBackupService,
  ) {}

  @Cron(CronExpression.EVERY_DAY_AT_MIDNIGHT)
  async handleDailyStreak() {
    this.logger.log('Starting daily streak task');

    const result = await this.prisma.user.updateMany({
      where: {
        streak: {
          gt: 0,
        },
        activeAt: {
          lt: new Date(Date.now() - 24 * 60 * 60 * 1000),
        },
      },
      data: {
        streak: 0,
      },
    });

    this.logger.log(`Reset streak for ${result.count} inactive users`);
  }

  /**
   * Check and manage giveaways daily at 00:01 UTC
   * - Start PENDING giveaways that reached their start date
   * - Finish ACTIVE giveaways that reached their end date
   */
  @Cron('1 0 * * *', {
    timeZone: 'UTC',
  })
  async handleDailyGiveawayCheck() {
    this.logger.log('Starting daily giveaway check task');

    try {
      const now = new Date();

      /** Если сервер подняли после 2-го числа, месячные розыгрыши иначе не создаются до следующего месяца */
      await this.giveawayService.createMonthlyGiveaways();

      // Start PENDING giveaways that should be active now
      const pendingToStart = await this.prisma.giveaway.updateMany({
        where: {
          status: 'PENDING',
          startAt: {
            lte: now,
          },
        },
        data: {
          status: 'ACTIVE',
        },
      });

      this.logger.log(`Started ${pendingToStart.count} pending giveaways`);

      // Get ACTIVE giveaways that should be finished
      const activeToFinish = await this.prisma.giveaway.findMany({
        where: {
          status: 'ACTIVE',
          endsAt: {
            lte: now,
          },
        },
        select: {
          id: true,
        },
      });

      if (activeToFinish.length > 0) {
        this.logger.log(`Found ${activeToFinish.length} giveaways to finish`);

        for (const giveaway of activeToFinish) {
          try {
            await this.giveawayService.finishGiveaway(giveaway.id);
            this.logger.log(`Finished giveaway ${giveaway.id}`);
          } catch (error) {
            this.logger.error(
              `Failed to finish giveaway ${giveaway.id}:`,
              error,
            );
          }
        }
      } else {
        this.logger.log('No active giveaways to finish');
      }

      this.logger.log('Daily giveaway check completed successfully');
    } catch (error) {
      this.logger.error('Failed to perform daily giveaway check:', error);
    }
  }

  /**
   * Start monthly giveaways on the 2nd of each month at 00:01 UTC
   */
  @Cron('1 0 2 * *', {
    timeZone: 'UTC',
  })
  async handleStartMonthlyGiveaways() {
    this.logger.log('Starting monthly giveaway creation task');

    try {
      await this.giveawayService.createMonthlyGiveaways();
      this.logger.log('Monthly giveaways created successfully');
    } catch (error) {
      this.logger.error('Failed to create monthly giveaways:', error);
    }
  }

  /**
   * ТЗ §5 / §13: 1-е число 20:00 UTC — сброс прогресса сетки коллекции (крафт-стол), без очистки инвентаря.
   */
  @Cron('0 20 1 * *', {
    timeZone: 'UTC',
  })
  async handleCollectionSeasonReset() {
    this.logger.log('Collection season reset (craft table only)');

    try {
      let skipped = false;
      await this.prisma.$transaction(async (tx) => {
        const now = new Date();
        const cycleStamp = `${now.getUTCFullYear()}-${String(now.getUTCMonth() + 1).padStart(2, '0')}`;

        const row = await tx.systemSettings.findUnique({
          where: { name: SystemSettingsName.COLLECTION_SEASON },
        });
        const prevRaw = row?.value;
        const prev =
          prevRaw && typeof prevRaw === 'object' && prevRaw !== null
            ? { ...(prevRaw as Record<string, unknown>) }
            : {};
        if (prev['craftResetCycle'] === cycleStamp) {
          skipped = true;
          return;
        }

        const cleared = await tx.craftItem.deleteMany({});
        const at = new Date().toISOString();
        const nextValue: Prisma.InputJsonValue = {
          ...prev,
          lastResetAt: at,
          clearedCraftItems: cleared.count,
          craftResetCycle: cycleStamp,
        };
        await tx.systemSettings.upsert({
          where: { name: SystemSettingsName.COLLECTION_SEASON },
          create: {
            name: SystemSettingsName.COLLECTION_SEASON,
            value: nextValue,
          },
          update: {
            value: nextValue,
          },
        });
        this.logger.log(
          `Cleared ${cleared.count} craft-table cells; season stamped ${at}`,
        );
      });
      if (skipped) {
        this.logger.warn(
          `Collection craft reset already applied for UTC month ${new Date().toISOString().slice(0, 7)}, skipped (idempotent)`,
        );
      }
    } catch (error) {
      this.logger.error(
        'Collection season reset failed:',
        error instanceof Error ? error.stack : error,
      );
    }
  }

  @Cron(CronExpression.EVERY_HOUR)
  async handleExpiredPayments() {
    try {
      const payments = await this.prisma.payment.updateMany({
        where: {
          status: PaymentStatus.PENDING,
          createdAt: { lt: new Date(Date.now() - 24 * 60 * 60 * 1000) },
        },
        data: { status: PaymentStatus.FAILED },
      });
      this.logger.log(`Expired payments updated: ${payments.count}`);
    } catch (error) {
      this.logger.error('Failed to process expired payments:', error);
    }
  }

  @Cron(CronExpression.EVERY_DAY_AT_MIDNIGHT)
  async deleteExpiredCompensations() {
    try {
      const result = await this.prisma.compensation.deleteMany({
        where: {
          createdAt: { lt: new Date(Date.now() - 27 * 24 * 60 * 60 * 1000) },
        },
      });
      this.logger.log(`Deleted ${result.count} expired compensations`);
    } catch (error) {
      this.logger.error('Failed to delete expired compensations:', error);
    }
  }

  @Cron(CronExpression.EVERY_HOUR)
  async refreshReferralSettings() {
    try {
      await this.referralService.loadSettings();
      this.logger.log('Referral settings refreshed successfully');
    } catch (error) {
      this.logger.error('Failed to refresh referral settings:', error);
    }
  }

  /**
   * Ежедневный дамп БД в Telegram (04:00 UTC). Включить: ENABLE_DAILY_DB_BACKUP=true
   */
  @Cron('0 4 * * *', {
    timeZone: 'UTC',
  })
  async dailyDatabaseBackup() {
    if (this.config.get<string>('ENABLE_DAILY_DB_BACKUP') !== 'true') {
      return;
    }
    this.logger.log('Starting scheduled DB backup');
    await this.databaseBackup.runScheduledBackup();
  }
}
