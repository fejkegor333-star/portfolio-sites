"use client";

import { ArrowLeft, Loader2 } from "lucide-react";
import { useMemo, useState } from "react";
import type { Gift as ApiGift, MarketListingApi, UserGift } from "@/lib/api";
import type { Gift as GridGift } from "@/data/gifts";
import {
  useBuyMarketListing,
  useCancelMarketListing,
  useGiftsQuery,
  useMarketListings,
  useMyMarketListings,
  useProfileQuery,
  useUserInventory,
} from "@/hooks/useAuthQuery";
import {
  GiftLottieTile,
  OptimizedLottie,
  giftBorderColorFromRarity,
} from "@/components/shared/OptimizedLottie";
import {
  levelBadgeBackground,
  levelTileBorderColor,
} from "@/utils/levelBadgeTheme";
import { MarketListingOfferCard } from "./MarketListingOfferCard";
import { MarketDialog } from "./MarketDialog";
import { GiftSelectionGrid } from "./GiftSelectionGrid";
import { useI18n } from "@/i18n/I18nContext";

function errMsg(e: unknown, fallback: string): string {
  if (e && typeof e === "object" && "response" in e) {
    const m = (e as { response?: { data?: { message?: string } } }).response
      ?.data?.message;
    if (m) return m;
  }
  return fallback;
}

const RARITY_ORDER: Record<string, number> = {
  mythic: 0,
  legendary: 1,
  epic: 2,
  rare: 3,
  common: 4,
};

function mapApiGiftToGrid(g: ApiGift): GridGift {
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

function userGiftToTileGift(item: UserGift): GridGift {
  return {
    id: item.gift.id,
    name: item.gift.name,
    rarity: item.gift.rarity.toLowerCase() as GridGift["rarity"],
    emoji: "🎁",
    color: giftBorderColorFromRarity(item.gift.rarity),
    lottieUrl: item.gift.url,
    price: 0,
  };
}

function marketListingToTileGift(r: MarketListingApi): GridGift {
  return {
    id: r.gift.id,
    name: r.gift.name,
    rarity: r.gift.rarity.toLowerCase() as GridGift["rarity"],
    emoji: "🎁",
    color: giftBorderColorFromRarity(r.gift.rarity),
    lottieUrl: r.gift.url,
    price: 0,
  };
}

/** Тот же фон, что у шапки «Рынок» */
export const MARKET_BLOCK_BG = "#9390A5";

const LIST_PRICE_MULT = 1.5;
const SELLER_RECEIVE_MULT = 0.9;

/** Цена на витрине для покупателя (150% от базы) — совпадает с логикой бэкенда. */
export function estimateMarketListPriceUsd(item: UserGift): number {
  const base = item.basePriceUsd ?? 0;
  return Math.round(base * LIST_PRICE_MULT * 100) / 100;
}

/** Сумма, которую получит продавец при продаже (90% от базы). */
export function estimateSellerReceiveUsd(item: UserGift): number {
  const base = item.basePriceUsd ?? 0;
  return Math.round(base * SELLER_RECEIVE_MULT * 100) / 100;
}
const MARKET_CARDS_TAB_CARD_CLASS = "rounded-2xl";
const marketFlexGap = { gap: "var(--market-gap)" } as const;
const marketSectionStack = { gap: "var(--market-section-gap)" } as const;

export function MarketCardsModeBar({
  mode,
  onModeChange,
}: {
  mode: "buy" | "sell";
  onModeChange: (m: "buy" | "sell") => void;
}) {
  const { t } = useI18n();
  const btn = (m: "buy" | "sell", labelKey: string) => (
    <button
      key={m}
      type="button"
      onClick={() => onModeChange(m)}
      className={`min-w-0 flex-1 rounded-xl border border-black/20 py-2.5 text-xs font-black transition-colors ${
        mode === m
          ? "bg-[#F7D250] text-black shadow-[inset_0_1px_0_rgba(255,255,255,0.35)]"
          : "bg-[rgb(147_144_165/0.34)] text-black hover:bg-[rgb(147_144_165/0.44)]"
      }`}
    >
      {t(labelKey)}
    </button>
  );
  return (
    <div className="flex w-full min-w-0" style={marketFlexGap}>
      {btn("buy", "marketCardsUi.mode.buy")}
      {btn("sell", "marketCardsUi.mode.sell")}
    </div>
  );
}

/**
 * В шапке рынка: Купить/Продать + сетка подарков или лента L5–L10.
 */
export function MarketCardsTopBar({
  mode,
  onModeChange,
  onSelectGift,
  selectedGiftId,
  sellableItems,
  invLoading,
  onSellSelect,
}: {
  mode: "buy" | "sell";
  onModeChange: (m: "buy" | "sell") => void;
  onSelectGift: (giftId: string) => void;
  selectedGiftId?: string | null;
  sellableItems: UserGift[];
  invLoading: boolean;
  onSellSelect: (item: UserGift) => void;
}) {
  const { data: giftsApi, isLoading: giftsLoading } = useGiftsQuery();

  const gridGifts = useMemo(() => {
    const list = (giftsApi ?? []).map(mapApiGiftToGrid);
    return [...list].sort(
      (a, b) => RARITY_ORDER[a.rarity] - RARITY_ORDER[b.rarity]
    );
  }, [giftsApi]);

  return (
    <div
      className="flex min-w-0 flex-col"
      style={{ gap: "var(--market-section-gap)" }}
    >
      <MarketCardsModeBar mode={mode} onModeChange={onModeChange} />
      {mode === "buy" &&
        (giftsLoading ? (
          <div className="flex min-h-[4.5rem] w-full items-center justify-center">
            <Loader2 className="w-6 h-6 animate-spin text-black" />
          </div>
        ) : (
          <GiftSelectionGrid
            gifts={gridGifts}
            onSelectGift={onSelectGift}
            selectedGiftId={selectedGiftId}
          />
        ))}
      {mode === "sell" && (
        <MarketSellInventoryStrip
          items={sellableItems}
          loading={invLoading}
          onSelectItem={onSellSelect}
        />
      )}
    </div>
  );
}

/** Лента торгуемых L5–L10 (используется внутри MarketCardsTopBar в режиме «Продать») */
export function MarketSellInventoryStrip({
  items,
  loading,
  onSelectItem,
}: {
  items: UserGift[];
  loading: boolean;
  onSelectItem?: (item: UserGift) => void;
}) {
  const { t } = useI18n();
  if (loading) {
    return (
      <div className="flex min-h-[4.5rem] w-full min-w-0 items-center justify-center">
        <Loader2 className="w-6 h-6 animate-spin text-black" />
      </div>
    );
  }
  if (items.length === 0) {
    return (
      <p className="text-xs text-black/70 text-center py-2">
        {t("marketCardsUi.noSellableL5L10")}
      </p>
    );
  }
  return (
    <div className="min-w-0 w-full">
      <div
        className="flex overflow-x-auto scrollbar-hide snap-x snap-mandatory"
        style={marketFlexGap}
      >
        {items.map((it) => (
          <GiftLottieTile
            key={it.id}
            gift={userGiftToTileGift(it)}
            isTradeable={it.isTradeable}
            levelBadge={it.level}
            quantityBadge={it.quantity > 1 ? it.quantity : undefined}
            onClick={
              onSelectItem ? () => onSelectItem(it) : undefined
            }
          />
        ))}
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
    </div>
  );
}

export function MarketCardsTab({
  mode,
  giftId,
  levelStr,
  onGiftIdChange,
  onLevelStrChange,
}: {
  mode: "buy" | "sell";
  giftId: string | null;
  levelStr: string | null;
  onGiftIdChange: (id: string | null) => void;
  onLevelStrChange: (v: string | null) => void;
}) {
  const { t } = useI18n();
  const { data: profile } = useProfileQuery();

  const { data: rows, isLoading: listLoading } = useMarketListings(
    mode === "buy" ? giftId : null,
    mode === "buy" ? levelStr : null
  );
  const { data: myRows, refetch: refetchMine } = useMyMarketListings();
  const { refetch: refetchInv } = useUserInventory();

  const buyMut = useBuyMarketListing();
  const cancelMut = useCancelMarketListing();

  const [alert, setAlert] = useState<{
    title: string;
    message: string;
    tone?: "error";
  } | null>(null);
  const [buyConfirm, setBuyConfirm] = useState<{
    id: string;
    price: number;
    listing: MarketListingApi | null;
  } | null>(null);
  const [purchaseSuccess, setPurchaseSuccess] = useState<{
    giftName: string;
    level: string;
    color: string;
    lottieUrl: string;
    paid: number;
  } | null>(null);
  const [cancelConfirmId, setCancelConfirmId] = useState<string | null>(null);

  const resetGiftFlow = () => {
    onGiftIdChange(null);
    onLevelStrChange(null);
  };

  const handleBuy = (id: string) => {
    const row = rows?.find((r) => r.id === id);
    const price = row ? parseFloat(row.listPrice) : 0;
    setBuyConfirm({ id, price, listing: row ?? null });
  };

  const runBuy = async () => {
    if (!buyConfirm) return;
    const snap = buyConfirm;
    setBuyConfirm(null);
    try {
      await buyMut.mutateAsync(snap.id);
      const l = snap.listing;
      if (l) {
        setPurchaseSuccess({
          giftName: l.gift.name,
          level: l.level,
          color: giftBorderColorFromRarity(l.gift.rarity),
          lottieUrl: l.gift.url,
          paid: snap.price,
        });
      }
    } catch (e: unknown) {
      setAlert({
        title: t("marketCardsUi.buyTitle"),
        message: errMsg(e, t("marketCardsUi.buyFailed")),
        tone: "error",
      });
    }
  };

  const handleCancelMine = (id: string) => {
    setCancelConfirmId(id);
  };

  const runCancel = async () => {
    if (!cancelConfirmId) return;
    const id = cancelConfirmId;
    setCancelConfirmId(null);
    try {
      await cancelMut.mutateAsync(id);
      await refetchMine();
      await refetchInv();
    } catch (e: unknown) {
      setAlert({
        title: t("marketCardsUi.cancelTitle"),
        message: errMsg(e, t("marketCardsUi.cancelFailed")),
        tone: "error",
      });
    }
  };

  return (
    <div className="flex min-w-0 flex-col" style={marketSectionStack}>
      {mode === "buy" && giftId ? (
        <div
          className={`${MARKET_CARDS_TAB_CARD_CLASS} flex min-w-0 flex-col py-3 pr-4 pl-[1.125rem]`}
          style={{
            background: "#ffffff",
            border: "1px solid rgba(0,0,0,0.10)",
            ...marketFlexGap,
          }}
        >
          <p className="text-sm font-black text-black leading-tight">
            {t("marketCardsUi.pickLevel")}
          </p>
          <div
            className="flex min-w-0 flex-nowrap items-center overflow-x-auto scrollbar-hide"
            style={marketFlexGap}
          >
            {[5, 6, 7, 8, 9, 10].map((lv) => {
              const s = `L${lv}`;
              const sel = levelStr === s;
              return (
                <button
                  key={s}
                  type="button"
                  onClick={() => onLevelStrChange(s)}
                  className="xxs:w-9 xxs:h-9 xs:w-auto xs:px-2 xs:py-1 rounded-xl xxs:text-xs xs:text-sm font-semibold whitespace-nowrap shrink-0"
                  style={{
                    backgroundColor: sel
                      ? levelBadgeBackground(s)
                      : "#e8e8ec",
                    color: "black",
                    border: `2px solid ${sel ? levelTileBorderColor(s) : "#d1d5db"}`,
                  }}
                >
                  {s}
                </button>
              );
            })}
          </div>

          {levelStr && (
            <div className="flex min-w-0 flex-col" style={marketFlexGap}>
              <p className="text-sm font-black text-black leading-tight">
                {t("marketCardsUi.listings")}
              </p>
              {listLoading ? (
                <div className="flex justify-start py-6">
                  <Loader2 className="w-6 h-6 animate-spin text-black" />
                </div>
              ) : !rows?.length ? (
                <p className="text-sm text-black/70 py-1">
                  {t("marketCardsUi.noListingsForLevel")}
                </p>
              ) : (
                <div
                  className="flex min-w-0 justify-start overflow-x-auto snap-x snap-mandatory scrollbar-hide"
                  style={marketFlexGap}
                >
                  {(rows as MarketListingApi[]).map((row) => (
                    <MarketListingOfferCard
                      key={row.id}
                      listing={row}
                      isOwn={
                        profile?.id ? row.sellerId === profile.id : false
                      }
                      onBuy={handleBuy}
                    />
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      ) : null}

      {mode === "sell" && (myRows?.length ?? 0) > 0 ? (
        <div
          className={`${MARKET_CARDS_TAB_CARD_CLASS} flex min-w-0 flex-col px-4 pt-3 pb-4`}
          style={{
            background: MARKET_BLOCK_BG,
            gap: "var(--market-section-gap)",
          }}
        >
          <div className="flex items-center gap-2 shrink-0">
            <OptimizedLottie
              lottieUrl="https://cdn.changes.tg/gifts/models/Jack-in-the-Box/lottie/Joker.json"
              autoplay
              loop
              className="w-8 h-8 shrink-0"
              quality="low"
              lazy={false}
              fallback={<span className="text-xl">📋</span>}
            />
            <p className="text-sm font-black text-black leading-tight">
              {t("marketCardsUi.yourListings")}
            </p>
          </div>
          <div
            className="flex min-w-0 overflow-x-auto scrollbar-hide snap-x snap-mandatory"
            style={marketFlexGap}
          >
            {(myRows ?? []).map((r) => (
              <div
                key={r.id}
                className="shrink-0 flex flex-col items-center gap-2 snap-start py-2 px-2 min-w-[6.75rem] rounded-xl border border-black/10 bg-white/10"
              >
                <GiftLottieTile
                  gift={marketListingToTileGift(r)}
                  levelBadge={r.level}
                />
                <span className="text-xs font-black font-mono text-black">
                  ${parseFloat(r.listPrice).toFixed(2)}
                </span>
                <button
                  type="button"
                  onClick={() => handleCancelMine(r.id)}
                  className="w-[88px] xs:w-[100px] py-1.5 rounded-lg bg-slate-700 text-white font-bold text-[10px] border border-black/15 shadow-sm hover:bg-slate-800 transition-colors"
                >
                  {t("marketCardsUi.remove")}
                </button>
              </div>
            ))}
          </div>
        </div>
      ) : null}

      <style jsx>{`
        .scrollbar-hide::-webkit-scrollbar {
          display: none;
        }
        .scrollbar-hide {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
      `}</style>

      <MarketDialog
        open={alert !== null}
        onClose={() => setAlert(null)}
        title={alert?.title ?? ""}
        message={alert?.message ?? ""}
        tone="error"
      />

      <MarketDialog
        open={buyConfirm !== null}
        onClose={() => setBuyConfirm(null)}
        title={t("marketCardsUi.confirmTitle")}
        message={
          buyConfirm
            ? t("marketCardsUi.confirmBuyMessage").replace(
                "{price}",
                buyConfirm.price.toFixed(2)
              )
            : ""
        }
        tone="info"
        confirmLabel={t("marketCardsUi.confirmBuy")}
        cancelLabel={t("common.cancel")}
        onConfirm={runBuy}
      />

      <MarketDialog
        open={purchaseSuccess !== null}
        onClose={() => setPurchaseSuccess(null)}
        title=""
        hideTitle
        message={
          purchaseSuccess
            ? t("marketCardsUi.purchaseSuccessMessage").replace(
                "{paid}",
                purchaseSuccess.paid.toFixed(2)
              )
            : ""
        }
        tone="success"
        panelVariant="inventory"
        children={
          purchaseSuccess ? (
            <GiftLottieTile
              gift={{
                color: purchaseSuccess.color,
                lottieUrl: purchaseSuccess.lottieUrl,
                emoji: "🎁",
              }}
              levelBadge={purchaseSuccess.level}
              className="!w-[9.5rem] !h-[9.5rem] xs:!w-[11rem] xs:!h-[11rem] sm:!w-[12.5rem] sm:!h-[12.5rem] !rounded-2xl !border-[5px]"
            />
          ) : null
        }
      />

      <MarketDialog
        open={cancelConfirmId !== null}
        onClose={() => setCancelConfirmId(null)}
        title={t("marketCardsUi.cancelConfirmTitle")}
        message={t("marketCardsUi.cancelConfirmMessage")}
        tone="info"
        confirmLabel={t("marketCardsUi.remove")}
        cancelLabel={t("common.cancel")}
        onConfirm={runCancel}
      />
    </div>
  );
}
