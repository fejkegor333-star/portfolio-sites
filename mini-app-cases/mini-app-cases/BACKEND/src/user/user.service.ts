import { HttpException, Injectable, Logger } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from 'src/shared/services/prisma.service';
import { TelegramAuthDto } from './dto/telegram-auth.dto';
import {
  parseGiftInviteIdFromStartParam,
  parseReferralSlug,
  parseTelegramWebAppInitDataInsecure,
  type ParsedInitData,
  validateTelegramWebAppData,
} from './utils/telegram.utils';
import { CreateEmailDto } from './dto/create-email.dto';
import { VerifyEmailDto } from './dto/verify-email.dto';
import { UpdateCryptoWalletDto } from './dto/update-crypto-wallet.dto';
import { EmailService } from 'src/shared/services/email.service';
import * as crypto from 'crypto';
import {
  BALANCE_RESERVE_USD,
  MERGEVERSE_WITHDRAW_FEE,
  MIN_DEPOSIT_USD,
  MIN_WITHDRAW_NET_USD,
  WITHDRAWAL_AFTER_DEPOSIT_COOLDOWN_DAYS,
  withdrawBlockedUntil,
} from 'src/payment/payment-policies';
import {
  isTelegramAdminId,
  parseTelegramAdminIds,
} from 'src/shared/utils/telegram-admin-ids';
import {
  CollectionPrizeKind,
  Level,
  MarketListingStatus,
  PaymentStatus,
  PayoutStatus,
  Provider,
  ReferralEarningKind,
  Role,
  WinnerChoice,
} from '@prisma/client';
import { PaymentCredentialsService } from 'src/shared/services/payment-credentials.service';
import { UserBanService } from 'src/shared/services/user-ban.service';

@Injectable()
export class UserService {
  private logger = new Logger(UserService.name);
  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
    private configService: ConfigService,
    private emailService: EmailService,
    private readonly paymentCreds: PaymentCredentialsService,
    private readonly userBan: UserBanService,
  ) {}

  async getProfile(userId: string) {
    try {
      const user = await this.prisma.user.findUnique({
        where: { id: userId },
        select: {
          id: true,
          telegramId: true,
          username: true,
          role: true,
          isBanned: true,
          notificationsEnabled: true,
          balance: true,
          cryptoWallet: true,
          lastCompletedDepositAt: true,
          email: {
            select: {
              email: true,
              isVerified: true,
            },
          },
        },
      });

      if (!user) {
        throw new HttpException('User not found', 404);
      }

      const banned = await this.userBan.resolveEffectiveBanned(userId);
      const isBanned = banned;

      let withdrawalAvailableAt: string | null = null;
      let canWithdrawNow = true;
      if (user.lastCompletedDepositAt) {
        const until = withdrawBlockedUntil(user.lastCompletedDepositAt);
        withdrawalAvailableAt = until.toISOString();
        canWithdrawNow = new Date() >= until;
      }

      const { isBanned: _ib, ...rest } = user;
      return {
        ...rest,
        isBanned,
        paymentRules: {
          minDepositUsd: MIN_DEPOSIT_USD,
          minWithdrawNetUsd: MIN_WITHDRAW_NET_USD,
          balanceReserveUsd: BALANCE_RESERVE_USD,
          platformWithdrawFeePercent: MERGEVERSE_WITHDRAW_FEE * 100,
          withdrawalCooldownDays: WITHDRAWAL_AFTER_DEPOSIT_COOLDOWN_DAYS,
          lastCompletedDepositAt: user.lastCompletedDepositAt,
          withdrawalAvailableAt,
          canWithdrawNow,
        },
      };
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }
      this.logger.error('Failed to get user profile: ', error);
      throw new HttpException('Failed to get user profile', 500);
    }
  }

  /** Сводка реферальной программы для личного кабинета (ТЗ: уровни, история, суммы). */
  async getReferralStats(userId: string) {
    try {
      const level1Users = await this.prisma.user.findMany({
        where: { referredBy: userId },
        select: { id: true },
      });
      const level1Ids = level1Users.map((u) => u.id);
      const level1Count = level1Ids.length;

      const level2Count =
        level1Ids.length === 0
          ? 0
          : await this.prisma.user.count({
              where: { referredBy: { in: level1Ids } },
            });

      const l2Users =
        level1Ids.length === 0
          ? []
          : await this.prisma.user.findMany({
              where: { referredBy: { in: level1Ids } },
              select: { id: true },
            });
      const level2Ids = l2Users.map((u) => u.id);

      const [
        l1Deposits,
        l2Deposits,
        l1PackPurchases,
        l2PackPurchases,
        l1ReferralsWithPackPurchase,
        l2ReferralsWithPackPurchase,
        bonusSum,
        bonusL1FromDeposits,
        bonusL2FromDeposits,
        bonusL1FromCollection,
        bonusL2FromCollection,
        historyRows,
      ] = await Promise.all([
        level1Ids.length === 0
          ? Promise.resolve({ _sum: { amount: null } })
          : this.prisma.payment.aggregate({
              where: {
                userId: { in: level1Ids },
                status: PaymentStatus.COMPLETED,
              },
              _sum: { amount: true },
            }),
        level2Ids.length === 0
          ? Promise.resolve({ _sum: { amount: null } })
          : this.prisma.payment.aggregate({
              where: {
                userId: { in: level2Ids },
                status: PaymentStatus.COMPLETED,
              },
              _sum: { amount: true },
            }),
        level1Ids.length === 0
          ? Promise.resolve({ _sum: { count: null } })
          : this.prisma.packPurchaseProgress.aggregate({
              where: { userId: { in: level1Ids } },
              _sum: { count: true },
            }),
        level2Ids.length === 0
          ? Promise.resolve({ _sum: { count: null } })
          : this.prisma.packPurchaseProgress.aggregate({
              where: { userId: { in: level2Ids } },
              _sum: { count: true },
            }),
        level1Ids.length === 0
          ? Promise.resolve(
              [] as Array<{ userId: string; _count: { _all: number } }>,
            )
          : this.prisma.packPurchaseProgress.groupBy({
              by: ['userId'],
              where: {
                userId: { in: level1Ids },
                count: { gt: 0 },
              },
              _count: { _all: true },
            }),
        level2Ids.length === 0
          ? Promise.resolve(
              [] as Array<{ userId: string; _count: { _all: number } }>,
            )
          : this.prisma.packPurchaseProgress.groupBy({
              by: ['userId'],
              where: {
                userId: { in: level2Ids },
                count: { gt: 0 },
              },
              _count: { _all: true },
            }),
        this.prisma.referralEarning.aggregate({
          where: { beneficiaryId: userId },
          _sum: { amount: true },
        }),
        this.prisma.referralEarning.aggregate({
          where: {
            beneficiaryId: userId,
            kind: ReferralEarningKind.DEPOSIT_LEVEL_1,
          },
          _sum: { amount: true },
        }),
        this.prisma.referralEarning.aggregate({
          where: {
            beneficiaryId: userId,
            kind: ReferralEarningKind.DEPOSIT_LEVEL_2,
          },
          _sum: { amount: true },
        }),
        level1Ids.length === 0
          ? Promise.resolve({ _sum: { amount: null } })
          : this.prisma.referralEarning.aggregate({
              where: {
                beneficiaryId: userId,
                kind: ReferralEarningKind.FULL_COLLECTION,
                sourceUserId: { in: level1Ids },
              },
              _sum: { amount: true },
            }),
        level2Ids.length === 0
          ? Promise.resolve({ _sum: { amount: null } })
          : this.prisma.referralEarning.aggregate({
              where: {
                beneficiaryId: userId,
                kind: ReferralEarningKind.FULL_COLLECTION,
                sourceUserId: { in: level2Ids },
              },
              _sum: { amount: true },
            }),
        this.prisma.referralEarning.findMany({
          where: { beneficiaryId: userId },
          orderBy: { createdAt: 'desc' },
          take: 100,
          include: {
            sourceUser: {
              select: { username: true, telegramId: true },
            },
          },
        }),
      ]);

      const level1DepositsUsd = Number(l1Deposits._sum.amount ?? 0);
      const level2DepositsUsd = Number(l2Deposits._sum.amount ?? 0);
      const totalReferralDepositsUsd = level1DepositsUsd + level2DepositsUsd;
      const totalBonusEarnedUsd = Number(bonusSum._sum.amount ?? 0);
      const level1BonusEarnedUsd =
        Number(bonusL1FromDeposits._sum.amount ?? 0) +
        Number(bonusL1FromCollection._sum.amount ?? 0);
      const level2BonusEarnedUsd =
        Number(bonusL2FromDeposits._sum.amount ?? 0) +
        Number(bonusL2FromCollection._sum.amount ?? 0);

      const level1ReferralsWithPurchasesCount = l1ReferralsWithPackPurchase.length;
      const level2ReferralsWithPurchasesCount = l2ReferralsWithPackPurchase.length;

      const history = historyRows.map((row) => {
        const label =
          row.sourceUser.username?.trim() ||
          `id ${row.sourceUser.telegramId}`;
        let action: string;
        if (row.kind === 'FULL_COLLECTION') {
          action = 'Полная коллекция реферала';
        } else {
          const dep = row.depositAmountUsd
            ? Number(row.depositAmountUsd)
            : null;
          action =
            dep != null
              ? `Депозит реферала $${dep.toFixed(2)}`
              : 'Депозит реферала';
        }
        return {
          id: row.id,
          createdAt: row.createdAt.toISOString(),
          amount: Number(row.amount),
          kind: row.kind,
          level:
            row.kind === 'DEPOSIT_LEVEL_1'
              ? 1
              : row.kind === 'DEPOSIT_LEVEL_2'
                ? 2
                : null,
          referralLabel: label,
          action,
          depositAmountUsd: row.depositAmountUsd
            ? Number(row.depositAmountUsd)
            : null,
        };
      });

      return {
        level1Count,
        level2Count,
        /** Сколько рефералов L1 сделали хотя бы одну покупку пака (по PackPurchaseProgress) */
        level1ReferralsWithPurchasesCount,
        /** Сколько рефералов L2 сделали хотя бы одну покупку пака */
        level2ReferralsWithPurchasesCount,
        totalReferralsAllLevels: level1Count + level2Count,
        level1DepositsUsd,
        level2DepositsUsd,
        /** Сумма купленных паков (по прогрессу) у рефералов ур. 1 */
        level1PurchasesCount: Number(l1PackPurchases._sum.count ?? 0),
        /** Сумма купленных паков (по прогрессу) у рефералов ур. 2 */
        level2PurchasesCount: Number(l2PackPurchases._sum.count ?? 0),
        totalReferralDepositsUsd,
        totalBonusEarnedUsd,
        level1BonusEarnedUsd,
        level2BonusEarnedUsd,
        history,
      };
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }
      this.logger.error('Failed to get referral stats: ', error);
      throw new HttpException('Failed to get referral stats', 500);
    }
  }

  async telegram(data: TelegramAuthDto): Promise<{ accessToken: string }> {
    try {
      const trustInsecure =
        this.configService.get<string>('TELEGRAM_INITDATA_TRUST_INSECURE') ===
        'true';

      let parsedData: ParsedInitData | undefined;

      if (trustInsecure) {
        this.logger.warn(
          'TELEGRAM_INITDATA_TRUST_INSECURE: подпись initData НЕ проверяется — возможна подделка аккаунта, выключи в проде',
        );
        parsedData = parseTelegramWebAppInitDataInsecure(data.initData);
      } else {
        /**
         * Токен проверки подписи initData ДОЛЖЕН совпадать с тем, что у grammy (PaymentCredentialsService):
         * pick(БД, .env). Раньше здесь был приоритет .env — при разных непустых токенах в БД и .env
         * бот работал с одним, подпись проверялась другим → вечный гость / «Player».
         */
        const envToken = this.configService.get<string>('TELEGRAM_BOT_TOKEN')?.trim();
        /** pick(БД, .env) — тот же токен, что и у grammy */
        const effectiveToken = this.paymentCreds.getTelegramBotToken()?.trim();

        /**
         * Если в админке и в .env заданы разные токены, effective = БД. Пробуем сначала его,
         * потом «голый» .env — раньше env шёл первым и ломал вход при верном токене только в БД.
         */
        const tokensToTry: Array<{ token: string; source: string }> = [];
        if (effectiveToken && envToken && effectiveToken !== envToken) {
          tokensToTry.push({ token: effectiveToken, source: 'effective' });
          tokensToTry.push({ token: envToken, source: 'env' });
        } else if (effectiveToken) {
          tokensToTry.push({ token: effectiveToken, source: 'effective' });
        } else if (envToken) {
          tokensToTry.push({ token: envToken, source: 'env' });
        }

        if (tokensToTry.length === 0) {
          throw new HttpException(
            'Telegram бот не настроен: задай TELEGRAM_BOT_TOKEN в .env или токен провайдера TELEGRAM в админке',
            503,
          );
        }

        /* Диагностика: первые 120 символов initData и ключевые поля */
        const preview = data.initData.slice(0, 120);
        const hasHash = data.initData.includes('hash=');
        const hasUser = data.initData.includes('user=');
        this.logger.log(
          `POST /user/telegram: initData len=${data.initData.length} hasHash=${hasHash} hasUser=${hasUser} preview="${preview}"`,
        );
        this.logger.log(
          `POST /user/telegram: перебираем токены [${tokensToTry.map(t => `${t.source}(len=${t.token.length})`).join(', ')}]`,
        );

        for (const { token, source } of tokensToTry) {
          try {
            parsedData = validateTelegramWebAppData(data.initData, token);
            this.logger.log(`POST /user/telegram: подпись прошла (source=${source})`);
            break;
          } catch {
            this.logger.warn(`POST /user/telegram: source=${source} — невалидная подпись`);
          }
        }

        if (parsedData === undefined) {
          const allowUnverified =
            this.configService.get<string>(
              'TELEGRAM_ALLOW_UNVERIFIED_INITDATA',
            ) === 'true';
          if (allowUnverified) {
            this.logger.warn(
              'TELEGRAM_ALLOW_UNVERIFIED_INITDATA: вход без проверки подписи initData (только для отладки / частной сети)',
            );
            parsedData = parseTelegramWebAppInitDataInsecure(data.initData);
          } else {
            this.logger.error(
              'POST /user/telegram: ни один токен не подошёл к подписи initData — проверьте TELEGRAM_BOT_TOKEN и токен TELEGRAM в админке (тот же бот, что в ссылке мини-аппа / @BotFather). Либо временно TELEGRAM_ALLOW_UNVERIFIED_INITDATA=true',
            );
            throw new HttpException(
              'Подпись Telegram Web App не совпала. Укажите в .env (TELEGRAM_BOT_TOKEN) и в админке токен того же бота, из которого открыто приложение (из @BotFather).',
              400,
            );
          }
        }
      }
      this.logger.log(
        `POST /user/telegram: ok, telegramUserId=${parsedData!.user.id}`,
      );

      if (!parsedData!.user || !parsedData!.user.id) {
        throw new HttpException('Invalid user data', 400);
      }

      const telegramId = String(parsedData.user.id);
      const tgUser = parsedData.user;
      const usernameFromTg = tgUser.username?.trim() || null;
      const photoFromTg = tgUser.photo_url?.trim() || null;

      const adminIds = parseTelegramAdminIds(
        this.configService.get<string>('ADMIN_IDS'),
      );
      const adminRole = isTelegramAdminId(telegramId, adminIds)
        ? Role.ADMIN
        : Role.USER;

      const existing = await this.prisma.user.findUnique({
        where: { telegramId },
        select: { id: true },
      });

      let referredBy: string | undefined;
      const giftInviteId = !existing
        ? parseGiftInviteIdFromStartParam(parsedData.start_param)
        : null;

      if (!existing) {
        const slug = parseReferralSlug(parsedData.start_param);
        if (slug) {
          const link = await this.prisma.referralLink.findUnique({
            where: { slug },
            include: { user: { select: { id: true, telegramId: true } } },
          });
          if (link && link.user.telegramId !== telegramId) {
            referredBy = link.userId;
          }
        }
      }

      const user = await this.prisma.user.upsert({
        where: { telegramId },
        update: {
          role: adminRole,
          username: usernameFromTg,
          ...(photoFromTg ? { photo: photoFromTg } : {}),
        },
        create: {
          telegramId,
          role: adminRole,
          username: usernameFromTg,
          ...(photoFromTg ? { photo: photoFromTg } : {}),
          ...(referredBy ? { referredBy } : {}),
        },
        select: {
          id: true,
          telegramId: true,
          role: true,
          isBanned: true,
        },
      });

      if (!existing && giftInviteId) {
        const gift = await this.prisma.gift.findUnique({
          where: { id: giftInviteId },
          select: { id: true },
        });
        if (gift) {
          try {
            await this.prisma.item.create({
              data: {
                userId: user.id,
                giftId: gift.id,
                level: Level.L1,
                quantity: 1,
                isTradeable: true,
              },
            });
            this.logger.log(
              `Gift invite: granted L1 tradeable gift=${gift.id} to new user=${user.id}`,
            );
          } catch (e) {
            this.logger.warn(
              `Gift invite grant failed user=${user.id} gift=${gift.id}`,
              e,
            );
          }
        }
      }

      const banned = await this.userBan.resolveEffectiveBanned(user.id);
      if (banned) {
        throw new HttpException('User is banned', 403);
      }

      const payload = {
        id: user.id,
        isBanned: false,
      };

      const accessToken = this.jwtService.sign(payload);

      return { accessToken: accessToken };
    } catch (error) {
      if (error instanceof HttpException) {
        const r = error.getResponse();
        this.logger.warn(
          `POST /user/telegram отклонён (${error.getStatus()}): ${typeof r === 'string' ? r : JSON.stringify(r)}`,
        );
        throw error;
      }
      this.logger.error('Failed to authenticate with Telegram: ', error);

      throw new HttpException('Failed to authenticate', 500);
    }
  }

  async getCollectionHistory(userId: string) {
    try {
      const history = await this.prisma.history.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' },
        take: 500,
      });

      return {
        history: history,
      };
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }
    }
  }

  private formatCollectionKind(kind: CollectionPrizeKind): string {
    switch (kind) {
      case CollectionPrizeKind.VERTICAL_LINE:
        return 'Вертикальная линия';
      case CollectionPrizeKind.HORIZONTAL_LINE:
        return 'Горизонтальная линия';
      case CollectionPrizeKind.FULL_COLLECTION:
        return 'Полная коллекция';
      default:
        return String(kind);
    }
  }

  private depositProviderLabel(provider: Provider): string {
    const m: Record<Provider, string> = {
      [Provider.NOWPAYMENTS]: 'Пополнение (NowPayments)',
      [Provider.TON]: 'Пополнение (TON)',
      [Provider.TELEGRAM_STARS]: 'Пополнение (Telegram Stars)',
      [Provider.CRYPTO_BOT]: 'Пополнение (Crypto Bot)',
      [Provider.ANYPAY]: 'Пополнение (AnyPay)',
    };
    return m[provider] ?? 'Пополнение';
  }

  /**
   * Единая лента «Активность» в профиле: реальные события из БД.
   */
  async getActivityFeed(userId: string) {
    type ActivityRow = {
      id: string;
      at: Date;
      type:
        | 'l10_created'
        | 'l10_exchange'
        | 'giveaway_entry'
        | 'giveaway_win'
        | 'card_sold'
        | 'card_bought'
        | 'collection_completed'
        | 'deposit'
        | 'withdrawal';
      details: string;
      amount?: number;
      choice?: 'gift' | 'compensation';
      /** Lottie JSON подарка для строки l10_created */
      giftLottieUrl?: string;
    };

    const rows: ActivityRow[] = [];

    const [
      logs,
      payments,
      payouts,
      asBuyer,
      asSeller,
      entries,
      winners,
      claims,
    ] = await Promise.all([
      this.prisma.userActivityLog.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' },
        take: 100,
      }),
      this.prisma.payment.findMany({
        where: { userId, status: PaymentStatus.COMPLETED },
        orderBy: { createdAt: 'desc' },
        take: 100,
      }),
      this.prisma.payout.findMany({
        where: { userId, status: PayoutStatus.COMPLETED },
        orderBy: { createdAt: 'desc' },
        take: 100,
      }),
      this.prisma.marketListing.findMany({
        where: { buyerId: userId, status: MarketListingStatus.SOLD },
        include: { gift: true },
        orderBy: { updatedAt: 'desc' },
        take: 100,
      }),
      this.prisma.marketListing.findMany({
        where: { sellerId: userId, status: MarketListingStatus.SOLD },
        include: { gift: true },
        orderBy: { updatedAt: 'desc' },
        take: 100,
      }),
      this.prisma.entry.findMany({
        where: { userId },
        include: {
          giveaway: { include: { gift: true } },
          gift: true,
        },
        orderBy: { createdAt: 'desc' },
        take: 100,
      }),
      this.prisma.winner.findMany({
        where: { userId },
        include: { giveaway: { include: { gift: true } } },
        orderBy: { createdAt: 'desc' },
        take: 100,
      }),
      this.prisma.collectionPrizeClaim.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' },
        take: 100,
      }),
    ]);

    const l10GiftNames = new Set<string>();
    for (const l of logs) {
      if (
        (l.kind === 'L10_CRAFT' || l.kind === 'L10_EXCHANGE') &&
        l.giftName
      ) {
        l10GiftNames.add(l.giftName);
      }
    }
    const l10GiftRows =
      l10GiftNames.size > 0
        ? await this.prisma.gift.findMany({
            where: { name: { in: [...l10GiftNames] } },
            select: { name: true, url: true },
          })
        : [];
    const lottieUrlByGiftName = new Map(
      l10GiftRows.map((g) => [g.name, g.url] as const),
    );

    for (const l of logs) {
      if (
        (l.kind === 'L10_CRAFT' || l.kind === 'L10_EXCHANGE') &&
        l.giftName
      ) {
        const rar = l.rarity ? String(l.rarity) : '';
        const isCraft = l.kind === 'L10_CRAFT';
        rows.push({
          id: isCraft ? `l10-${l.id}` : `l10x-${l.id}`,
          at: l.createdAt,
          type: isCraft ? 'l10_created' : 'l10_exchange',
          details: rar ? `${l.giftName} — ${rar}` : l.giftName,
          giftLottieUrl: lottieUrlByGiftName.get(l.giftName),
        });
      }
    }

    for (const p of payments) {
      rows.push({
        id: `dep-${p.id}`,
        at: p.createdAt,
        type: 'deposit',
        details: this.depositProviderLabel(p.provider),
        amount: Number(p.amount),
      });
    }

    for (const po of payouts) {
      rows.push({
        id: `wd-${po.id}`,
        at: po.createdAt,
        type: 'withdrawal',
        details: 'Вывод средств',
        amount: Number(po.amount),
      });
    }

    for (const l of asBuyer) {
      const lv = String(l.level);
      rows.push({
        id: `buy-${l.id}`,
        at: l.updatedAt,
        type: 'card_bought',
        details: `${l.gift.name} ${lv}`,
        amount: Number(l.listPrice),
      });
    }

    for (const l of asSeller) {
      const lv = String(l.level);
      const sellerRecv = Number(l.basePrice) * 0.9;
      rows.push({
        id: `sell-${l.id}`,
        at: l.updatedAt,
        type: 'card_sold',
        details: `${l.gift.name} ${lv}`,
        amount: Math.round(sellerRecv * 100) / 100,
      });
    }

    for (const e of entries) {
      const prize = e.giveaway.gift.name;
      const card = e.gift.name;
      rows.push({
        id: `ent-${e.id}`,
        at: e.createdAt,
        type: 'giveaway_entry',
        details: `Приз: ${prize} · карта ${card}`,
      });
    }

    for (const w of winners) {
      const gname = w.giveaway.gift.name;
      let choice: 'gift' | 'compensation' | undefined;
      if (w.choice === WinnerChoice.GIFT) choice = 'gift';
      else if (w.choice === WinnerChoice.COMPENSATION) choice = 'compensation';

      let details = gname;
      if (w.choice === WinnerChoice.COMPENSATION) details = `${gname} · компенсация`;
      else if (w.choice === WinnerChoice.GIFT) details = `${gname} · приз`;
      else if (w.choice === WinnerChoice.PENDING) details = `${gname} · выбор приза`;

      rows.push({
        id: `win-${w.id}`,
        at: w.createdAt,
        type: 'giveaway_win',
        details,
        choice,
      });
    }

    for (const c of claims) {
      const kindLabel = this.formatCollectionKind(c.kind);
      rows.push({
        id: `col-${c.id}`,
        at: c.createdAt,
        type: 'collection_completed',
        details: `${kindLabel} · ${c.lineKey}`,
      });
    }

    rows.sort((a, b) => b.at.getTime() - a.at.getTime());

    const activities = rows.slice(0, 120).map((r) => ({
      id: r.id,
      at: r.at.toISOString(),
      type: r.type,
      details: r.details,
      amount: r.amount,
      choice: r.choice,
      giftLottieUrl: r.giftLottieUrl,
    }));

    return { activities };
  }

  async createEmail(userId: string, createEmailDto: CreateEmailDto) {
    try {
      // Check if user exists
      const user = await this.prisma.user.findUnique({
        where: { id: userId },
        include: { email: true },
      });

      if (!user) {
        throw new HttpException('User not found', 404);
      }

      // Check if user already has an email
      if (user.email) {
        throw new HttpException(
          'User already has an email associated with their account',
          400,
        );
      }

      // Check if email is already taken by another user
      const existingEmail = await this.prisma.email.findUnique({
        where: { email: createEmailDto.email },
      });

      if (existingEmail) {
        throw new HttpException(
          'This email is already associated with another account',
          400,
        );
      }

      // Generate a 6-digit verification code
      const verificationCode = crypto.randomInt(100000, 999999).toString();

      // Create email record with verification code
      const email = await this.prisma.email.create({
        data: {
          userId,
          email: createEmailDto.email,
          code: verificationCode,
          isVerified: false,
        },
      });

      // Send verification email with timeout
      const emailTimeout = new Promise((_, reject) =>
        setTimeout(() => reject(new Error('Email sending timeout')), 10000),
      );

      await Promise.race([
        this.emailService.sendVerificationEmail(
          createEmailDto.email,
          verificationCode,
        ),
        emailTimeout,
      ]);

      return {
        message: 'Verification code sent to your email',
        email: email.email,
      };
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }
      this.logger.error('Failed to create email: ', error);
      throw new HttpException('Failed to create email', 500);
    }
  }

  async resendVerificationCode(userId: string) {
    try {
      // Find the user's email record
      const emailRecord = await this.prisma.email.findUnique({
        where: { userId },
      });

      if (!emailRecord) {
        throw new HttpException(
          'No email found for this user. Please create an email first',
          404,
        );
      }

      // Check if email is already verified
      if (emailRecord.isVerified) {
        throw new HttpException('Email is already verified', 400);
      }

      // Generate a new 6-digit verification code
      const verificationCode = crypto.randomInt(100000, 999999).toString();

      // Update email record with new verification code
      await this.prisma.email.update({
        where: { userId },
        data: {
          code: verificationCode,
        },
      });

      // Send verification email with timeout
      const emailTimeout = new Promise((_, reject) =>
        setTimeout(() => reject(new Error('Email sending timeout')), 10000),
      );

      await Promise.race([
        this.emailService.sendVerificationEmail(
          emailRecord.email,
          verificationCode,
        ),
        emailTimeout,
      ]);

      return {
        message: 'Verification code resent to your email',
        email: emailRecord.email,
      };
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }
      this.logger.error('Failed to resend verification code: ', error);
      throw new HttpException('Failed to resend verification code', 500);
    }
  }

  async verifyEmail(userId: string, verifyEmailDto: VerifyEmailDto) {
    try {
      // Find the user's email record
      const emailRecord = await this.prisma.email.findUnique({
        where: { userId },
      });

      if (!emailRecord) {
        throw new HttpException('No email found for this user', 404);
      }

      // Check if email is already verified
      if (emailRecord.isVerified) {
        throw new HttpException('Email is already verified', 400);
      }

      // Check if verification code exists
      if (!emailRecord.code) {
        throw new HttpException(
          'No verification code found. Please request a new code',
          400,
        );
      }

      // Verify the code matches
      if (emailRecord.code !== verifyEmailDto.code) {
        throw new HttpException('Invalid verification code', 400);
      }

      // Update email record - mark as verified and remove the code
      const verifiedEmail = await this.prisma.email.update({
        where: { userId },
        data: {
          isVerified: true,
          code: null, // Remove the code after successful verification
        },
      });

      return {
        message: 'Email verified successfully',
        email: verifiedEmail.email,
        isVerified: true,
      };
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }
      this.logger.error('Failed to verify email: ', error);
      throw new HttpException('Failed to verify email', 500);
    }
  }

  async upsertCryptoWallet(
    userId: string,
    updateCryptoWalletDto: UpdateCryptoWalletDto,
  ) {
    try {
      // Upsert the crypto wallet - creates or updates
      const updatedUser = await this.prisma.user.update({
        where: { id: userId },
        data: {
          cryptoWallet: updateCryptoWalletDto.cryptoWallet,
        },
        select: {
          id: true,
          cryptoWallet: true,
        },
      });

      return {
        message: 'Crypto wallet updated successfully',
        cryptoWallet: updatedUser.cryptoWallet,
      };
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }
      this.logger.error('Failed to update crypto wallet: ', error);
      throw new HttpException('Failed to update crypto wallet', 500);
    }
  }

  async updateNotifications(userId: string, enabled: boolean) {
    try {
      const updatedUser = await this.prisma.user.update({
        where: { id: userId },
        data: {
          notificationsEnabled: enabled,
        },
        select: {
          id: true,
          notificationsEnabled: true,
        },
      });

      return {
        message: `Notifications ${enabled ? 'enabled' : 'disabled'}`,
        notificationsEnabled: updatedUser.notificationsEnabled,
      };
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }
      this.logger.error('Failed to update notifications: ', error);
      throw new HttpException('Failed to update notifications', 500);
    }
  }
}
