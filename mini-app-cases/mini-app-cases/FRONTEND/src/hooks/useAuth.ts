"use client";

import { useAuthStore } from "@/store/authStore";
import { useCallback } from "react";
import { useAuthMutation, useProfileQuery, useLogout } from "./useAuthQuery";

/**
 * Удобный хук для работы с авторизацией
 */
export function useAuth() {
  const { user, isAuthenticated, error } = useAuthStore();

  const authMutation = useAuthMutation();
  const profileQuery = useProfileQuery();
  const logout = useLogout();

  // Проверка на админа
  const isAdmin = useCallback(() => {
    return user?.role === "ADMIN";
  }, [user]);

  // Проверка на бан
  const isBanned = useCallback(() => {
    return user?.isBanned === true;
  }, [user]);

  return {
    // State (JWT в httpOnly-cookie, не в store)
    user,
    isAuthenticated,
    isLoading: authMutation.isPending || profileQuery.isLoading,
    error: error || authMutation.error?.message || profileQuery.error?.message,

    // Actions
    login: authMutation.mutate,
    loginAsync: authMutation.mutateAsync,
    logout,
    refetchProfile: profileQuery.refetch,
    clearError: useAuthStore.getState().clearError,

    // Helpers
    isAdmin,
    isBanned,

    // Query states
    isAuthenticating: authMutation.isPending,
    isLoadingProfile: profileQuery.isLoading,
  };
}
