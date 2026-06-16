"use client";

import { OptimizedLottie } from "@/components/shared/OptimizedLottie";
import { DollarSign } from "lucide-react";

interface BalanceDisplayProps {
  balance: number;
  isDark?: boolean;
}

// Функция для форматирования больших чисел
function formatBalance(balance: number): string {
  if (balance >= 1000000) {
    return `${(balance / 1000000).toFixed(1)}M`;
  }
  if (balance >= 100000) {
    return `${(balance / 1000).toFixed(1)}K`;
  }
  if (balance >= 10000) {
    return `${(balance / 1000).toFixed(1)}K`;
  }
  if (balance >= 1000) {
    return `${(balance / 1000).toFixed(2)}K`;
  }
  return balance.toFixed(2);
}

export function BalanceDisplay({
  balance,
  isDark = true,
}: BalanceDisplayProps) {
  return (
    <div
      className="relative xxs:px-2 xxs:py-1.5 xs:px-4 xs:py-2 rounded-xl overflow-hidden font-['Montserrat']"
      style={{
        border: "1.5px solid rgba(255, 215, 0, 0.3)",
      }}
    >
      <div className="flex items-center gap-1.5 relative z-10">
        <OptimizedLottie
          lottieUrl="https://cdn.changes.tg/gifts/models/Jack-in-the-Box/lottie/Money%20Safe.json"
          autoplay={true}
          loop={false}
          className="xxs:w-5 xxs:h-5 xs:w-6 xs:h-6"
          quality="low"
          lazy={false}
          fallback={
            <DollarSign
              className="xxs:w-5 xxs:h-5 xs:w-6 xs:h-6"
              style={{ color: "#E5B840" }}
            />
          }
        />
        <span
          className="xxs:text-[13px] xs:text-base font-black"
          style={{ color: "#111827" }}
        >
          ${formatBalance(balance)}
        </span>
      </div>
    </div>
  );
}
