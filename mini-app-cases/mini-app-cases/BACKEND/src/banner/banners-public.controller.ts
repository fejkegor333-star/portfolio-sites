import { Controller, Get } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { BannerService } from './banner.service';

@ApiTags('Banners')
@Controller('banners')
export class BannersPublicController {
  constructor(private readonly bannerService: BannerService) {}

  @Get()
  @ApiOperation({ summary: 'Active banners for Mini App (public)' })
  async list() {
    return this.bannerService.listPublic();
  }
}
