"use client";

import { useEffect } from "react";
import { X, AlertCircle } from "lucide-react";
import { useI18n } from "@/i18n/I18nContext";

interface ToastProps {
  message: string;
  type?: "error" | "success" | "warning" | "info";
  onClose: () => void;
  duration?: number;
}

export function Toast({
  message,
  type = "error",
  onClose,
  duration = 3000,
}: ToastProps) {
  const { t } = useI18n();
  useEffect(() => {
    const timer = setTimeout(() => {
      onClose();
    }, duration);

    return () => clearTimeout(timer);
  }, [duration, onClose]);

  const colors = {
    error: {
      bg: "#EF4444",
      border: "#DC2626",
    },
    success: {
      bg: "#10B981",
      border: "#059669",
    },
    warning: {
      bg: "#F59E0B",
      border: "#D97706",
    },
    info: {
      bg: "#3B82F6",
      border: "#2563EB",
    },
  };

  const color = colors[type];

  return (
    <div
      className="fixed top-20 left-1/2 -translate-x-1/2 z-9999 animate-in slide-in-from-top duration-300 max-w-[90vw] w-full sm:max-w-md"
      style={{
        animation: "slideDown 0.3s ease-out",
      }}
    >
      <div
        className="rounded-xl p-4 shadow-2xl flex items-start gap-3"
        style={{
          backgroundColor: color.bg,
          border: `2px solid ${color.border}`,
        }}
      >
        <AlertCircle className="w-6 h-6 text-white shrink-0 mt-0.5" />
        <p className="text-white font-semibold flex-1 text-sm leading-relaxed">
          {message}
        </p>
        <button
          onClick={onClose}
          className="w-6 h-6 rounded-full flex items-center justify-center hover:bg-white/20 transition-colors shrink-0"
          aria-label={t("common.close")}
        >
          <X className="w-4 h-4 text-white" />
        </button>
      </div>
      <style jsx>{`
        @keyframes slideDown {
          from {
            opacity: 0;
            transform: translate(-50%, -20px);
          }
          to {
            opacity: 1;
            transform: translate(-50%, 0);
          }
        }
      `}</style>
    </div>
  );
}
