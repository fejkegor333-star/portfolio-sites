import { Module } from '@nestjs/common';
import { AdminController } from './admin.controller';
import { AdminAuthController } from './admin-auth.controller';
import { AdminService } from './admin.service';
import { AdminOtpService } from './admin-otp.service';
import { AdminOtpGuard } from './admin-otp.guard';
import { GiveawayModule } from 'src/giveaway/giveaway.module';
import { SharedModule } from 'src/shared/shared.module';
import { CollectionModule } from 'src/collection/collection.module';
import { BannerModule } from 'src/banner/banner.module';
import { PaymentModule } from 'src/payment/payment.module';

@Module({
  imports: [
    GiveawayModule,
    SharedModule,
    CollectionModule,
    BannerModule,
    PaymentModule,
  ],
  controllers: [AdminController, AdminAuthController],
  providers: [AdminService, AdminOtpService, AdminOtpGuard],
})
export class AdminModule {}
