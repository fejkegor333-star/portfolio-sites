export const ADMIN_OTP_LS_KEY = "admin_otp_token";

export function getAdminOtpToken(): string | null {
  if (typeof window === "undefined") return null;
  try {
    const v = window.localStorage.getItem(ADMIN_OTP_LS_KEY);
    return v && v.trim().length > 0 ? v : null;
  } catch {
    return null;
  }
}

export function setAdminOtpToken(token: string): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(ADMIN_OTP_LS_KEY, token);
}

export function clearAdminOtpToken(): void {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(ADMIN_OTP_LS_KEY);
}

