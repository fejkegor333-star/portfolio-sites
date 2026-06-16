"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Loader2, Package } from "lucide-react";
import { AppHeader } from "@/components/header/AppHeader";
import { OptimizedLottie } from "@/components/shared/OptimizedLottie";
import { BottomTabs } from "@/components/BottomTabs";
import { GiftSelectionGrid } from "@/components/market/GiftSelectionGrid";
import {
  GiftLottieTile,
  giftBorderColorFromRarity,
} from "@/components/shared/OptimizedLottie";
import { useGiftsQuery, useUserInventory } from "@/hooks/useAuthQuery";
import { SURFACE_PANEL } from "@/lib/uiSurfaceTokens";
import type { Gift as GridGift } from "@/data/gifts";
import type { Gift as ApiGift } from "@/lib/api";
const RARITY_ORDER: Record<string, number> = {
  mythic: 0,
  legendary: 1,
  epic: 2,
  rare: 3,
  common: 4,
};

function mapApiToGrid(g: ApiGift): GridGift {
  return {
    id: g.id,
    name: g.name,
    rarity: g.rarity.toLowerCase() as GridGift["rarity"],
    emoji: "🎁",
    color: giftBorderColorFromRarity(g.rarity),
    lottieUrl: g.url,
    price: 0,
  };
}

function levelSortKey(level: string): number {
  const n = parseInt(level.replace(/[^\d]/g, ""), 10);
  return Number.isFinite(n) ? n : 0;
}

export default function CraftAssortmentPage() {
  const [balance, setBalance] = useState(0);
  const [selectedGiftId, setSelectedGiftId] = useState<string | null>(null);
  const { data: giftsApi, isLoading: giftsLoading } = useGiftsQuery();
  const { data: inv, isLoading: invLoading } = useUserInventory();

  const gridGifts = useMemo(() => {
    const list = (giftsApi ?? []).map(mapApiToGrid);
    return [...list].sort(
      (a, b) => RARITY_ORDER[b.rarity] - RARITY_ORDER[a.rarity]
    );
  }, [giftsApi]);

  const stacksForGift = useMemo(() => {
    if (!selectedGiftId) return [];
    const rows = (inv?.collection ?? []).filter(
      (it) => it.gift.id === selectedGiftId && it.quantity > 0
    );
    return [...rows].sort(
      (a, b) => levelSortKey(a.level) - levelSortKey(b.level)
    );
  }, [inv?.collection, selectedGiftId]);

  const handleTabChange = (
    tab: "home" | "giveaways" | "craft" | "market" | "profile"
  ) => {
    if (tab === "craft") {
      window.location.href = "/craft";
      return;
    }
    const map: Record<string, string> = {
      home: "/",
      giveaways: "/?tab=giveaways",
      market: "/?tab=market",
      profile: "/?tab=profile",
    };
    window.location.href = map[tab] ?? "/";
  };

  return (
    <main
      className="flex min-h-screen flex-col transition-colors duration-300"
      style={{ backgroundColor: "#ffffff" }}
    >
      <AppHeader balance={balance} onBalanceUpdate={setBalance} />

      <div className="mx-auto w-full min-w-0 max-w-4xl flex-1 px-4 pb-28 pt-3">
        <div className="mb-3 flex items-center gap-2">
          <Link
            href="/craft"
            className="inline-flex items-center gap-1.5 rounded-xl border border-black/10 bg-white/80 px-3 py-2 text-sm font-bold text-black shadow-sm active:scale-[0.99]"
          >
            <ArrowLeft className="h-4 w-4" />
            Назад
          </Link>
        </div>

        <div
          className="rounded-2xl border border-black/10 p-4 shadow-lg"
          style={{ backgroundColor: SURFACE_PANEL }}
        >
          <div className="mb-3 flex items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-black/10">
              <OptimizedLottie
                lottieUrl="https://cdn.changes.tg/gifts/models/Jack-in-the-Box/lottie/Super%20Block.json"
                loop
                autoplay
                className="h-9 w-9"
                quality="low"
                lazy={false}
                fallback={<Package className="h-6 w-6 text-black" />}
              />
            </div>
            <h1 className="text-lg font-black leading-tight text-black sm:text-xl">
              Ваши карты
            </h1>
          </div>
          {giftsLoading ? (
            <div className="flex justify-center py-10">
              <Loader2 className="h-8 w-8 animate-spin text-black" />
            </div>
          ) : (
            <div className="rounded-xl border border-black/10 bg-white px-2 py-2">
              <GiftSelectionGrid
                gifts={gridGifts}
                onSelectGift={setSelectedGiftId}
                selectedGiftId={selectedGiftId}
              />
            </div>
          )}

          {selectedGiftId ? (
            <div className="mt-4 border-t border-black/15 pt-4">
              {invLoading ? (
                <div className="flex justify-center py-8">
                  <Loader2 className="h-6 w-6 animate-spin text-black" />
                </div>
              ) : stacksForGift.length === 0 ? (
                <p className="py-6 text-center text-sm font-semibold text-black/70">
                  Нет карт этого подарка в инвентаре.
                </p>
              ) : (
                <div
                  className="max-h-[min(52vh,520px)] min-h-0 overflow-y-auto overscroll-contain rounded-xl border border-black/10 bg-white p-2 sm:p-3"
                  style={{ WebkitOverflowScrolling: "touch" }}
                >
                  <div className="grid grid-cols-3 justify-items-center gap-x-2 gap-y-4 sm:grid-cols-4 sm:gap-x-3 sm:gap-y-5">
                    {stacksForGift.map((it) => (
                      <GiftLottieTile
                        key={it.id}
                        gift={{
                          color: giftBorderColorFromRarity(it.gift.rarity),
                          lottieUrl: it.gift.url,
                          emoji: "🎁",
                        }}
                        levelBadge={it.level}
                        quantityBadge={it.quantity}
                        showQuantityWhenOne
                        subtleHover
                      />
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : null}
        </div>
      </div>

      <BottomTabs activeTab="craft" onTabChange={handleTabChange} />

      <style jsx global>{`
        .scrollbar-hide::-webkit-scrollbar {
          display: none;
        }
        .scrollbar-hide {
          scrollbar-width: none;
          -ms-overflow-style: none;
        }
      `}</style>
    </main>
  );
}
