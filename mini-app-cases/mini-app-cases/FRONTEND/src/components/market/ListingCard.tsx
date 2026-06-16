"use client";

import Lottie from "lottie-react";
import { useEffect, useState } from "react";
import { levelBadgeBackground } from "@/utils/levelBadgeTheme";
import { useI18n } from "@/i18n/I18nContext";

export interface MarketCardListing {
  id: string;
  giftName: string;
  level: number;
  rarity: string;
  listPrice: number;
  lottieUrl: string;
  color: string;
  isOwnListing?: boolean;
}

interface ListingCardProps {
  listing: MarketCardListing;
  onAction: (listingId: string) => void;
  actionLabel?: "buy" | "sell";
}

export function ListingCard({
  listing,
  onAction,
  actionLabel = "buy",
}: ListingCardProps) {
  const { t } = useI18n();
  const [animationData, setAnimationData] = useState<object | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    setLoading(true);
    setError(false);
    if (!listing.lottieUrl) {
      setLoading(false);
      return;
    }
    fetch(listing.lottieUrl)
      .then((res) => {
        if (!res.ok) throw new Error(String(res.status));
        return res.json();
      })
      .then((data: unknown) => {
        setAnimationData(data !== null && typeof data === "object" ? data : null);
        setLoading(false);
      })
      .catch(() => {
        setError(true);
        setLoading(false);
      });
  }, [listing.lottieUrl]);

  const disabled = listing.isOwnListing || false;

  return (
    <div
      className="rounded-2xl transition-all duration-300 relative flex flex-col overflow-hidden"
      style={{
        background: "linear-gradient(135deg, #ffffff 0%, #fef9e7 100%)",
        border: `3px solid ${listing.color}`,
        boxShadow: `0 4px 12px ${listing.color}40`,
      }}
    >
      <div className="w-full h-16 xxs:h-20 relative">
        {loading && <span className="text-5xl">🎁</span>}
        {!loading && error && <span className="text-5xl">🎁</span>}
        {!loading && !error && animationData != null ? (
          <Lottie
            animationData={animationData}
            loop
            className="absolute inset-0 w-full h-full"
            style={{
              width: "100%",
              height: "100%",
              transform: "scale(1.2)",
              transformOrigin: "center",
            }}
          />
        ) : null}
        <span
          className="absolute top-0.5 xxs:top-1 right-0.5 xxs:right-1 w-5 h-5 xxs:w-6 xxs:h-6 rounded-full text-[8px] xxs:text-[10px] font-black flex items-center justify-center z-10 shadow-sm"
          style={{
            backgroundColor: levelBadgeBackground(listing.level),
            color: "#000000",
            border: `2px solid ${listing.color}`,
            boxShadow: `0 0 0 1px rgba(0,0,0,0.1), 0 2px 6px ${listing.color}55`,
          }}
        >
          L{listing.level}
        </span>
      </div>
      <div className="space-y-0.5 mt-2 px-1 xxs:px-1.5 pt-0.5 xxs:pt-1 bg-[#F7D250]">
        <button
          type="button"
          onClick={() => onAction(listing.id)}
          disabled={disabled}
          className="w-full px-1 xxs:px-1.5 pb-2 rounded text-[8px] xxs:text-[10px] font-black transition-all duration-300 hover:scale-[1.02] disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
          style={{
            backgroundColor: disabled ? "#9390A5" : "#F7D250",
            color: "black",
            boxShadow: disabled
              ? "none"
              : "0 4px 12px rgba(247, 210, 80, 0.3)",
          }}
        >
          {disabled
            ? t("marketListingUi.ownLot")
            : actionLabel === "sell"
              ? t("marketListingUi.sell")
              : t("marketListingUi.buyPrice").replace(
                  "{price}",
                  listing.listPrice.toFixed(2)
                )}
        </button>
      </div>
    </div>
  );
}
