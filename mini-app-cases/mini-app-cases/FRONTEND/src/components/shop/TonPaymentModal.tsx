"use client";

import { X, Copy, Check } from "lucide-react";
import { useState } from "react";
import { useTheme } from "@/contexts/ThemeContext";
import { useI18n } from "@/i18n/I18nContext";

interface TonPaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  walletAddress: string;
  tonAmount: number;
  paymentId: string;
  usdAmount: number;
}

export function TonPaymentModal({
  isOpen,
  onClose,
  walletAddress,
  tonAmount,
  paymentId,
  usdAmount,
}: TonPaymentModalProps) {
  const { theme } = useTheme();
  const { t } = useI18n();
  const isDark = theme === "dark";
  const [copiedAddress, setCopiedAddress] = useState(false);
  const [copiedPaymentId, setCopiedPaymentId] = useState(false);

  const copyToClipboard = async (text: string, type: "address" | "paymentId") => {
    try {
      await navigator.clipboard.writeText(text);
      if (type === "address") {
        setCopiedAddress(true);
        setTimeout(() => setCopiedAddress(false), 2000);
      } else {
        setCopiedPaymentId(true);
        setTimeout(() => setCopiedPaymentId(false), 2000);
      }
    } catch (err) {
      console.error("Failed to copy:", err);
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center p-3 font-['Montserrat']"
      style={{
        backgroundColor: isDark ? "rgba(0, 0, 0, 0.95)" : "rgba(0, 0, 0, 0.85)",
      }}
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-sm rounded-2xl shadow-2xl max-h-[85vh] overflow-y-auto"
        style={{
          backgroundColor: isDark ? "#1a1a1a" : "#ffffff",
          border: `2px solid ${isDark ? "#333" : "#e5e7eb"}`,
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-4">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-3 right-3 p-1.5 rounded-full transition-all duration-200 hover:scale-110 z-10"
          style={{
            backgroundColor: isDark ? "#2a2a2a" : "#f3f4f6",
            color: isDark ? "#fff" : "#000",
          }}
          aria-label={t("common.close")}
        >
          <X className="w-4 h-4" />
        </button>

        {/* Header */}
        <div className="text-center mb-4">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-full mb-3"
            style={{
              backgroundColor: isDark ? "#0088cc20" : "#0088cc10",
            }}
          >
            <img 
              src="https://files.svgcdn.io/token-branded/ton.svg" 
              alt={t("tonPaymentUi.tonIconAlt")} 
              className="w-8 h-8"
            />
          </div>
          <h2 className="text-xl font-black mb-1" style={{ color: isDark ? "#fff" : "#000" }}>
            {t("tonPaymentUi.title")}
          </h2>
          <p className="text-xs" style={{ color: isDark ? "#999" : "#666" }}>
            {t("tonPaymentUi.sendToAddress").replace("{ton}", String(tonAmount))}
          </p>
        </div>

        {/* Amount Info */}
        <div className="mb-3 p-3 rounded-xl" style={{
          backgroundColor: isDark ? "#2a2a2a" : "#f9fafb",
        }}>
          <div className="flex justify-between items-center mb-1.5">
            <span className="text-xs font-bold" style={{ color: isDark ? "#999" : "#666" }}>
              {t("tonPaymentUi.depositAmount")}
            </span>
            <span className="text-base font-black" style={{ color: isDark ? "#fff" : "#000" }}>
              ${usdAmount}
            </span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-xs font-bold" style={{ color: isDark ? "#999" : "#666" }}>
              {t("tonPaymentUi.toPay")}
            </span>
            <span className="text-lg font-black" style={{ color: "#0088cc" }}>
              {tonAmount} TON
            </span>
          </div>
        </div>

        {/* Wallet Address */}
        <div className="mb-3">
          <label className="block text-xs font-bold mb-1.5" style={{ color: isDark ? "#999" : "#666" }}>
            {t("tonPaymentUi.walletAddress")}
          </label>
          <div
            className="flex items-center gap-2 p-3 rounded-lg cursor-pointer transition-all duration-200 active:scale-[0.98]"
            style={{
              backgroundColor: isDark ? "#2a2a2a" : "#f3f4f6",
              border: `1px solid ${isDark ? "#333" : "#e5e7eb"}`,
            }}
            onClick={() => copyToClipboard(walletAddress, "address")}
          >
            <span className="flex-1 text-xs font-mono break-all" style={{ color: isDark ? "#fff" : "#000" }}>
              {walletAddress}
            </span>
            {copiedAddress ? (
              <Check className="w-4 h-4 flex-shrink-0" style={{ color: "#10b981" }} />
            ) : (
              <Copy className="w-4 h-4 flex-shrink-0" style={{ color: isDark ? "#999" : "#666" }} />
            )}
          </div>
        </div>

        {/* Payment ID */}
        <div className="mb-3">
          <label className="block text-xs font-bold mb-1.5" style={{ color: isDark ? "#999" : "#666" }}>
            {t("tonPaymentUi.paymentIdLabel")}
          </label>
          <div
            className="flex items-center gap-2 p-3 rounded-lg cursor-pointer transition-all duration-200 active:scale-[0.98]"
            style={{
              backgroundColor: isDark ? "#2a2a2a" : "#f3f4f6",
              border: `1px solid ${isDark ? "#ff6b35" : "#ff6b35"}`,
            }}
            onClick={() => copyToClipboard(paymentId, "paymentId")}
          >
            <span className="flex-1 text-xs font-mono break-all font-black" style={{ color: "#ff6b35" }}>
              {paymentId}
            </span>
            {copiedPaymentId ? (
              <Check className="w-4 h-4 flex-shrink-0" style={{ color: "#10b981" }} />
            ) : (
              <Copy className="w-4 h-4 flex-shrink-0" style={{ color: "#ff6b35" }} />
            )}
          </div>
        </div>

        {/* Warning */}
        <div className="mb-3 p-2.5 rounded-lg" style={{
          backgroundColor: isDark ? "#ff6b3510" : "#fff7ed",
          border: `1px solid ${isDark ? "#ff6b35" : "#fed7aa"}`,
        }}>
          <p className="text-[10px] font-bold leading-tight" style={{ color: isDark ? "#ff6b35" : "#ea580c" }}>
            {t("tonPaymentUi.importantWarning")}
          </p>
        </div>

        {/* Info */}
        <div className="mb-3 p-2.5 rounded-lg" style={{
          backgroundColor: isDark ? "#0088cc10" : "#eff6ff",
          border: `1px solid ${isDark ? "#0088cc" : "#bfdbfe"}`,
        }}>
          <p className="text-[10px] font-bold mb-1" style={{ color: isDark ? "#0088cc" : "#1e40af" }}>
            {t("tonPaymentUi.howItWorksTitle")}
          </p>
          <ul className="text-[10px] space-y-0.5 leading-tight" style={{ color: isDark ? "#999" : "#666" }}>
            <li>
              {t("tonPaymentUi.howItWorksLi1").replace(
                "{ton}",
                String(tonAmount)
              )}
            </li>
            <li>{t("tonPaymentUi.howItWorksLi2")}</li>
            <li>{t("tonPaymentUi.howItWorksLi3")}</li>
          </ul>
        </div>

        {/* Action Button */}
        <button
          onClick={onClose}
          className="w-full py-3 rounded-lg font-black text-sm transition-all duration-300 active:scale-[0.98]"
          style={{
            backgroundColor: "#0088cc",
            color: "#fff",
          }}
        >
          {t("rulesUi.closeLabel")}
        </button>
        </div>
      </div>
    </div>
  );
}
