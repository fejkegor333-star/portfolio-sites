import {
  Body,
  Controller,
  Get,
  Headers,
  HttpException,
  Post,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import { SkipThrottle } from '@nestjs/throttler';
import type { RawBodyRequest } from '@nestjs/common';
import type { Request, Response } from 'express';
import {
  ApiBearerAuth,
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBody,
  ApiHeader,
} from '@nestjs/swagger';
import { AuthGuard } from '@nestjs/passport';
import { User } from 'src/shared/decorator/user.decorator';
import { CreateInvoiceDto } from './dto/create-invoice.dto';
import { PaymentService } from './payment.service';
import {
  NowpaymentNotificationDto,
  NowpaymentPayoutNotificationDto,
} from './dto/nowpayment.dto';
import { CreatePayoutDto } from './dto/create-payout.dto';
import { InitiatePayoutDto } from './dto/initiate-payout.dto';
import { InitiateTonPaymentDto } from './dto/initiate-ton-payment.dto';

@Controller('payment')
@ApiTags('Payment')
export class PaymentController {
  constructor(private paymentService: PaymentService) {}

  @Get('ton/history')
  @ApiBearerAuth('JWT')
  @UseGuards(AuthGuard('jwt'))
  @ApiOperation({
    summary: 'Get TON payment history',
    description: 'Returns list of TON payments for authenticated user',
  })
  @ApiResponse({
    status: 200,
    description: 'Payment history retrieved successfully',
  })
  async getTonPaymentHistory(@User('id') userId: string) {
    return await this.paymentService.getTonPaymentHistory(userId);
  }

  @Get('withdrawal/info')
  @ApiBearerAuth('JWT')
  @UseGuards(AuthGuard('jwt'))
  @ApiOperation({ summary: 'Лимиты и условия вывода (ТЗ п.11)' })
  async getWithdrawalInfo(@User('id') userId: string) {
    return await this.paymentService.getWithdrawalInfo(userId);
  }

  @Post('stars/invoice')
  @ApiBearerAuth('JWT')
  @UseGuards(AuthGuard('jwt'))
  @ApiBody({ type: CreateInvoiceDto })
  async createStarsInvoice(
    @User('id') userId: string,
    @Body() data: CreateInvoiceDto,
  ) {
    return await this.paymentService.createStarsTopUpInvoice(userId, data);
  }

  @Post('cryptobot/invoice')
  @ApiBearerAuth('JWT')
  @UseGuards(AuthGuard('jwt'))
  @ApiBody({ type: CreateInvoiceDto })
  async createCryptoBotInvoice(
    @User('id') userId: string,
    @Body() data: CreateInvoiceDto,
  ) {
    return await this.paymentService.createCryptoBotTopUpInvoice(userId, data);
  }

  @Post('cryptobot/webhook')
  @SkipThrottle()
  @ApiOperation({ summary: 'Crypto Pay webhook (invoice_paid)' })
  async cryptoBotWebhook(
    @Req() req: RawBodyRequest<Request>,
    @Headers('crypto-pay-api-signature') sigLower: string,
    @Headers('Crypto-Pay-Api-Signature') sigMixed: string,
  ) {
    const signature = sigLower || sigMixed;
    const raw =
      req.rawBody instanceof Buffer
        ? req.rawBody.toString('utf8')
        : JSON.stringify(req.body ?? {});
    return await this.paymentService.handleCryptoBotWebhook(raw, signature);
  }

  @Post('anypay/initiate')
  @ApiBearerAuth('JWT')
  @UseGuards(AuthGuard('jwt'))
  @ApiOperation({
    summary: 'Пополнение баланса через AnyPay',
    description:
      'Возвращает URL и поля для POST-формы на https://anypay.io/merchant',
  })
  @ApiBody({ type: CreateInvoiceDto })
  async anypayInitiate(
    @User('id') userId: string,
    @Body() data: CreateInvoiceDto,
  ) {
    return await this.paymentService.createAnyPayCheckout(userId, data);
  }

  @Post('anypay/ipn')
  @SkipThrottle()
  @ApiOperation({
    summary: 'AnyPay — оповещение об оплате',
    description:
      'В настройках проекта AnyPay укажите URL: {paymentCallbackBaseUrl}/anypay/ipn (полный путь с /api/payment если так задан base). Ответ: текст OK.',
  })
  async anypayIpn(
    @Req() req: RawBodyRequest<Request>,
    @Res({ passthrough: false }) res: Response,
  ) {
    try {
      await this.paymentService.handleAnyPayIpn(req);
      return res.status(200).type('text/plain; charset=utf-8').send('OK');
    } catch (e) {
      const st = e instanceof HttpException ? e.getStatus() : 500;
      const msg =
        e instanceof HttpException
          ? typeof e.getResponse() === 'string'
            ? e.getResponse()
            : JSON.stringify(e.getResponse())
          : 'error';
      return res.status(st).type('text/plain; charset=utf-8').send(String(msg));
    }
  }

  @Post('invoice')
  @ApiBearerAuth('JWT')
  @UseGuards(AuthGuard('jwt'))
  @ApiOperation({
    summary: 'Create payment invoice',
    description:
      'Creates a new payment invoice for the authenticated user to add funds to their balance. Returns payment details including payment URL and crypto address.',
  })
  @ApiBody({ type: CreateInvoiceDto })
  @ApiResponse({
    status: 201,
    description: 'Invoice created successfully',
    schema: {
      type: 'object',
      properties: {
        url: {
          type: 'string',
          description: 'URL to complete payment',
        },
      },
    },
  })
  @ApiResponse({
    status: 400,
    description: 'Bad Request - Invalid amount or currency',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - Invalid or missing JWT token',
  })
  @ApiResponse({
    status: 500,
    description: 'Internal server error',
  })
  async createInvoice(
    @User('id') userId: string,
    @Body() data: CreateInvoiceDto,
  ) {
    return await this.paymentService.createInvoice(userId, data);
  }

  @Post('payout/initiate')
  @ApiBearerAuth('JWT')
  @UseGuards(AuthGuard('jwt'))
  @ApiOperation({
    summary: 'Создать вывод (NOWPayments)',
    description:
      'Один запрос: списание с баланса и создание выплаты на USDT-адрес из профиля. Email и код из письма не используются.',
  })
  @ApiBody({ type: InitiatePayoutDto })
  @ApiResponse({
    status: 201,
    description: 'Payout request initiated successfully',
    schema: {
      type: 'object',
      properties: {
        payoutId: {
          type: 'string',
          description: 'Payout request ID',
        },
        amount: {
          type: 'number',
          description: 'Payout amount',
        },
        status: {
          type: 'string',
          enum: ['PENDING', 'PROCESSING', 'COMPLETED', 'FAILED'],
        },
        estimatedArrival: {
          type: 'string',
          description: 'Estimated time for payout completion',
        },
      },
    },
  })
  @ApiResponse({
    status: 400,
    description: 'Bad Request - Insufficient balance or invalid amount',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - Invalid or missing JWT token',
  })
  @ApiResponse({
    status: 500,
    description: 'Internal server error',
  })
  async initiatePayout(
    @User('id') userId: string,
    @Body() data: InitiatePayoutDto,
  ) {
    return await this.paymentService.initiatePayout(userId, data);
  }

  @Post('ton/initiate')
  @ApiBearerAuth('JWT')
  @UseGuards(AuthGuard('jwt'))
  @ApiOperation({
    summary: 'Initiate TON payment',
    description:
      'Initiates a TON payment for the authenticated user. Creates a payment record with PENDING status.',
  })
  @ApiBody({ type: InitiateTonPaymentDto })
  @ApiResponse({
    status: 201,
    description: 'TON payment initiated successfully',
    schema: {
      type: 'object',
      properties: {
        paymentId: {
          type: 'string',
          description: 'Payment ID',
        },
        amount: {
          type: 'number',
          description: 'Payment amount in USD',
        },
        provider: {
          type: 'string',
          enum: ['NOWPAYMENTS'],
          description: 'Payment provider',
        },
        status: {
          type: 'string',
          enum: ['PENDING', 'COMPLETED', 'FAILED'],
          description: 'Payment status',
        },
        createdAt: {
          type: 'string',
          format: 'date-time',
          description: 'Payment creation timestamp',
        },
      },
    },
  })
  @ApiResponse({
    status: 400,
    description: 'Bad Request - Invalid amount or provider',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - Invalid or missing JWT token',
  })
  @ApiResponse({
    status: 500,
    description: 'Internal server error',
  })
  async initiateTonPayment(
    @User('id') userId: string,
    @Body() data: InitiateTonPaymentDto,
  ) {
    console.log('[PaymentController] TON payment request received:', { userId, data });
    return await this.paymentService.initiateTonPayment(userId, data);
  }

  @Post('payout/create')
  @ApiBearerAuth('JWT')
  @UseGuards(AuthGuard('jwt'))
  @ApiOperation({
    summary: 'Create payout (deprecated)',
    description:
      'Отключено: вывод только через POST /payment/payout/initiate.',
  })
  @ApiBody({ type: CreatePayoutDto })
  @ApiResponse({
    status: 201,
    description: 'Payout created successfully',
    schema: {
      type: 'object',
      properties: {
        payoutId: {
          type: 'string',
          description: 'Payout ID',
        },
        withdrawalId: {
          type: 'string',
          description: 'External withdrawal ID from payment provider',
        },
        amount: {
          type: 'number',
          description: 'Payout amount',
        },
        currency: {
          type: 'string',
          description: 'Payout currency',
        },
        address: {
          type: 'string',
          description: 'Recipient cryptocurrency address',
        },
        status: {
          type: 'string',
          enum: ['PENDING', 'PROCESSING', 'COMPLETED', 'FAILED'],
        },
        createdAt: {
          type: 'string',
          format: 'date-time',
        },
      },
    },
  })
  @ApiResponse({
    status: 400,
    description: 'Bad Request - Insufficient balance or invalid payout details',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - Invalid or missing JWT token',
  })
  @ApiResponse({
    status: 500,
    description: 'Internal server error',
  })
  async createPayout(
    @User('id') userId: string,
    @Body() data: CreatePayoutDto,
  ) {
    return await this.paymentService.createPayout(userId, data);
  }

  @Post('nowpayment/notification')
  @SkipThrottle()
  @ApiOperation({
    summary: 'NOWPayments webhook for payment notifications',
    description:
      'Webhook endpoint for receiving payment status updates from NOWPayments. This endpoint is called by NOWPayments when a payment status changes.',
  })
  @ApiHeader({
    name: 'x-nowpayments-sig',
    description: 'NOWPayments signature for webhook verification',
    required: true,
  })
  @ApiResponse({
    status: 200,
    description: 'Notification processed successfully',
  })
  @ApiResponse({
    status: 400,
    description: 'Bad Request - Invalid signature or payload',
  })
  @ApiResponse({
    status: 500,
    description: 'Internal server error',
  })
  async nowpaymentNotification(
    @Body() data: NowpaymentNotificationDto,
    @Headers('x-nowpayments-sig') signature: string,
  ) {
    return await this.paymentService.nowpaymentNotification(data, signature);
  }

  @Post('nowpayment/payout/notification')
  @SkipThrottle()
  @ApiOperation({
    summary: 'NOWPayments webhook for payout notifications',
    description:
      'Webhook endpoint for receiving payout status updates from NOWPayments. This endpoint is called by NOWPayments when a payout status changes.',
  })
  @ApiHeader({
    name: 'x-nowpayments-sig',
    description: 'NOWPayments signature for webhook verification',
    required: true,
  })
  @ApiResponse({
    status: 200,
    description: 'Payout notification processed successfully',
  })
  @ApiResponse({
    status: 400,
    description: 'Bad Request - Invalid signature or payload',
  })
  @ApiResponse({
    status: 500,
    description: 'Internal server error',
  })
  async nowpaymentPayoutNotification(
    @Body() data: NowpaymentPayoutNotificationDto,
    @Headers('x-nowpayments-sig') signature: string,
  ) {
    return await this.paymentService.nowpaymentPayoutNotification(
      data,
      signature,
    );
  }

  @Post('ton/webhook')
  @SkipThrottle()
  @ApiOperation({
    summary: 'TON webhook (reserved)',
    description: 'Не используется: зачисления TON обрабатываются опросом сети.',
  })
  tonWebhook() {
    throw new HttpException('Not implemented', 501);
  }
}
