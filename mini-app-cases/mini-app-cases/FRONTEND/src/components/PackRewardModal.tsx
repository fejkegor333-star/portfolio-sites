"use client";

import { useMemo, useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import {
  GiftLottieTile,
  giftBorderColorFromRarity,
} from "@/components/shared/OptimizedLottie";
import { useI18n } from "@/i18n/I18nContext";
import {
  appModalOverlayRgb,
  appModalInventoryPanelStyle,
  appModalPanelStyle,
} from "@/components/ui/appModalTheme";
import { groupPackRewardItems } from "@/utils/groupPackRewardItems";

interface PackItem {
  id: string;
  name: string;
  rarity: string;
  url: string;
  level?: string;
}

interface PackRewardModalProps {
  items: PackItem[];
  onClose: () => void;
  /** Сколько карт из бонусного пака (хвост `items`); плашка только если больше 0. */
  bonusCardCount?: number;
  /** Сколько паков было в этой покупке — для текста «за N паков» (не фиксированные 10). */
  bonusPurchasePackCount?: number;
}

export function PackRewardModal({
  items,
  onClose,
  bonusCardCount = 0,
  bonusPurchasePackCount: _bonusPurchasePackCount = 0,
}: PackRewardModalProps) {
  const { t } = useI18n();
  const grouped = useMemo(() => groupPackRewardItems(items), [items]);
  const mainCardCount = Math.max(0, items.length - bonusCardCount);
  const [inventoryPlacedOpen, setInventoryPlacedOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleCloseAll = () => {
    setInventoryPlacedOpen(false);
    onClose();
  };

  if (!items.length) return null;
  if (!mounted || typeof document === "undefined") return null;

  return createPortal(
    <>
      <div
        className="fixed inset-0 z-[10050] flex items-center justify-center p-4 font-['Montserrat']"
        style={{ backgroundColor: appModalOverlayRgb }}
        onClick={inventoryPlacedOpen ? undefined : onClose}
      >
        <div
          className="pack-reward-modal-inner w-full max-w-2xl rounded-2xl p-6 relative border border-black/15 shadow-2xl max-h-[min(92vh,720px)] flex flex-col"
          style={{
            ...appModalPanelStyle,
            boxShadow:
              "0 20px 50px rgba(0,0,0,0.2), 0 0 0 1px rgba(0,0,0,0.06), inset 0 1px 0 rgba(251, 191, 36, 0.35)",
          }}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-center justify-between mb-2 shrink-0">
            <h2 className="text-xl font-black text-black pr-2">
              🎁 {t("packRewardUi.title")}
            </h2>
            <button
              onClick={handleCloseAll}
              type="button"
              className="w-8 h-8 rounded-full flex items-center justify-center bg-black/10 hover:bg-black/15 transition-colors border border-black/10 shrink-0"
              aria-label={t("common.close")}
            >
              <X className="w-4 h-4 text-black" />
            </button>
          </div>

          <div
            className="h-0.5 w-full rounded-full mb-4 shrink-0"
            style={{
              backgroundColor: "#1f2937",
              boxShadow: "0 0 8px rgba(31, 41, 55, 0.25)",
            }}
          />

          {items.length > 0 && (
            <div className="pack-reward-bonus-banner mb-4 rounded-2xl border-2 border-black/40 px-4 py-3 text-center bg-[#faf8f3]">
              <p className="font-black leading-tight text-black text-[clamp(1rem,4vw,1.35rem)]">
                {bonusCardCount > 0
                  ? t("packRewardUi.cardsPlusBonus")
                      .replace("{main}", String(mainCardCount))
                      .replace("{bonus}", String(bonusCardCount))
                  : t("packRewardUi.cardsTotal").replace(
                      "{count}",
                      String(items.length)
                    )}
              </p>
            </div>
          )}

          <div
            className="flex flex-wrap justify-center gap-3 min-h-0 flex-1 overflow-y-auto mb-4"
            style={{
              scrollbarWidth: "thin",
              scrollbarColor: "#a8a4b8 #e4e0ec",
            }}
          >
            {grouped.map((item, index) => (
              <div
                key={`${item.id}-${item.level}-${index}`}
                className="animate-fadeIn shrink-0"
                style={{ animationDelay: `${index * 30}ms` }}
              >
                <GiftLottieTile
                  gift={{
                    color: giftBorderColorFromRarity(item.rarity),
                    lottieUrl: item.url,
                    emoji: "🎁",
                  }}
                  levelBadge={item.level}
                  quantityBadge={item.count > 1 ? item.count : undefined}
                  lottieLazy={false}
                />
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setInventoryPlacedOpen(true)}
            className="w-full shrink-0 py-3 rounded-xl font-black text-sm bg-[#F7D250] text-black border-2 border-black/25 shadow-sm"
          >
            {t("packRewardUi.takeCards")}
          </button>
        </div>

        <style jsx>{`
          div::-webkit-scrollbar {
            width: 8px;
          }
          div::-webkit-scrollbar-track {
            background: #e4e0ec;
            border-radius: 10px;
          }
          div::-webkit-scrollbar-thumb {
            background: #d1d5db;
            border-radius: 10px;
          }
          div::-webkit-scrollbar-thumb:hover {
            background: #9ca3af;
          }
        `}</style>
      </div>

      {inventoryPlacedOpen ? (
        <div
          className="fixed inset-0 z-[10060] flex items-center justify-center p-6"
          style={{ backgroundColor: "rgba(0,0,0,0.45)" }}
          onClick={handleCloseAll}
        >
          <div
            role="dialog"
            aria-modal="true"
            className="w-full max-w-sm rounded-2xl border-2 border-black/20 p-6 shadow-2xl"
            style={appModalInventoryPanelStyle}
            onClick={(e) => e.stopPropagation()}
          >
            <p className="text-center font-semibold text-black/85 text-base leading-snug mb-5">
              {t("packRewardUi.placedToInventory")}
            </p>
            <button
              type="button"
              onClick={handleCloseAll}
              className="w-full py-3 rounded-xl font-black text-sm bg-[#F7D250] text-black border-2 border-black/25"
            >
              {t("common.ok")}
            </button>
          </div>
        </div>
      ) : null}
    </>,
    document.body
  );
}
