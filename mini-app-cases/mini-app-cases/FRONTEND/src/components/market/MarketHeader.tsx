"use client";

import { Store, HelpCircle } from "lucide-react";
import { useState, useEffect } from "react";
import Lottie from "lottie-react";
import { useI18n } from "@/i18n/I18nContext";

interface MarketHeaderProps {
  activeFilter: string;
  onFilterChange: (filter: string) => void;
  searchQuery?: string;
  onSearchChange?: (query: string) => void;
  /** Кнопка «?» — открыть правила рынка */
  onRulesClick?: () => void;
  /** Вкладка «Карты»: кнопки Купить/Продать + каталог или лента L5–L10 */
  cardsToolbar?: React.ReactNode;
  children?: React.ReactNode;
}

const FILTERS = [
  { id: "packs", labelKey: "marketHeaderUi.filters.packs" },
  { id: "cards", labelKey: "marketHeaderUi.filters.cards" },
  { id: "exchange", labelKey: "marketHeaderUi.filters.exchange" },
];

export function MarketHeader({
  activeFilter,
  onFilterChange,
  searchQuery = "",
  onSearchChange,
  onRulesClick,
  cardsToolbar,
  children,
}: MarketHeaderProps) {
  const { t } = useI18n();
  const [lottieAnimation, setLottieAnimation] = useState<any>(null);

  useEffect(() => {
    fetch(
      "https://cdn.changes.tg/gifts/models/Gem%20Signet/lottie/El%20Dorado.json"
    )
      .then((res) => res.json())
      .then((data) => setLottieAnimation(data))
      .catch((err) => console.error("Failed to load Lottie animation:", err));
  }, []);

  return (
    <>
      <div
        className="mb-4 rounded-3xl xxs:px-4 xxs:py-3 xs:px-4 xs:py-3"
        style={{ backgroundColor: "#9390A5", zIndex: 10 }}
      >
        <div
          className="flex items-center justify-between"
          style={{ marginBottom: "var(--market-section-gap)" }}
        >
          <h1 className="xxs:text-lg xs:text-2xl font-black flex items-center gap-2 text-black">
            <div className="w-8 h-8 flex items-center justify-center overflow-hidden">
              {lottieAnimation ? (
                <Lottie
                  animationData={lottieAnimation}
                  loop
                  autoplay
                  style={{ width: "100%", height: "100%" }}
                />
              ) : (
                <Store className="w-8 h-8" style={{ color: "#667eea" }} />
              )}
            </div>
            {t("marketHeaderUi.title")}
          </h1>
          <button
            type="button"
            onClick={() => onRulesClick?.()}
            className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-black/20 transition-colors"
            aria-label={t("marketHeaderUi.rulesAria")}
          >
            <HelpCircle strokeWidth={3} className="w-5 h-5 text-black" />
          </button>
        </div>
        <div
          className="flex flex-col min-w-0"
          style={{ gap: "var(--market-section-gap)" }}
        >
          <div
            className="grid min-w-0 grid-cols-3"
            style={{ gap: "var(--market-gap)" }}
          >
            {FILTERS.map((filter) => (
              <button
                key={filter.id}
                onClick={() => onFilterChange(filter.id)}
                className={`min-w-0 flex-1 rounded-xl border border-black/20 py-2.5 text-xs font-black transition-colors ${
                  activeFilter === filter.id
                    ? "bg-[#F7D250] text-black shadow-[inset_0_1px_0_rgba(255,255,255,0.35)]"
                    : "bg-[rgb(147_144_165/0.34)] text-black hover:bg-[rgb(147_144_165/0.44)]"
                }`}
              >
                {t(filter.labelKey)}
              </button>
            ))}
          </div>

          {cardsToolbar ? (
            <div className="rounded-2xl p-3 border border-black/10 bg-white">
              {cardsToolbar}
            </div>
          ) : null}

          {children}
        </div>
      </div>

      <style jsx>{`
        .scrollbar-hide::-webkit-scrollbar {
          display: none;
        }
        .scrollbar-hide {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
      `}</style>
    </>
  );
}
