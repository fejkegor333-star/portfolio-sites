import { create } from "zustand";
import { persist } from "zustand/middleware";

interface AuthState {
  adminOtpToken: string | null;
  isAuthenticated: boolean;
  setAdminOtpToken: (adminOtpToken: string) => void;
  clearAdminOtp: () => void;
  clearAllAuth: () => void;
}

const OTP_KEY = "admin_otp_token";

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      adminOtpToken: null,
      isAuthenticated: false,
      setAdminOtpToken: (adminOtpToken: string) => {
        if (typeof window !== "undefined") {
          localStorage.setItem(OTP_KEY, adminOtpToken);
        }
        set({ adminOtpToken, isAuthenticated: true });
      },
      clearAdminOtp: () => {
        if (typeof window !== "undefined") {
          localStorage.removeItem(OTP_KEY);
        }
        set({ adminOtpToken: null, isAuthenticated: false });
      },
      clearAllAuth: () => {
        if (typeof window !== "undefined") {
          localStorage.removeItem(OTP_KEY);
        }
        set({ adminOtpToken: null, isAuthenticated: false });
      },
    }),
    {
      name: "admin-auth-storage",
      partialize: (state) => ({
        adminOtpToken: state.adminOtpToken,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);
