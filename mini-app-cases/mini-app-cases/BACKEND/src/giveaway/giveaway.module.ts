import { Module } from '@nestjs/common';
import { GiveawayController } from './giveaway.controller';
import { GiveawayPublicController } from './giveaway-public.controller';
import { GiveawayService } from './giveaway.service';
import { GiftModule } from 'src/gift/gift.module';

@Module({
  imports: [GiftModule],
  controllers: [GiveawayController, GiveawayPublicController],
  providers: [GiveawayService],
  exports: [GiveawayService],
})
export class GiveawayModule {}
