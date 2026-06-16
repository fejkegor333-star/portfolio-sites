import { api } from "../apiClient";

export interface PublicGift {
  id: string;
  name: string;
  rarity: string;
  url: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface PublicBanner {
  id: string;
  name: string;
  lottieUrl: string;
  sortOrder: number;
}

export const publicApi = {
  getGifts: () => api.get<PublicGift[]>("/gift"),
  getBanners: () => api.get<{ banners: PublicBanner[] }>("/banners"),
};
