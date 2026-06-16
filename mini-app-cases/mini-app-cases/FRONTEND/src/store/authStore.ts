import { create } from "zustand";
import { persist } from "zustand/middleware";
import { api, UserProfile } from "@/lib/api";
import { setSessionBearerToken } from "@/lib/sessionBearer";

interface AuthState {
  token: string | null;
  user: UserProfile | null;
  isAuthenticated: boolean;
  /**
   * true после первого прохода AuthProvider.doAuth (Telegram или браузер).
   * Пока false — не считаем сессию «готовой», иначе persist JWT + параллельный
   * logoutSession() дают 401 и глобальный logout до нового логина.
   */
  authBootstrapComplete: boolean;
  isLoading: boolean;
  error: string | null;

  login: (initData: string) => Promise<void>;
  logout: () => void;
  fetchProfile: () => Promise<void>;
  setError: (error: string | null) => void;
  clearError: () => void;
  setToken: (token: string | null) => void;
  setUser: (user: UserProfile | null) => void;
  setAuthenticated: (isAuthenticated: boolean) => void;
  setAuthBootstrapComplete: (done: boolean) => void;
  setLoading: (isLoading: boolean) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      token: null,
      user: null,
      isAuthenticated: false,
      authBootstrapComplete: false,
      isLoading: false,
      error: null,

      login: async (initData: string) => {
        set({ isLoading: true, error: null });

        try {
          const res = await api.authenticateWithTelegram(initData);

          get().setToken(res.accessToken ?? null);
          set({
            isAuthenticated: true,
            isLoading: false,
          });

          await get().fetchProfile();
        } catch (error) {
          const errorMessage =
            error instanceof Error ? error.message : "Authentication failed";
          set({
            error: errorMessage,
            isLoading: false,
            isAuthenticated: false,
          });
          throw error;
        }
      },

      logout: () => {
        setSessionBearerToken(null);
        try {
          localStorage.removeItem("auth-storage-v2");
          localStorage.removeItem("auth-storage");
        } catch {
          /* SSR / приватный режим */
        }
        set({
          token: null,
          user: null,
          isAuthenticated: false,
          error: null,
        });
      },

      fetchProfile: async () => {
        set({ isLoading: true, error: null });

        try {
          const user = await api.getProfile();
          set({
            user,
            isLoading: false,
          });
        } catch (error) {
          const errorMessage =
            error instanceof Error ? error.message : "Failed to fetch profile";
          set({
            error: errorMessage,
            isLoading: false,
          });

          get().logout();
        }
      },

      setError: (error: string | null) => {
        set({ error });
      },

      clearError: () => {
        set({ error: null });
      },

      setToken: (token: string | null) => {
        setSessionBearerToken(token);
        set({ token });
      },

      setUser: (user: UserProfile | null) => {
        set({ user });
      },

      setAuthenticated: (isAuthenticated: boolean) => {
        set({ isAuthenticated });
      },

      setAuthBootstrapComplete: (done: boolean) => {
        set({ authBootstrapComplete: done });
      },

      setLoading: (isLoading: boolean) => {
        set({ isLoading });
      },
    }),
    {
      /** v2: профиль не в LS; JWT в LS — чтобы axios мог слать Bearer, если cookie не цепляется в WebView */
      name: "auth-storage-v2",
      partialize: (state) => ({ token: state.token }),
      /** После F5 token есть, isAuthenticated в памяти false — синхронизируем in-memory Bearer для axios. */
      onRehydrateStorage: () => (state) => {
        if (state?.token && String(state.token).length > 0) {
          setSessionBearerToken(String(state.token));
        }
      },
    }
  )
);
