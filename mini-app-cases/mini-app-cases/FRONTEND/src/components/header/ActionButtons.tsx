"use client";

import { Minus, Plus, TrendingDown } from "lucide-react";
import { useI18n } from "@/i18n/I18nContext";

interface ActionButtonsProps {
  onDepositClick: () => void;
  onWithdrawalClick: () => void;
  isDark?: boolean;
}

export function ActionButtons({
  onDepositClick,
  onWithdrawalClick,
  isDark = true,
}: ActionButtonsProps) {
  const { t } = useI18n();
  const secondaryBg = isDark
    ? "rgba(255, 255, 255, 0.03)"
    : "rgba(128, 128, 128, 0.08)";
  const secondaryBorder = isDark
    ? "rgba(255, 255, 255, 0.1)"
    : "rgba(128, 128, 128, 0.15)";
  const secondaryColor = isDark
    ? "rgba(255, 255, 255, 0.6)"
    : "rgba(0, 0, 0, 0.5)";

  return (
    <div className="grid grid-cols-2 gap-2.5 font-['Montserrat']">
      {/* Deposit Button - Golden Primary */}
      <button
        onClick={onDepositClick}
        className="relative flex items-center justify-center gap-1.5 py-3 rounded-xl transition-all duration-300 active:scale-95 overflow-hidden group"
        style={{
          backgroundColor: "#F7D250",
          border: "1.5px solid #E5B840",
          boxShadow: "0 4px 16px rgba(247, 210, 80, 0.3)",
        }}
      >
        {/* Hover glow effect */}
        <div
          className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
          style={{
            background:
              "radial-gradient(circle at center, rgba(255, 255, 255, 0.3) 0%, transparent 70%)",
          }}
        />
        <Plus className="w-4 h-4 relative z-10" style={{ color: "#000000" }} />
        <span
          className="text-sm font-bold relative z-10"
          style={{ color: "#000000" }}
        >
          {t("header.deposit")}
        </span>
      </button>

      {/* Withdrawal Button - Golden */}
      <button
        onClick={onWithdrawalClick}
        className="relative flex items-center justify-center gap-1.5 py-3 rounded-xl transition-all duration-300 active:scale-95 overflow-hidden group"
        style={{
          backgroundColor: "#F7D250",
          border: "1.5px solid #E5B840",
          boxShadow: "0 4px 16px rgba(247, 210, 80, 0.3)",
        }}
      >
        <div
          className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
          style={{
            background:
              "radial-gradient(circle at center, rgba(255, 255, 255, 0.3) 0%, transparent 70%)",
          }}
        />
        <Minus className="w-4 h-4 relative z-10" style={{ color: "#000000" }} />
        <span
          className="text-sm font-bold relative z-10"
          style={{ color: "#000000" }}
        >
          {t("header.withdrawal")}
        </span>
      </button>
    </div>
  );
}
