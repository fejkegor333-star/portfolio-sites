"use client";

import { GiftLottieTile } from "@/components/shared/OptimizedLottie";
import { levelBadgeBackground, levelTileBorderColor } from "@/utils/levelBadgeTheme";

interface GiftCardProps {
  level: number;
  lottieUrl: string;
}

/** Карточка на крафт-столе — бейдж уровня как в GiftLottieTile, рамка по уровню. */
export function GiftCard({ level, lottieUrl }: GiftCardProps) {
  const ring = levelTileBorderColor(level);
  const bg = levelBadgeBackground(level);

  return (
    <div className="absolute inset-0 flex items-center justify-center overflow-hidden rounded-2xl">
      <GiftLottieTile
        gift={{
          color: ring,
          lottieUrl,
          emoji: "🎁",
        }}
        levelBadge={`L${level}`}
        tileBackgroundColor={bg}
        className="!absolute !inset-0 !w-full !h-full !max-w-none xxs:!w-full xs:!w-full sm:!w-full md:!w-full rounded-2xl"
      />
    </div>
  );
}
