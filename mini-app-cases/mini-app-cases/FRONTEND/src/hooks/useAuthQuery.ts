"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { useAuthStore } from "@/store/authStore";
import { AxiosError } from "axios";

// Query keys
export const authKeys = {
  all: ["auth"] as const,
  profile: () => [...authKeys.all, "profile"] as const,
  referralStats: () => [...authKeys.all, "referral-stats"] as const,
};

export const giveawayKeys = {
  all: ["giveaway"] as const,
  winners: () => [...giveawayKeys.all, "winners"] as const,
  myEntries: () => [...giveawayKeys.all, "my-entries"] as const,
  /** Кэш Зала славы (публичный API, offset полугодия) */
  hallOfFameSeasonal: (cycleOffset: number) =>
    [...giveawayKeys.all, "hallOfFameSeasonal", cycleOffset] as const,
  list: () => [...giveawayKeys.all, "list"] as const,
  detail: (id: string) => [...giveawayKeys.all, "detail", id] as const,
};

export const inventoryKeys = {
  all: ["inventory"] as const,
  user: () => [...inventoryKeys.all, "user"] as const,
};

export const craftTableKeys = {
  all: ["craftTable"] as const,
  table: () => [...craftTableKeys.all, "table"] as const,
};

/** Должен совпадать с queryKey в useCraftTable — иначе оптимистичные апдейты не видны на доске */
export function craftTableQueryKey(giftId: string | null | undefined) {
  return [...craftTableKeys.table(), giftId ?? null] as const;
}

export const collectionHistoryKeys = {
  all: ["collectionHistory"] as const,
  list: () => [...collectionHistoryKeys.all, "list"] as const,
};

export const profileActivityKeys = {
  all: ["profileActivity"] as const,
  list: () => [...profileActivityKeys.all, "list"] as const,
};

export const packKeys = {
  all: ["pack"] as const,
  paid: () => [...packKeys.all, "paid"] as const,
  holiday: () => [...packKeys.all, "holiday"] as const,
};

export const recipeKeys = {
  all: ["recipe"] as const,
  my: () => [...recipeKeys.all, "my"] as const,
};

export const giftKeys = {
  all: ["gift"] as const,
  list: () => [...giftKeys.all, "list"] as const,
};

export const statsKeys = {
  public: () => ["stats", "public"] as const,
};

/**
 * В persist сохраняется только `token`, флаг `isAuthenticated` — нет: после обновления страницы
 * он оставался false, и все `enabled: isAuthenticated` не давали запросам выполниться (рефералка, рынок, котировки).
 * Плюс сессия только по httpOnly-cookie: token пустой, isAuthenticated true.
 *
 * `authBootstrapComplete`: пока AuthProvider не завершил doAuth, не включаем защищённые запросы — иначе
 * старый JWT из persist + logoutSession() в Telegram-логине дают 401 и глобальный logout.
 */
export function useSessionReady(): boolean {
  return useAuthStore(
    (s) =>
      Boolean(
        s.authBootstrapComplete &&
          (s.isAuthenticated || (s.token && s.token.length > 0)),
      ),
  );
}

export function usePublicGlobalStats() {
  return useQuery({
    queryKey: statsKeys.public(),
    queryFn: () => api.getPublicGlobalStats(),
    staleTime: 60_000,
    refetchInterval: 120_000,
    refetchOnWindowFocus: true,
    retry: 2,
  });
}

// Hook for fetching gifts
export function useGiftsQuery() {
  return useQuery({
    queryKey: giftKeys.list(),
    queryFn: () => api.getGifts(),
    staleTime: 10 * 60 * 1000, // 10 minutes - gifts don't change often
  });
}

// Hook for fetching paid packs
export function usePaidPacksQuery() {
  const sessionReady = useSessionReady();

  return useQuery({
    queryKey: packKeys.paid(),
    queryFn: () => api.getPaidPacks(),
    enabled: sessionReady,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

/** Публичные праздничные акции (без обязательной авторизации) */
export function useHolidayPackPromotionsQuery() {
  return useQuery({
    queryKey: packKeys.holiday(),
    queryFn: () => api.getHolidayPackPromotions(),
    staleTime: 5 * 60 * 1000,
  });
}

// Hook for authenticating with Telegram
export function useAuthMutation() {
  const queryClient = useQueryClient();
  const { setToken, setAuthenticated, setError, setUser } = useAuthStore();

  return useMutation({
    mutationFn: async (initData: string) => {
      try {
        await api.logoutSession();
      } catch {
        /* нет активной сессии */
      }
      return api.authenticateWithTelegram(initData);
    },
    onSuccess: async (data) => {
      setToken(data.accessToken ?? null);
      setAuthenticated(true);
      setError(null);

      await queryClient.invalidateQueries({ queryKey: authKeys.profile() });
      try {
        const profile = await api.getProfile(data.accessToken ?? null);
        setUser(profile);
        queryClient.setQueryData(authKeys.profile(), profile);
      } catch {
        /* профиль подтянется через useProfileQuery */
      }

      await queryClient.invalidateQueries({ queryKey: authKeys.all });
      await queryClient.invalidateQueries({ queryKey: ["market"] });
      await queryClient.invalidateQueries({ queryKey: inventoryKeys.user() });
    },
    onError: (error: AxiosError<{ message?: string }>) => {
      const errorMessage =
        error.response?.data?.message ||
        error.message ||
        "Authentication failed";
      setError(errorMessage);
      setAuthenticated(false);
      setToken(null);
      setUser(null);
    },
  });
}

// Hook for fetching user profile
export function useProfileQuery() {
  const sessionReady = useSessionReady();

  return useQuery({
    queryKey: authKeys.profile(),
    queryFn: () => api.getProfile(),
    enabled: sessionReady,
    staleTime: 5 * 60 * 1000, // 5 minutes
    retry: (failureCount, error) => {
      // Don't retry on 401
      if ((error as AxiosError)?.response?.status === 401) {
        return false;
      }
      return failureCount < 3;
    },
  });
}

export function useReferralStatsQuery() {
  const sessionReady = useSessionReady();

  return useQuery({
    queryKey: authKeys.referralStats(),
    queryFn: () => api.getReferralStats(),
    enabled: sessionReady,
    staleTime: 60 * 1000,
    retry: (failureCount, error) => {
      if ((error as AxiosError)?.response?.status === 401) {
        return false;
      }
      return failureCount < 2;
    },
  });
}

// Hook for logout
export function useLogout() {
  const queryClient = useQueryClient();
  const { logout: storeLogout } = useAuthStore();

  return async () => {
    try {
      await api.logoutSession();
    } catch {
      /* ignore */
    }
    storeLogout();
    queryClient.clear();
  };
}

// Зал славы на главной: публичный API, без обязательной авторизации
export function useGiveawayWinners() {
  return useQuery({
    queryKey: giveawayKeys.hallOfFameSeasonal(0),
    queryFn: () => api.getHallOfFameSeasonal(0),
    staleTime: 2 * 60 * 1000,
    refetchInterval: 5 * 60 * 1000,
  });
}

export function useHallOfFameSeasonal(
  cycleOffset: number,
  options?: { enabled?: boolean }
) {
  const enabled = options?.enabled === undefined ? true : options.enabled;

  return useQuery({
    queryKey: giveawayKeys.hallOfFameSeasonal(cycleOffset),
    queryFn: () => api.getHallOfFameSeasonal(cycleOffset),
    enabled,
    staleTime: 2 * 60 * 1000,
  });
}

// Hook for fetching user inventory
export function useUserInventory(options?: { enabled?: boolean }) {
  const sessionReady = useSessionReady();
  const extraEnabled = options?.enabled ?? true;

  return useQuery({
    queryKey: inventoryKeys.user(),
    queryFn: () => api.getUserInventory(),
    enabled: sessionReady && extraEnabled,
    staleTime: 1 * 60 * 1000, // 1 minute
    refetchOnWindowFocus: true, // Refetch when user returns to app
  });
}

// Hook for fetching craft table
export function useCraftTable(giftId?: string | null) {
  const sessionReady = useSessionReady();

  return useQuery({
    queryKey: craftTableQueryKey(giftId),
    queryFn: () => api.getCraftTable(giftId!),
    enabled: sessionReady && !!giftId,
    staleTime: 30 * 1000, // 30 seconds
    refetchOnWindowFocus: true, // Refetch when user returns to app
    retry: (failureCount, error) => {
      if ((error as AxiosError)?.response?.status === 400) {
        return false;
      }
      return failureCount < 2;
    },
  });
}

// Hook for fetching collection history
export function useCollectionHistory() {
  const sessionReady = useSessionReady();

  return useQuery({
    queryKey: collectionHistoryKeys.list(),
    queryFn: () => api.getCollectionHistory(),
    enabled: sessionReady,
    staleTime: 2 * 60 * 1000, // 2 minutes
    refetchOnWindowFocus: true,
  });
}

/** Лента «Активность» в профиле (реальные события с бэкенда) */
export function useProfileActivityQuery() {
  const sessionReady = useSessionReady();

  return useQuery({
    queryKey: profileActivityKeys.list(),
    queryFn: () => api.getProfileActivity(),
    enabled: sessionReady,
    staleTime: 60 * 1000,
    refetchOnWindowFocus: true,
  });
}

// Hook for creating/updating email
export function useCreateEmail() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (email: string) => api.createEmail(email),
    onMutate: async (email) => {
      // Отменяем текущие запросы профиля
      await queryClient.cancelQueries({ queryKey: authKeys.profile() });

      // Сохраняем предыдущее состояние
      const previousProfile = queryClient.getQueryData(authKeys.profile());

      // Оптимистично обновляем кэш
      queryClient.setQueryData(authKeys.profile(), (old: any) => {
        if (!old) return old;
        return {
          ...old,
          email: {
            email: email,
            isVerified: false,
          },
        };
      });

      return { previousProfile };
    },
    onError: (err, email, context) => {
      // Откатываем при ошибке
      if (context?.previousProfile) {
        queryClient.setQueryData(authKeys.profile(), context.previousProfile);
      }
    },
    onSuccess: async () => {
      // Инвалидируем и сразу рефетчим профиль для синхронизации с сервером
      await queryClient.invalidateQueries({ queryKey: authKeys.profile() });
      await queryClient.refetchQueries({ queryKey: authKeys.profile() });
    },
  });
}

// Hook for verifying email
export function useVerifyEmail() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (code: string) => api.verifyEmail(code),
    onMutate: async () => {
      // Отменяем текущие запросы профиля
      await queryClient.cancelQueries({ queryKey: authKeys.profile() });

      // Сохраняем предыдущее состояние
      const previousProfile = queryClient.getQueryData(authKeys.profile());

      // Оптимистично обновляем статус верификации
      queryClient.setQueryData(authKeys.profile(), (old: any) => {
        if (!old || !old.email) return old;
        return {
          ...old,
          email: {
            ...old.email,
            isVerified: true,
          },
        };
      });

      return { previousProfile };
    },
    onError: (err, code, context) => {
      // Откатываем при ошибке
      if (context?.previousProfile) {
        queryClient.setQueryData(authKeys.profile(), context.previousProfile);
      }
    },
    onSuccess: async () => {
      // Инвалидируем и сразу рефетчим профиль для синхронизации с сервером
      await queryClient.invalidateQueries({ queryKey: authKeys.profile() });
      await queryClient.refetchQueries({ queryKey: authKeys.profile() });
    },
  });
}

// Hook for resending email verification code
export function useResendEmailCode() {
  return useMutation({
    mutationFn: () => api.resendEmailCode(),
  });
}

// Hook for creating crypto wallet
export function useCreateCryptoWallet() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (walletAddress: string) =>
      api.createCryptoWallet(walletAddress),
    onMutate: async (walletAddress) => {
      // Отменяем текущие запросы профиля
      await queryClient.cancelQueries({ queryKey: authKeys.profile() });

      // Сохраняем предыдущее состояние
      const previousProfile = queryClient.getQueryData(authKeys.profile());

      // Оптимистично обновляем кэш
      queryClient.setQueryData(authKeys.profile(), (old: any) => {
        if (!old) return old;
        return {
          ...old,
          cryptoWallet: walletAddress,
        };
      });

      return { previousProfile };
    },
    onError: (err, walletAddress, context) => {
      // Откатываем при ошибке
      if (context?.previousProfile) {
        queryClient.setQueryData(authKeys.profile(), context.previousProfile);
      }
    },
    onSuccess: async () => {
      // Инвалидируем и сразу рефетчим профиль для синхронизации с сервером
      await queryClient.invalidateQueries({ queryKey: authKeys.profile() });
      await queryClient.refetchQueries({ queryKey: authKeys.profile() });
    },
  });
}

export function useUpdateNotifications() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (enabled: boolean) => api.updateNotifications(enabled),
    onMutate: async (enabled) => {
      await queryClient.cancelQueries({ queryKey: authKeys.profile() });
      const previousProfile = queryClient.getQueryData(authKeys.profile());

      queryClient.setQueryData(authKeys.profile(), (old: any) => {
        if (!old) return old;
        return {
          ...old,
          notificationsEnabled: enabled,
        };
      });

      return { previousProfile };
    },
    onError: (_err, _enabled, context) => {
      if (context?.previousProfile) {
        queryClient.setQueryData(authKeys.profile(), context.previousProfile);
      }
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: authKeys.profile() });
    },
  });
}

// Hook for fetching giveaways
export function useGiveaways() {
  const sessionReady = useSessionReady();

  return useQuery({
    queryKey: giveawayKeys.list(),
    queryFn: () => api.getGiveaways(),
    enabled: sessionReady,
    staleTime: 2 * 60 * 1000, // 2 minutes
    refetchInterval: 5 * 60 * 1000, // Refetch every 5 minutes
  });
}

export function useGiveawayDetail(id: string | null) {
  const sessionReady = useSessionReady();

  return useQuery({
    queryKey: giveawayKeys.detail(id ?? ""),
    queryFn: () => api.getGiveawayById(id!),
    enabled: sessionReady && !!id,
    staleTime: 60 * 1000,
  });
}

export function useMyGiveawayEntries() {
  const sessionReady = useSessionReady();

  return useQuery({
    queryKey: giveawayKeys.myEntries(),
    queryFn: () => api.getMyGiveawayEntries(),
    enabled: sessionReady,
    staleTime: 60 * 1000,
  });
}

// Hook for entering a giveaway
export function useEnterGiveaway() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      giveawayId,
      giftId,
    }: {
      giveawayId: string;
      giftId: string;
    }) => api.enterGiveaway(giveawayId, giftId),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: giveawayKeys.list() });
      queryClient.invalidateQueries({
        queryKey: giveawayKeys.detail(variables.giveawayId),
      });
      queryClient.invalidateQueries({ queryKey: inventoryKeys.user() });
    },
  });
}

// Hook for buying a pack
export function useBuyPack() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (vars: { packType: string; quantity?: number }) =>
      api.buyPack(vars.packType, vars.quantity ?? 1),
    onSuccess: async (data) => {
      // Немедленно обновляем баланс в кэше
      queryClient.setQueryData(authKeys.profile(), (oldData: any) => {
        if (oldData) {
          return {
            ...oldData,
            balance: data.balance,
          };
        }
        return oldData;
      });

      // Инвалидируем профиль для обновления баланса
      queryClient.invalidateQueries({
        queryKey: authKeys.profile(),
      });

      // Инвалидируем инвентарь для получения новых карт
      queryClient.invalidateQueries({
        queryKey: inventoryKeys.user(),
      });
      queryClient.invalidateQueries({
        queryKey: packKeys.paid(),
      });
      queryClient.invalidateQueries({
        queryKey: packKeys.holiday(),
      });

      // Если выпали рецепты — подтянем список (и чтобы craft/recepts не показывали старое)
      if (Array.isArray((data as any)?.recipes) && (data as any).recipes.length > 0) {
        queryClient.invalidateQueries({ queryKey: recipeKeys.my() });
      }
    },
  });
}

export function useMyRecipesQuery(options?: { enabled?: boolean }) {
  const sessionReady = useSessionReady();
  const extraEnabled = options?.enabled ?? true;
  return useQuery({
    queryKey: recipeKeys.my(),
    queryFn: () => api.getMyRecipes(),
    enabled: sessionReady && extraEnabled,
    staleTime: 30_000,
    refetchOnWindowFocus: true,
  });
}

export function useUseRecipe() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: {
      recipeId: string;
      contributions: Array<{ itemId: string; quantity: number }>;
    }) => api.useRecipe(body),
    onSuccess: (data) => {
      // баланс
      queryClient.setQueryData(authKeys.profile(), (oldData: any) => {
        if (!oldData) return oldData;
        return { ...oldData, balance: data.balance };
      });
      queryClient.invalidateQueries({ queryKey: authKeys.profile() });
      // инвентарь и рецепты
      queryClient.invalidateQueries({ queryKey: inventoryKeys.user() });
      queryClient.invalidateQueries({ queryKey: recipeKeys.my() });
    },
  });
}

export function useClaimFreeDailyPack() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => api.claimFreeDailyPack(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: authKeys.profile() });
      queryClient.invalidateQueries({ queryKey: inventoryKeys.user() });
    },
  });
}

// Hook for moving item to craft table
export function useMoveItemToCraftTable() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      itemId,
      positionX,
      positionY,
    }: {
      itemId: string;
      positionX: number;
      positionY: number;
      giftId: string;
    }) => api.moveItemToCraftTable(itemId, positionX, positionY),
    onMutate: async ({ itemId, positionX, positionY, giftId }) => {
      const craftKey = craftTableQueryKey(giftId);

      await queryClient.cancelQueries({ queryKey: inventoryKeys.user() });
      await queryClient.cancelQueries({ queryKey: craftTableKeys.all });

      const previousInventory = queryClient.getQueryData(inventoryKeys.user());
      const previousCraftTable = queryClient.getQueryData(craftKey);

      const inventoryData = queryClient.getQueryData(
        inventoryKeys.user()
      ) as any;
      const itemToMove = inventoryData?.collection?.find(
        (item: any) => item.id === itemId
      );

      queryClient.setQueryData(inventoryKeys.user(), (old: any) => {
        if (!old?.collection) return old;

        return {
          ...old,
          collection: old.collection
            .map((item: any) => {
              if (item.id === itemId) {
                return {
                  ...item,
                  quantity: Math.max(0, item.quantity - 1),
                };
              }
              return item;
            })
            .filter((item: any) => item.quantity > 0),
        };
      });

      if (itemToMove) {
        queryClient.setQueryData(craftKey, (old: any) => {
          const prevTable = old?.craftTable ?? [];
          const newCraftItem = {
            id: `temp-${Date.now()}`,
            userId: "temp-user",
            giftId: itemToMove.gift.id,
            level: itemToMove.level,
            isTradeable: itemToMove.isTradeable,
            positionX,
            positionY,
            gift: itemToMove.gift,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          };

          return {
            ...old,
            craftTable: [...prevTable, newCraftItem],
          };
        });
      }

      return { previousInventory, previousCraftTable, craftKey };
    },
    onError: (_err, _variables, context) => {
      if (context?.previousInventory) {
        queryClient.setQueryData(
          inventoryKeys.user(),
          context.previousInventory
        );
      }
      if (
        context?.previousCraftTable !== undefined &&
        context.craftKey !== undefined
      ) {
        queryClient.setQueryData(
          context.craftKey,
          context.previousCraftTable
        );
      }
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: inventoryKeys.user(),
      });
      await queryClient.invalidateQueries({
        queryKey: craftTableKeys.all,
      });
    },
  });
}

const CRAFT_LEVEL_ORDER = [
  "L0",
  "L1",
  "L2",
  "L3",
  "L4",
  "L5",
  "L6",
  "L7",
  "L8",
  "L9",
  "L10",
] as const;

function nextCraftLevelString(level: string): string | null {
  const i = CRAFT_LEVEL_ORDER.indexOf(level as (typeof CRAFT_LEVEL_ORDER)[number]);
  if (i < 0 || i >= CRAFT_LEVEL_ORDER.length - 1) return null;
  return CRAFT_LEVEL_ORDER[i + 1];
}

// Hook for crafting items
export function useCraftItems() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      item1Id,
      item2Id,
    }: {
      item1Id: string;
      item2Id: string;
      giftId: string;
    }) => api.craftItems(item1Id, item2Id),
    onMutate: async ({ item1Id, item2Id, giftId }) => {
      const craftKey = craftTableQueryKey(giftId);

      await queryClient.cancelQueries({ queryKey: craftTableKeys.all });
      await queryClient.cancelQueries({ queryKey: inventoryKeys.user() });

      const previousCraftTable = queryClient.getQueryData(craftKey);
      const previousInventory = queryClient.getQueryData(inventoryKeys.user());

      const craftTableData = queryClient.getQueryData(craftKey) as any;
      const item1 = craftTableData?.craftTable?.find(
        (item: any) => item.id === item1Id
      );
      const item2 = craftTableData?.craftTable?.find(
        (item: any) => item.id === item2Id
      );

      queryClient.setQueryData(craftKey, (old: any) => {
        if (!old?.craftTable) return old;

        return {
          ...old,
          craftTable: old.craftTable.filter(
            (item: any) => item.id !== item1Id && item.id !== item2Id
          ),
        };
      });

      if (item1 && item1.gift) {
        const nextLevelStr = nextCraftLevelString(item1.level);
        if (nextLevelStr) {
          queryClient.setQueryData(inventoryKeys.user(), (old: any) => {
            if (!old?.collection) return old;

            const existingItemIndex = old.collection.findIndex(
              (item: any) =>
                item.gift.id === item1.giftId && item.level === nextLevelStr
            );

            if (existingItemIndex !== -1) {
              const updatedCollection = [...old.collection];
              updatedCollection[existingItemIndex] = {
                ...updatedCollection[existingItemIndex],
                quantity: updatedCollection[existingItemIndex].quantity + 1,
              };
              return {
                ...old,
                collection: updatedCollection,
              };
            }

            const newItem = {
              id: `temp-craft-${Date.now()}`,
              level: nextLevelStr,
              quantity: 1,
              isTradeable: item1.isTradeable && item2?.isTradeable,
              gift: item1.gift,
            };
            return {
              ...old,
              collection: [...old.collection, newItem],
            };
          });
        }
      }

      return { previousCraftTable, previousInventory, craftKey };
    },
    onError: (_err, _variables, context) => {
      if (
        context?.previousCraftTable !== undefined &&
        context.craftKey !== undefined
      ) {
        queryClient.setQueryData(
          context.craftKey,
          context.previousCraftTable
        );
      }
      if (context?.previousInventory) {
        queryClient.setQueryData(
          inventoryKeys.user(),
          context.previousInventory
        );
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: statsKeys.public() });
      queryClient.invalidateQueries({
        queryKey: craftTableKeys.all,
      });
      queryClient.invalidateQueries({
        queryKey: inventoryKeys.user(),
      });
    },
  });
}

// Hook for removing item from craft table
export function useRemoveItemFromCraftTable() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      craftItemId,
    }: {
      craftItemId: string;
      giftId: string;
    }) => api.removeItemFromCraftTable(craftItemId),
    onMutate: async ({ craftItemId, giftId }) => {
      const craftKey = craftTableQueryKey(giftId);

      await queryClient.cancelQueries({ queryKey: craftTableKeys.all });
      await queryClient.cancelQueries({ queryKey: inventoryKeys.user() });

      const previousCraftTable = queryClient.getQueryData(craftKey);
      const previousInventory = queryClient.getQueryData(inventoryKeys.user());

      const craftTableData = queryClient.getQueryData(craftKey) as any;
      const itemToRemove = craftTableData?.craftTable?.find(
        (item: any) => item.id === craftItemId
      );

      queryClient.setQueryData(craftKey, (old: any) => {
        if (!old?.craftTable) return old;

        return {
          ...old,
          craftTable: old.craftTable.filter(
            (item: any) => item.id !== craftItemId
          ),
        };
      });

      if (itemToRemove) {
        queryClient.setQueryData(inventoryKeys.user(), (old: any) => {
          if (!old?.collection) return old;

          const existingItemIndex = old.collection.findIndex(
            (item: any) =>
              item.gift.id === itemToRemove.giftId &&
              item.level === itemToRemove.level
          );

          if (existingItemIndex !== -1) {
            const updatedCollection = [...old.collection];
            updatedCollection[existingItemIndex] = {
              ...updatedCollection[existingItemIndex],
              quantity: updatedCollection[existingItemIndex].quantity + 1,
            };
            return {
              ...old,
              collection: updatedCollection,
            };
          }

          const newItem = {
            id: `temp-${Date.now()}`,
            level: itemToRemove.level,
            quantity: 1,
            isTradeable: itemToRemove.isTradeable,
            gift: itemToRemove.gift,
          };
          return {
            ...old,
            collection: [...old.collection, newItem],
          };
        });
      }

      return { previousCraftTable, previousInventory, craftKey };
    },
    onError: (_err, _variables, context) => {
      if (
        context?.previousCraftTable !== undefined &&
        context.craftKey !== undefined
      ) {
        queryClient.setQueryData(
          context.craftKey,
          context.previousCraftTable
        );
      }
      if (context?.previousInventory) {
        queryClient.setQueryData(
          inventoryKeys.user(),
          context.previousInventory
        );
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: craftTableKeys.all,
      });
      queryClient.invalidateQueries({
        queryKey: inventoryKeys.user(),
      });
    },
  });
}

// Hook for creating invoice
// Hook for creating invoice (NOWPayments only)
export function useCreateInvoice() {
  return useMutation({
    mutationFn: (amount: number) => api.createInvoice(amount),
  });
}

export function useCreateAnyPayInvoice() {
  return useMutation({
    mutationFn: (amount: number) => api.createAnyPayInvoice(amount),
  });
}

export function useInitiatePayout() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: {
      amount: number;
      address?: string;
      payoutCurrency?: string;
    }) => api.initiatePayout(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: authKeys.profile() });
    },
  });
}

// Hook for initiating TON payment
export function useInitiateTonPayment() {
  return useMutation({
    mutationFn: (amount: number) => api.initiateTonPayment(amount),
  });
}

export const marketKeys = {
  all: ["market"] as const,
  listings: (giftId?: string, level?: string) =>
    [...marketKeys.all, "listings", giftId ?? "", level ?? ""] as const,
  myListings: () => [...marketKeys.all, "my-listings"] as const,
  exchangeQuote: (lvl: string) => [...marketKeys.all, "quote", lvl] as const,
};

export function useMarketListings(
  giftId: string | null,
  level: string | null
) {
  const sessionReady = useSessionReady();

  return useQuery({
    queryKey: marketKeys.listings(giftId ?? undefined, level ?? undefined),
    queryFn: () =>
      api.getMarketListings({
        giftId: giftId!,
        level: level!,
      }),
    enabled: sessionReady && !!giftId && !!level,
    staleTime: 15_000,
  });
}

export function useMyMarketListings() {
  const sessionReady = useSessionReady();

  return useQuery({
    queryKey: marketKeys.myListings(),
    queryFn: () => api.getMyMarketListings(),
    enabled: sessionReady,
    staleTime: 15_000,
  });
}

export function useExchangeQuote(targetLevel: string | null) {
  const sessionReady = useSessionReady();

  return useQuery({
    queryKey: marketKeys.exchangeQuote(targetLevel ?? ""),
    queryFn: () => api.getExchangeQuote(targetLevel!),
    enabled: sessionReady && !!targetLevel,
  });
}

export function useCreateMarketListing() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (itemId: string) => api.createMarketListing(itemId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: marketKeys.all });
      queryClient.invalidateQueries({ queryKey: inventoryKeys.user() });
    },
  });
}

export function useBuyMarketListing() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => api.buyMarketListing(id),
    onSuccess: (data) => {
      queryClient.setQueryData(authKeys.profile(), (oldData: unknown) => {
        const o = oldData as { balance?: number } | undefined;
        if (o) return { ...o, balance: data.balance };
        return oldData;
      });
      queryClient.invalidateQueries({ queryKey: authKeys.profile() });
      queryClient.invalidateQueries({ queryKey: marketKeys.all });
      queryClient.invalidateQueries({ queryKey: inventoryKeys.user() });
    },
  });
}

export function useCancelMarketListing() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => api.cancelMarketListing(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: marketKeys.all });
      queryClient.invalidateQueries({ queryKey: inventoryKeys.user() });
    },
  });
}

export function useExchangeCards() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: api.exchangeCards,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: statsKeys.public() });
      queryClient.invalidateQueries({ queryKey: inventoryKeys.user() });
    },
  });
}
