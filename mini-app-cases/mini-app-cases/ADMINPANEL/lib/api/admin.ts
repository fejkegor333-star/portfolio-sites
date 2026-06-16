import apiClient, { api } from "../apiClient";

export interface AdminUserRow {
  id: string;
  telegramId: string;
  username: string | null;
  role: "USER" | "ADMIN";
  balance: string;
  isBanned: boolean;
  bannedUntil?: string | null;
  createdAt: string;
  updatedAt: string;
  tonWalletAddress: string | null;
  cryptoWallet: string | null;
  email: { email: string; isVerified: boolean } | null;
  _count: { inventory: number };
}

export interface AdminUsersResponse {
  users: AdminUserRow[];
  total: number;
  take: number;
  skip: number;
}

export interface AdminUserDetailDeposit {
  id: string;
  amount: string;
  provider: string;
  status: string;
  externalId: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface AdminUserDetailWithdrawal {
  id: string;
  amount: string;
  status: string;
  externalId: string | null;
  debitedFromBalance: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface AdminReferralLinkRow {
  id: string;
  userId: string;
  slug: string;
  label: string;
  createdAt: string;
  updatedAt: string;
}

export interface AdminUserDetailResponse {
  user: {
    id: string;
    telegramId: string;
    username: string | null;
    role: string;
    balance: string;
    isBanned: boolean;
    bannedUntil: string | null;
    referredBy: string | null;
    cryptoWallet: string | null;
    tonWalletAddress: string | null;
    lastCompletedDepositAt: string | null;
    createdAt: string;
    updatedAt: string;
    email: { email: string; isVerified: boolean } | null;
  };
  referrer: {
    id: string;
    telegramId: string;
    username: string | null;
  } | null;
  referralMetrics: {
    directCount: number;
    level2ReferralsCount: number;
  };
  referralLinks: AdminReferralLinkRow[];
  inventoryTotalCards: number;
  deposits: AdminUserDetailDeposit[];
  withdrawals: AdminUserDetailWithdrawal[];
}

export interface AdminUserActivityLogRow {
  id: string;
  kind: string;
  giftName: string | null;
  rarity: string | null;
  createdAt: string;
}

export interface AdminUserActivityLogResponse {
  logs: AdminUserActivityLogRow[];
  total: number;
  take: number;
  skip: number;
}

export interface AdminUserInventoryAggRow {
  giftId: string;
  giftName: string;
  giftRarity: string | null;
  giftUrl: string | null;
  level: string;
  isTradeable: boolean;
  quantity: number;
}

export interface AdminUserInventoryResponse {
  items: AdminUserInventoryAggRow[];
  total: number;
  take: number;
  skip: number;
}

export interface DatabaseBackupResponse {
  success: boolean;
  fileName: string;
  bytes: number;
  recipients: { sent: number; failed: number };
  trigger: "manual" | "scheduled";
}

export interface AdminPayoutRow {
  id: string;
  userId: string;
  amount: string;
  status: "PENDING" | "PROCESSING" | "COMPLETED" | "FAILED";
  payoutWalletAddress: string | null;
  externalId: string | null;
  debitedFromBalance: string | null;
  createdAt: string;
  updatedAt: string;
  user: {
    telegramId: string;
    username: string | null;
    tonWalletAddress: string | null;
    cryptoWallet: string | null;
    email: string | null;
  } | null;
}

export interface AdminPayoutsResponse {
  payouts: AdminPayoutRow[];
  total: number;
  take: number;
  skip: number;
}

export interface AdminPayoutWalletsResponse {
  wallets: Array<{
    walletAddress: string;
    requestCount: number;
    totalAmount: string;
    lastRequestedAt: string;
    requests: Array<{
      payoutId: string;
      userId: string;
      telegramId: string | null;
      username: string | null;
      amount: string;
      status: "PENDING" | "PROCESSING" | "COMPLETED" | "FAILED";
      createdAt: string;
    }>;
  }>;
  totalWallets: number;
  totalRequests: number;
}

export interface AdminOverview {
  userCount: number;
  bannedCount: number;
  giftCount: number;
  itemCount: number;
  activeGiveaways: number;
  pendingPayouts: number;
  completedPaymentsTotal: string;
  completedPaymentsCount: number;
  daily?: Array<{
    date: string;
    newUsers: number;
    depositsUsd: string;
    withdrawalsUsd: string;
  }>;
  displayDeltas?: Record<string, number>;
}

export interface AdminCollectionSeason {
  seasonId: string;
  lastResetAt: string | null;
  nextCraftTableResetAt: string;
  raw: unknown;
}

export interface AdminAuctionRow {
  id: string;
  status: string;
  userId: string;
  giftId: string;
  level: string;
  start: string;
  current: string;
  endsAt: string;
  createdAt: string;
  updatedAt: string;
  user: { id: string; telegramId: string; username: string | null };
  gift: { id: string; name: string; rarity: string };
  _count: { bids: number };
}

export interface AdminAuctionsResponse {
  auctions: AdminAuctionRow[];
  total: number;
  take: number;
  skip: number;
}

export interface VerticalPriceRow {
  id: string;
  level: string;
  price: string;
  updatedAt: string;
}

export type ReferralSettingsName =
  | "REFERRAL_FIRST_LEVEL"
  | "REFERRAL_SECOND_LEVEL"
  | "REFERRAL_FULL_COLLECTION";

export type ValueType = "FIXED" | "PERCENTAGE";

export interface ReferralSettingRow {
  id: string;
  name: ReferralSettingsName;
  type: ValueType;
  value: number | string;
  createdAt: string;
  updatedAt: string;
}

export interface UpdateReferralSettingDto {
  name: ReferralSettingsName;
  type: ValueType;
  value: number;
}

export type GiveawayStatus =
  | "PENDING"
  | "ACTIVE"
  | "FINISHED"
  | "CANCELLED";

export interface AdminGiveaway {
  id: string;
  giftId: string;
  status: GiveawayStatus;
  startAt: string;
  endsAt: string;
  createdAt: string;
  updatedAt: string;
  gift?: {
    id: string;
    name: string;
    rarity: string;
    url: string;
  };
  winners?: { id: string; userId: string }[];
  _count?: { entries: number };
}

export interface GiveawayStepsPayload {
  steps: number;
}

export interface AdminWinnerRow {
  id: string;
  userId: string;
  giveawayId: string;
  choice: "GIFT" | "COMPENSATION" | "PENDING";
  isFinished: boolean;
  createdAt: string;
  updatedAt: string;
  user?: { id: string; telegramId: string; username: string | null };
  giveaway?: {
    id: string;
    giftId: string;
    status: GiveawayStatus;
    gift?: { id: string; name: string; rarity: string };
  };
}

export interface User {
  id: string;
  telegramId: string;
  username?: string;
  role: "USER" | "ADMIN";
  isBanned: boolean;
  balance?: string | number;
}

export interface AppBannerRow {
  id: string;
  name: string;
  lottieUrl: string | null;
  imageUrl?: string | null;
  isActive: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface HolidayPackPromotionRow {
  id: string;
  title: string;
  description: string | null;
  packType: string;
  discountPercent: number;
  startsAt: string | null;
  endsAt: string | null;
  isActive: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface HallOfFameRow {
  username: string | null;
  photo: string | null;
  gift: { name: string; rarity: string; url: string } | null;
}

export const adminApi = {
  getOverview: () => api.get<AdminOverview>("/admin/overview"),

  listUsers: (params?: { q?: string; take?: number; skip?: number }) =>
    api.get<AdminUsersResponse>("/admin/users", { params }),

  getUserDetail: (id: string) =>
    api.get<AdminUserDetailResponse>(`/admin/users/${id}`),

  getUserActivityLog: (id: string, params?: { take?: number; skip?: number }) =>
    api.get<AdminUserActivityLogResponse>(`/admin/users/${id}/activity`, {
      params,
    }),

  getUserInventory: (id: string, params?: { take?: number; skip?: number }) =>
    api.get<AdminUserInventoryResponse>(`/admin/users/${id}/inventory`, {
      params,
    }),

  updateUserWallets: (body: {
    userId: string;
    tonWalletAddress?: string | null;
    cryptoWallet?: string | null;
  }) =>
    api.patch<{
      success: boolean;
      user: {
        id: string;
        telegramId: string;
        tonWalletAddress: string | null;
        cryptoWallet: string | null;
      };
      message: string;
    }>("/admin/user/wallets", body),

  triggerDatabaseBackup: () =>
    api.post<DatabaseBackupResponse>("/admin/system/database-backup"),

  listPayouts: (params?: { take?: number; skip?: number }) =>
    api.get<AdminPayoutsResponse>("/admin/payouts", { params }),

  listPayoutInitiatorWallets: () =>
    api.get<AdminPayoutWalletsResponse>("/admin/payouts/wallets"),

  getCollectionSeason: () =>
    api.get<AdminCollectionSeason>("/admin/collection-season"),

  resetCollectionUser: (userId: string) =>
    api.post<{
      success: boolean;
      userId: string;
      deletedCraftItems: number;
      deletedPrizeClaims: number;
    }>("/admin/collection/reset-user", { userId }),

  resetAllCollectionGrid: () =>
    api.post<{
      success: boolean;
      deletedCraftItems: number;
      deletedPrizeClaims: number;
    }>("/admin/collection/reset-all-grid"),

  listAuctions: (params?: {
    take?: number;
    skip?: number;
    status?: string;
  }) => api.get<AdminAuctionsResponse>("/admin/auctions", { params }),

  updateAuction: (id: string, body: { status?: string; current?: string }) =>
    api.patch<{ success: boolean; auction: AdminAuctionRow }>(
      `/admin/auctions/${id}`,
      body
    ),

  getVerticalPrices: () =>
    api.get<VerticalPriceRow[]>("/admin/pricing/vertical"),

  updateVerticalPrice: (body: { level: string; price: number }) =>
    api.patch<VerticalPriceRow>("/admin/pricing/vertical", body),

  getReferralSettings: () =>
    api.get<ReferralSettingRow[]>("/admin/referral-settings"),

  updateReferralSettings: (data: UpdateReferralSettingDto) =>
    api.patch<ReferralSettingRow>("/admin/referral-settings", data),

  seedReferralDefaults: () =>
    api.post<ReferralSettingRow[]>(
      "/admin/referral-settings/seed-defaults"
    ),

  getAllGiveaways: () => api.get<AdminGiveaway[]>("/admin/giveaways"),

  createGiveaway: (body: {
    giftId: string;
    startAt?: string;
    endsAt?: string;
  }) => api.post<AdminGiveaway>("/admin/giveaways", body),

  deleteGiveaway: (id: string) =>
    api.delete<{ success: boolean; id: string }>(`/admin/giveaway/${id}`),

  updateGiveaway: (
    id: string,
    data: { startAt?: string; endsAt?: string; status?: GiveawayStatus }
  ) => api.patch<AdminGiveaway>(`/admin/giveaway/${id}`, data),

  toggleGiveaway: (id: string, active: boolean) =>
    api.patch<AdminGiveaway>(`/admin/giveaway/${id}/toggle`, { active }),

  getGiveawaySteps: () =>
    api.get<GiveawayStepsPayload>("/admin/giveaway-steps"),

  updateGiveawaySteps: (steps: number) =>
    api.patch<GiveawayStepsPayload>("/admin/giveaway-steps", { steps }),

  getCollectionVisible: () =>
    api.get<{ isVisible: boolean }>("/admin/collection-visible"),

  toggleCollectionVisible: (isVisible: boolean) =>
    api.patch<{ isVisible: boolean }>("/admin/collection-visible", {
      isVisible,
    }),

  archiveUserItems: (userId: string) =>
    api.post<{
      success: boolean;
      userId: string;
      telegramId: string;
      archivedCount: number;
      deletedCount: number;
      message: string;
    }>("/admin/archive-items/user", { userId }),

  archiveAllUsersItems: () =>
    api.post<{
      success: boolean;
      archivedCount: number;
      deletedCount: number;
      message: string;
    }>("/admin/archive-items/all"),

  toggleUserBan: (
    userId: string,
    isBanned: boolean,
    bannedUntil?: string
  ) =>
    api.patch<{
      success: boolean;
      user: User & { bannedUntil?: string | null };
      message: string;
    }>("/admin/user/ban", { userId, isBanned, bannedUntil }),

  listDeposits: (params?: {
    take?: number;
    skip?: number;
    status?: string;
    userId?: string;
  }) =>
    api.get<{
      deposits: Array<{
        id: string;
        userId: string;
        amount: string;
        provider: string;
        status: string;
        externalId: string | null;
        createdAt: string;
        updatedAt: string;
        user: { telegramId: string; username: string | null } | null;
      }>;
      total: number;
      take: number;
      skip: number;
    }>("/admin/deposits", { params }),

  getWithdrawalsFinanceLoad: (params?: { from?: string; to?: string }) =>
    api.get<{
      todayUtc: {
        from: string;
        to: string;
        totalAmount: string;
        requestCount: number;
      };
      period: {
        from: string;
        to: string;
        totalAmount: string;
        requestCount: number;
      };
    }>("/admin/finance/withdrawals-load", { params }),

  createManualUser: (body: {
    telegramId: string;
    username?: string | null;
    referredBy?: string | null;
  }) =>
    api.post<{
      success: boolean;
      user: { id: string; telegramId: string; username: string | null; balance: string; createdAt: string };
    }>("/admin/user/manual", body),

  addToAllBalances: (delta: number) =>
    api.post<{ success: boolean; affectedUsers: number; delta: number }>(
      "/admin/user/balance/add-to-all",
      { delta }
    ),

  getUserBalanceLedger: (userId: string) =>
    api.get<{
      entries: Array<{
        at: string;
        type: string;
        amount: string;
        ref: string;
        detail: Record<string, unknown>;
      }>;
    }>(`/admin/users/${userId}/balance-ledger`),

  listMarketListings: (params?: {
    take?: number;
    skip?: number;
    status?: string;
  }) =>
    api.get<{
      listings: Array<{
        id: string;
        sellerId: string;
        giftId: string;
        level: string;
        basePrice: string;
        listPrice: string;
        status: string;
        buyerId: string | null;
        createdAt: string;
        updatedAt: string;
        gift: { id: string; name: string; rarity: string };
        seller: { id: string; telegramId: string; username: string | null };
      }>;
      total: number;
      take: number;
      skip: number;
    }>("/admin/market/listings", { params }),

  updateMarketListing: (
    id: string,
    body: { listPrice?: number; status?: string }
  ) =>
    api.patch<{
      id: string;
      listPrice: string;
      status: string;
      gift: { id: string; name: string };
    }>(`/admin/market/listings/${id}`, body),

  grantUserItem: (body: {
    userId: string;
    giftId: string;
    level: string;
    quantity: number;
    isTradeable: boolean;
  }) =>
    api.post<{
      success: boolean;
      item: {
        id: string;
        quantity: number;
        giftId: string;
        level: string;
        isTradeable: boolean;
      };
    }>("/admin/user/items/grant", body),

  removeUserItems: (body: {
    userId: string;
    giftId?: string;
    level?: string;
    isTradeable?: boolean;
  }) =>
    api.post<{ success: boolean; deletedCount: number }>(
      "/admin/user/items/remove",
      body
    ),

  massGrantPack: (body: { packType: string; count: number }) =>
    api.post<{
      success: boolean;
      affectedUsers: number;
      packType: string;
      count: number;
    }>("/admin/packs/grant-all", body),

  createReferralLink: (
    userId: string,
    body: { slug: string; label: string }
  ) =>
    api.post<{ success: boolean; link: AdminReferralLinkRow }>(
      `/admin/users/${userId}/referral-links`,
      body
    ),

  updateReferralLink: (
    id: string,
    body: { slug?: string; label?: string }
  ) =>
    api.patch<{ success: boolean; link: AdminReferralLinkRow }>(
      `/admin/referral-links/${id}`,
      body
    ),

  deleteReferralLink: (id: string) =>
    api.delete<{ success: boolean; id: string }>(
      `/admin/referral-links/${id}`
    ),

  getStatsDisplay: () =>
    api.get<{ value: Record<string, unknown> }>("/admin/stats/display"),

  updateStatsDisplay: (value: Record<string, number>) =>
    api.patch<{ success: boolean; value: Record<string, number> }>(
      "/admin/stats/display",
      { value }
    ),

  manualGiveawayWinner: (giveawayId: string, userId: string) =>
    api.post<{ success: boolean; winnerId: string }>(
      `/admin/giveaway/${giveawayId}/manual-winner`,
      { userId }
    ),

  deleteUser: (userId: string) =>
    api.delete<{
      success: boolean;
      deletedUserId: string;
      telegramId: string;
      message: string;
    }>("/admin/user", { data: { userId } }),

  updateUserBalance: (userId: string, balance: number) =>
    api.patch<{
      success: boolean;
      user: { id: string; telegramId: string; balance: unknown };
      oldBalance: string;
      newBalance: string;
      message: string;
    }>("/admin/user/balance", { userId, balance }),

  resetAllBalances: () =>
    api.post<{
      success: boolean;
      affectedUsers: number;
      message: string;
    }>("/admin/user/balance/reset-all"),

  getWinnersChoices: () => api.get<AdminWinnerRow[]>("/admin/giveaway/winners"),

  listBannersAdmin: () => api.get<AppBannerRow[]>("/admin/banners"),

  uploadBannerFile: async (file: File) => {
    const formData = new FormData();
    formData.append("file", file);
    const { data } = await apiClient.post<{ path: string }>(
      "/admin/banners/upload",
      formData
    );
    return data;
  },

  createBanner: (body: {
    name: string;
    lottieUrl?: string;
    imageUrl?: string;
    isActive?: boolean;
    sortOrder?: number;
  }) => api.post<AppBannerRow>("/admin/banners", body),

  updateBanner: (
    id: string,
    body: Partial<{
      name: string;
      lottieUrl: string | null;
      imageUrl: string | null;
      isActive: boolean;
      sortOrder: number;
    }>
  ) => api.patch<AppBannerRow>(`/admin/banners/${id}`, body),

  deleteBanner: (id: string) =>
    api.delete<{ success: boolean; id: string }>(`/admin/banners/${id}`),

  listHolidayPromotions: () =>
    api.get<HolidayPackPromotionRow[]>("/admin/holiday-pack-promotions"),

  createHolidayPromotion: (body: {
    title: string;
    description?: string;
    packType: string;
    discountPercent: number;
    startsAt?: string | null;
    endsAt?: string | null;
    isActive?: boolean;
    sortOrder?: number;
  }) => api.post<HolidayPackPromotionRow>("/admin/holiday-pack-promotions", body),

  updateHolidayPromotion: (
    id: string,
    body: Partial<{
      title: string;
      description: string | null;
      packType: string;
      discountPercent: number;
      startsAt: string | null;
      endsAt: string | null;
      isActive: boolean;
      sortOrder: number;
    }>
  ) =>
    api.patch<HolidayPackPromotionRow>(
      `/admin/holiday-pack-promotions/${id}`,
      body
    ),

  deleteHolidayPromotion: (id: string) =>
    api.delete<{ success: boolean; id: string }>(
      `/admin/holiday-pack-promotions/${id}`
    ),

  getPaymentProviders: () =>
    api.get<PaymentProvidersListResponse>("/admin/payment-providers"),

  updatePaymentProvider: (
    provider: string,
    body: UpdatePaymentProviderPayload
  ) =>
    api.patch<PaymentProviderUpdateResponse>(
      `/admin/payment-providers/${provider}`,
      body
    ),

  getHallOfFame: (params?: { limit?: number }) =>
    api.get<HallOfFameRow[]>("/admin/hall-of-fame", { params }),
};

export interface PaymentProvidersListResponse {
  providers: PaymentProviderRow[];
}

export interface PaymentProviderRow {
  provider: string;
  updatedAt: string | null;
  display: Record<string, unknown>;
}

export type UpdatePaymentProviderPayload = Partial<{
  enabled: boolean;
  apiKey: string;
  ipnSecret: string;
  payoutEmail: string;
  payoutPassword: string;
  payoutCurrency: string;
  payoutAutoVerifyCode: string;
  walletAddress: string;
  apiToken: string;
  useTestnet: boolean;
  botToken: string;
  starsPerUsd: number;
  paymentSuccessUrl: string;
  paymentCancelUrl: string;
  paymentCallbackBaseUrl: string;
  merchantId: string;
  secretKey: string;
  currency: string;
  description: string;
  defaultMethod: string;
  lang: string;
  skipIpCheck: boolean;
}>;

export interface PaymentProviderUpdateResponse {
  provider: string;
  updatedAt: string;
  display: Record<string, unknown>;
  message: string;
}
