"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { axiosInstance } from "@/lib/api";
import { AxiosError } from "axios";

// Example types (adjust according to your backend)
interface Gift {
  id: string;
  name: string;
  rarity: string;
  lottieUrl: string;
  // ... other fields
}

// Query keys factory
export const giftsKeys = {
  all: ["gifts"] as const,
  lists: () => [...giftsKeys.all, "list"] as const,
  list: (filters: string) => [...giftsKeys.lists(), { filters }] as const,
  details: () => [...giftsKeys.all, "detail"] as const,
  detail: (id: string) => [...giftsKeys.details(), id] as const,
};

// Fetch all gifts
export function useGifts() {
  return useQuery({
    queryKey: giftsKeys.lists(),
    queryFn: async () => {
      const { data } = await axiosInstance.get<Gift[]>("/gifts");
      return data;
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

// Fetch single gift by ID
export function useGift(id: string) {
  return useQuery({
    queryKey: giftsKeys.detail(id),
    queryFn: async () => {
      const { data } = await axiosInstance.get<Gift>(`/gifts/${id}`);
      return data;
    },
    enabled: !!id,
  });
}

// Example mutation: Send gift
export function useSendGift() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (params: { giftId: string; recipientId: string }) => {
      const { data } = await axiosInstance.post("/gifts/send", params);
      return data;
    },
    onSuccess: () => {
      // Invalidate and refetch
      queryClient.invalidateQueries({ queryKey: giftsKeys.all });
    },
    onError: (error: AxiosError<{ message?: string }>) => {
      const errorMessage =
        error.response?.data?.message || error.message || "Failed to send gift";
      console.error(errorMessage);
    },
  });
}
