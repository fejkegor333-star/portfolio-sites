import { Module } from '@nestjs/common';
import { BannerService } from './banner.service';
import { BannersPublicController } from './banners-public.controller';

@Module({
  controllers: [BannersPublicController],
  providers: [BannerService],
  exports: [BannerService],
})
export class BannerModule {}
