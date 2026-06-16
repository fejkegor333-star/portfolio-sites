import { api } from "../apiClient";
import { User } from "./admin";

// Types
export interface UserProfile extends User {
  referralCount?: number;
  itemsCount?: number;
  purchasesCount?: number;
}

// User API functions
export const userApi = {
  // Get user profile
  getProfile: (userId: string) => api.get<UserProfile>(`/user/profile`),
};
