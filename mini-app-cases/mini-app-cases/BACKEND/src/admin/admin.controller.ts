import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Patch,
  Query,
  UseGuards,
  Param,
  Post,
  Delete,
  ParseIntPipe,
  DefaultValuePipe,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname, join } from 'path';
import { mkdirSync } from 'fs';
import { promises as fs } from 'fs';
import { randomUUID } from 'crypto';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBody,
} from '@nestjs/swagger';
import { AdminOtpGuard } from './admin-otp.guard';
import { GiveawayService } from 'src/giveaway/giveaway.service';
import { BannerService } from 'src/banner/banner.service';
import { AdminService } from './admin.service';
import { DatabaseBackupService } from 'src/shared/services/database-backup.service';
import { UpdateReferralSettingsDto } from './dto/update-referral-settings.dto';
import { UpdateGiveawayDto } from './dto/update-giveaway.dto';
import { ToggleGiveawayDto } from './dto/toggle-giveaway.dto';
import { UpdateGiveawayStepsDto } from './dto/update-giveaway-steps.dto';
import { ToggleCollectionVisibleDto } from './dto/toggle-collection-visible.dto';
import { ArchiveUserItemsDto } from './dto/archive-items.dto';
import { ToggleUserBanDto } from './dto/toggle-user-ban.dto';
import { DeleteUserDto } from './dto/delete-user.dto';
import { UpdateUserBalanceDto } from './dto/update-user-balance.dto';
import { UpdateVerticalPriceDto } from './dto/update-vertical-price.dto';
import { CreateGiveawayAdminDto } from './dto/create-giveaway-admin.dto';
import { CreateAppBannerDto } from './dto/create-app-banner.dto';
import { UpdateAppBannerDto } from './dto/update-app-banner.dto';
import {
  CreateHolidayPackPromotionDto,
} from './dto/create-holiday-pack-promotion.dto';
import {
  UpdateHolidayPackPromotionDto,
} from './dto/update-holiday-pack-promotion.dto';
import { UpdatePaymentProviderDto } from './dto/update-payment-provider.dto';
import { UpdateUserWalletsDto } from './dto/update-user-wallets.dto';
import { CreateManualUserDto } from './dto/create-manual-user.dto';
import { AddToAllBalancesDto } from './dto/add-to-all-balances.dto';
import { GrantUserItemDto } from './dto/grant-user-item.dto';
import { RemoveUserItemsDto } from './dto/remove-user-items.dto';
import { MassGrantPackDto } from './dto/mass-grant-pack.dto';
import { CreateReferralLinkDto } from './dto/create-referral-link.dto';
import { UpdateReferralLinkDto } from './dto/update-referral-link.dto';
import { UpdateMarketListingDto } from './dto/update-market-listing.dto';
import { UpdateAdminStatsDisplayDto } from './dto/update-admin-stats-display.dto';
import { ManualGiveawayWinnerDto } from './dto/manual-giveaway-winner.dto';
import { ResetCollectionUserDto } from './dto/reset-collection-user.dto';
import { UpdateAuctionAdminDto } from './dto/update-auction-admin.dto';
import { PaymentStatus } from '@prisma/client';
import { GetHallOfFameDto } from 'src/giveaway/dto/get-hall-of-fame.dto';
import {
  BANNER_EXT_BY_MIME,
  detectImageMimeFromBuffer,
} from 'src/shared/utils/image-magic-bytes';

@Controller('admin')
@ApiTags('Admin')
@UseGuards(AdminOtpGuard)
export class AdminController {
  constructor(
    private readonly adminService: AdminService,
    private readonly giveawayService: GiveawayService,
    private readonly bannerService: BannerService,
    private readonly databaseBackupService: DatabaseBackupService,
  ) {}

  @Get('giveaway/winners')
  @ApiOperation({
    summary: 'Get giveaway winners choices',
    description:
      'Retrieves the configuration for how giveaway winners are selected and displayed.',
  })
  @ApiResponse({
    status: 200,
    description: 'Winners choices retrieved successfully',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - Admin access required',
  })
  @ApiResponse({
    status: 500,
    description: 'Internal server error',
  })
  async getWinnersChoices() {
    return this.adminService.getWinnersChoices();
  }

  @Get('referral-settings')
  @ApiOperation({
    summary: 'Get referral system settings',
    description:
      'Retrieves current referral system configuration including rewards, bonuses, and requirements.',
  })
  @ApiResponse({
    status: 200,
    description: 'Referral settings retrieved successfully',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - Admin access required',
  })
  @ApiResponse({
    status: 500,
    description: 'Internal server error',
  })
  async getReferralSettings() {
    return this.adminService.getReferralSettings();
  }

  @Patch('referral-settings')
  @ApiOperation({
    summary: 'Update referral system settings',
    description:
      'Updates the referral system configuration including reward amounts, bonus thresholds, and referral requirements.',
  })
  @ApiBody({ type: UpdateReferralSettingsDto })
  @ApiResponse({
    status: 200,
    description: 'Referral settings updated successfully',
  })
  @ApiResponse({
    status: 400,
    description: 'Bad Request - Invalid settings data',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - Admin access required',
  })
  @ApiResponse({
    status: 500,
    description: 'Internal server error',
  })
  async updateReferralSettings(@Body() data: UpdateReferralSettingsDto) {
    return this.adminService.updateReferralSettings(data);
  }

  @Post('referral-settings/seed-defaults')
  @ApiOperation({
    summary: 'Upsert default referral rows (4% / 2% / $22.50)',
  })
  async seedReferralDefaults() {
    return this.adminService.seedReferralDefaults();
  }

  @Get('giveaways')
  @ApiOperation({
    summary: 'Get all giveaways (Admin)',
    description:
      'Retrieves all giveaways with full details including internal statistics. Admin-only endpoint with complete visibility.',
  })
  @ApiResponse({
    status: 200,
    description: 'All giveaways retrieved successfully',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - Admin access required',
  })
  @ApiResponse({
    status: 500,
    description: 'Internal server error',
  })
  async getAllGiveaways() {
    return this.adminService.getAllGiveaways();
  }

  @Post('giveaways')
  @ApiOperation({ summary: 'Create giveaway' })
  @ApiBody({ type: CreateGiveawayAdminDto })
  async createGiveaway(@Body() dto: CreateGiveawayAdminDto) {
    return this.giveawayService.createGiveaway(
      dto.giftId,
      dto.startAt ? new Date(dto.startAt) : undefined,
      dto.endsAt ? new Date(dto.endsAt) : undefined,
    );
  }

  @Delete('giveaway/:id')
  @ApiOperation({ summary: 'Delete giveaway (rules apply)' })
  async deleteGiveaway(@Param('id') id: string) {
    return this.giveawayService.deleteGiveaway(id);
  }

  @Patch('giveaway/:id')
  @ApiOperation({
    summary: 'Update giveaway',
    description:
      'Updates giveaway details such as title, description, dates, prize information, and entry requirements.',
  })
  @ApiBody({ type: UpdateGiveawayDto })
  @ApiResponse({
    status: 200,
    description: 'Giveaway updated successfully',
  })
  @ApiResponse({
    status: 400,
    description: 'Bad Request - Invalid giveaway data',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - Admin access required',
  })
  @ApiResponse({
    status: 404,
    description: 'Giveaway not found',
  })
  @ApiResponse({
    status: 500,
    description: 'Internal server error',
  })
  async updateGiveaway(
    @Param('id') id: string,
    @Body() data: UpdateGiveawayDto,
  ) {
    return this.adminService.updateGiveaway(id, data);
  }

  @Patch('giveaway/:id/toggle')
  @ApiOperation({
    summary: 'Toggle giveaway active status',
    description:
      'Activates or deactivates a giveaway. Inactive giveaways are not visible to users and cannot accept new entries.',
  })
  @ApiBody({ type: ToggleGiveawayDto })
  @ApiResponse({
    status: 200,
    description: 'Giveaway status toggled successfully',
  })
  @ApiResponse({
    status: 400,
    description: 'Bad Request - Invalid status',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - Admin access required',
  })
  @ApiResponse({
    status: 404,
    description: 'Giveaway not found',
  })
  @ApiResponse({
    status: 500,
    description: 'Internal server error',
  })
  async toggleGiveaway(
    @Param('id') id: string,
    @Body() data: ToggleGiveawayDto,
  ) {
    return this.adminService.toggleGiveaway(id, data);
  }

  @Get('giveaway-steps')
  @ApiOperation({
    summary: 'Get giveaway steps configuration',
    description:
      'Retrieves the available steps/tasks that users can complete to earn giveaway entries (e.g., follow social media, share, invite friends).',
  })
  @ApiResponse({
    status: 200,
    description: 'Giveaway steps retrieved successfully',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - Admin access required',
  })
  @ApiResponse({
    status: 500,
    description: 'Internal server error',
  })
  async getGiveawaySteps() {
    return this.adminService.getGiveawaySteps();
  }

  @Patch('giveaway-steps')
  @ApiOperation({
    summary: 'Update giveaway steps configuration',
    description:
      'Updates the available steps/tasks and their entry values that users can complete to earn giveaway entries.',
  })
  @ApiBody({ type: UpdateGiveawayStepsDto })
  @ApiResponse({
    status: 200,
    description: 'Giveaway steps updated successfully',
  })
  @ApiResponse({
    status: 400,
    description: 'Bad Request - Invalid steps configuration',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - Admin access required',
  })
  @ApiResponse({
    status: 500,
    description: 'Internal server error',
  })
  async updateGiveawaySteps(@Body() data: UpdateGiveawayStepsDto) {
    return this.adminService.updateGiveawaySteps(data);
  }

  @Get('collection-visible')
  @ApiOperation({
    summary: 'Get collection visibility status',
    description:
      'Retrieves the current visibility status of the collection feature.',
  })
  @ApiResponse({
    status: 200,
    description: 'Collection visibility status retrieved successfully',
    schema: {
      type: 'object',
      properties: {
        isVisible: {
          type: 'boolean',
          description: 'Whether the collection is currently visible to users',
          example: true,
        },
      },
    },
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - Admin access required',
  })
  @ApiResponse({
    status: 500,
    description: 'Internal server error',
  })
  async getCollectionVisible() {
    return this.adminService.getCollectionVisible();
  }

  @Patch('collection-visible')
  @ApiOperation({
    summary: 'Toggle collection visibility',
    description:
      'Set whether the collection feature is visible/accessible to users. When set to false, users will receive a 403 error when attempting to access collection endpoints.',
  })
  @ApiBody({ type: ToggleCollectionVisibleDto })
  @ApiResponse({
    status: 200,
    description: 'Collection visibility updated successfully',
    schema: {
      type: 'object',
      properties: {
        isVisible: {
          type: 'boolean',
          description: 'The new visibility status',
          example: false,
        },
      },
    },
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - Admin access required',
  })
  @ApiResponse({
    status: 500,
    description: 'Internal server error',
  })
  async toggleCollectionVisible(@Body() data: ToggleCollectionVisibleDto) {
    return this.adminService.toggleCollectionVisible(data.isVisible);
  }

  @Post('archive-items/user')
  @ApiOperation({
    summary: 'Archive items for a specific user',
    description:
      'Archives all items for a specific user by copying them to the History table and then deleting them from the Item table. This is useful for monthly resets or user-specific cleanups.',
  })
  @ApiBody({ type: ArchiveUserItemsDto })
  @ApiResponse({
    status: 200,
    description: 'User items archived successfully',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
        userId: {
          type: 'string',
          example: '550e8400-e29b-41d4-a716-446655440000',
        },
        telegramId: { type: 'string', example: '123456789' },
        archivedCount: { type: 'number', example: 42 },
        deletedCount: { type: 'number', example: 42 },
        message: {
          type: 'string',
          example: 'Successfully archived 42 items for user 123456789',
        },
      },
    },
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - Admin access required',
  })
  @ApiResponse({
    status: 404,
    description: 'User not found',
  })
  @ApiResponse({
    status: 500,
    description: 'Internal server error',
  })
  async archiveUserItems(@Body() data: ArchiveUserItemsDto) {
    return this.adminService.archiveUserItems(data.userId);
  }

  @Post('archive-items/all')
  @ApiOperation({
    summary: 'Archive items for all users',
    description:
      'Archives all items for all users by copying them to the History table and then deleting them from the Item table. This is typically used for monthly resets. Use with caution as this affects all users.',
  })
  @ApiResponse({
    status: 200,
    description: 'All items archived successfully',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
        archivedCount: { type: 'number', example: 1234 },
        deletedCount: { type: 'number', example: 1234 },
        message: {
          type: 'string',
          example: 'Successfully archived all items from 1234 users',
        },
      },
    },
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - Admin access required',
  })
  @ApiResponse({
    status: 500,
    description: 'Internal server error',
  })
  async archiveAllUsersItems() {
    return this.adminService.archiveAllUsersItems();
  }

  @Patch('user/ban')
  @ApiOperation({
    summary: 'Ban or unban a user',
    description:
      'Toggle the ban status of a user. Banned users will not be able to access the system. Admin users cannot be banned.',
  })
  @ApiBody({ type: ToggleUserBanDto })
  @ApiResponse({
    status: 200,
    description: 'User ban status updated successfully',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
        user: {
          type: 'object',
          properties: {
            id: {
              type: 'string',
              example: '550e8400-e29b-41d4-a716-446655440000',
            },
            telegramId: { type: 'string', example: '123456789' },
            isBanned: { type: 'boolean', example: true },
            role: { type: 'string', example: 'USER' },
          },
        },
        message: {
          type: 'string',
          example: 'User 123456789 banned successfully',
        },
      },
    },
  })
  @ApiResponse({
    status: 400,
    description: 'Cannot ban admin users',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - Admin access required',
  })
  @ApiResponse({
    status: 404,
    description: 'User not found',
  })
  @ApiResponse({
    status: 500,
    description: 'Internal server error',
  })
  async toggleUserBan(@Body() data: ToggleUserBanDto) {
    return this.adminService.toggleUserBan(
      data.userId,
      data.isBanned,
      data.bannedUntil,
    );
  }

  @Delete('user')
  @ApiOperation({
    summary: 'Delete a user',
    description:
      'Permanently delete a user and all their related data (items, auctions, bids, payments, etc.). Admin users cannot be deleted. Use with caution as this action is irreversible.',
  })
  @ApiBody({ type: DeleteUserDto })
  @ApiResponse({
    status: 200,
    description: 'User deleted successfully',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
        deletedUserId: {
          type: 'string',
          example: '550e8400-e29b-41d4-a716-446655440000',
        },
        telegramId: { type: 'string', example: '123456789' },
        message: {
          type: 'string',
          example: 'User 123456789 deleted successfully',
        },
      },
    },
  })
  @ApiResponse({
    status: 400,
    description: 'Cannot delete admin users',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - Admin access required',
  })
  @ApiResponse({
    status: 404,
    description: 'User not found',
  })
  @ApiResponse({
    status: 500,
    description: 'Internal server error',
  })
  async deleteUser(@Body() data: DeleteUserDto) {
    return this.adminService.deleteUser(data.userId);
  }

  @Patch('user/balance')
  @ApiOperation({
    summary: 'Update user balance',
    description:
      'Update the balance of a specific user. This allows admins to manually adjust user balances.',
  })
  @ApiBody({ type: UpdateUserBalanceDto })
  @ApiResponse({
    status: 200,
    description: 'User balance updated successfully',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
        user: {
          type: 'object',
          properties: {
            id: {
              type: 'string',
              example: '550e8400-e29b-41d4-a716-446655440000',
            },
            telegramId: { type: 'string', example: '123456789' },
            balance: { type: 'string', example: '1000.5' },
          },
        },
        oldBalance: { type: 'string', example: '500.0' },
        newBalance: { type: 'string', example: '1000.5' },
        message: {
          type: 'string',
          example: 'User 123456789 balance updated successfully',
        },
      },
    },
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - Admin access required',
  })
  @ApiResponse({
    status: 404,
    description: 'User not found',
  })
  @ApiResponse({
    status: 500,
    description: 'Internal server error',
  })
  async updateUserBalance(@Body() data: UpdateUserBalanceDto) {
    return this.adminService.updateUserBalance(data.userId, data.balance);
  }

  @Post('user/balance/reset-all')
  @ApiOperation({
    summary: 'Reset all user balances',
    description:
      'Reset the balance of all users to 0. This is a destructive operation that affects all users in the system. Use with extreme caution.',
  })
  @ApiResponse({
    status: 200,
    description: 'All user balances reset successfully',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
        affectedUsers: { type: 'number', example: 150 },
        message: {
          type: 'string',
          example: 'Successfully reset balances for 150 users',
        },
      },
    },
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - Admin access required',
  })
  @ApiResponse({
    status: 500,
    description: 'Internal server error',
  })
  async resetAllBalances() {
    return this.adminService.resetAllBalances();
  }

  @Get('users/:id')
  @ApiOperation({ summary: 'User card: referrer, deposits, withdrawals, links' })
  async getUserDetail(@Param('id') id: string) {
    return this.adminService.getUserDetail(id);
  }

  @Get('users')
  @ApiOperation({ summary: 'List users (admin)' })
  async listUsers(
    @Query('q') q?: string,
    @Query('take', new DefaultValuePipe(50), ParseIntPipe) take: number = 50,
    @Query('skip', new DefaultValuePipe(0), ParseIntPipe) skip: number = 0,
  ) {
    return this.adminService.listUsers(q, take, skip);
  }

  @Patch('user/wallets')
  @ApiOperation({ summary: 'Update user TON / crypto wallet fields' })
  @ApiBody({ type: UpdateUserWalletsDto })
  async updateUserWallets(@Body() body: UpdateUserWalletsDto) {
    return this.adminService.updateUserWallets(body.userId, {
      tonWalletAddress: body.tonWalletAddress,
      cryptoWallet: body.cryptoWallet,
    });
  }

  @Post('user/manual')
  @ApiOperation({ summary: 'Создать пользователя вручную (Telegram ID)' })
  @ApiBody({ type: CreateManualUserDto })
  async createManualUser(@Body() body: CreateManualUserDto) {
    return this.adminService.createManualUser(
      body.telegramId,
      body.username,
      body.referredBy,
    );
  }

  @Post('user/balance/add-to-all')
  @ApiOperation({
    summary: 'Добавить (или вычесть) сумму с баланса каждого пользователя',
  })
  @ApiBody({ type: AddToAllBalancesDto })
  async addToAllBalances(@Body() body: AddToAllBalancesDto) {
    return this.adminService.addToAllUserBalances(body.delta);
  }

  @Get('users/:id/balance-ledger')
  @ApiOperation({ summary: 'Лента баланса: депозиты, выводы, реф. начисления' })
  async getUserBalanceLedger(@Param('id') id: string) {
    return this.adminService.getUserBalanceLedger(id);
  }

  @Get('users/:id/activity')
  @ApiOperation({ summary: 'История действий пользователя (UserActivityLog)' })
  async getUserActivity(
    @Param('id') id: string,
    @Query('take', new DefaultValuePipe(100), ParseIntPipe) take: number = 100,
    @Query('skip', new DefaultValuePipe(0), ParseIntPipe) skip: number = 0,
  ) {
    return this.adminService.getUserActivityLog(id, take, skip);
  }

  @Get('users/:id/inventory')
  @ApiOperation({ summary: 'Инвентарь пользователя (агрегация по подаркам/уровням)' })
  async getUserInventory(
    @Param('id') id: string,
    @Query('take', new DefaultValuePipe(200), ParseIntPipe) take: number = 200,
    @Query('skip', new DefaultValuePipe(0), ParseIntPipe) skip: number = 0,
  ) {
    return this.adminService.getUserInventory(id, take, skip);
  }

  @Get('market/listings')
  @ApiOperation({ summary: 'Рынок: список лотов' })
  async listMarketListings(
    @Query('take', new DefaultValuePipe(100), ParseIntPipe) take: number,
    @Query('skip', new DefaultValuePipe(0), ParseIntPipe) skip: number,
    @Query('status') status?: string,
  ) {
    return this.adminService.listMarketListingsAdmin(take, skip, status);
  }

  @Patch('market/listings/:id')
  @ApiOperation({ summary: 'Рынок: цена и/или статус лота' })
  @ApiBody({ type: UpdateMarketListingDto })
  async updateMarketListing(
    @Param('id') id: string,
    @Body() body: UpdateMarketListingDto,
  ) {
    return this.adminService.updateMarketListingAdmin(id, {
      listPrice: body.listPrice,
      status: body.status,
    });
  }

  @Post('user/items/grant')
  @ApiOperation({ summary: 'Выдать карточки в инвентарь' })
  @ApiBody({ type: GrantUserItemDto })
  async grantUserItem(@Body() body: GrantUserItemDto) {
    return this.adminService.grantUserItem(body);
  }

  @Post('user/items/remove')
  @ApiOperation({ summary: 'Удалить предметы по фильтру' })
  @ApiBody({ type: RemoveUserItemsDto })
  async removeUserItems(@Body() body: RemoveUserItemsDto) {
    return this.adminService.removeUserItems(body);
  }

  @Post('packs/grant-all')
  @ApiOperation({ summary: 'Выдать всем пользователям «открытия» платного пака' })
  @ApiBody({ type: MassGrantPackDto })
  async massGrantPack(@Body() body: MassGrantPackDto) {
    return this.adminService.massGrantPackToAll(body.packType, body.count);
  }

  @Post('users/:userId/referral-links')
  @ApiOperation({ summary: 'Добавить реф. ссылку пользователю (макс. 10)' })
  @ApiBody({ type: CreateReferralLinkDto })
  async createUserReferralLink(
    @Param('userId') userId: string,
    @Body() body: CreateReferralLinkDto,
  ) {
    return this.adminService.createReferralLinkForUser(
      userId,
      body.slug,
      body.label,
    );
  }

  @Patch('referral-links/:id')
  @ApiOperation({ summary: 'Редактировать реф. ссылку' })
  @ApiBody({ type: UpdateReferralLinkDto })
  async updateReferralLink(
    @Param('id') id: string,
    @Body() body: UpdateReferralLinkDto,
  ) {
    return this.adminService.updateReferralLinkAdmin(id, {
      slug: body.slug,
      label: body.label,
    });
  }

  @Delete('referral-links/:id')
  @ApiOperation({ summary: 'Удалить реф. ссылку' })
  async deleteReferralLink(@Param('id') id: string) {
    return this.adminService.deleteReferralLinkAdmin(id);
  }

  @Get('stats/display')
  @ApiOperation({ summary: 'Накрутка отображаемых метрик (дельты)' })
  async getStatsDisplay() {
    return this.adminService.getAdminStatsDisplay();
  }

  @Patch('stats/display')
  @ApiOperation({ summary: 'Сохранить дельты для отображения в аналитике' })
  @ApiBody({ type: UpdateAdminStatsDisplayDto })
  async updateStatsDisplay(@Body() body: UpdateAdminStatsDisplayDto) {
    return this.adminService.updateAdminStatsDisplay(body.value);
  }

  @Post('giveaway/:giveawayId/manual-winner')
  @ApiOperation({ summary: 'Ручной победитель (нужен билет в розыгрыше)' })
  @ApiBody({ type: ManualGiveawayWinnerDto })
  async manualGiveawayWinner(
    @Param('giveawayId') giveawayId: string,
    @Body() body: ManualGiveawayWinnerDto,
  ) {
    return this.giveawayService.addManualWinner(giveawayId, body.userId);
  }

  @Get('hall-of-fame')
  @ApiOperation({ summary: 'Зал славы (как giveaway/hall-of-fame, но для админки)' })
  async getHallOfFame(@Query() query: GetHallOfFameDto) {
    return this.giveawayService.getHallOfFame(query);
  }

  @Get('deposits')
  @ApiOperation({ summary: 'List deposits (Payment rows)' })
  async listDeposits(
    @Query('take', new DefaultValuePipe(100), ParseIntPipe) take: number = 100,
    @Query('skip', new DefaultValuePipe(0), ParseIntPipe) skip: number = 0,
    @Query('status') status?: string,
    @Query('userId') userId?: string,
  ) {
    let st: PaymentStatus | undefined;
    if (
      status &&
      (Object.values(PaymentStatus) as string[]).includes(status)
    ) {
      st = status as PaymentStatus;
    }
    return this.adminService.listDeposits(take, skip, {
      status: st,
      userId,
    });
  }

  @Get('finance/withdrawals-load')
  @ApiOperation({
    summary: 'Withdrawals financial load (today UTC + period)',
  })
  async getWithdrawalsFinanceLoad(
    @Query('from') from?: string,
    @Query('to') to?: string,
  ) {
    return this.adminService.getWithdrawalsFinanceLoad(from, to);
  }

  @Get('payouts')
  @ApiOperation({ summary: 'List payout requests' })
  async listPayouts(
    @Query('take', new DefaultValuePipe(100), ParseIntPipe) take: number = 100,
    @Query('skip', new DefaultValuePipe(0), ParseIntPipe) skip: number = 0,
  ) {
    return this.adminService.listPayouts(take, skip);
  }

  @Get('payouts/wallets')
  @ApiOperation({
    summary: 'Список кошельков по активным заявкам на вывод (массовый вывод)',
  })
  async listPayoutInitiatorWallets() {
    return this.adminService.listPayoutInitiatorWallets();
  }

  @Get('overview')
  @ApiOperation({ summary: 'Dashboard aggregates' })
  async getOverview() {
    return this.adminService.getOverview();
  }

  @Post('system/database-backup')
  @ApiOperation({
    summary: 'Ручной дамп БД (pg_dump) и отправка .sql в Telegram',
    description:
      'Нужны: pg_dump (PATH или PG_DUMP_PATH), DATABASE_URL, запущенный бот, ADMIN_IDS или BACKUP_TELEGRAM_CHAT_IDS. Файл до ~48 МБ.',
  })
  async triggerDatabaseBackup() {
    return this.databaseBackupService.runManualBackup();
  }

  @Get('collection-season')
  @ApiOperation({ summary: 'Collection season metadata (read-only)' })
  async getCollectionSeasonAdmin() {
    return this.adminService.getCollectionSeasonAdmin();
  }

  @Post('collection/reset-user')
  @ApiOperation({
    summary: 'Сброс крафта и клеймов коллекции у одного пользователя',
  })
  @ApiBody({ type: ResetCollectionUserDto })
  async resetCollectionUser(@Body() body: ResetCollectionUserDto) {
    return this.adminService.resetUserCollectionGrid(body.userId);
  }

  @Post('collection/reset-all-grid')
  @ApiOperation({
    summary:
      'Глобальный сброс: все CraftItem и CollectionPrizeClaim (осторожно)',
  })
  async resetAllCollectionGrid() {
    return this.adminService.resetAllCollectionGrid();
  }

  @Get('auctions')
  @ApiOperation({ summary: 'Аукционы: список с продавцом и подарком' })
  async listAuctionsAdmin(
    @Query('take', new DefaultValuePipe(100), ParseIntPipe) take: number,
    @Query('skip', new DefaultValuePipe(0), ParseIntPipe) skip: number,
    @Query('status') status?: string,
  ) {
    return this.adminService.listAuctionsAdmin(take, skip, status);
  }

  @Patch('auctions/:id')
  @ApiOperation({ summary: 'Аукцион: статус и/или текущая ставка' })
  @ApiBody({ type: UpdateAuctionAdminDto })
  async updateAuctionAdmin(
    @Param('id') id: string,
    @Body() body: UpdateAuctionAdminDto,
  ) {
    return this.adminService.updateAuctionAdmin(id, {
      status: body.status,
      current: body.current,
    });
  }

  @Get('pricing/vertical')
  @ApiOperation({ summary: 'Vertical (per-level) collection prices' })
  async listVerticalPrices() {
    return this.adminService.listVerticalPrices();
  }

  @Patch('pricing/vertical')
  @ApiOperation({ summary: 'Update vertical price for one level' })
  @ApiBody({ type: UpdateVerticalPriceDto })
  async updateVerticalPrice(@Body() body: UpdateVerticalPriceDto) {
    return this.adminService.updateVerticalPrice(body.level, body.price);
  }

  @Get('payment-providers')
  @ApiOperation({
    summary: 'Платёжные системы (маскированные секреты + URL)',
  })
  async listPaymentProviders() {
    return this.adminService.getPaymentProvidersMasked();
  }

  @Patch('payment-providers/:provider')
  @ApiOperation({
    summary: 'Обновить секреты провайдера и сразу применить (NOWPayments, TON, …)',
  })
  @ApiBody({ type: UpdatePaymentProviderDto })
  async updatePaymentProvider(
    @Param('provider') provider: string,
    @Body() body: UpdatePaymentProviderDto,
  ) {
    return this.adminService.updatePaymentProvider(provider, {
      ...body,
    });
  }

  @Get('banners')
  @ApiOperation({ summary: 'All banners (admin)' })
  async listBannersAdmin() {
    return this.bannerService.listAll();
  }

  @Post('banners/upload')
  @ApiOperation({ summary: 'Загрузить изображение баннера (JPEG/PNG/WebP/GIF)' })
  @UseInterceptors(
    FileInterceptor('file', {
      storage: diskStorage({
        destination: (_req, _file, cb) => {
          const dir = join(process.cwd(), 'uploads', 'banners');
          mkdirSync(dir, { recursive: true });
          cb(null, dir);
        },
        filename: (_req, file, cb) => {
          const ext = extname(file.originalname).toLowerCase() || '.png';
          cb(null, `${randomUUID()}${ext}`);
        },
      }),
      limits: { fileSize: 5 * 1024 * 1024 },
      fileFilter: (_req, file, cb) => {
        const ok = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'].includes(
          file.mimetype,
        );
        cb(null, ok);
      },
    }),
  )
  async uploadBannerFile(
    @UploadedFile() file: { filename: string } | undefined,
  ) {
    if (!file) {
      throw new BadRequestException(
        'Файл не принят. Допустимы JPEG, PNG, WebP, GIF до 5 МБ.',
      );
    }
    const dir = join(process.cwd(), 'uploads', 'banners');
    const tempPath = join(dir, file.filename);
    const buf = await fs.readFile(tempPath);
    const detected = detectImageMimeFromBuffer(buf);
    if (!detected) {
      await fs.unlink(tempPath).catch(() => undefined);
      throw new BadRequestException(
        'Файл не является допустимым изображением (JPEG, PNG, WebP, GIF).',
      );
    }
    const ext = BANNER_EXT_BY_MIME[detected];
    const finalName = `${randomUUID()}${ext}`;
    const finalPath = join(dir, finalName);
    await fs.rename(tempPath, finalPath);
    return { path: `/uploads/banners/${finalName}` };
  }

  @Post('banners')
  @ApiBody({ type: CreateAppBannerDto })
  async createBanner(@Body() dto: CreateAppBannerDto) {
    return this.bannerService.create(dto);
  }

  @Patch('banners/:id')
  @ApiBody({ type: UpdateAppBannerDto })
  async updateBanner(
    @Param('id') id: string,
    @Body() dto: UpdateAppBannerDto,
  ) {
    return this.bannerService.update(id, dto);
  }

  @Delete('banners/:id')
  async deleteBanner(@Param('id') id: string) {
    return this.bannerService.delete(id);
  }

  @Get('holiday-pack-promotions')
  async listHolidayPromotions() {
    return this.adminService.listHolidayPackPromotions();
  }

  @Post('holiday-pack-promotions')
  @ApiBody({ type: CreateHolidayPackPromotionDto })
  async createHolidayPromotion(@Body() dto: CreateHolidayPackPromotionDto) {
    return this.adminService.createHolidayPackPromotion({
      title: dto.title,
      description: dto.description,
      packType: dto.packType,
      discountPercent: dto.discountPercent,
      startsAt: dto.startsAt ? new Date(dto.startsAt) : null,
      endsAt: dto.endsAt ? new Date(dto.endsAt) : null,
      isActive: dto.isActive,
      sortOrder: dto.sortOrder,
    });
  }

  @Patch('holiday-pack-promotions/:id')
  @ApiBody({ type: UpdateHolidayPackPromotionDto })
  async updateHolidayPromotion(
    @Param('id') id: string,
    @Body() dto: UpdateHolidayPackPromotionDto,
  ) {
    return this.adminService.updateHolidayPackPromotion(id, {
      title: dto.title,
      description: dto.description,
      packType: dto.packType,
      discountPercent: dto.discountPercent,
      startsAt:
        dto.startsAt === undefined
          ? undefined
          : dto.startsAt
            ? new Date(dto.startsAt)
            : null,
      endsAt:
        dto.endsAt === undefined
          ? undefined
          : dto.endsAt
            ? new Date(dto.endsAt)
            : null,
      isActive: dto.isActive,
      sortOrder: dto.sortOrder,
    });
  }

  @Delete('holiday-pack-promotions/:id')
  async deleteHolidayPromotion(@Param('id') id: string) {
    return this.adminService.deleteHolidayPackPromotion(id);
  }
}
