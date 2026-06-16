import { Module } from '@nestjs/common';
import { GiftModule } from 'src/gift/gift.module';
import { MarketController } from './market.controller';
import { MarketService } from './market.service';

@Module({
  imports: [GiftModule],
  controllers: [MarketController],
  providers: [MarketService],
  exports: [MarketService],
})
export class MarketModule {}
