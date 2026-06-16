import { useQuery } from "@tanstack/react-query";
import { giftApi } from "../lib/api/gift";

// Query Keys
export const giftKeys = {
  all: ["gifts"] as const,
  list: () => [...giftKeys.all, "list"] as const,
  detail: (id: string) => [...giftKeys.all, "detail", id] as const,
};

// Gifts Hooks
export const useGifts = () => {
  return useQuery({
    queryKey: giftKeys.list(),
    queryFn: giftApi.getAllGifts,
  });
};

export const useGift = (id: string) => {
  return useQuery({
    queryKey: giftKeys.detail(id),
    queryFn: () => giftApi.getGiftById(id),
    enabled: !!id,
  });
};
