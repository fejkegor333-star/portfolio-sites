import { api } from "../apiClient";

// Types
export interface Pack {
  id: string;
  name: string;
  description: string;
  price: number;
  currency: "USD" | "STARS";
  imageUrl?: string;
  contents: PackContent[];
  isActive: boolean;
  order: number;
  createdAt: string;
  updatedAt: string;
}

export interface PackContent {
  giftId: string;
  level: number;
  quantity: number;
  dropRate: number;
}

export interface PackPurchase {
  id: string;
  userId: string;
  packId: string;
  price: number;
  currency: string;
  status: "PENDING" | "COMPLETED" | "FAILED";
  createdAt: string;
  updatedAt: string;
}

// Pack API functions
export const packApi = {
  // Get all packs
  getAllPacks: () => api.get<Pack[]>("/pack"),

  // Get pack by ID
  getPackById: (id: string) => api.get<Pack>(`/pack/${id}`),

  // Get user purchases
  getUserPurchases: (userId: string) =>
    api.get<PackPurchase[]>(`/pack/purchases/${userId}`),
};
