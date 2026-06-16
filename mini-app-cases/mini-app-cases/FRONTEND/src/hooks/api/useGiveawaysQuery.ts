"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { axiosInstance } from "@/lib/api";
import { AxiosError } from "axios";

// Types
interface Giveaway {
  id: string;
  title: string;
  month: string;
  prizePool: number;
  entries: number;
  endsAt: Date;
}

interface GiveawayEntry {
  id: string;
  userId: string;
  giftId: string;
  createdAt: Date;
}

// Query keys
export const giveawayKeys = {
  all: ["giveaways"] as const,
  lists: () => [...giveawayKeys.all, "list"] as const,
  detail: (id: string) => [...giveawayKeys.all, "detail", id] as const,
  entries: (id: string) => [...giveawayKeys.all, "entries", id] as const,
  myEntries: () => [...giveawayKeys.all, "myEntries"] as const,
};

// Get all giveaways
export function useGiveaways() {
  return useQuery({
    queryKey: giveawayKeys.lists(),
    queryFn: async () => {
      const { data } = await axiosInstance.get<Giveaway[]>("/giveaway");
      return data;
    },
    staleTime: 2 * 60 * 1000, // 2 minutes
  });
}

// Get single giveaway details
export function useGiveaway(giveawayId: string) {
  return useQuery({
    queryKey: giveawayKeys.detail(giveawayId),
    queryFn: async () => {
      const { data } = await axiosInstance.get<Giveaway>(
        `/giveaway/${giveawayId}`
      );
      return data;
    },
    enabled: !!giveawayId,
  });
}

// Get my entries for all giveaways
export function useMyGiveawayEntries() {
  return useQuery({
    queryKey: giveawayKeys.myEntries(),
    queryFn: async () => {
      const { data } = await axiosInstance.get<GiveawayEntry[]>(
        "/giveaway/my-entries"
      );
      return data;
    },
  });
}

// Enter a giveaway
export function useEnterGiveaway() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (params: { giveawayId: string; giftId: string }) => {
      const { data } = await axiosInstance.post(
        `/giveaway/${params.giveawayId}/enter`,
        { giftId: params.giftId }
      );
      return data;
    },
    onSuccess: (data, variables) => {
      // Invalidate relevant queries
      queryClient.invalidateQueries({
        queryKey: giveawayKeys.detail(variables.giveawayId),
      });
      queryClient.invalidateQueries({ queryKey: giveawayKeys.myEntries() });
      // Invalidate user's gifts
      queryClient.invalidateQueries({ queryKey: ["gifts"] });
    },
    onError: (error: AxiosError<{ message?: string }>) => {
      const errorMessage =
        error.response?.data?.message ||
        error.message ||
        "Failed to enter giveaway";
      console.error(errorMessage);
    },
  });
}

// Withdraw from giveaway
export function useWithdrawFromGiveaway() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (params: { giveawayId: string; entryId: string }) => {
      const { data } = await axiosInstance.delete(
        `/giveaway/${params.giveawayId}/entry/${params.entryId}`
      );
      return data;
    },
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({
        queryKey: giveawayKeys.detail(variables.giveawayId),
      });
      queryClient.invalidateQueries({ queryKey: giveawayKeys.myEntries() });
      queryClient.invalidateQueries({ queryKey: ["gifts"] });
    },
  });
}
