"use client";

import { useEffect, useMemo, useState } from "react";
import {
  GiftLottieTile,
  giftBorderColorFromRarity,
} from "@/components/shared/OptimizedLottie";
import { groupPackRewardItems } from "@/utils/groupPackRewardItems";

export interface PackOpeningAnimationItem {
  id: string;
  name: string;
  rarity: "COMMON" | "RARE" | "EPIC" | "LEGENDARY" | "MYTHIC";
  url: string;
  level?: string;
}

interface PackOpeningAnimationProps {
  items: PackOpeningAnimationItem[];
  onComplete: () => void;
}

const FLY_TILE_CLASS =
  "!w-32 !h-32 xxs:!w-32 xxs:!h-32 xs:!w-32 xs:!h-32 sm:!w-32 sm:!h-32 md:!w-32 md:!h-32 !max-w-none";

export function PackOpeningAnimation({
  items,
  onComplete,
}: PackOpeningAnimationProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isAnimating, setIsAnimating] = useState(true);
  const [showAll, setShowAll] = useState(false);

  const grouped = useMemo(() => groupPackRewardItems(items), [items]);

  useEffect(() => {
    if (!isAnimating) return;

    if (currentIndex < items.length) {
      const timer = setTimeout(() => {
        setCurrentIndex((prev) => prev + 1);
      }, 300);
      return () => clearTimeout(timer);
    }
    const timer = setTimeout(() => {
      setShowAll(true);
      setIsAnimating(false);
    }, 500);
    return () => clearTimeout(timer);
  }, [currentIndex, isAnimating, items.length]);

  const handleClose = () => {
    onComplete();
  };

  if (showAll) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm">
        <div className="relative w-full max-w-4xl mx-4 p-8 bg-linear-to-br from-purple-900/90 to-indigo-900/90 rounded-3xl shadow-2xl border border-purple-500/30">
          <button
            type="button"
            onClick={handleClose}
            className="absolute top-4 right-4 w-10 h-10 flex items-center justify-center rounded-full bg-white/10 hover:bg-white/20 transition-colors"
          >
            <span className="text-white text-2xl">×</span>
          </button>

          <h2 className="text-3xl font-bold text-center mb-8 text-white">
            Вы получили:
          </h2>

          <div
            className="flex flex-wrap justify-center gap-3 max-h-[60vh] overflow-y-auto"
            style={{
              scrollbarWidth: "thin",
              scrollbarColor: "rgba(255,255,255,0.3) transparent",
            }}
          >
            {grouped.map((item, index) => (
              <div
                key={`${item.id}-${item.level}-${index}`}
                className="animate-fadeIn shrink-0"
                style={{ animationDelay: `${index * 50}ms` }}
              >
                <div className="flex flex-col items-center gap-1.5">
                  <GiftLottieTile
                    gift={{
                      color: giftBorderColorFromRarity(item.rarity),
                      lottieUrl: item.url,
                      emoji: "🎁",
                    }}
                    levelBadge={item.level}
                    quantityBadge={item.count > 1 ? item.count : undefined}
                    bottomCaption={item.name}
                  />
                </div>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={handleClose}
            className="mt-8 w-full py-4 bg-linear-to-r from-purple-500 to-indigo-500 hover:from-purple-600 hover:to-indigo-600 text-white font-bold rounded-xl transition-all transform hover:scale-105 shadow-lg"
          >
            Забрать подарки
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm">
      <div className="relative w-full max-w-6xl mx-4 h-[80vh] flex items-center justify-center">
        {items.slice(0, currentIndex).map((item, index) => {
          const totalCards = items.length;
          const angle = (index / totalCards) * 360;
          const radius = 250;
          const x = Math.cos((angle * Math.PI) / 180) * radius;
          const y = Math.sin((angle * Math.PI) / 180) * radius;

          return (
            <div
              key={`${item.id}-fly-${index}`}
              className="absolute animate-cardFlyIn"
              style={{
                transform: `translate(${x}px, ${y}px) rotate(${angle}deg)`,
                animationDelay: `${index * 100}ms`,
              }}
            >
              <GiftLottieTile
                gift={{
                  color: giftBorderColorFromRarity(item.rarity),
                  lottieUrl: item.url,
                  emoji: "🎁",
                }}
                levelBadge={item.level?.trim() || "L1"}
                className={FLY_TILE_CLASS}
              />
            </div>
          );
        })}

        <div className="absolute w-64 h-64 rounded-full bg-purple-500/20 blur-3xl animate-pulse" />
      </div>
    </div>
  );
}
