"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { axiosInstance } from "@/lib/api";
import { AxiosError } from "axios";

// Types
interface Pack {
  id: string;
  name: string;
  price: number;
  // ... other fields
}

interface OpenPackResult {
  gifts: Array<{
    id: string;
    name: string;
    rarity: string;
  }>;
}

// Query keys
export const packKeys = {
  all: ["packs"] as const,
  lists: () => [...packKeys.all, "list"] as const,
  detail: (id: string) => [...packKeys.all, "detail", id] as const,
};

// Get all available packs
export function usePacks() {
  return useQuery({
    queryKey: packKeys.lists(),
    queryFn: async () => {
      const { data } = await axiosInstance.get<Pack[]>("/pack");
      return data;
    },
    staleTime: 10 * 60 * 1000, // 10 minutes (packs don't change often)
  });
}

// Get single pack details
export function usePack(packId: string) {
  return useQuery({
    queryKey: packKeys.detail(packId),
    queryFn: async () => {
      const { data } = await axiosInstance.get<Pack>(`/pack/${packId}`);
      return data;
    },
    enabled: !!packId,
  });
}

// Open a pack
export function useOpenPack() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (packId: string) => {
      const { data } = await axiosInstance.post<OpenPackResult>(
        `/pack/${packId}/open`
      );
      return data;
    },
    onSuccess: () => {
      // Invalidate user profile to update balance
      queryClient.invalidateQueries({ queryKey: ["auth", "profile"] });
      // Invalidate user's gifts
      queryClient.invalidateQueries({ queryKey: ["gifts"] });
    },
    onError: (error: AxiosError<{ message?: string }>) => {
      const errorMessage =
        error.response?.data?.message || error.message || "Failed to open pack";
      console.error(errorMessage);
    },
  });
}

// Purchase a pack
export function usePurchasePack() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (params: { packId: string; quantity?: number }) => {
      const { data } = await axiosInstance.post(
        `/pack/${params.packId}/purchase`,
        {
          quantity: params.quantity || 1,
        }
      );
      return data;
    },
    onSuccess: () => {
      // Update user balance
      queryClient.invalidateQueries({ queryKey: ["auth", "profile"] });
    },
  });
}
