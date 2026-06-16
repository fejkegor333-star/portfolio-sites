"use client";

import { Package, Loader2 } from "lucide-react";
import {
  GiftLottieTile,
  OptimizedLottie,
  giftBorderColorFromRarity,
} from "@/components/shared/OptimizedLottie";
import { useUserInventory } from "@/hooks/useAuthQuery";
import { CRAFT_GRID_INTER_CELL_GAP_CLASS } from "@/components/game/GameGrid";
import { useI18n } from "@/i18n/I18nContext";

interface GiftInventoryProps {
  theme: "light" | "dark";
  selectedGiftId?: string | null;
  /** `embedded` — без внешней «карточки», для вставки в блок «Выбор подарка» */
  variant?: "panel" | "embedded";
  /** Пока идёт перенос на стол — блокируем повторные клики (защита от гонок и «съедания» стека) */
  moveToCraftPending?: boolean;
  onItemClick?: (item: {
    giftName: string;
    level: number;
    count: number;
    lottieUrl: string;
    itemId: string;
  }) => void;
}

export function GiftInventory({
  theme: _theme,
  onItemClick,
  selectedGiftId,
  variant = "panel",
  moveToCraftPending = false,
}: GiftInventoryProps) {
  const { t } = useI18n();
  const { data: inventoryData, isLoading, error } = useUserInventory();

  // Фильтруем инвентарь по выбранному подарку
  const filteredInventory = selectedGiftId
    ? inventoryData?.collection.filter(
        (item) => item.gift.id === selectedGiftId
      ) || []
    : inventoryData?.collection || [];

  const inventory =
    filteredInventory.map((item) => ({
      giftName: item.gift.name,
      level: item.level,
      count: item.quantity,
      lottieUrl: item.gift.url,
      rarity: item.gift.rarity,
      isTradeable: item.isTradeable,
      itemId: item.id,
    })) || [];

  const displayInventory = inventory;

  const handleItemClick = (item: (typeof inventory)[0]) => {
    if (moveToCraftPending) return;
    onItemClick?.({
      giftName: item.giftName,
      level: parseInt(String(item.level).replace("L", ""), 10) || 0,
      count: item.count,
      lottieUrl: item.lottieUrl,
      itemId: item.itemId,
    });
  };

  const embedded = variant === "embedded";

  return (
    <div
      className={`relative z-30 ${
        embedded
          ? "rounded-xl bg-white px-2 py-2.5 sm:px-3 sm:py-3 border border-black/10"
          : "rounded-2xl p-4 border border-black/10 shadow-sm"
      }`}
      style={embedded ? undefined : { backgroundColor: "#ffffff" }}
    >
      {!embedded ? (
        <div className="mb-4 flex items-center gap-2">
          <OptimizedLottie
            lottieUrl="https://cdn.changes.tg/gifts/models/Jack-in-the-Box/lottie/Joker.json"
            autoplay={true}
            className="w-8 h-8"
            quality="low"
            lazy={false}
            fallback={<Package className="w-8 h-8 text-black" />}
          />
          <h3 className="xxs:text-lg xs:text-2xl font-black text-black">
            {t("giftInventoryUi.title")}
          </h3>
        </div>
      ) : (
        <p className="mb-2.5 text-center text-xs font-black text-black px-1">
          {t("giftInventoryUi.embeddedTitle")}
        </p>
      )}

      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="w-8 h-8 animate-spin text-black" />
        </div>
      ) : error ? (
        <div className="text-center py-8">
          <Package className="w-12 h-12 mx-auto mb-2 text-black/50" />
          <p className="text-sm text-black/70">
            {t("giftInventoryUi.loadFailed")}
          </p>
        </div>
      ) : (
        <>
          <div
            className={
              embedded
                ? `flex w-full min-w-0 flex-nowrap items-start justify-start overflow-x-auto overflow-y-visible py-1 snap-x snap-mandatory [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden gap-1`
                : "grid grid-cols-4 justify-items-center content-start w-full gap-x-3 gap-y-4 sm:gap-x-4 sm:gap-y-5"
            }
            style={
              embedded
                ? { WebkitOverflowScrolling: "touch" as const }
                : undefined
            }
          >
            {displayInventory.map((item) => (
              <div
                key={item.itemId}
                className={
                  embedded
                    ? "flex shrink-0 snap-center justify-center items-start p-0"
                    : "flex w-full justify-center items-start py-0.5"
                }
              >
                <GiftLottieTile
                  gift={{
                    color: giftBorderColorFromRarity(item.rarity),
                    lottieUrl: item.lottieUrl,
                    emoji: "🎁",
                  }}
                  isTradeable={item.isTradeable}
                  levelBadge={item.level}
                  quantityBadge={item.count}
                  showQuantityWhenOne
                  bottomCaption={embedded ? undefined : item.giftName}
                  tileBackgroundColor={embedded ? "#ffffff" : undefined}
                  onClick={
                    moveToCraftPending
                      ? undefined
                      : () => handleItemClick(item)
                  }
                  subtleHover
                  className={[
                    embedded
                      ? "!w-[5rem] !h-[5rem] sm:!w-[5.75rem] sm:!h-[5.75rem] !rounded-xl !border-[3px] shrink-0"
                      : "",
                    moveToCraftPending
                      ? "!opacity-70 pointer-events-none cursor-wait"
                      : "",
                  ]
                    .filter(Boolean)
                    .join(" ")}
                />
              </div>
            ))}
          </div>
          {displayInventory.length === 0 && !isLoading && (
            <div className="text-center py-8">
              <Package className="w-12 h-12 mx-auto mb-2 text-black/50" />
              <p className="text-sm text-black/70 font-semibold">
                {t("giftInventoryUi.emptyTitle")}
              </p>
              <p className="text-xs text-black/50 mt-1">
                {t("giftInventoryUi.emptyBody")}
              </p>
            </div>
          )}
        </>
      )}
    </div>
  );
}
