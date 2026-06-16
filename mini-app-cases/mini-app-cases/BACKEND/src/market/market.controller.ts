import {
  Body,
  Controller,
  DefaultValuePipe,
  Get,
  Param,
  ParseEnumPipe,
  ParseIntPipe,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { Level } from '@prisma/client';
import { User } from 'src/shared/decorator/user.decorator';
import { CreateMarketListingDto } from './dto/create-listing.dto';
import { ExchangeCardsDto } from './dto/exchange.dto';
import { MarketService } from './market.service';

@Controller('market')
@ApiTags('Market')
@ApiBearerAuth('JWT')
@UseGuards(AuthGuard('jwt'))
export class MarketController {
  constructor(private readonly marketService: MarketService) {}

  @Get('listings')
  @ApiOperation({ summary: 'Active fixed-price card listings (L5+)' })
  async listings(
    @Query('limit', new DefaultValuePipe(300), ParseIntPipe) limit: number,
    @Query('giftId') giftId?: string,
    @Query('level') level?: Level,
  ) {
    return this.marketService.listListings(giftId, level, limit);
  }

  @Get('my-listings')
  @ApiOperation({ summary: 'Current user active listings' })
  async myListings(@User('id') userId: string) {
    return this.marketService.myListings(userId);
  }

  @Post('listings')
  @ApiOperation({ summary: 'List a tradeable L5+ card at 150% of base price' })
  async createListing(
    @User('id') userId: string,
    @Body() dto: CreateMarketListingDto,
  ) {
    return this.marketService.createListing(userId, dto);
  }

  @Post('listings/:id/buy')
  @ApiOperation({ summary: 'Buy listing instantly at fixed price' })
  async buy(@User('id') userId: string, @Param('id') id: string) {
    return this.marketService.buyListing(userId, id);
  }

  @Post('listings/:id/cancel')
  @ApiOperation({ summary: 'Cancel own active listing' })
  async cancel(@User('id') userId: string, @Param('id') id: string) {
    return this.marketService.cancelListing(userId, id);
  }

  @Post('exchange')
  @ApiOperation({
    summary: 'Exchange Common/Rare L1–L4 tradeable cards for random Epic (NT)',
  })
  async exchange(@User('id') userId: string, @Body() dto: ExchangeCardsDto) {
    return this.marketService.exchange(userId, dto);
  }

  @Get('exchange/quote')
  @ApiOperation({
    summary: 'Required total base value (200% of Epic base) for exchange target level',
  })
  async exchangeQuote(
    @Query('targetLevel', new ParseEnumPipe(Level)) targetLevel: Level,
  ) {
    return this.marketService.exchangeQuote(targetLevel);
  }
}
