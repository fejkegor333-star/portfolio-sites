import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  adminApi,
  type UpdateReferralSettingDto,
  type GiveawayStatus,
} from "../lib/api/admin";

export const adminKeys = {
  all: ["admin"] as const,
  overview: () => [...adminKeys.all, "overview"] as const,
  users: (q: string, skip: number) =>
    [...adminKeys.all, "users", q, skip] as const,
  payouts: (skip: number) => [...adminKeys.all, "payouts", skip] as const,
  payoutWallets: () => [...adminKeys.all, "payout-wallets"] as const,
  referralSettings: () => [...adminKeys.all, "referral-settings"] as const,
  giveaways: () => [...adminKeys.all, "giveaways"] as const,
  giveawaySteps: () => [...adminKeys.all, "giveaway-steps"] as const,
  collectionVisible: () => [...adminKeys.all, "collection-visible"] as const,
  collectionSeason: () => [...adminKeys.all, "collection-season"] as const,
  verticalPrices: () => [...adminKeys.all, "vertical-prices"] as const,
  winners: () => [...adminKeys.all, "winners"] as const,
  banners: () => [...adminKeys.all, "banners"] as const,
  holidayPromotions: () => [...adminKeys.all, "holiday-promotions"] as const,
  paymentProviders: () => [...adminKeys.all, "payment-providers"] as const,
  userDetail: (id: string) =>
    [...adminKeys.all, "user-detail", id] as const,
  userActivity: (id: string, skip: number) =>
    [...adminKeys.all, "user-activity", id, skip] as const,
  userInventory: (id: string, skip: number) =>
    [...adminKeys.all, "user-inventory", id, skip] as const,
  hallOfFame: () => [...adminKeys.all, "hall-of-fame"] as const,
};

export const useAdminOverview = () =>
  useQuery({
    queryKey: adminKeys.overview(),
    queryFn: adminApi.getOverview,
  });

export const useAdminUsers = (q: string, take: number, skip: number) =>
  useQuery({
    queryKey: adminKeys.users(q, skip),
    queryFn: () => adminApi.listUsers({ q: q || undefined, take, skip }),
    placeholderData: (prev) => prev,
  });

export const useAdminUserDetail = (userId: string | null) =>
  useQuery({
    queryKey: adminKeys.userDetail(userId ?? "__none__"),
    queryFn: () => adminApi.getUserDetail(userId!),
    enabled: !!userId,
  });

export const useAdminUserActivity = (userId: string | null, take = 100, skip = 0) =>
  useQuery({
    queryKey: adminKeys.userActivity(userId ?? "__none__", skip),
    queryFn: () => adminApi.getUserActivityLog(userId!, { take, skip }),
    enabled: !!userId,
    placeholderData: (prev) => prev,
  });

export const useAdminUserInventory = (userId: string | null, take = 200, skip = 0) =>
  useQuery({
    queryKey: adminKeys.userInventory(userId ?? "__none__", skip),
    queryFn: () => adminApi.getUserInventory(userId!, { take, skip }),
    enabled: !!userId,
    placeholderData: (prev) => prev,
  });

export const useHallOfFame = (limit = 20) =>
  useQuery({
    queryKey: adminKeys.hallOfFame(),
    queryFn: () => adminApi.getHallOfFame({ limit }),
  });

export const useAdminPayouts = (take: number, skip: number) =>
  useQuery({
    queryKey: adminKeys.payouts(skip),
    queryFn: () => adminApi.listPayouts({ take, skip }),
    placeholderData: (prev) => prev,
  });

export const useAdminPayoutInitiatorWallets = () =>
  useQuery({
    queryKey: adminKeys.payoutWallets(),
    queryFn: adminApi.listPayoutInitiatorWallets,
  });

export const useCollectionSeason = () =>
  useQuery({
    queryKey: adminKeys.collectionSeason(),
    queryFn: adminApi.getCollectionSeason,
  });

export const useVerticalPrices = () =>
  useQuery({
    queryKey: adminKeys.verticalPrices(),
    queryFn: adminApi.getVerticalPrices,
  });

export const useUpdateVerticalPrice = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: adminApi.updateVerticalPrice,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: adminKeys.verticalPrices() });
    },
  });
};

export const useReferralSettings = () =>
  useQuery({
    queryKey: adminKeys.referralSettings(),
    queryFn: adminApi.getReferralSettings,
  });

export const useSeedReferralDefaults = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => adminApi.seedReferralDefaults(),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: adminKeys.referralSettings() });
    },
  });
};

export const useUpdateReferralSettings = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (updates: UpdateReferralSettingDto[]) => {
      for (const u of updates) {
        await adminApi.updateReferralSettings(u);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: adminKeys.referralSettings() });
    },
  });
};

export const useGiveaways = () =>
  useQuery({
    queryKey: adminKeys.giveaways(),
    queryFn: adminApi.getAllGiveaways,
  });

export const useCreateGiveaway = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: adminApi.createGiveaway,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: adminKeys.giveaways() });
    },
  });
};

export const useDeleteGiveaway = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: adminApi.deleteGiveaway,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: adminKeys.giveaways() });
    },
  });
};

export const useUpdateGiveaway = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: string;
      data: { startAt?: string; endsAt?: string; status?: GiveawayStatus };
    }) => adminApi.updateGiveaway(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: adminKeys.giveaways() });
    },
  });
};

export const useToggleGiveaway = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, active }: { id: string; active: boolean }) =>
      adminApi.toggleGiveaway(id, active),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: adminKeys.giveaways() });
    },
  });
};

export const useGiveawaySteps = () =>
  useQuery({
    queryKey: adminKeys.giveawaySteps(),
    queryFn: adminApi.getGiveawaySteps,
  });

export const useUpdateGiveawaySteps = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (steps: number) => adminApi.updateGiveawaySteps(steps),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: adminKeys.giveawaySteps() });
    },
  });
};

export const useCollectionVisible = () =>
  useQuery({
    queryKey: adminKeys.collectionVisible(),
    queryFn: adminApi.getCollectionVisible,
  });

export const useToggleCollectionVisible = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (isVisible: boolean) =>
      adminApi.toggleCollectionVisible(isVisible),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: adminKeys.collectionVisible(),
      });
    },
  });
};

export const useArchiveUserItems = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (userId: string) => adminApi.archiveUserItems(userId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: adminKeys.all });
    },
  });
};

export const useArchiveAllUsersItems = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => adminApi.archiveAllUsersItems(),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: adminKeys.all });
    },
  });
};

export const useToggleUserBan = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      userId,
      isBanned,
      bannedUntil,
    }: {
      userId: string;
      isBanned: boolean;
      bannedUntil?: string;
    }) => adminApi.toggleUserBan(userId, isBanned, bannedUntil),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: adminKeys.all });
    },
  });
};

export const useDeleteUser = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (userId: string) => adminApi.deleteUser(userId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: adminKeys.all });
    },
  });
};

export const useUpdateUserBalance = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      userId,
      balance,
    }: {
      userId: string;
      balance: number;
    }) => adminApi.updateUserBalance(userId, balance),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: adminKeys.all });
    },
  });
};

export const useResetAllBalances = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => adminApi.resetAllBalances(),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: adminKeys.all });
    },
  });
};

export const useWinners = () =>
  useQuery({
    queryKey: adminKeys.winners(),
    queryFn: adminApi.getWinnersChoices,
  });

export const useAdminBanners = () =>
  useQuery({
    queryKey: adminKeys.banners(),
    queryFn: adminApi.listBannersAdmin,
  });

export const useCreateBanner = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: adminApi.createBanner,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: adminKeys.banners() });
    },
  });
};

export const useUpdateBanner = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      body,
    }: {
      id: string;
      body: Parameters<typeof adminApi.updateBanner>[1];
    }) => adminApi.updateBanner(id, body),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: adminKeys.banners() });
    },
  });
};

export const useDeleteBanner = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: adminApi.deleteBanner,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: adminKeys.banners() });
    },
  });
};

export const useHolidayPromotions = () =>
  useQuery({
    queryKey: adminKeys.holidayPromotions(),
    queryFn: adminApi.listHolidayPromotions,
  });

export const useCreateHolidayPromotion = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: adminApi.createHolidayPromotion,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: adminKeys.holidayPromotions() });
    },
  });
};

export const useUpdateHolidayPromotion = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      body,
    }: {
      id: string;
      body: Parameters<typeof adminApi.updateHolidayPromotion>[1];
    }) => adminApi.updateHolidayPromotion(id, body),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: adminKeys.holidayPromotions() });
    },
  });
};

export const useDeleteHolidayPromotion = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: adminApi.deleteHolidayPromotion,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: adminKeys.holidayPromotions() });
    },
  });
};

export const usePaymentProviders = () =>
  useQuery({
    queryKey: adminKeys.paymentProviders(),
    queryFn: adminApi.getPaymentProviders,
  });

export const useUpdatePaymentProvider = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      provider,
      body,
    }: {
      provider: string;
      body: Parameters<typeof adminApi.updatePaymentProvider>[1];
    }) => adminApi.updatePaymentProvider(provider, body),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: adminKeys.paymentProviders() });
    },
  });
};

export const useUpdateUserWallets = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: adminApi.updateUserWallets,
    onSuccess: (_data, vars) => {
      qc.invalidateQueries({ queryKey: adminKeys.all });
      if (vars.userId) {
        qc.invalidateQueries({ queryKey: adminKeys.userDetail(vars.userId) });
      }
    },
  });
};

export const useTriggerDatabaseBackup = () =>
  useMutation({
    mutationFn: adminApi.triggerDatabaseBackup,
  });

export const useAdminDeposits = (
  take: number,
  skip: number,
  status?: string,
  userId?: string
) =>
  useQuery({
    queryKey: [
      ...adminKeys.all,
      "deposits",
      take,
      skip,
      status ?? "",
      userId ?? "",
    ],
    queryFn: () => adminApi.listDeposits({ take, skip, status, userId }),
    placeholderData: (p) => p,
  });

export const useWithdrawalsFinanceLoad = (from?: string, to?: string) =>
  useQuery({
    queryKey: [...adminKeys.all, "finance-load", from ?? "", to ?? ""],
    queryFn: () => adminApi.getWithdrawalsFinanceLoad({ from, to }),
  });

export const useMarketListings = (
  take: number,
  skip: number,
  status?: string
) =>
  useQuery({
    queryKey: [...adminKeys.all, "market", take, skip, status ?? ""],
    queryFn: () => adminApi.listMarketListings({ take, skip, status }),
    placeholderData: (p) => p,
  });

export const useUserBalanceLedger = (userId: string | null) =>
  useQuery({
    queryKey: [...adminKeys.all, "ledger", userId ?? ""],
    queryFn: () => adminApi.getUserBalanceLedger(userId!),
    enabled: !!userId,
  });

export const useStatsDisplay = () =>
  useQuery({
    queryKey: [...adminKeys.all, "stats-display"],
    queryFn: adminApi.getStatsDisplay,
  });

export const useCreateManualUser = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: adminApi.createManualUser,
    onSuccess: () => qc.invalidateQueries({ queryKey: adminKeys.all }),
  });
};

export const useAddToAllBalances = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: adminApi.addToAllBalances,
    onSuccess: () => qc.invalidateQueries({ queryKey: adminKeys.all }),
  });
};

export const useGrantUserItem = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: adminApi.grantUserItem,
    onSuccess: () => qc.invalidateQueries({ queryKey: adminKeys.all }),
  });
};

export const useRemoveUserItems = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: adminApi.removeUserItems,
    onSuccess: () => qc.invalidateQueries({ queryKey: adminKeys.all }),
  });
};

export const useMassGrantPack = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: adminApi.massGrantPack,
    onSuccess: () => qc.invalidateQueries({ queryKey: adminKeys.all }),
  });
};

export const useCreateReferralLink = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      userId,
      body,
    }: {
      userId: string;
      body: { slug: string; label: string };
    }) => adminApi.createReferralLink(userId, body),
    onSuccess: () => qc.invalidateQueries({ queryKey: adminKeys.all }),
  });
};

export const useDeleteReferralLink = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: adminApi.deleteReferralLink,
    onSuccess: () => qc.invalidateQueries({ queryKey: adminKeys.all }),
  });
};

export const useUpdateMarketListing = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      body,
    }: {
      id: string;
      body: { listPrice?: number; status?: string };
    }) => adminApi.updateMarketListing(id, body),
    onSuccess: () => qc.invalidateQueries({ queryKey: adminKeys.all }),
  });
};

export const useUpdateStatsDisplay = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: adminApi.updateStatsDisplay,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: adminKeys.all });
    },
  });
};

export const useManualGiveawayWinner = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      giveawayId,
      userId,
    }: {
      giveawayId: string;
      userId: string;
    }) => adminApi.manualGiveawayWinner(giveawayId, userId),
    onSuccess: () => qc.invalidateQueries({ queryKey: adminKeys.all }),
  });
};

export const useAdminAuctions = (
  take: number,
  skip: number,
  status?: string
) =>
  useQuery({
    queryKey: [...adminKeys.all, "auctions", take, skip, status ?? ""],
    queryFn: () => adminApi.listAuctions({ take, skip, status }),
    placeholderData: (p) => p,
  });

export const useUpdateAuction = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      body,
    }: {
      id: string;
      body: { status?: string; current?: string };
    }) => adminApi.updateAuction(id, body),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: adminKeys.all });
    },
  });
};

export const useResetCollectionUser = () =>
  useMutation({
    mutationFn: (userId: string) => adminApi.resetCollectionUser(userId),
  });

export const useResetAllCollectionGrid = () =>
  useMutation({
    mutationFn: () => adminApi.resetAllCollectionGrid(),
  });
