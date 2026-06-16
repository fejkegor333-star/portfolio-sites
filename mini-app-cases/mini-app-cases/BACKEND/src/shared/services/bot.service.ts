// bot.service.ts
import {
  Injectable,
  Logger,
  OnApplicationBootstrap,
  OnModuleDestroy,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Bot, InlineKeyboard, InputFile, Keyboard } from 'grammy';
import { createReadStream } from 'fs';
import { Role } from '@prisma/client';
import { PrismaService } from './prisma.service';
import { PaymentCredentialsService } from './payment-credentials.service';
import { getMessages } from '../consts/messages.telegram';
import { getStarsDepositHandlers } from 'src/payment/stars-deposit.registry';
import {
  isTelegramAdminId,
  parseTelegramAdminIds,
} from '../utils/telegram-admin-ids';

@Injectable()
export class BotService implements OnApplicationBootstrap, OnModuleDestroy {
  private readonly logger = new Logger(BotService.name);
  private bot: Bot | null = null;
  private activeToken = '';

  constructor(
    private configService: ConfigService,
    private prisma: PrismaService,
    private readonly paymentCreds: PaymentCredentialsService,
  ) {}

  private mountBot(token: string): void {
    this.bot = new Bot(token);
    this.bot.catch((err) => {
      const e = err.error as Error;
      this.logger.error('grammY error', e);
    });
    this.registerHandlers();
    this.activeToken = token;
  }

  private registerHandlers() {
    if (!this.bot) return;

    this.bot.command('start', async (ctx) => {
      const url = this.configService.getOrThrow('WEBAPP_URL');

      const keyboard = new InlineKeyboard().webApp('🎮 Начать играть', url);

      const welcomeMessage = `
🎉 *Добро пожаловать в MergeVerse!*

Погрузитесь в захватывающий мир слияний и стратегии!

✨ *Что вас ждёт:*
🔹 Объединяйте предметы для создания мощных комбинаций
🔹 Стройте и улучшайте свою уникальную коллекцию
🔹 Соревнуйтесь с игроками со всего мира
🔹 Открывайте редкие награды и достижения
🔹 Участвуйте в розыгрышах ценных призов

🚀 *Готовы начать своё приключение?*
Нажмите на кнопку ниже, чтобы запустить игру!
      `.trim();

      const telegramId = ctx.from.id;
      const adminIds = parseTelegramAdminIds(
        this.configService.get<string>('ADMIN_IDS'),
      );
      const isAdmin = isTelegramAdminId(telegramId, adminIds);
      const adminRole = isAdmin ? Role.ADMIN : Role.USER;

      let photo: string | null = null;
      try {
        const photos = await ctx.api.getUserProfilePhotos(telegramId, {
          limit: 1,
        });
        if (photos.total_count > 0) {
          const fileId = photos.photos[0][0].file_id;
          const file = await ctx.api.getFile(fileId);
          const token = this.paymentCreds.getTelegramBotToken();
          photo = `https://api.telegram.org/file/bot${token}/${file.file_path}`;
        }
      } catch (error) {
        this.logger.warn(
          `Failed to fetch photo for user ${telegramId}:`,
          error,
        );
      }

      await this.prisma.user.upsert({
        where: { telegramId: telegramId.toString() },
        update: { photo: photo, role: adminRole },
        create: {
          telegramId: telegramId.toString(),
          photo: photo,
          role: adminRole,
        },
      });

      await ctx.reply(welcomeMessage, {
        reply_markup: keyboard,
        parse_mode: 'Markdown',
      });

      if (isAdmin) {
        const adminMenuKb = new Keyboard()
          .text('Админ панель')
          .resized()
          .persistent();
        await ctx.reply(
          '🔧 *Администрирование*\n\nДля входа в админ-панель (Mini App) нажмите кнопку *«Админ панель»* на клавиатуре внизу.',
          {
            parse_mode: 'Markdown',
            reply_markup: adminMenuKb,
          },
        );
      }
    });

    this.bot.hears(/^Админ панель$/, async (ctx) => {
      const telegramId = ctx.from?.id;
      if (telegramId === undefined) return;

      const adminIds = parseTelegramAdminIds(
        this.configService.get<string>('ADMIN_IDS'),
      );
      if (!isTelegramAdminId(telegramId, adminIds)) {
        await ctx.reply('У вас нет доступа к админ-панели.');
        return;
      }

      const adminUrl = this.configService.get<string>('ADMIN_WEBAPP_URL');
      if (!adminUrl?.trim()) {
        this.logger.error('ADMIN_WEBAPP_URL is not set');
        await ctx.reply(
          'Админ-панель не настроена на сервере (нет ADMIN_WEBAPP_URL). Обратитесь к разработчику.',
        );
        return;
      }

      const openKb = new InlineKeyboard().webApp(
        '🔐 Открыть админ-панель',
        adminUrl.trim(),
      );

      await ctx.reply(
        'Чтобы открыть *админ-панель*, нажмите кнопку ниже — откроется Telegram Mini App с авторизацией по вашему аккаунту.',
        { reply_markup: openKb, parse_mode: 'Markdown' },
      );
    });

    this.bot.callbackQuery(/^winner_choice:(.+):(.+)$/, async (ctx) => {
      try {
        const [_, winnerId, choice] = ctx.match as RegExpMatchArray;
        const telegramId = ctx.from.id.toString();
        const messages = getMessages('ru');

        const user = await this.prisma.user.findUnique({
          where: { telegramId },
        });

        if (!user) {
          await ctx.answerCallbackQuery({
            text: messages.winner.userNotFound,
            show_alert: true,
          });
          return;
        }

        const winner = await this.prisma.winner.findUnique({
          where: { id: winnerId },
          include: {
            giveaway: {
              include: {
                gift: true,
              },
            },
          },
        });

        if (!winner || winner.userId !== user.id) {
          await ctx.answerCallbackQuery({
            text: messages.winner.winnerNotFound,
            show_alert: true,
          });
          return;
        }

        if (winner.choice !== 'PENDING') {
          await ctx.answerCallbackQuery({
            text: messages.winner.alreadyChosen,
            show_alert: true,
          });
          return;
        }

        await this.prisma.winner.update({
          where: { id: winnerId },
          data: {
            choice: choice === 'gift' ? 'GIFT' : 'COMPENSATION',
          },
        });

        const isGift = choice === 'gift';
        const name = winner.giveaway.gift.name;
        const choiceText = isGift
          ? messages.winner.giftLabel
          : messages.winner.compensationLabel;

        await ctx.editMessageText(
          messages.winner.confirmationMessage(name, choiceText, isGift),
          { parse_mode: 'Markdown' },
        );

        await ctx.answerCallbackQuery({
          text: messages.winner.choiceFixed(choiceText),
        });
      } catch (error) {
        const messages = getMessages('ru');
        this.logger.error('Failed to handle winner choice:', error);
        await ctx.answerCallbackQuery({
          text: messages.winner.error,
          show_alert: true,
        });
      }
    });

    this.bot.on('pre_checkout_query', async (ctx) => {
      const handlers = getStarsDepositHandlers();
      const q = ctx.preCheckoutQuery;
      if (!handlers || !q) {
        await ctx.answerPreCheckoutQuery(false, {
          error_message: 'Платежи временно недоступны',
        });
        return;
      }
      try {
        const res = await handlers.preCheckout(
          q.invoice_payload,
          String(ctx.from?.id ?? ''),
        );
        if (res.ok === false) {
          await ctx.answerPreCheckoutQuery(false, {
            error_message: res.errorMessage.slice(0, 200),
          });
          return;
        }
        await ctx.answerPreCheckoutQuery(true);
      } catch (e) {
        this.logger.error('pre_checkout_query failed', e);
        await ctx.answerPreCheckoutQuery(false, {
          error_message: 'Ошибка проверки платежа',
        });
      }
    });

    this.bot.on('message:successful_payment', async (ctx) => {
      const handlers = getStarsDepositHandlers();
      const sp = ctx.message?.successful_payment;
      if (!handlers || !sp || !ctx.from) return;
      try {
        await handlers.onSuccessfulPayment(
          sp.invoice_payload,
          String(ctx.from.id),
          sp.telegram_payment_charge_id,
        );
      } catch (e) {
        this.logger.error('successful_payment handler failed', e);
      }
    });
  }

  async onApplicationBootstrap() {
    await this.paymentCreds.ensureLoaded();
    await this.startBotIfPossible();
  }

  private async startBotIfPossible(): Promise<void> {
    const token = this.paymentCreds.getTelegramBotToken()?.trim();
    if (!token) {
      this.logger.warn(
        'TELEGRAM_BOT_TOKEN не задан (ни в БД, ни в .env) — бот не запущен',
      );
      return;
    }
    try {
      if (this.bot && this.activeToken === token) {
        return;
      }
      if (this.bot) {
        await this.safeStop();
      }
      this.mountBot(token);
      // Do not await: grammY long polling keeps this Promise pending until stop(),
      // which would block Nest's app.listen() and leave the HTTP API unreachable (502).
      void this.bot!
        .start({
          drop_pending_updates: true,
          allowed_updates: ['message', 'callback_query', 'pre_checkout_query'],
          onStart: () => {
            this.logger.log('Telegram bot launched');
          },
        })
        .catch((error) => {
          this.logger.error('Failed to launch Telegram bot', error as Error);
        });
    } catch (error) {
      this.logger.error('Failed to launch Telegram bot', error as Error);
    }
  }

  /**
   * После смены токена в админке — перезапуск grammY с новым токеном.
   */
  async relaunchFromCredentials(): Promise<void> {
    const token = this.paymentCreds.getTelegramBotToken()?.trim();
    if (!token) {
      this.logger.warn('relaunchFromCredentials: пустой токен, останавливаем бота');
      await this.safeStop();
      this.bot = null;
      this.activeToken = '';
      return;
    }
    if (this.bot && this.activeToken === token) {
      return;
    }
    await this.safeStop();
    this.mountBot(token);
    try {
      void this.bot!
        .start({
          drop_pending_updates: true,
          allowed_updates: ['message', 'callback_query', 'pre_checkout_query'],
          onStart: () => {
            this.logger.log('Telegram bot relaunched after credential change');
          },
        })
        .catch((e) => {
          this.logger.error('relaunchFromCredentials failed', e as Error);
        });
    } catch (e) {
      this.logger.error('relaunchFromCredentials failed', e as Error);
    }
  }

  private async safeStop(): Promise<void> {
    if (!this.bot) return;
    try {
      await this.bot.stop();
    } catch {
      /* ignore */
    }
    this.bot = null;
  }

  async onModuleDestroy() {
    await this.safeStop();
    this.logger.log('Telegram bot stopped');
  }

  requireBot(): Bot {
    if (!this.bot) {
      throw new Error('Telegram bot is not running');
    }
    return this.bot;
  }

  async createStarsInvoiceLink(
    payload: string,
    starsAmount: number,
  ): Promise<string> {
    return this.requireBot().api.createInvoiceLink(
      'Пополнение баланса',
      'Оплата Telegram Stars',
      payload,
      '',
      'XTR',
      [{ label: 'Баланс', amount: starsAmount }],
    );
  }

  async sendMessage(telegramId: string, text: string) {
    try {
      await this.requireBot().api.sendMessage(telegramId, text, {
        parse_mode: 'HTML',
      });
    } catch (error) {
      this.logger.error(`Failed to send message to ${telegramId}:`, error);
      throw error;
    }
  }

  /**
   * Отправить уведомление пользователю по внутреннему userId (не telegramId).
   * Ошибки подавляются — не блокирует основной поток.
   */
  async sendNotifyByUserId(userId: string, text: string): Promise<void> {
    try {
      const user = await this.prisma.user.findUnique({
        where: { id: userId },
        select: { telegramId: true, notificationsEnabled: true },
      });
      if (!user?.telegramId) return;
      if (!user.notificationsEnabled) return;
      await this.sendMessage(user.telegramId, text);
    } catch {
      /* бот выключен или лимиты API */
    }
  }

  /**
   * Отправка файла всем админам (ADMIN_IDS) или в чаты из BACKUP_TELEGRAM_CHAT_IDS.
   */
  async sendDocumentToAdmins(
    filePath: string,
    filename: string,
    caption: string,
  ): Promise<{ sent: number; failed: number }> {
    const backupRaw = this.configService
      .get<string>('BACKUP_TELEGRAM_CHAT_IDS')
      ?.trim();
    const recipients: string[] = backupRaw
      ? backupRaw
          .split(/[\s,;]+/)
          .map((s) => s.trim())
          .filter(Boolean)
      : Array.from(
          parseTelegramAdminIds(this.configService.get<string>('ADMIN_IDS')),
        );

    if (recipients.length === 0) {
      throw new Error(
        'Нет получателей: задайте ADMIN_IDS или BACKUP_TELEGRAM_CHAT_IDS',
      );
    }

    const api = this.requireBot().api;
    let sent = 0;
    for (const chatId of recipients) {
      try {
        await api.sendDocument(chatId, new InputFile(createReadStream(filePath), filename), {
          caption: caption.slice(0, 1024),
        });
        sent++;
      } catch (e) {
        this.logger.warn(`sendDocument failed for chat ${chatId}`, e);
      }
    }
    const failed = recipients.length - sent;
    if (sent === 0) {
      throw new Error(
        'Не удалось отправить файл ни одному получателю в Telegram',
      );
    }
    return { sent, failed };
  }

  async sendWinnerNotification(
    telegramId: string,
    winnerId: string,
    name: string,
    rarity: string,
  ) {
    try {
      const u = await this.prisma.user.findUnique({
        where: { telegramId },
        select: { notificationsEnabled: true },
      });
      if (u && u.notificationsEnabled === false) return;

      const keyboard = new InlineKeyboard()
        .text('🎁 Получить подарок', `winner_choice:${winnerId}:gift`)
        .text('💵 Компенсация', `winner_choice:${winnerId}:compensation`);

      const message = `
🎉 *Поздравляем! Вы победили в розыгрыше!* 🎉

🎁 *Подарок:* ${name}
💎 *Редкость:* ${rarity}

Пожалуйста, выберите один из вариантов:

🎁 *Получить подарок* — бот отправит запрос в админ-панель с вашими данными. Администратор свяжется с вами для отправки подарка.

💵 *Компенсация* — бот отправит запрос в админ-панель для оформления денежной компенсации. Способ начисления будет согласован с вами индивидуально.

⚠️ *Важно:* После выбора изменить решение будет невозможно.
      `.trim();

      await this.requireBot().api.sendMessage(telegramId, message, {
        reply_markup: keyboard,
        parse_mode: 'Markdown',
      });

      this.logger.log(`Winner notification sent to ${telegramId}`);
    } catch (error) {
      this.logger.error(
        `Failed to send winner notification to ${telegramId}:`,
        error,
      );
    }
  }
}
