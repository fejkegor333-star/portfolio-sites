"use client";

import React, { createContext, useContext, useState, useCallback } from "react";
import { X, CheckCircle, AlertCircle, Info } from "lucide-react";
import { useTheme } from "./ThemeContext";
import { useI18n } from "@/i18n/I18nContext";

type ToastType = "success" | "error" | "info";

interface Toast {
  id: string;
  message: string;
  type: ToastType;
}

interface ToastContextType {
  showToast: (message: string, type?: ToastType) => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const { theme } = useTheme();
  const { t } = useI18n();
  const isDark = theme === "dark";

  const showToast = useCallback((message: string, type: ToastType = "info") => {
    const id = Math.random().toString(36).substring(7);
    const newToast = { id, message, type };
    
    setToasts((prev) => [...prev, newToast]);
    
    setTimeout(() => {
      setToasts((prev) => prev.filter((toast) => toast.id !== id));
    }, 4000);
  }, []);

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  };

  const getIcon = (type: ToastType) => {
    switch (type) {
      case "success":
        return <CheckCircle className="w-5 h-5" />;
      case "error":
        return <AlertCircle className="w-5 h-5" />;
      case "info":
        return <Info className="w-5 h-5" />;
    }
  };

  const getColors = (type: ToastType) => {
    switch (type) {
      case "success":
        return {
          bg: isDark ? "#10b98120" : "#dcfce720",
          border: "#10b981",
          text: isDark ? "#10b981" : "#059669",
        };
      case "error":
        return {
          bg: isDark ? "#ef444420" : "#fee2e220",
          border: "#ef4444",
          text: isDark ? "#ef4444" : "#dc2626",
        };
      case "info":
        return {
          bg: isDark ? "#3b82f620" : "#dbeafe20",
          border: "#3b82f6",
          text: isDark ? "#3b82f6" : "#2563eb",
        };
    }
  };

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div className="fixed top-4 right-4 z-[100] flex flex-col gap-2 font-['Montserrat']">
        {toasts.map((toast) => {
          const colors = getColors(toast.type);
          return (
            <div
              key={toast.id}
              className="flex items-center gap-3 p-4 rounded-xl shadow-lg border-2 min-w-[300px] max-w-[400px] animate-slide-in"
              style={{
                backgroundColor: colors.bg,
                borderColor: colors.border,
              }}
            >
              <div style={{ color: colors.text }}>
                {getIcon(toast.type)}
              </div>
              <p className="flex-1 text-sm font-bold" style={{ color: colors.text }}>
                {toast.message}
              </p>
              <button
                onClick={() => removeToast(toast.id)}
                className="p-1 rounded-lg transition-all duration-200 hover:bg-black/10"
                style={{ color: colors.text }}
                aria-label={t("common.close")}
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const { t } = useI18n();
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error(t("toastUi.mustBeUsedWithinProvider"));
  }
  return context;
}
