"use client";

import { type ReactNode } from "react";
import { useGiftsQuery } from "@/hooks/useAuthQuery";
import { CircleQuestionMark, Package, Loader2 } from "lucide-react";
import { OptimizedLottie } from "./shared/OptimizedLottie";
import { CRAFT_GRID_INTER_CELL_GAP_CLASS } from "@/components/game/GameGrid";
import { SURFACE_PANEL } from "@/lib/uiSurfaceTokens";
import { useI18n } from "@/i18n/I18nContext";
import { giftBorderColorFromRarity } from "@/components/shared/OptimizedLottie";

interface GiftsCarouselProps {
  onOpenRules?: () => void;
  selectedGiftId?: string | null;
  onGiftSelect?: (giftId: string) => void;
  /** Блок под горизонтальным выбором подарков (например инвентарь по выбранному подарку) */
  inventorySlot?: ReactNode;
}

export function GiftsCarousel({
  onOpenRules,
  selectedGiftId,
  onGiftSelect,
  inventorySlot,
}: GiftsCarouselProps) {
  const { t } = useI18n();
  const { data: giftsData, isLoading, error } = useGiftsQuery();

  const gifts = giftsData || [];

  return (
    <div className="relative z-20">
      <div
        className="relative rounded-2xl pt-4 px-4 pb-3 overflow-hidden group transition-all duration-500 border border-black/10 shadow-sm"
        style={{
          backgroundColor: SURFACE_PANEL,
        }}
      >
        <div
          className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none"
          style={{
            background:
              "radial-gradient(circle at 30% 30%, rgba(255, 255, 255, 0.1) 0%, transparent 50%)",
          }}
        />
        <div className="flex items-center justify-between gap-2 mb-2">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 flex items-center justify-center overflow-hidden">
              <OptimizedLottie
                lottieUrl="https://cdn.changes.tg/gifts/models/Jack-in-the-Box/lottie/Joker.json"
                autoplay={true}
                className="w-8 h-8"
                quality="low"
                lazy={false}
                fallback={<Package className="w-8 h-8 text-black" />}
              />
            </div>
            <h3 className="font-black xxs:text-lg xs:text-2xl text-black">
              {t("giftsCarouselUi.title")}
            </h3>
          </div>
          <button
            type="button"
            onClick={onOpenRules}
            className="transition-all duration-200 rounded-lg p-0.5 hover:bg-black/15"
            aria-label={t("giftsCarouselUi.rulesAria")}
          >
            <CircleQuestionMark
              strokeWidth={3}
              width={20}
              height={20}
              className="text-black w-5 h-5"
            />
          </button>
        </div>
        <div className="rounded-xl border border-black/10 bg-white px-2 py-2">
          <div
            className={`flex min-w-0 flex-nowrap items-start justify-start overflow-x-auto py-1.5 snap-x snap-mandatory scrollbar-hide ${CRAFT_GRID_INTER_CELL_GAP_CLASS}`}
            style={{
              scrollbarWidth: "none",
              msOverflowStyle: "none",
              WebkitOverflowScrolling: "touch",
            }}
          >
            {isLoading ? (
              <div className="flex items-center justify-center w-full py-4">
                <Loader2 className="w-6 h-6 animate-spin text-black" />
              </div>
            ) : error ? (
              <div className="text-black text-sm px-4 font-semibold">
                {t("giftsCarouselUi.loadError")}
              </div>
            ) : gifts.length === 0 ? (
              <div className="text-black text-sm px-4 font-semibold">
                {t("giftsCarouselUi.notFound")}
              </div>
            ) : (
              gifts.map((gift) => (
                <div
                  key={gift.id}
                  onClick={() => onGiftSelect?.(gift.id)}
                  className={`shrink-0 w-16 snap-center cursor-pointer transition-all duration-200 py-1 ${
                    selectedGiftId === gift.id
                      ? "scale-110 z-[1]"
                      : "hover:scale-105"
                  }`}
                  title={`${gift.name} - ${gift.rarity}`}
                >
                  <div
                    className={`relative rounded-xl w-16 h-16 flex items-center justify-center overflow-hidden transition-all duration-200 ${
                      selectedGiftId === gift.id ? "ring-1 ring-yellow-400" : ""
                    }`}
                    style={{
                      backgroundColor: "#ffffff",
                      border: `1px solid rgba(0,0,0,0.10)`,
                      boxShadow: "0 6px 16px rgba(0,0,0,0.08)",
                    }}
                  >
                    <div
                      className="absolute inset-0 pointer-events-none rounded-xl"
                      style={{
                        border: `2px solid ${giftBorderColorFromRarity(gift.rarity)}`,
                        opacity: selectedGiftId === gift.id ? 1 : 0.75,
                      }}
                    />
                    <div className="w-full h-full flex items-center justify-center">
                      {/**
                       * В БД — JSON Lottie (.lottie.json с Fragment и т.д.).
                       * DotLottieReact ждёт бинарный .lottie — из-за этого были пустые плитки.
                       */}
                      <OptimizedLottie
                        lottieUrl={gift.url}
                        loop
                        autoplay
                        quality="low"
                        lazy
                        objectFit="contain"
                        className="h-full w-full max-h-16 max-w-16"
                        fallback={
                          <Package className="w-8 h-8 text-gray-400" />
                        }
                      />
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {inventorySlot != null ? <div className="mt-2">{inventorySlot}</div> : null}
        </div>
      </div>
      <style jsx>{`
        .scrollbar-hide::-webkit-scrollbar {
          display: none;
        }
      `}</style>
    </div>
  );
}
