import { api } from "../apiClient";

// Types
export interface Gift {
  id: string;
  name: string;
  description?: string;
  category: string;
  rarity: string;
  lottieUrl: string;
  imageUrl?: string;
  emoji?: string;
  order: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Item {
  id: string;
  userId: string;
  giftId: string;
  level: number;
  quantity: number;
  createdAt: string;
  updatedAt: string;
}

// Gift API functions
export const giftApi = {
  // Get all gifts
  getAllGifts: () => api.get<Gift[]>("/gift"),

  // Get gift by ID
  getGiftById: (id: string) => api.get<Gift>(`/gift/${id}`),
};

// Item API functions
export const itemApi = {
  // Get user items
  getUserItems: (userId: string) => api.get<Item[]>(`/item/user/${userId}`),
};
