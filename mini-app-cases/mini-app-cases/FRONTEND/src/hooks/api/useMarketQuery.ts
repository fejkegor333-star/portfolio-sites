"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { axiosInstance } from "@/lib/api";
import { AxiosError } from "axios";

// Types
interface Listing {
  id: string;
  sellerId: string;
  giftId: string;
  price: number;
  status: "ACTIVE" | "SOLD" | "CANCELLED";
  createdAt: Date;
}

interface Auction {
  id: string;
  sellerId: string;
  giftId: string;
  startingBid: number;
  currentBid: number;
  endsAt: Date;
  status: "ACTIVE" | "ENDED" | "CANCELLED";
}

// Query keys
export const marketKeys = {
  all: ["market"] as const,
  listings: () => [...marketKeys.all, "listings"] as const,
  auctions: () => [...marketKeys.all, "auctions"] as const,
  myListings: () => [...marketKeys.all, "myListings"] as const,
};

// Get all market listings
export function useMarketListings() {
  return useQuery({
    queryKey: marketKeys.listings(),
    queryFn: async () => {
      const { data } = await axiosInstance.get<Listing[]>("/collection/market");
      return data;
    },
    staleTime: 30 * 1000, // 30 seconds (market changes frequently)
  });
}

// Get all active auctions
export function useAuctions() {
  return useQuery({
    queryKey: marketKeys.auctions(),
    queryFn: async () => {
      const { data } = await axiosInstance.get<Auction[]>("/auction");
      return data;
    },
    staleTime: 30 * 1000,
  });
}

// Get my listings
export function useMyListings() {
  return useQuery({
    queryKey: marketKeys.myListings(),
    queryFn: async () => {
      const { data } = await axiosInstance.get<Listing[]>(
        "/collection/my-listings"
      );
      return data;
    },
  });
}

// Create a listing
export function useCreateListing() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (params: { giftId: string; price: number }) => {
      const { data } = await axiosInstance.post("/collection/list", params);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: marketKeys.listings() });
      queryClient.invalidateQueries({ queryKey: marketKeys.myListings() });
      queryClient.invalidateQueries({ queryKey: ["gifts"] });
    },
  });
}

// Purchase a listing
export function usePurchaseListing() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (listingId: string) => {
      const { data } = await axiosInstance.post(
        `/collection/${listingId}/purchase`
      );
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: marketKeys.listings() });
      queryClient.invalidateQueries({ queryKey: ["auth", "profile"] }); // Update balance
      queryClient.invalidateQueries({ queryKey: ["gifts"] }); // Update user's gifts
    },
    onError: (error: AxiosError<{ message?: string }>) => {
      const errorMessage =
        error.response?.data?.message ||
        error.message ||
        "Failed to purchase listing";
      console.error(errorMessage);
    },
  });
}

// Place a bid on auction
export function usePlaceBid() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (params: { auctionId: string; amount: number }) => {
      const { data } = await axiosInstance.post(
        `/auction/${params.auctionId}/bid`,
        { amount: params.amount }
      );
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: marketKeys.auctions() });
      queryClient.invalidateQueries({ queryKey: ["auth", "profile"] });
    },
  });
}

// Cancel a listing
export function useCancelListing() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (listingId: string) => {
      const { data } = await axiosInstance.delete(
        `/collection/${listingId}/cancel`
      );
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: marketKeys.listings() });
      queryClient.invalidateQueries({ queryKey: marketKeys.myListings() });
      queryClient.invalidateQueries({ queryKey: ["gifts"] });
    },
  });
}
