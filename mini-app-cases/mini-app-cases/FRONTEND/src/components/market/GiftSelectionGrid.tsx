"use client";

import { Gift } from "@/data/gifts";
import { GiftLottieTile } from "@/components/shared/OptimizedLottie";

interface GiftSelectionGridProps {
  gifts: Gift[];
  onSelectGift: (giftId: string) => void;
  selectedGiftId?: string | null;
}

export function GiftSelectionGrid({
  gifts,
  onSelectGift,
  selectedGiftId,
}: GiftSelectionGridProps) {
  return (
    <>
      <div className="flex gap-1 xs:gap-1.5 sm:gap-1.5 overflow-x-auto snap-x snap-mandatory scrollbar-hide py-0.5 px-0.5">
        {gifts.map((gift) => {
          const sel = gift.id === selectedGiftId;
          return (
            <div
              key={gift.id}
              className={`shrink-0 rounded-xl p-[3px] transition-all duration-200 snap-start border-2 ${
                sel
                  ? "border-transparent bg-transparent scale-[1.03]"
                  : "border-transparent bg-transparent hover:scale-[1.03]"
              }`}
            >
              <GiftLottieTile
                gift={gift}
                onClick={() => onSelectGift(gift.id)}
                tileBackgroundColor="transparent"
              />
            </div>
          );
        })}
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
