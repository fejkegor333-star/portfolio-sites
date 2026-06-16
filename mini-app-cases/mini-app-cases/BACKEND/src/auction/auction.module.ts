import { Module } from '@nestjs/common';
import { AuctionService } from './auction.service';
import { GiftModule } from 'src/gift/gift.module';

/** Legacy аукцион: HTTP отключён; сервис остаётся для миграции/ручных сценариев. */
@Module({
  imports: [GiftModule],
  controllers: [],
  providers: [AuctionService],
  exports: [AuctionService],
})
export class AuctionModule {}
