import axios, { AxiosInstance, AxiosRequestConfig, AxiosError } from "axios";

// API Base URL
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "https://testappdgsg.sbs/api";
const ADMIN_BASE_PATH = "/admin";

// Create axios instance
const apiClient: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

// Request interceptor for adding auth token
apiClient.interceptors.request.use(
  (config) => {
    if (typeof window !== "undefined") {
      const otp = localStorage.getItem("admin_otp_token");
      if (otp) {
        config.headers = config.headers ?? {};
        (config.headers as any)["X-Admin-Otp-Token"] = otp;
      }
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for handling errors
apiClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    if (error.response) {
      // Server responded with error
      const status = error.response.status;
      const data = error.response.data as any;
      const msg: string =
        typeof data?.message === "string"
          ? data.message
          : Array.isArray(data?.message)
            ? data.message.join(", ")
            : "";

      switch (status) {
        case 401:
          // Unauthorized - clear OTP and redirect to login
          if (typeof window !== "undefined") {
            localStorage.removeItem("admin_otp_token");
            // Avoid infinite reload loops: redirect only from dashboard pages.
            const path = window.location.pathname || "";
            if (
              path === `${ADMIN_BASE_PATH}/dashboard` ||
              path.startsWith(`${ADMIN_BASE_PATH}/dashboard/`)
            ) {
              const last = Number(sessionStorage.getItem("admin_auth_redirect_ts") || "0");
              const now = Date.now();
              if (now - last > 2000) {
                sessionStorage.setItem("admin_auth_redirect_ts", String(now));
                window.location.replace(ADMIN_BASE_PATH);
              }
            }
          }
          break;
        case 403:
          // Common case: missing/expired/invalid OTP session token.
          if (typeof window !== "undefined") {
            const path = window.location.pathname || "";
            const isDashboard =
              path === `${ADMIN_BASE_PATH}/dashboard` ||
              path.startsWith(`${ADMIN_BASE_PATH}/dashboard/`);
            const looksLikeOtp =
              msg.includes("X-Admin-Otp-Token") ||
              msg.includes("Сессия админ-панели") ||
              msg.includes("код из письма");

            // If we are on dashboard and got 403, treat it as auth failure even
            // if backend message is generic (some proxies strip JSON).
            if (isDashboard || looksLikeOtp) {
              localStorage.removeItem("admin_otp_token");
              const last = Number(
                sessionStorage.getItem("admin_auth_redirect_ts") || "0",
              );
              const now = Date.now();
              if (now - last > 2000) {
                sessionStorage.setItem("admin_auth_redirect_ts", String(now));
                window.location.replace(ADMIN_BASE_PATH);
              }
              break;
            }
          }
          console.error("Access forbidden:", msg || data?.message);
          break;
        case 404:
          console.error("Resource not found:", data.message);
          break;
        case 500:
          console.error("Server error:", data.message);
          break;
        default:
          console.error("API Error:", data.message || "Unknown error");
      }
    } else if (error.request) {
      // Request was made but no response received
      console.error("No response from server");
    } else {
      // Error in setting up request
      console.error("Request error:", error.message);
    }
    return Promise.reject(error);
  }
);

// API helper functions
export const api = {
  // Generic GET request
  get: <T = any>(url: string, config?: AxiosRequestConfig) =>
    apiClient.get<T>(url, config).then((res) => res.data),

  // Generic POST request
  post: <T = any>(url: string, data?: any, config?: AxiosRequestConfig) =>
    apiClient.post<T>(url, data, config).then((res) => res.data),

  // Generic PUT request
  put: <T = any>(url: string, data?: any, config?: AxiosRequestConfig) =>
    apiClient.put<T>(url, data, config).then((res) => res.data),

  // Generic PATCH request
  patch: <T = any>(url: string, data?: any, config?: AxiosRequestConfig) =>
    apiClient.patch<T>(url, data, config).then((res) => res.data),

  // Generic DELETE request
  delete: <T = any>(url: string, config?: AxiosRequestConfig) =>
    apiClient.delete<T>(url, config).then((res) => res.data),
};

export default apiClient;
