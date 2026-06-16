import { Module } from '@nestjs/common';
import { PackService } from './pack.service';
import { PackController } from './pack.controller';
import { PackPublicController } from './pack-public.controller';
import { GiftModule } from 'src/gift/gift.module';

@Module({
  imports: [GiftModule],
  providers: [PackService],
  controllers: [PackController, PackPublicController],
})
export class PackModule {}
