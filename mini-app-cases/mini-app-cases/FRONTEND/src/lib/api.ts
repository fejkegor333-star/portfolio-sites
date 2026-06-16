import axios, {
  AxiosError,
  AxiosResponse,
  InternalAxiosRequestConfig,
} from "axios";
import {
  getSessionBearerToken,
  setSessionBearerToken,
} from "@/lib/sessionBearer";
import { runUnauthorizedCleanup } from "@/lib/authUnauthorized";
import { getAdminOtpToken } from "@/lib/adminOtp";

/** SSR / тесты; в браузере baseURL переопределяется на `${origin}/api` (см. interceptor). */
const API_URL = process.env.NEXT_PUBLIC_API_URL || "https://testappdgsg.sbs/api";

function clientApiBaseUrl(): string {
  if (typeof window === "undefined") return API_URL;
  return `${window.location.origin}/api`;
}

export interface AuthResponse {
  authenticated: boolean;
  /** Запас к httpOnly-cookie (WebView Telegram). */
  accessToken?: string;
}

export interface PaymentRules {
  minDepositUsd: number;
  minWithdrawNetUsd: number;
  balanceReserveUsd: number;
  platformWithdrawFeePercent: number;
  withdrawalCooldownDays: number;
  lastCompletedDepositAt: string | null;
  withdrawalAvailableAt: string | null;
  canWithdrawNow: boolean;
}

export interface UserProfile {
  id: string;
  telegramId: string;
  /** Telegram @username из БД, может быть null */
  username?: string | null;
  role: string;
  isBanned: boolean;
  notificationsEnabled?: boolean;
  balance: number;
  email?: {
    email: string;
    isVerified: boolean;
  } | null;
  cryptoWallet?: string;
  lastCompletedDepositAt?: string | null;
  paymentRules?: PaymentRules;
}

export interface GiveawayWinner {
  userId: string;
  username: string;
  wins: number;
  totalPrizeValue: number;
}

export interface GiveawayWinnersResponse {
  winners: GiveawayWinner[];
  total: number;
  page: number;
}

export interface HallOfFameGift {
  id: string;
  name: string;
  rarity: string;
  url: string;
}

export interface HallOfFameSeasonalWinning {
  wonAt: string;
  gift: HallOfFameGift;
}

export interface HallOfFameSeasonalRanking {
  userId: string;
  username: string | null;
  photo: string | null;
  winsInCategory: number;
  totalWinsInCycle: number;
  isCategoryLeader: boolean;
  winnings: HallOfFameSeasonalWinning[];
  gift: HallOfFameGift;
}

export interface HallOfFameSeasonalCategory {
  rarity: string;
  highlighted: boolean;
  winner: null | {
    userId: string;
    username: string | null;
    photo: string | null;
    wins: number;
    gift: HallOfFameGift;
  };
  /** Полный рейтинг категории; на старых ответах может отсутствовать */
  rankings?: HallOfFameSeasonalRanking[];
}

export interface HallOfFameUserTotal {
  userId: string;
  username: string | null;
  photo: string | null;
  totalWins: number;
  winsByRarity: Record<string, number>;
}

export interface HallOfFameLedgerRow {
  userId: string;
  username: string | null;
  photo: string | null;
  wonAt: string;
  rarity: string;
  gift: HallOfFameGift;
}

export interface HallOfFameSeasonalResponse {
  cycleLabel?: string;
  cycleStart?: string;
  cycleEndExclusive?: string;
  isCurrentCycle?: boolean;
  daysRemaining?: number;
  /** Совместимость со старыми клиентами */
  periodMonths?: number;
  periodStart?: string;
  categories: HallOfFameSeasonalCategory[];
  userTotals?: HallOfFameUserTotal[];
  ledger?: HallOfFameLedgerRow[];
}

export interface ReferralLinkRow {
  id: string;
  slug: string;
  label: string;
  createdAt: string;
  updatedAt: string;
}

export type ReferralEarningKindApi =
  | "DEPOSIT_LEVEL_1"
  | "DEPOSIT_LEVEL_2"
  | "FULL_COLLECTION";

export interface ReferralHistoryRow {
  id: string;
  createdAt: string;
  amount: number;
  kind: ReferralEarningKindApi;
  level: 1 | 2 | null;
  referralLabel: string;
  action: string;
  depositAmountUsd: number | null;
}

export interface ReferralStatsResponse {
  level1Count: number;
  level2Count: number;
  /** Рефералы L1, у которых есть хотя бы одна покупка пака (по прогрессу паков) */
  level1ReferralsWithPurchasesCount: number;
  /** Рефералы L2 с хотя бы одной покупкой пака */
  level2ReferralsWithPurchasesCount: number;
  totalReferralsAllLevels: number;
  level1DepositsUsd: number;
  level2DepositsUsd: number;
  /** Сумма купленных паков (по счётчику прогресса) у рефералов ур. 1 */
  level1PurchasesCount: number;
  /** Сумма купленных паков (по счётчику прогресса) у рефералов ур. 2 */
  level2PurchasesCount: number;
  totalReferralDepositsUsd: number;
  totalBonusEarnedUsd: number;
  /** Сумма начислений с рефералов ур. 1 (депозит 4% + полная коллекция от прямых рефералов) */
  level1BonusEarnedUsd: number;
  /** Сумма начислений с рефералов ур. 2 (депозит 2% + полная коллекция от рефералов второго уровня) */
  level2BonusEarnedUsd: number;
  history: ReferralHistoryRow[];
}

/** GET /stats/public — без авторизации */
export interface PublicGlobalStatsResponse {
  l10CardsCreated: number;
}

export interface CollectionSeasonInfo {
  lastResetAt: string | null;
  /** Дубликат для явного имени поля (UTC ISO) */
  lastResetAtUtc?: string | null;
  resetNotice: string;
  seasonId?: string;
  nextCraftTableResetAt?: string;
  unlockedCount?: number;
  totalCells?: number;
  fullCollectionRewardUsd?: number;
  referrerBonusUsd?: number;
  progressHint?: string;
}

export interface UserGift {
  id: string;
  level: string;
  quantity: number;
  isTradeable: boolean;
  /** Базовая стоимость карты (как на бэкенде), для обмена / прогресса */
  basePriceUsd?: number;
  gift: {
    id: string;
    name: string;
    rarity: string;
    url: string;
  };
}

export interface UserInventoryResponse {
  collection: UserGift[];
}

export interface CollectionHistoryItem {
  name: string;
  rarity: string;
  level: string;
  row: number;
  column: number;
  url: string;
  userId: string | null;
}

export interface CollectionHistoryResponse {
  history: CollectionHistoryItem[];
}

export type ProfileActivityType =
  | "l10_created"
  | "l10_exchange"
  | "giveaway_entry"
  | "giveaway_win"
  | "card_sold"
  | "card_bought"
  | "collection_completed"
  | "deposit"
  | "withdrawal";

export interface ProfileActivityItem {
  id: string;
  at: string;
  type: ProfileActivityType;
  details: string;
  amount?: number;
  choice?: "gift" | "compensation";
  /** Для l10_created — url Lottie подарка */
  giftLottieUrl?: string;
}

export interface ProfileActivityResponse {
  activities: ProfileActivityItem[];
}

export interface CraftTableItem {
  id: string;
  userId: string;
  giftId: string;
  level: string;
  isTradeable: boolean;
  positionX: number;
  positionY: number;
  gift: {
    id: string;
    name: string;
    rarity: string;
    url: string;
  };
  createdAt: string;
  updatedAt: string;
}

export interface CraftTableResponse {
  craftTable: CraftTableItem[];
}

export type RecipeRarity = "COMMON" | "RARE" | "EPIC" | "LEGENDARY";

export interface UserRecipe {
  id: string;
  rarity: RecipeRarity;
  createdAt: string;
  gift: {
    id: string;
    name: string;
    rarity: string;
    url: string;
  };
}

export interface MyRecipesResponse {
  recipes: UserRecipe[];
}

export interface UseRecipeContribution {
  itemId: string;
  quantity: number;
}

export interface UseRecipeResponse {
  success: boolean;
  commissionUsd: number;
  balance: number;
  received: {
    id: string;
    name: string;
    rarity: string;
    level: string;
    url: string;
    isTradeable: boolean;
    quantity: number;
  };
}

export interface CreateEmailRequest {
  email: string;
}

export interface VerifyEmailRequest {
  code: string;
}

export interface CreateWalletRequest {
  walletAddress: string;
}

export interface EmailResponse {
  message: string;
}

export interface WalletResponse {
  message: string;
  walletAddress?: string;
}

export interface GiveawayGiftDto {
  id: string;
  name: string;
  rarity: string;
  url: string;
}

export interface GiveawayListItemDto {
  id: string;
  status: string;
  startAt: string;
  endsAt: string;
  gift: GiveawayGiftDto;
  entriesCount: number;
}

export interface GiveawaysResponse {
  giveaways: GiveawayListItemDto[];
  total: number;
}

export interface GiveawayDetailDto {
  id: string;
  status: string;
  startAt: string;
  endsAt: string;
  gift: GiveawayGiftDto;
  entries?: Array<{
    id: string;
    createdAt: string;
    userId: string;
    user: { id: string; username: string | null; photo: string | null };
  }>;
  _count?: { entries: number };
}

export interface MyGiveawayEntryDto {
  id: string;
  giveawayId: string;
  userId: string;
  giftId: string;
  isTradeable: boolean;
  createdAt: string;
  giveaway: {
    id: string;
    status: string;
    startAt: string;
    endsAt: string;
    gift: GiveawayGiftDto;
    _count?: { entries: number };
  };
}

/**
 * Pack composition as a map: rarity -> cards count.
 * Example: { COMMON: 10, RARE: 5 }
 */
export type PackComposition = Record<string, number>;

export interface Pack {
  type: string;
  price: number;
  basePrice?: number;
  promotionTitle?: string | null;
  level: string;
  total: number;
  tradeable: boolean;
  composition: PackComposition;
}

export interface HolidayPackPromotionDto {
  id: string;
  title: string;
  description: string | null;
  packType: string;
  discountPercent: number;
  basePrice: number;
  price: number;
  startsAt: string | null;
  endsAt: string | null;
}

export interface HolidayPackPromotionsResponse {
  promotions: HolidayPackPromotionDto[];
}

export interface PaidPacksResponse {
  packs: Pack[];
  purchaseProgress: Record<string, number>;
}

export interface ClaimFreePackResponse {
  isClaimed: boolean;
  streak: number;
  pack: Array<{
    id: string;
    name: string;
    rarity: string;
    url: string;
    level?: string;
  }>;
}

export interface MarketListingApi {
  id: string;
  sellerId: string;
  giftId: string;
  level: string;
  basePrice: string;
  listPrice: string;
  status: string;
  gift: {
    id: string;
    name: string;
    rarity: string;
    url: string;
  };
  seller?: { id: string; username: string | null; photo?: string | null };
}

export interface CreateInvoiceRequest {
  amount: number;
}

export interface CreateInvoiceResponse {
  url: string;
}

/** Ответ POST /payment/anypay/initiate — отправка формы на anypay.io/merchant */
export interface AnyPayCheckoutResponse {
  actionUrl: string;
  method: "POST";
  fields: Record<string, string>;
}

export interface InitiateTonPaymentRequest {
  amount: number;
}

export interface InitiateTonPaymentResponse {
  paymentId: string;
  amount: number;
  tonAmount: number;
  tonPrice: number;
  walletAddress: string;
  provider: string;
  status: string;
  createdAt: string;
}

export interface StarsInvoiceResponse {
  invoiceUrl: string;
  paymentId: string;
  starsAmount: number;
  amountUsd: number;
}

export interface CryptoBotInvoiceResponse {
  paymentId: string;
  invoiceId: number;
  /** Оплата из Mini App (приоритет) */
  miniAppInvoiceUrl?: string;
  /** Оплата в чате @CryptoBot в Telegram */
  botInvoiceUrl?: string;
  /** Веб pay.crypt.bot — только если нет t.me-ссылок */
  webPayUrl?: string;
}

export interface Gift {
  id: string;
  name: string;
  rarity: string;
  url: string;
  createdAt: string;
  updatedAt: string;
}

// API возвращает массив напрямую, а не обёрнутый в объект
export type GiftsResponse = Gift[];

// Create axios instance
export const axiosInstance = axios.create({
  baseURL: API_URL,
  timeout: 25_000,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

// Request interceptor to add auth token
axiosInstance.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    if (typeof window !== "undefined") {
      /** Всегда тот же host, что у страницы Mini App (www / apex / другой домен). */
      config.baseURL = clientApiBaseUrl();

      // Admin panel OTP: send X-Admin-Otp-Token for /admin/* (except /admin/auth/*).
      const url = String(config.url ?? "");
      if (url.startsWith("/admin") && !url.startsWith("/admin/auth")) {
        const otp = getAdminOtpToken();
        if (otp) {
          config.headers = config.headers ?? {};
          (config.headers as any)["X-Admin-Otp-Token"] = otp;
        }
      }

      const existingAuth = config.headers?.Authorization;
      if (
        existingAuth != null &&
        String(existingAuth).trim().length > 0
      ) {
        return config;
      }

      const mem = getSessionBearerToken();
      if (mem && config.headers) {
        config.headers.Authorization = `Bearer ${mem}`;
        return config;
      }

      const raw =
        localStorage.getItem("auth-storage-v2") ??
        localStorage.getItem("auth-storage");
      if (raw) {
        try {
          const parsed = JSON.parse(raw);
          const token = parsed.state?.token;
          if (token && config.headers) {
            config.headers.Authorization = `Bearer ${token}`;
          }
        } catch (error) {
          console.error("Failed to parse auth storage:", error);
        }
      }
    }
    return config;
  },
  (error: unknown) => {
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
axiosInstance.interceptors.response.use(
  (response: AxiosResponse) => response,
  (error: AxiosError) => {
    if (error.response?.status === 401) {
      runUnauthorizedCleanup();
      console.error("Unauthorized request");
    }
    return Promise.reject(error);
  }
);

// API functions
export const api = {
  async authenticateWithTelegram(initData: string): Promise<AuthResponse> {
    /** Сырой initData в JSON — как в доке Telegram; лишний encodeURIComponent ломает hash. */
    const { data } = await axiosInstance.post<AuthResponse>("/user/telegram", {
      initData,
    });
    return data;
  },

  async logoutSession(): Promise<void> {
    await axiosInstance.post("/user/logout", {});
  },

  /**
   * @param bearerOverride — сразу после логина, пока persist ещё не сбросил LS
   */
  async getProfile(bearerOverride?: string | null): Promise<UserProfile> {
    const headers =
      bearerOverride && bearerOverride.length > 0
        ? { Authorization: `Bearer ${bearerOverride}` }
        : undefined;
    const { data } = await axiosInstance.get<UserProfile>("/user/profile", {
      headers,
    });
    return data;
  },

  async getPublicGlobalStats(): Promise<PublicGlobalStatsResponse> {
    const { data } = await axiosInstance.get<PublicGlobalStatsResponse>(
      "/stats/public"
    );
    return data;
  },

  async getHallOfFameSeasonal(
    cycleOffset = 0
  ): Promise<HallOfFameSeasonalResponse> {
    const { data } = await axiosInstance.get<HallOfFameSeasonalResponse>(
      "/giveaway/hall-of-fame/seasonal",
      { params: { cycleOffset } }
    );
    return data;
  },

  async getCollectionSeasonInfo(): Promise<CollectionSeasonInfo> {
    const { data } = await axiosInstance.get<CollectionSeasonInfo>(
      "/collection/season"
    );
    return data;
  },

  async getReferralStats(): Promise<ReferralStatsResponse> {
    const { data } = await axiosInstance.get<ReferralStatsResponse>(
      "/user/referral-stats"
    );
    return data;
  },

  async listReferralLinks(): Promise<ReferralLinkRow[]> {
    const { data } = await axiosInstance.get<ReferralLinkRow[]>(
      "/user/referral-links"
    );
    return data;
  },

  async createReferralLink(body: {
    slug: string;
    label: string;
  }): Promise<ReferralLinkRow> {
    const { data } = await axiosInstance.post<ReferralLinkRow>(
      "/user/referral-links",
      body
    );
    return data;
  },

  async deleteReferralLink(id: string): Promise<{ ok: boolean }> {
    const { data } = await axiosInstance.delete<{ ok: boolean }>(
      `/user/referral-links/${id}`
    );
    return data;
  },

  async getUserInventory(): Promise<UserInventoryResponse> {
    const { data } = await axiosInstance.get<UserInventoryResponse>(
      "/user/inventory"
    );
    return data;
  },

  async getProfileActivity(): Promise<ProfileActivityResponse> {
    const { data } = await axiosInstance.get<ProfileActivityResponse>(
      "/user/activity"
    );
    return data;
  },

  async getCollectionHistory(): Promise<CollectionHistoryResponse> {
    const { data } = await axiosInstance.get<CollectionHistoryResponse>(
      "/user/collection/history"
    );
    return data;
  },

  async createEmail(email: string): Promise<EmailResponse> {
    const { data } = await axiosInstance.post<EmailResponse>("/user/email", {
      email,
    });
    return data;
  },

  async verifyEmail(code: string): Promise<EmailResponse> {
    const { data } = await axiosInstance.post<EmailResponse>(
      "/user/email/verify",
      { code }
    );
    return data;
  },

  async resendEmailCode(): Promise<EmailResponse> {
    const { data } = await axiosInstance.post<EmailResponse>(
      "/user/email/resend-code"
    );
    return data;
  },

  async createCryptoWallet(walletAddress: string): Promise<WalletResponse> {
    const { data } = await axiosInstance.post<WalletResponse>(
      "/user/crypto-wallet",
      { walletAddress }
    );
    return data;
  },

  async getGiveaways(): Promise<GiveawaysResponse> {
    const { data } = await axiosInstance.get<GiveawaysResponse | GiveawayListItemDto[]>(
      "/giveaway"
    );
    if (Array.isArray(data)) {
      return { giveaways: data, total: data.length };
    }
    return data;
  },

  async updateNotifications(enabled: boolean): Promise<{
    message: string;
    notificationsEnabled: boolean;
  }> {
    const { data } = await axiosInstance.post<{
      message: string;
      notificationsEnabled: boolean;
    }>("/user/notifications", { enabled });
    return data;
  },

  async getGiveawayById(id: string): Promise<GiveawayDetailDto> {
    const { data } = await axiosInstance.get<GiveawayDetailDto>(
      `/giveaway/${id}`
    );
    return data;
  },

  async getMyGiveawayEntries(): Promise<MyGiveawayEntryDto[]> {
    const { data } = await axiosInstance.get<MyGiveawayEntryDto[]>(
      "/giveaway/entries"
    );
    return data;
  },

  async enterGiveaway(
    giveawayId: string,
    giftId: string
  ): Promise<{ message: string }> {
    const { data } = await axiosInstance.post<{ message: string }>(
      "/giveaway/enter",
      { giveawayId, giftId }
    );
    return data;
  },

  async getHolidayPackPromotions(): Promise<HolidayPackPromotionsResponse> {
    const { data } = await axiosInstance.get<HolidayPackPromotionsResponse>(
      "/pack/holiday-promotions"
    );
    return data;
  },

  async getPaidPacks(): Promise<PaidPacksResponse> {
    const { data } = await axiosInstance.get<PaidPacksResponse>("/pack/paid");
    return data;
  },

  /** Бесплатный ежедневный / 7-й день (стрик) пак — один раз в сутки по UTC на бэкенде */
  async claimFreeDailyPack(): Promise<ClaimFreePackResponse> {
    const { data } = await axiosInstance.get<ClaimFreePackResponse>("/pack/free");
    return data;
  },

  async buyPack(
    packType: string,
    quantity = 1
  ): Promise<{
    pack: Array<{
      id: string;
      name: string;
      rarity: string;
      url: string;
      level: string;
    }>;
    spent: number;
    balance: number;
    bonusPack?: Array<{
      id: string;
      name: string;
      rarity: string;
      url: string;
      level: string;
    }>;
    bonusGranted?: boolean;
    recipes?: UserRecipe[];
  }> {
    const { data } = await axiosInstance.post("/pack/buy", {
      type: packType,
      quantity,
    });
    return data;
  },

  async moveItemToCraftTable(
    itemId: string,
    positionX: number,
    positionY: number
  ): Promise<{ message: string }> {
    const { data } = await axiosInstance.post<{ message: string }>(
      "/collection/craft-table/move",
      {
        itemId,
        positionX,
        positionY,
      }
    );
    return data;
  },

  async getCraftTable(giftId?: string): Promise<CraftTableResponse> {
    const params = giftId ? { giftId } : {};
    const { data } = await axiosInstance.get<CraftTableResponse>(
      "/collection/craft-table",
      { params }
    );
    return data;
  },

  async craftItems(
    item1Id: string,
    item2Id: string
  ): Promise<{
    success: boolean;
    message: string;
    /** Старый контракт; бэкенд отдаёт craftItem */
    resultLevel?: string;
    isTradeable?: boolean;
    craftItem?: { level?: string; id?: string };
  }> {
    const { data } = await axiosInstance.post("/collection/craft", {
      item1Id,
      item2Id,
    });
    return data;
  },

  async removeItemFromCraftTable(craftItemId: string): Promise<{
    success: boolean;
    message: string;
  }> {
    const { data } = await axiosInstance.post<{
      success: boolean;
      message: string;
    }>("/collection/craft-table/remove", {
      craftItemId,
    });
    return data;
  },

  async getMyRecipes(): Promise<MyRecipesResponse> {
    const { data } = await axiosInstance.get<MyRecipesResponse>("/recipe/my");
    return data;
  },

  async useRecipe(body: {
    recipeId: string;
    contributions: UseRecipeContribution[];
  }): Promise<UseRecipeResponse> {
    const { data } = await axiosInstance.post<UseRecipeResponse>(
      "/recipe/use",
      body
    );
    return data;
  },

  async createInvoice(amount: number): Promise<CreateInvoiceResponse> {
    const { data } = await axiosInstance.post<CreateInvoiceResponse>(
      "/payment/invoice",
      { amount }
    );
    return data;
  },

  async createAnyPayInvoice(
    amount: number
  ): Promise<AnyPayCheckoutResponse> {
    const { data } = await axiosInstance.post<AnyPayCheckoutResponse>(
      "/payment/anypay/initiate",
      { amount }
    );
    return data;
  },

  async createStarsInvoice(amount: number): Promise<StarsInvoiceResponse> {
    const { data } = await axiosInstance.post<StarsInvoiceResponse>(
      "/payment/stars/invoice",
      { amount }
    );
    return data;
  },

  async createCryptoBotInvoice(
    amount: number
  ): Promise<CryptoBotInvoiceResponse> {
    const { data } = await axiosInstance.post<CryptoBotInvoiceResponse>(
      "/payment/cryptobot/invoice",
      { amount }
    );
    return data;
  },

  async initiatePayout(payload: {
    amount: number;
    address?: string;
    payoutCurrency?: string;
  }): Promise<{
    status: string;
    message: string;
  }> {
    const { data } = await axiosInstance.post(
      "/payment/payout/initiate",
      payload
    );
    return data;
  },

  async initiateTonPayment(
    amount: number
  ): Promise<InitiateTonPaymentResponse> {
    const { data } = await axiosInstance.post<InitiateTonPaymentResponse>(
      "/payment/ton/initiate",
      { amount }
    );
    return data;
  },

  async getTonPaymentHistory(): Promise<
    {
      id: string;
      amount: number;
      status: string;
      txHash: string | null;
      createdAt: string;
    }[]
  > {
    const { data } = await axiosInstance.get<
      {
        id: string;
        amount: number;
        status: string;
        txHash: string | null;
        createdAt: string;
      }[]
    >("/payment/ton/history");
    return data;
  },

  async getGifts(): Promise<GiftsResponse> {
    const { data } = await axiosInstance.get<GiftsResponse>("/gift");
    return data;
  },

  async getMarketListings(params?: {
    giftId?: string;
    level?: string;
    /** По умолчанию на бэкенде 300, максимум 500. */
    limit?: number;
  }): Promise<MarketListingApi[]> {
    const { data } = await axiosInstance.get<MarketListingApi[]>(
      "/market/listings",
      { params }
    );
    return data;
  },

  async getMyMarketListings(): Promise<MarketListingApi[]> {
    const { data } = await axiosInstance.get<MarketListingApi[]>(
      "/market/my-listings"
    );
    return data;
  },

  async createMarketListing(itemId: string): Promise<MarketListingApi> {
    const { data } = await axiosInstance.post<MarketListingApi>(
      "/market/listings",
      { itemId }
    );
    return data;
  },

  async buyMarketListing(id: string): Promise<{
    message: string;
    spent: number;
    sellerReceived: number;
    balance: number;
  }> {
    const { data } = await axiosInstance.post(`/market/listings/${id}/buy`);
    return data;
  },

  async cancelMarketListing(id: string): Promise<{ message: string }> {
    const { data } = await axiosInstance.post(
      `/market/listings/${id}/cancel`
    );
    return data;
  },

  async getExchangeQuote(targetLevel: string): Promise<{
    targetLevel: string;
    epicBase: number;
    requiredSum: number;
  }> {
    const { data } = await axiosInstance.get("/market/exchange/quote", {
      params: { targetLevel },
    });
    return data;
  },

  async exchangeCards(body: {
    targetLevel: string;
    contributions: { itemId: string; quantity: number }[];
  }): Promise<{
    message: string;
    received: {
      id: string;
      name: string;
      rarity: string;
      level: string;
      url: string;
    };
  }> {
    const { data } = await axiosInstance.post("/market/exchange", body);
    return data;
  },

  async getPendingCompensations(): Promise<
    Array<{ id: string; type: string; amount: number; createdAt: string }>
  > {
    const { data } = await axiosInstance.get("/pack/compensations");
    return data;
  },

  async claimCompensationPacks(): Promise<{
    pack: Array<{ id: string; name: string; rarity: string; url: string }>;
    claimedRows: number;
    packsGranted: number;
  }> {
    const { data } = await axiosInstance.post("/pack/compensations/claim");
    return data;
  },
};

/** Требует JWT пользователя с role === ADMIN */
export const adminApi = {
  async getOverview() {
    const { data } = await axiosInstance.get<{
      userCount: number;
      bannedCount: number;
      giftCount: number;
      itemCount: number;
      activeGiveaways: number;
      pendingPayouts: number;
      completedPaymentsTotal: string;
      completedPaymentsCount: number;
    }>("/admin/overview");
    return data;
  },

  async listUsers(params: { q?: string; take?: number; skip?: number }) {
    const { data } = await axiosInstance.get<{
      users: Array<{
        id: string;
        telegramId: string;
        username: string | null;
        role: string;
        balance: string;
        isBanned: boolean;
        createdAt: string;
        updatedAt: string;
        tonWalletAddress: string | null;
        cryptoWallet: string | null;
        email: { email: string; isVerified: boolean } | null;
        _count: { inventory: number };
      }>;
      total: number;
      take: number;
      skip: number;
    }>("/admin/users", { params });
    return data;
  },

  async getUserDetail(userId: string) {
    const { data } = await axiosInstance.get(`/admin/users/${userId}`);
    return data as {
      user: Record<string, unknown>;
      referrer: {
        id: string;
        telegramId: string;
        username: string | null;
      } | null;
      referralMetrics: {
        directCount: number;
        level2ReferralsCount: number;
      };
      referralLinks: Array<{
        id: string;
        slug: string;
        label: string;
        createdAt: string;
      }>;
      inventoryTotalCards: number;
      deposits: Array<Record<string, unknown>>;
      withdrawals: Array<Record<string, unknown>>;
    };
  },

  async toggleUserBan(userId: string, isBanned: boolean) {
    const { data } = await axiosInstance.patch("/admin/user/ban", {
      userId,
      isBanned,
    });
    return data;
  },

  async updateUserBalance(userId: string, balance: number) {
    const { data } = await axiosInstance.patch("/admin/user/balance", {
      userId,
      balance,
    });
    return data;
  },

  async updateUserWallets(body: {
    userId: string;
    tonWalletAddress?: string | null;
    cryptoWallet?: string | null;
  }) {
    const { data } = await axiosInstance.patch("/admin/user/wallets", body);
    return data;
  },

  async deleteUser(userId: string) {
    const { data } = await axiosInstance.delete("/admin/user", {
      data: { userId },
    });
    return data;
  },

  async resetAllBalances() {
    const { data } = await axiosInstance.post("/admin/user/balance/reset-all");
    return data;
  },

  async listPayouts(params?: { take?: number; skip?: number }) {
    const { data } = await axiosInstance.get<{
      payouts: Array<Record<string, unknown>>;
      total: number;
      take: number;
      skip: number;
    }>("/admin/payouts", { params });
    return data;
  },

  async listDeposits(params?: {
    take?: number;
    skip?: number;
    status?: string;
    userId?: string;
  }) {
    const { data } = await axiosInstance.get<{
      deposits: Array<Record<string, unknown>>;
      total: number;
      take: number;
      skip: number;
    }>("/admin/deposits", { params });
    return data;
  },

  async getWithdrawalsFinanceLoad(from?: string, to?: string) {
    const { data } = await axiosInstance.get<{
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
    }>("/admin/finance/withdrawals-load", { params: { from, to } });
    return data;
  },

  async getGiveawaysAdmin() {
    const { data } = await axiosInstance.get<unknown[]>("/admin/giveaways");
    return data;
  },

  async getReferralSettings() {
    const { data } = await axiosInstance.get<unknown[]>("/admin/referral-settings");
    return data;
  },

  async seedReferralDefaults() {
    const { data } = await axiosInstance.post("/admin/referral-settings/seed-defaults");
    return data;
  },

  async getCollectionVisible() {
    const { data } = await axiosInstance.get<{ isVisible: boolean }>(
      "/admin/collection-visible"
    );
    return data;
  },

  async setCollectionVisible(isVisible: boolean) {
    const { data } = await axiosInstance.patch("/admin/collection-visible", {
      isVisible,
    });
    return data;
  },

  async listVerticalPrices() {
    const { data } = await axiosInstance.get<
      Array<{ id: string; level: string; price: string; updatedAt: string }>
    >("/admin/pricing/vertical");
    return data;
  },

  async listHolidayPackPromotions() {
    const { data } = await axiosInstance.get<unknown[]>(
      "/admin/holiday-pack-promotions"
    );
    return data;
  },

  async getPaymentProviders() {
    const { data } = await axiosInstance.get<{ providers: unknown[] }>(
      "/admin/payment-providers"
    );
    return data;
  },
};
