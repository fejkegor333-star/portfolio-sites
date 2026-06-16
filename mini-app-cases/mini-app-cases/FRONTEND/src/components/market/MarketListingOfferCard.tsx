"use client";

import { User } from "lucide-react";
import { useState } from "react";
import {
  GiftLottieTile,
  giftBorderColorFromRarity,
} from "@/components/shared/OptimizedLottie";
import type { MarketListingApi } from "@/lib/api";
import { useI18n } from "@/i18n/I18nContext";

type Props = {
  listing: MarketListingApi;
  isOwn: boolean;
  onBuy: (id: string) => void;
};

export function MarketListingOfferCard({ listing, isOwn, onBuy }: Props) {
  const { t } = useI18n();
  const [imgErr, setImgErr] = useState(false);
  const color = giftBorderColorFromRarity(listing.gift.rarity);
  const price = parseFloat(listing.listPrice);
  const raw = listing.seller?.username?.trim();
  const name =
    raw && raw.length > 0
      ? raw.startsWith("@")
        ? raw
        : `@${raw}`
      : t("marketCardsUi.sellerFallback");
  const photo = listing.seller?.photo?.trim();

  return (
    <div className="shrink-0 flex flex-col items-stretch gap-1.5 w-[88px] xs:w-[104px] sm:w-[120px] snap-start">
      <button
        type="button"
        disabled={isOwn}
        onClick={() => !isOwn && onBuy(listing.id)}
        className="flex w-full min-w-0 flex-col items-start gap-1 disabled:opacity-60 disabled:cursor-not-allowed"
      >
        <GiftLottieTile
          gift={{
            color,
            lottieUrl: listing.gift.url,
            emoji: "🎁",
          }}
          levelBadge={listing.level}
        />
        <span className="text-[10px] xs:text-xs font-black text-black font-mono leading-tight w-full text-left">
          ${price.toFixed(2)}
        </span>
      </button>
      <div className="flex items-center gap-1 w-full min-w-0 justify-start px-0">
        <div className="shrink-0 w-6 h-6 rounded-full overflow-hidden bg-black/10 border border-black/15 flex items-center justify-center">
          {photo && !imgErr ? (
            <img
              src={photo}
              alt=""
              className="w-full h-full object-cover"
              onError={() => setImgErr(true)}
            />
          ) : (
            <User className="w-3.5 h-3.5 text-black/50" strokeWidth={2.5} />
          )}
        </div>
        <span className="text-[9px] xs:text-[10px] font-bold text-black truncate min-w-0 max-w-[72px]">
          {name}
        </span>
      </div>
      {isOwn ? (
        <span className="w-full text-left text-[8px] font-bold text-black/50">
          {t("marketListingUi.ownLot")}
        </span>
      ) : null}
    </div>
  );
}
