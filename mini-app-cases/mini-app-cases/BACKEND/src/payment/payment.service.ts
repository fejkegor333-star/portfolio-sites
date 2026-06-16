import { HttpException, Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { NowpaymentService } from './services/nowpayment.service';
import { PrismaService } from 'src/shared/services/prisma.service';
import { CreateInvoiceDto } from './dto/create-invoice.dto';
import {
  Payment,
  PaymentStatus,
  PayoutStatus,
  Prisma,
  Provider,
  ReferralEarningKind,
} from '@prisma/client';
import { ConfigService } from '@nestjs/config';
import {
  NowpaymentNotificationDto,
  NowpaymentPayoutNotificationDto,
} from './dto/nowpayment.dto';
import { ReferralService } from 'src/shared/services/referral.service';
import { CreatePayoutDto } from './dto/create-payout.dto';
import { InitiatePayoutDto } from './dto/initiate-payout.dto';
import { InitiateTonPaymentDto } from './dto/initiate-ton-payment.dto';
import { TonService } from './services/ton.service';
import { BotService } from 'src/shared/services/bot.service';
import { CryptoBotService } from './services/cryptobot.service';
import { AnypayService } from './services/anypay.service';
import type { Request } from 'express';
import { registerStarsDepositHandlers } from './stars-deposit.registry';
import { PaymentCredentialsService } from 'src/shared/services/payment-credentials.service';
import {
  BALANCE_RESERVE_USD,
  grossBalanceDebitForNetPayout,
  isNowPayoutUsdtCurrency,
  MIN_DEPOSIT_USD,
  MIN_WITHDRAW_NET_USD,
  withdrawBlockedUntil,
} from './payment-policies';

@Injectable()
export class PaymentService implements OnModuleInit {
  private readonly logger = new Logger(PaymentService.name);

  constructor(
    private prisma: PrismaService,
    private nowpaymentService: NowpaymentService,
    private configService: ConfigService,
    private referralService: ReferralService,
    private tonService: TonService,
    private botService: BotService,
    private cryptoBotService: CryptoBotService,
    private readonly paymentCreds: PaymentCredentialsService,
    private readonly anypayService: AnypayService,
  ) {
    registerStarsDepositHandlers({
      preCheckout: (payload, telegramId) =>
        this.starsPreCheckout(payload, telegramId),
      onSuccessfulPayment: (payload, telegramId, chargeId) =>
        this.starsOnPaid(payload, telegramId, chargeId),
    });
  }

  private paymentUrls() {
    return this.paymentCreds.getPublicUrls();
  }

  async onModuleInit() {
    this.tonService.setTransactionCallback(
      async (txHash: string, from: string, amount: number, comment: string) => {
        await this.processTonTransaction(txHash, from, amount, comment);
      },
    );
    this.logger.log('TON transaction monitoring initialized');
  }

  async createInvoice(userId: string, data: CreateInvoiceDto) {
    try {
      if (!this.paymentCreds.isNowpaymentsEnabled()) {
        throw new HttpException('Пополнение через NOWPayments отключено', 503);
      }
      this.assertMinDepositUsd(data.amount);
      const payment = await this.prisma.payment.create({
        data: {
          userId: userId,
          amount: data.amount,
          provider: Provider.NOWPAYMENTS,
        },
      });

      const pub = this.paymentUrls();
      return await this.nowpaymentService.createInvoice({
        price_amount: Number((data.amount / 0.99).toFixed(2)),
        price_currency: 'usd',
        order_id: payment.id,
        order_description: 'Merge Verse balance top-up',
        success_url: pub.paymentSuccessUrl,
        cancel_url: pub.paymentCancelUrl,
        ipn_callback_url: `${pub.paymentCallbackBaseUrl}/nowpayment/notification`,
        is_fee_paid_by_user: true,
      });
    } catch (error) {
      if (error instanceof HttpException) throw error;
      this.logger.error('Failed to create invoice:', error);
      throw new HttpException('Failed to create invoice', 500);
    }
  }

  /**
   * Пополнение через AnyPay: форма POST на https://anypay.io/merchant
   */
  async createAnyPayCheckout(userId: string, data: CreateInvoiceDto) {
    try {
      if (!this.paymentCreds.isAnypayEnabled()) {
        throw new HttpException('Пополнение через AnyPay отключено', 503);
      }
      const ap = this.paymentCreds.getAnypay();
      if (!ap.merchantId || !ap.secretKey) {
        throw new HttpException(
          'AnyPay не настроен (merchantId / secretKey в админке или .env)',
          503,
        );
      }
      this.assertMinDepositUsd(data.amount);
      const payId = await this.generateUniqueAnyPayPayId();
      await this.prisma.payment.create({
        data: {
          userId,
          amount: data.amount,
          provider: Provider.ANYPAY,
          status: PaymentStatus.PENDING,
          externalId: payId,
        },
      });

      const amountStr = data.amount.toFixed(2);
      const currency = ap.currency.toUpperCase();
      const desc = (ap.description || 'MergeVerse balance').slice(0, 150);
      const pub = this.paymentUrls();
      const successUrl = pub.paymentSuccessUrl || '';
      const failUrl = pub.paymentCancelUrl || '';

      const sign = this.anypayService.buildFormSign({
        merchantId: ap.merchantId,
        payId,
        amount: amountStr,
        currency,
        desc,
        successUrl,
        failUrl,
        secretKey: ap.secretKey,
      });

      const fields: Record<string, string> = {
        merchant_id: ap.merchantId,
        pay_id: payId,
        amount: amountStr,
        currency,
        desc,
        success_url: successUrl,
        fail_url: failUrl,
        sign,
      };
      if (ap.defaultMethod?.trim()) {
        fields.method = ap.defaultMethod.trim();
      }
      if (ap.lang?.trim()) {
        fields.lang = ap.lang.trim().slice(0, 2);
      }

      this.logger.log(`AnyPay checkout pay_id=${payId} user=${userId} amount=${amountStr} ${currency}`);

      return {
        actionUrl: 'https://anypay.io/merchant',
        method: 'POST' as const,
        fields,
      };
    } catch (error) {
      if (error instanceof HttpException) throw error;
      this.logger.error('Failed to create AnyPay checkout:', error);
      throw new HttpException('Failed to create AnyPay checkout', 500);
    }
  }

  /**
   * Вебхук AnyPay: в кабинете укажите URL {paymentCallbackBaseUrl}/anypay/ipn
   */
  async handleAnyPayIpn(req: Request): Promise<void> {
    const q = (req.query ?? {}) as Record<string, unknown>;
    const b =
      req.body &&
      typeof req.body === 'object' &&
      !Array.isArray(req.body)
        ? (req.body as Record<string, unknown>)
        : {};
    const flat: Record<string, string> = {};
    for (const [k, v] of Object.entries({ ...q, ...b })) {
      if (v === undefined || v === null) continue;
      flat[k] = String(v);
    }

    const ip = this.anypayService.normalizeClientIp(req);
    const ap = this.paymentCreds.getAnypay();
    const skipIpEffective =
      ap.skipIpCheck &&
      (process.env.NODE_ENV !== 'production' ||
        process.env.ALLOW_ANYPAY_SKIP_IP_IN_PRODUCTION === 'true');
    if (
      process.env.NODE_ENV === 'production' &&
      ap.skipIpCheck &&
      process.env.ALLOW_ANYPAY_SKIP_IP_IN_PRODUCTION !== 'true'
    ) {
      this.logger.warn(
        'AnyPay skipIpCheck игнорируется в production (задайте ALLOW_ANYPAY_SKIP_IP_IN_PRODUCTION=true только для отладки — небезопасно)',
      );
    }
    if (!this.anypayService.isTrustedWebhookIp(ip, skipIpEffective)) {
      this.logger.warn(`AnyPay IPN rejected IP=${ip}`);
      throw new HttpException('bad ip', 403);
    }

    if (!ap.merchantId || !ap.secretKey) {
      throw new HttpException('AnyPay not configured', 503);
    }

    const merchantId = flat.merchant_id ?? flat['merchant_id'];
    const payId = flat.pay_id ?? flat['pay_id'];
    const amountStr = flat.amount ?? flat['amount'];
    const currencyRaw = (flat.currency ?? flat['currency'] ?? '').trim();
    const currency = currencyRaw.toUpperCase();
    const statusForSign = (flat.status ?? flat['status'] ?? '').trim();
    const statusNorm = statusForSign.toLowerCase();
    const sign = flat.sign ?? flat['sign'] ?? '';

    if (!merchantId || !payId || !amountStr || !currencyRaw || !statusForSign || !sign) {
      this.logger.warn('AnyPay IPN missing fields', flat);
      throw new HttpException('missing fields', 400);
    }

    if (merchantId !== ap.merchantId) {
      this.logger.warn(`AnyPay IPN merchant mismatch got=${merchantId}`);
      throw new HttpException('bad merchant', 403);
    }

    const okSign = this.anypayService.verifyIpnSign(
      {
        currency: currencyRaw,
        amount: amountStr,
        payId,
        merchantId,
        status: statusForSign,
        secretKey: ap.secretKey,
      },
      sign,
    );
    if (!okSign) {
      this.logger.warn('AnyPay IPN bad sign');
      throw new HttpException('wrong sign', 403);
    }

    if (statusNorm !== 'paid') {
      this.logger.log(
        `AnyPay IPN status=${statusForSign} pay_id=${payId} (no credit)`,
      );
      return;
    }

    const payment = await this.prisma.payment.findFirst({
      where: {
        externalId: payId,
        provider: Provider.ANYPAY,
      },
      include: { user: true },
    });

    if (!payment) {
      this.logger.warn(`AnyPay IPN unknown pay_id=${payId}`);
      return;
    }

    if (payment.status === PaymentStatus.COMPLETED) {
      this.logger.log(`AnyPay IPN already completed pay_id=${payId}`);
      return;
    }

    if (currency !== ap.currency.toUpperCase()) {
      this.logger.error(
        `AnyPay IPN currency mismatch pay_id=${payId} got=${currency} want=${ap.currency}`,
      );
      return;
    }

    const received = parseFloat(String(amountStr).replace(',', '.'));
    const expected = payment.amount.toNumber();
    if (!Number.isFinite(received) || Math.abs(received - expected) > 0.02) {
      this.logger.error(
        `AnyPay IPN amount mismatch pay_id=${payId} got=${received} expected=${expected}`,
      );
      return;
    }

    const txId = flat.transaction_id ?? flat['transaction_id'] ?? payId;

    await this.prisma.$transaction(async (tx) => {
      await this.finalizeDepositInTransaction(tx, payment, String(txId));
    });
    this.logger.log(
      `AnyPay deposit completed payment=${payment.id} user=${payment.userId} amount=${payment.amount}`,
    );
    void this.botService.sendNotifyByUserId(
      payment.userId,
      `💰 Баланс пополнен на <b>$${Number(payment.amount).toFixed(2)}</b>`,
    );
  }

  private async generateUniqueAnyPayPayId(): Promise<string> {
    for (let attempt = 0; attempt < 40; attempt++) {
      const t = Date.now().toString();
      const r = Math.floor(Math.random() * 100000)
        .toString()
        .padStart(5, '0');
      const digits = (t + r).replace(/\D/g, '');
      const payId = digits.slice(-15).padStart(15, '0').slice(0, 15);
      const clash = await this.prisma.payment.findFirst({
        where: { externalId: payId },
        select: { id: true },
      });
      if (!clash) return payId;
    }
    throw new HttpException('Не удалось сформировать pay_id', 500);
  }

  async initiateTonPayment(userId: string, data: InitiateTonPaymentDto) {
    try {
      if (!this.paymentCreds.isTonPaymentsEnabled()) {
        throw new HttpException('Пополнение через TON отключено', 503);
      }
      this.assertMinDepositUsd(data.amount);
      this.logger.log(`[TON Payment] Initiating payment for user ${userId}, amount: ${data.amount} USD`);
      
      const tonPrice = await this.tonService.getPrice();
      this.logger.log(`[TON Payment] Current TON price: ${tonPrice} USD`);
      
      const tonAmount = data.amount / tonPrice;
      this.logger.log(`[TON Payment] Calculated TON amount: ${tonAmount}`);

      const payment = await this.prisma.payment.create({
        data: {
          userId: userId,
          amount: data.amount,
          provider: Provider.TON,
          status: PaymentStatus.PENDING,
        },
      });
      this.logger.log(`[TON Payment] Payment record created with ID: ${payment.id}`);

      const walletAddress = this.paymentCreds.getTon().walletAddress;
      if (!walletAddress) {
        throw new HttpException(
          'TON кошелёк не настроен (админка или TON_WALLET_ADDRESS)',
          503,
        );
      }
      this.logger.log(`[TON Payment] Wallet address: ${walletAddress}`);

      const response = {
        paymentId: payment.id,
        amount: data.amount,
        /** Та же величина, что используется при сверке входящей tx (±2%) */
        tonAmount: Number(tonAmount.toFixed(6)),
        tonPrice: Number(tonPrice.toFixed(4)),
        walletAddress: walletAddress,
        provider: payment.provider,
        status: payment.status,
        createdAt: payment.createdAt,
      };
      
      this.logger.log(`[TON Payment] Response prepared:`, JSON.stringify(response));
      return response;
    } catch (error) {
      if (error instanceof HttpException) throw error;
      this.logger.error('[TON Payment] Failed to initiate TON payment:', error);
      this.logger.error('[TON Payment] Error stack:', error.stack);
      throw new HttpException('Failed to initiate TON payment', 500);
    }
  }

  async initiatePayout(userId: string, data: InitiatePayoutDto) {
    try {
      if (!this.paymentCreds.isNowpaymentsEnabled()) {
        throw new HttpException('Выводы через NOWPayments отключены', 503);
      }

      const user = await this.prisma.user.findUnique({
        where: { id: userId },
      });

      if (!user) {
        throw new HttpException('User not found', 404);
      }

      const payoutAddress = (data.address?.trim() || user.cryptoWallet || '').trim();
      if (!payoutAddress) {
        throw new HttpException(
          'Укажите адрес кошелька для вывода',
          400,
        );
      }

      const npCreds = this.paymentCreds.getNowpayments();
      let payoutCurrency: string;
      if (data.payoutCurrency?.trim()) {
        const c = data.payoutCurrency.trim().toLowerCase();
        if (!isNowPayoutUsdtCurrency(c)) {
          throw new HttpException('Недопустимая сеть вывода', 400);
        }
        payoutCurrency = c;
      } else {
        payoutCurrency = npCreds.payoutCurrency || 'usdtton';
      }

      const isValid = await this.nowpaymentService.validate(
        payoutAddress,
        payoutCurrency,
      );
      if (!isValid) {
        throw new HttpException(
          'Адрес не прошёл проверку NOWPayments для выбранной сети',
          400,
        );
      }

      if (data.amount < MIN_WITHDRAW_NET_USD) {
        throw new HttpException(
          `Минимальная сумма вывода: $${MIN_WITHDRAW_NET_USD}`,
          400,
        );
      }

      const fee = await this.nowpaymentService.getPayoutFee(
        data.amount,
        payoutCurrency,
      );
      const totalAmount = grossBalanceDebitForNetPayout(data.amount, fee);

      if (user.balance.toNumber() < BALANCE_RESERVE_USD + totalAmount) {
        throw new HttpException(
          `Недостаточно средств: учтите невыводимый остаток $${BALANCE_RESERVE_USD} и комиссии`,
          400,
        );
      }

      if (user.lastCompletedDepositAt) {
        const blockedUntil = withdrawBlockedUntil(user.lastCompletedDepositAt);
        if (new Date() < blockedUntil) {
          throw new HttpException(
            `Вывод возможен не ранее ${blockedUntil.toLocaleString('ru-RU', { timeZone: 'UTC' })} UTC (15 дней после последнего депозита)`,
            400,
          );
        }
      }

      let createdBatchId: string | null = null;

      await this.prisma.$transaction(async (tx) => {
        await tx.payout.deleteMany({
          where: { userId, status: PayoutStatus.PENDING },
        });

        const payout = await tx.payout.create({
          data: {
            userId,
            amount: data.amount,
            status: PayoutStatus.PENDING,
            payoutWalletAddress: payoutAddress,
          },
        });

        const decrement = await tx.user.updateMany({
          where: {
            id: userId,
            balance: { gte: BALANCE_RESERVE_USD + totalAmount },
          },
          data: {
            balance: { decrement: totalAmount },
          },
        });

        if (decrement.count === 0) {
          throw new HttpException(
            'Insufficient balance or concurrent modification',
            400,
          );
        }

        const npResult = await this.nowpaymentService.createPayout({
          address: payoutAddress,
          amount: totalAmount,
          currency: payoutCurrency,
          unique_external_id: payout.id,
          ipn_callback_url: `${this.paymentUrls().paymentCallbackBaseUrl}/nowpayment/payout/notification`,
        });
        createdBatchId = npResult.batchWithdrawalId;

        await tx.payout.update({
          where: { id: payout.id },
          data: {
            status: PayoutStatus.PROCESSING,
            debitedFromBalance: totalAmount,
            nowpaymentsBatchId: npResult.batchWithdrawalId,
          },
        });

        await tx.email.updateMany({
          where: { userId },
          data: { code: null },
        });
      });

      if (createdBatchId) {
        try {
          await this.nowpaymentService.tryAutoVerifyBatch(createdBatchId);
        } catch (e) {
          this.logger.warn(
            `NOWPayments auto-verify batch ${createdBatchId}:`,
            e,
          );
        }
      }

      this.logger.log(
        `Payout created for user ${userId}, net amount: ${data.amount}`,
      );

      return { status: 'ok', message: 'Payout created successfully' };
    } catch (error) {
      if (error instanceof HttpException) throw error;
      this.logger.error('Failed to initiate payout:', error);
      throw new HttpException('Failed to initiate payout', 500);
    }
  }

  /** @deprecated Вывод выполняется одним запросом POST .../payout/initiate */
  async createPayout(_userId: string, _data: CreatePayoutDto) {
    throw new HttpException(
      'Подтверждение по коду из email отключено. Используйте POST /payment/payout/initiate — вывод создаётся одним запросом.',
      400,
    );
  }

  async nowpaymentNotification(
    data: NowpaymentNotificationDto,
    signature: string,
  ) {
    try {
      const isValid = await this.nowpaymentService.verifySignature(
        data,
        signature,
      );
      if (!isValid) {
        this.logger.warn('Invalid signature for notification', {
          payment_id: data.payment_id,
        });
        throw new HttpException('Invalid signature', 403);
      }

      if (data.payment_status !== 'finished') {
        this.logger.log(
          `Payment ${data.payment_id} status: ${data.payment_status}`,
        );
        return { status: 'ok', message: 'Payment not finished yet' };
      }

      if (!data.order_id) {
        this.logger.error('Missing order_id in notification', data);
        throw new HttpException('Missing order_id', 400);
      }

      const payment = await this.prisma.payment.findUnique({
        where: { id: data.order_id },
        include: { user: true },
      });

      if (!payment) {
        this.logger.error(`Payment not found: ${data.order_id}`);
        throw new HttpException('Payment not found', 404);
      }

      if (payment.status === PaymentStatus.COMPLETED) {
        this.logger.warn(`Payment already completed: ${data.order_id}`);
        return { status: 'ok', message: 'Payment already processed' };
      }

      await this.prisma.$transaction(async (tx) => {
        await this.finalizeDepositInTransaction(
          tx,
          payment,
          data.payment_id.toString(),
        );
        this.logger.log(
          `Payment completed: ${payment.id}, User: ${payment.userId}, Amount: ${payment.amount}`,
        );
      });

      void this.botService.sendNotifyByUserId(
        payment.userId,
        `💰 Баланс пополнен на <b>$${Number(payment.amount).toFixed(2)}</b>`,
      );

      return {
        status: 'ok',
        message: 'Payment processed successfully',
      };
    } catch (error) {
      if (error instanceof HttpException) throw error;
      this.logger.error('Failed to process notification:', error);
      throw new HttpException('Failed to process notification', 500);
    }
  }

  async nowpaymentPayoutNotification(
    data: NowpaymentPayoutNotificationDto,
    signature: string,
  ) {
    try {
      const isValid = await this.nowpaymentService.verifySignature(
        data,
        signature,
      );
      if (!isValid) {
        this.logger.warn('Invalid signature for notification', {
          payout_id: data.unique_external_id,
        });
        throw new HttpException('Invalid signature', 403);
      }

      if (data.status.toLowerCase() === 'failed') {
        if (!data.unique_external_id) {
          this.logger.error('Missing unique_external_id in notification', data);
          throw new HttpException('Missing unique_external_id', 400);
        }
        await this.prisma.$transaction(async (tx) => {
          const payout = await tx.payout.update({
            where: { id: data.unique_external_id },
            data: { status: PayoutStatus.FAILED },
          });
          const refund =
            payout.debitedFromBalance?.toNumber() ?? payout.amount.toNumber();
          await tx.user.update({
            where: { id: payout.userId },
            data: { balance: { increment: refund } },
          });
        });
      }

      if (data.status.toLowerCase() !== 'finished') {
        this.logger.log(`Payment ${data.id} status: ${data.status}`);
        return { status: 'ok', message: 'Payment not finished yet' };
      }

      if (!data.unique_external_id) {
        this.logger.error('Missing unique_external_id in notification', data);
        throw new HttpException('Missing unique_external_id', 400);
      }

      const payout = await this.prisma.payout.findUnique({
        where: { id: data.unique_external_id },
        include: { user: true },
      });

      if (!payout) {
        this.logger.error(`Payment not found: ${data.unique_external_id}`);
        throw new HttpException('Payment not found', 404);
      }

      if (payout.status !== PayoutStatus.PROCESSING) {
        this.logger.warn(
          `Payment already completed: ${data.unique_external_id}`,
        );
        return { status: 'ok', message: 'Payment already processed' };
      }

      await this.prisma.$transaction(async (tx) => {
        await tx.payout.update({
          where: { id: payout.id },
          data: {
            status: PayoutStatus.COMPLETED,
            externalId: data.id.toString(),
          },
        });
      });

      void this.botService.sendNotifyByUserId(
        payout.userId,
        `✅ Вывод средств на <b>$${Number(payout.amount).toFixed(2)}</b> успешно обработан`,
      );

      return {
        status: 'ok',
        message: 'Payment processed successfully',
      };
    } catch (error) {
      if (error instanceof HttpException) throw error;
      this.logger.error('Failed to process notification:', error);
      throw new HttpException('Failed to process notification', 500);
    }
  }

  async processTonTransaction(txHash: string, from: string, amount: number, comment: string) {
    try {
      if (!comment) {
        this.logger.warn(`TON transaction ${txHash} has no comment (payment ID)`);
        return;
      }

      const payment = await this.prisma.payment.findUnique({
        where: { id: comment },
        include: { user: true },
      });

      if (!payment) {
        this.logger.error(`Payment not found for TON transaction: ${comment}`);
        return;
      }

      if (payment.provider !== Provider.TON) {
        this.logger.error(`Payment ${comment} is not a TON payment`);
        return;
      }

      if (payment.status === PaymentStatus.COMPLETED) {
        this.logger.warn(`Payment ${comment} already completed`);
        return;
      }

      const tonPrice = await this.tonService.getPrice();
      const expectedTonAmount = payment.amount.toNumber() / tonPrice;
      const tolerance = expectedTonAmount * 0.02;

      if (Math.abs(amount - expectedTonAmount) > tolerance) {
        this.logger.error(
          `TON amount mismatch for payment ${comment}: expected ${expectedTonAmount}, got ${amount}`,
        );
        return;
      }

      await this.prisma.$transaction(async (tx) => {
        await this.finalizeDepositInTransaction(tx, payment, txHash, from);
        this.logger.log(
          `TON payment completed: ${payment.id}, User: ${payment.userId}, Amount: ${payment.amount} USD, TX: ${txHash}`,
        );
      });

      void this.botService.sendNotifyByUserId(
        payment.userId,
        `💰 Баланс пополнен на <b>$${Number(payment.amount).toFixed(2)}</b>`,
      );
    } catch (error) {
      this.logger.error('Failed to process TON transaction:', error);
    }
  }

  private assertMinDepositUsd(amount: number) {
    if (amount < MIN_DEPOSIT_USD) {
      throw new HttpException(
        `Минимальное пополнение: $${MIN_DEPOSIT_USD}`,
        400,
      );
    }
  }

  /**
   * Зачисление депозита + рефералы + lastCompletedDepositAt (ТЗ п.11).
   */
  private async finalizeDepositInTransaction(
    tx: Prisma.TransactionClient,
    payment: Pick<Payment, 'id' | 'userId' | 'amount'> & {
      user?: { tonWalletAddress: string | null } | null;
    },
    externalId: string,
    tonSenderAddress?: string,
  ) {
    await tx.payment.update({
      where: { id: payment.id },
      data: {
        status: PaymentStatus.COMPLETED,
        externalId,
      },
    });

    const userData: Prisma.UserUpdateInput = {
      balance: { increment: payment.amount },
      lastCompletedDepositAt: new Date(),
    };
    if (tonSenderAddress && !payment.user?.tonWalletAddress) {
      userData.tonWalletAddress = tonSenderAddress;
      this.logger.log(
        `Saved TON wallet address for user ${payment.userId}: ${tonSenderAddress}`,
      );
    }

    await tx.user.update({
      where: { id: payment.userId },
      data: userData,
    });

    const depositUsd = payment.amount.toNumber();
    const referrals = await this.referralService.processDepositReferrals(
      tx,
      payment.userId,
      depositUsd,
    );

    if (referrals.firstLevel) {
      await tx.user.update({
        where: { id: referrals.firstLevel.userId },
        data: {
          balance: { increment: referrals.firstLevel.amount },
        },
      });
      await tx.referralEarning.create({
        data: {
          beneficiaryId: referrals.firstLevel.userId,
          sourceUserId: payment.userId,
          kind: ReferralEarningKind.DEPOSIT_LEVEL_1,
          amount: referrals.firstLevel.amount,
          depositAmountUsd: depositUsd,
          paymentId: payment.id,
        },
      });
      this.logger.log(
        `First level referral: User ${referrals.firstLevel.userId} earned ${referrals.firstLevel.amount} from ${payment.userId}'s deposit`,
      );
    }

    if (referrals.secondLevel) {
      await tx.user.update({
        where: { id: referrals.secondLevel.userId },
        data: {
          balance: { increment: referrals.secondLevel.amount },
        },
      });
      await tx.referralEarning.create({
        data: {
          beneficiaryId: referrals.secondLevel.userId,
          sourceUserId: payment.userId,
          kind: ReferralEarningKind.DEPOSIT_LEVEL_2,
          amount: referrals.secondLevel.amount,
          depositAmountUsd: depositUsd,
          paymentId: payment.id,
        },
      });
      this.logger.log(
        `Second level referral: User ${referrals.secondLevel.userId} earned ${referrals.secondLevel.amount} from ${payment.userId}'s deposit`,
      );
    }
  }

  async createStarsTopUpInvoice(userId: string, data: CreateInvoiceDto) {
    if (!this.paymentCreds.isTelegramStarsPaymentsEnabled()) {
      throw new HttpException('Пополнение через Stars отключено', 503);
    }
    this.assertMinDepositUsd(data.amount);
    const starsPerUsd = this.paymentCreds.getStarsPerUsd();
    const stars = Math.max(1, Math.ceil(data.amount * starsPerUsd));

    const payment = await this.prisma.payment.create({
      data: {
        userId,
        amount: data.amount,
        provider: Provider.TELEGRAM_STARS,
        status: PaymentStatus.PENDING,
      },
    });

    const invoiceUrl = await this.botService.createStarsInvoiceLink(
      payment.id,
      stars,
    );

    return {
      invoiceUrl,
      paymentId: payment.id,
      starsAmount: stars,
      amountUsd: data.amount,
    };
  }

  async createCryptoBotTopUpInvoice(userId: string, data: CreateInvoiceDto) {
    if (!this.paymentCreds.isCryptobotEnabled()) {
      throw new HttpException('Пополнение через Crypto Bot отключено', 503);
    }
    this.assertMinDepositUsd(data.amount);
    if (!this.cryptoBotService.isConfigured()) {
      throw new HttpException('Crypto Bot не настроен', 503);
    }

    const payment = await this.prisma.payment.create({
      data: {
        userId,
        amount: data.amount,
        provider: Provider.CRYPTO_BOT,
        status: PaymentStatus.PENDING,
      },
    });

    const inv = await this.cryptoBotService.createUsdtInvoice({
      amountUsd: data.amount,
      payload: payment.id,
    });

    await this.prisma.payment.update({
      where: { id: payment.id },
      data: { externalId: String(inv.invoiceId) },
    });

    return {
      paymentId: payment.id,
      invoiceId: inv.invoiceId,
      miniAppInvoiceUrl: inv.miniAppInvoiceUrl,
      botInvoiceUrl: inv.botInvoiceUrl,
      webPayUrl: inv.webPayUrl,
    };
  }

  async handleCryptoBotWebhook(rawBody: string, signature: string | undefined) {
    if (!this.cryptoBotService.isConfigured()) {
      throw new HttpException('Crypto Bot отключён', 503);
    }
    if (!this.cryptoBotService.verifyWebhookSignature(rawBody, signature)) {
      this.logger.warn('CryptoBot webhook: bad signature');
      throw new HttpException('Invalid signature', 403);
    }

    let body: Record<string, unknown>;
    try {
      body = JSON.parse(rawBody) as Record<string, unknown>;
    } catch {
      throw new HttpException('Invalid JSON', 400);
    }

    if (body.update_type !== 'invoice_paid') {
      return { ok: true };
    }

    const payload = body.payload as Record<string, unknown> | undefined;
    const paymentId = (payload?.payload as string) || '';
    if (!paymentId) {
      this.logger.warn('CryptoBot webhook: empty payload id');
      return { ok: true };
    }

    const payment = await this.prisma.payment.findUnique({
      where: { id: paymentId },
      include: { user: true },
    });

    if (!payment || payment.provider !== Provider.CRYPTO_BOT) {
      return { ok: true };
    }
    if (payment.status === PaymentStatus.COMPLETED) {
      return { ok: true };
    }

    const paidAmt = Number(payload?.amount ?? 0);
    if (
      paidAmt > 0 &&
      Math.abs(paidAmt - payment.amount.toNumber()) > 0.05
    ) {
      this.logger.error(
        `CryptoBot amount mismatch payment ${paymentId}: expected ${payment.amount}, got ${paidAmt}`,
      );
      return { ok: true };
    }

    const extId = String(payload?.invoice_id ?? payment.externalId ?? '');

    await this.prisma.$transaction(async (tx) => {
      await this.finalizeDepositInTransaction(tx, payment, extId || payment.id);
    });

    void this.botService.sendNotifyByUserId(
      payment.userId,
      `💰 Баланс пополнен на <b>$${Number(payment.amount).toFixed(2)}</b>`,
    );

    return { ok: true };
  }

  async getWithdrawalInfo(userId: string) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      throw new HttpException('User not found', 404);
    }

    const bal = user.balance.toNumber();
    let withdrawalAvailableAt: string | null = null;
    let canWithdrawNow = true;

    if (user.lastCompletedDepositAt) {
      const until = withdrawBlockedUntil(user.lastCompletedDepositAt);
      withdrawalAvailableAt = until.toISOString();
      canWithdrawNow = new Date() >= until;
    }

    return {
      minDepositUsd: MIN_DEPOSIT_USD,
      minWithdrawNetUsd: MIN_WITHDRAW_NET_USD,
      balanceReserveUsd: BALANCE_RESERVE_USD,
      platformWithdrawFeePercent: 6,
      withdrawalCooldownDays: 15,
      balanceUsd: bal,
      lastCompletedDepositAt: user.lastCompletedDepositAt,
      withdrawalAvailableAt,
      canWithdrawNow,
      /** Верхняя граница «на руки» без учёта комиссии NOWPayments (оценка) */
      maxNetWithdrawApproxUsd: Math.max(0, bal - BALANCE_RESERVE_USD),
    };
  }

  private async starsPreCheckout(
    invoicePayload: string,
    telegramUserId: string,
  ): Promise<
    { ok: true } | { ok: false; errorMessage: string }
  > {
    const payment = await this.prisma.payment.findUnique({
      where: { id: invoicePayload },
      include: { user: true },
    });
    if (
      !payment ||
      payment.provider !== Provider.TELEGRAM_STARS ||
      payment.status !== PaymentStatus.PENDING
    ) {
      return { ok: false, errorMessage: 'Счёт не найден или уже оплачен' };
    }
    if (payment.user.telegramId !== telegramUserId) {
      return { ok: false, errorMessage: 'Этот счёт выдан другому аккаунту' };
    }
    return { ok: true };
  }

  private async starsOnPaid(
    invoicePayload: string,
    telegramUserId: string,
    telegramPaymentChargeId: string,
  ) {
    const payment = await this.prisma.payment.findUnique({
      where: { id: invoicePayload },
      include: { user: true },
    });
    if (!payment || payment.provider !== Provider.TELEGRAM_STARS) {
      return;
    }
    if (payment.user.telegramId !== telegramUserId) {
      this.logger.warn(
        `Stars payment user mismatch payment=${invoicePayload} tg=${telegramUserId}`,
      );
      return;
    }
    if (payment.status === PaymentStatus.COMPLETED) {
      return;
    }

    await this.prisma.$transaction(async (tx) => {
      await this.finalizeDepositInTransaction(
        tx,
        payment,
        telegramPaymentChargeId,
      );
    });

    void this.botService.sendNotifyByUserId(
      payment.userId,
      `💰 Баланс пополнен на <b>$${Number(payment.amount).toFixed(2)}</b>`,
    );
  }

  async getTonPaymentHistory(userId: string) {
    try {
      const payments = await this.prisma.payment.findMany({
        where: {
          userId,
          provider: Provider.TON,
        },
        orderBy: {
          createdAt: 'desc',
        },
        take: 50,
      });

      return payments.map(payment => ({
        id: payment.id,
        amount: payment.amount,
        status: payment.status,
        txHash: payment.externalId,
        createdAt: payment.createdAt,
      }));
    } catch (error) {
      this.logger.error('Failed to get TON payment history:', error);
      throw new HttpException('Failed to get payment history', 500);
    }
  }
}
