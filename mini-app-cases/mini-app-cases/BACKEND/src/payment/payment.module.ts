import { Module } from '@nestjs/common';
import { PaymentService } from './payment.service';
import { PaymentController } from './payment.controller';
import { NowpaymentService } from './services/nowpayment.service';
import { AnypayService } from './services/anypay.service';
import { SharedModule } from 'src/shared/shared.module';
import { TonService } from './services/ton.service';
import { CryptoBotService } from './services/cryptobot.service';
import { PaymentReloadCoordinator } from './payment-reload.coordinator';

@Module({
  imports: [SharedModule],
  providers: [
    PaymentService,
    NowpaymentService,
    AnypayService,
    TonService,
    CryptoBotService,
    PaymentReloadCoordinator,
  ],
  controllers: [PaymentController],
  exports: [PaymentReloadCoordinator],
})
export class PaymentModule {}
