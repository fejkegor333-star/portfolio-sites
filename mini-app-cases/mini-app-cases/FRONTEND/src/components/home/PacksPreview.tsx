"use client";

import { Package } from "lucide-react";
import { PREMIUM_PACKS, RARITY_COLORS } from "@/data/packs";
import { useI18n } from "@/i18n/I18nContext";

interface PacksPreviewProps {
  onNavigateToShop: () => void;
}

export function PacksPreview({ onNavigateToShop }: PacksPreviewProps) {
  const { t } = useI18n();
  return (
    <div className="relative z-30">
      <div
        className="relative rounded-2xl p-4 overflow-hidden group cursor-pointer transition-all duration-500 hover:scale-[1.02] border border-black/10 shadow-sm"
        style={{
          backgroundColor: "#ffffff",
        }}
        onClick={onNavigateToShop}
      >
        <div
          className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-700"
          style={{
            background:
              "radial-gradient(circle at 30% 30%, rgba(255, 255, 255, 0.1) 0%, transparent 50%)",
          }}
        />
        <div className="relative z-10">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Package className="w-8 h-8 text-[#F7D250]" />
              <h3 className="xxs:text-lg xs:text-2xl font-black text-black transition-all duration-300">
                {t("packsPreviewUi.title")}
              </h3>
            </div>
            <button
              onClick={(e) => {
                e.stopPropagation();
                onNavigateToShop();
              }}
              className="flex items-center gap-1 text-black font-semibold xxs:text-[12px] xs:text-sm hover:underline"
            >
              {t("packsPreviewUi.allPacks")}
              <svg
                className="w-4 h-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 5l7 7-7 7"
                />
              </svg>
            </button>
          </div>

          <div className="relative">
            <div className="flex gap-3 overflow-x-auto snap-x snap-mandatory scrollbar-hide">
              {PREMIUM_PACKS.map((pack) => (
                <div
                  key={pack.id}
                  className="shrink-0 w-[130px] xs:w-[180px] rounded-2xl p-3 xs:p-4 snap-center snap-always cursor-pointer transition-all duration-300 hover:scale-[1.05]"
                  style={{
                    background:
                      "linear-gradient(135deg, #ffffff 0%, #fef9e7 100%)",
                    border: "2px solid rgba(0,0,0,0.12)",
                  }}
                  onClick={(e) => {
                    e.stopPropagation();
                    onNavigateToShop();
                  }}
                >
                  <div className="flex flex-col h-full">
                    {/* Иконка пака */}
                    <div
                      className="w-12 h-12 xs:w-16 xs:h-16 rounded-full mx-auto mb-2 xs:mb-3 flex items-center justify-center"
                      style={{
                        backgroundColor: RARITY_COLORS[pack.cards[0].rarity],
                      }}
                    >
                      <Package className="w-6 h-6 xs:w-8 xs:h-8 text-white" />
                    </div>

                    {/* Название */}
                    <h4 className="text-xs xs:text-sm font-black text-black text-center mb-1 xs:mb-2">
                      {t(pack.nameKey)}
                    </h4>

                    {/* Цена */}
                    <div
                      className="rounded-lg px-2 py-1 text-center mb-2"
                      style={{ backgroundColor: "rgba(0,0,0,0.08)" }}
                    >
                      <div className="text-lg xs:text-xl font-black text-black">
                        ${pack.price}
                      </div>
                    </div>

                    {/* Количество карт */}
                    <div className="text-center">
                      <span className="text-[10px] xs:text-xs text-black/70 font-semibold">
                        {t("packsPreviewUi.cardsCount")
                          .replace("{count}", String(pack.totalCards))}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
