"use client";

import { ShoppingCart, Loader2, Minus, Plus } from "lucide-react";
import { useEffect, useState } from "react";
import { usePaidPacksQuery, useBuyPack } from "@/hooks/useAuthQuery";
import type { Pack as APIPack } from "@/lib/api";
import { PackRewardModal } from "@/components/PackRewardModal";
import { MarketDialog } from "./MarketDialog";
import { useI18n } from "@/i18n/I18nContext";

interface Pack {
  name: string;
  price: string;
  basePrice?: number;
  promotionTitle?: string | null;
  cards: number;
  level: string;
  /** Rarity -> count per pack (API composition) */
  composition: Record<string, number>;
  gradient: string;
  borderColor: string;
  glowColor: string;
  textColor: string;
  type?: string;
}

const RARITY_LABEL_EN: Record<string, string> = {
  COMMON: "Common",
  RARE: "Rare",
  EPIC: "Epic",
  LEGENDARY: "Legendary",
  MYTHIC: "Mythic",
};

function packNameEnFromType(type: string): string {
  const base = type.replace("_PACK", "").toUpperCase();
  const pretty =
    RARITY_LABEL_EN[base] ?? base.charAt(0) + base.slice(1).toLowerCase();
  return `${pretty} Pack`;
}

function compositionLinesEn(
  composition: Record<string, number>,
  level: string,
  qtyMult = 1
): string[] {
  return Object.entries(composition)
    .filter(([_, v]) => (Number(v) || 0) > 0)
    .map(([rarity, v]) => {
      const n = (Number(v) || 0) * qtyMult;
      const r = RARITY_LABEL_EN[String(rarity).toUpperCase()] ?? String(rarity);
      return `${n}× ${level} ${r}`;
    });
}

// Цветовая схема для каждого типа пака
const PACK_STYLES: Record<
  string,
  {
    gradient: string;
    borderColor: string;
    glowColor: string;
    textColor: string;
  }
> = {
  COMMON_PACK: {
    gradient: "linear-gradient(180deg, #94a3b8 0%, #64748b 100%)",
    borderColor: "#94a3b8",
    glowColor: "rgba(148, 163, 184, 0.5)",
    textColor: "#1e293b",
  },
  RARE_PACK: {
    gradient: "linear-gradient(180deg, #3b82f6 0%, #1d4ed8 100%)",
    borderColor: "#3b82f6",
    glowColor: "rgba(59, 130, 246, 0.6)",
    textColor: "#dbeafe",
  },
  EPIC_PACK: {
    gradient: "linear-gradient(180deg, #a855f7 0%, #7e22ce 100%)",
    borderColor: "#a855f7",
    glowColor: "rgba(168, 85, 247, 0.7)",
    textColor: "#fae8ff",
  },
  LEGENDARY_PACK: {
    gradient: "linear-gradient(180deg, #fbbf24 0%, #d97706 100%)",
    borderColor: "#fbbf24",
    glowColor: "rgba(251, 191, 36, 0.8)",
    textColor: "#451a03",
  },
};

/** Слот 1–10 для полоски «до бонуса» (на 10-й покупке показываем 10/10, не 0/10). */
function bonusProgressSlot(totalPurchases: number): {
  label: string;
  widthPct: number;
} {
  if (totalPurchases <= 0) return { label: "0/10", widthPct: 0 };
  const slot = totalPurchases % 10 === 0 ? 10 : totalPurchases % 10;
  return { label: `${slot}/10`, widthPct: slot * 10 };
}

// Функция для конвертации API пака в UI пак
function convertApiPackToUIPack(apiPack: APIPack, t: (key: string) => string): Pack {
  const style = PACK_STYLES[apiPack.type] || PACK_STYLES.COMMON_PACK;
  const name = packNameEnFromType(apiPack.type);
  const level = apiPack.level;
  const composition = apiPack.composition ?? {};

  const base = apiPack.basePrice;
  const final = Number(apiPack.price);
  const showStrike =
    base != null && base > final && Math.abs(base - final) > 0.001;

  return {
    name,
    price: `$${final.toFixed(2)}`,
    basePrice: showStrike ? base : undefined,
    promotionTitle: apiPack.promotionTitle,
    cards: apiPack.total,
    level,
    composition,
    ...style,
    type: apiPack.type,
  };
}

function fallbackPacks(t: (key: string) => string): Pack[] {
  return [
  {
    name: "Common Pack",
    price: "$0.70",
    cards: 15,
    level: "L1",
    composition: { COMMON: 10, RARE: 5 },
    gradient: "linear-gradient(180deg, #94a3b8 0%, #64748b 100%)",
    borderColor: "#94a3b8",
    glowColor: "rgba(148, 163, 184, 0.5)",
    textColor: "#1e293b",
    type: "COMMON_PACK",
  },
  {
    name: "Rare Pack",
    price: "$1.40",
    cards: 15,
    level: "L1",
    composition: { RARE: 12, EPIC: 3 },
    gradient: "linear-gradient(180deg, #3b82f6 0%, #1d4ed8 100%)",
    borderColor: "#3b82f6",
    glowColor: "rgba(59, 130, 246, 0.6)",
    textColor: "#dbeafe",
    type: "RARE_PACK",
  },
  {
    name: "Epic Pack",
    price: "$4.00",
    cards: 15,
    level: "L1",
    composition: { EPIC: 13, LEGENDARY: 2 },
    gradient: "linear-gradient(180deg, #a855f7 0%, #7e22ce 100%)",
    borderColor: "#a855f7",
    glowColor: "rgba(168, 85, 247, 0.7)",
    textColor: "#fae8ff",
    type: "EPIC_PACK",
  },
  {
    name: "Legendary Pack",
    price: "$13.00",
    cards: 15,
    level: "L1",
    composition: { LEGENDARY: 14, MYTHIC: 1 },
    gradient: "linear-gradient(180deg, #fbbf24 0%, #d97706 100%)",
    borderColor: "#fbbf24",
    glowColor: "rgba(251, 191, 36, 0.8)",
    textColor: "#451a03",
    type: "LEGENDARY_PACK",
  },
  ];
}

const MAX_PACKS_PER_BUY = 50;
const QTY_PRESETS = [10, 30, 50] as const;

export function MarketPacks() {
  const { t } = useI18n();
  const [selectedPack, setSelectedPack] = useState<Pack | null>(null);
  const [purchaseQty, setPurchaseQty] = useState(1);
  const [packItems, setPackItems] = useState<any[] | null>(null);
  const [lastBonusCardCount, setLastBonusCardCount] = useState(0);
  /** Паков в той же покупке, что и бонус (для текста «за N паков», не «за 10»). */
  const [lastBonusPurchasePackCount, setLastBonusPurchasePackCount] =
    useState(0);
  const [packNotice, setPackNotice] = useState<{
    title: string;
    message: string;
    tone: "error" | "info";
  } | null>(null);
  const { data: packsData, isLoading, isError } = usePaidPacksQuery();
  const buyPackMutation = useBuyPack();

  const packs = packsData?.packs?.length
    ? packsData.packs.map((p) => convertApiPackToUIPack(p, t))
    : fallbackPacks(t);

  const packsUi = packs.map((p) => ({
    ...p,
    /** Card list in pack tile (per 1 pack) */
    contents: compositionLinesEn(p.composition, p.level),
  }));

  const purchaseProgress = packsData?.purchaseProgress ?? {};

  const selectedUnitUsd = selectedPack
    ? parseFloat(selectedPack.price.replace("$", ""))
    : 0;
  const selectedTotalUsd = selectedUnitUsd * purchaseQty;

  useEffect(() => {
    if (selectedPack) setPurchaseQty(1);
  }, [selectedPack]);

  const handleBuyPack = async (pack: Pack, quantity: number) => {
    const q = Math.min(
      MAX_PACKS_PER_BUY,
      Math.max(1, Math.floor(Number(quantity)) || 1)
    );

    console.log("🔍 Проверка пака перед покупкой:", pack);

    if (!pack.type) {
      console.error("❌ Pack type is missing! Пак:", pack);
      setPackNotice({
        title: "Error",
        message: "Pack type is missing. Please refresh the page.",
        tone: "error",
      });
      return;
    }

    try {
      console.log("🛒 Покупаем пак:", pack.type, "×", q);
      const result = await buyPackMutation.mutateAsync({
        packType: pack.type,
        quantity: q,
      });

      console.log("✅ Пак куплен успешно!");
      console.log("📦 Полученные карты:", result.pack);
      console.log("💰 Потрачено:", result.spent);
      console.log("💵 Остаток баланса:", result.balance);

      // Детальный лог каждой карты
      result.pack.forEach((card, index) => {
        console.log(`🎴 Карта ${index + 1}:`, {
          name: card.name,
          rarity: card.rarity,
          id: card.id,
        });
      });

      const main = Array.isArray(result.pack) ? result.pack : [];
      const bonus = Array.isArray(result.bonusPack) ? result.bonusPack : [];
      setLastBonusCardCount(bonus.length);
      setLastBonusPurchasePackCount(bonus.length > 0 ? q : 0);
      setPackItems([...main, ...bonus]);
      setSelectedPack(null);

      const recipes = Array.isArray((result as any)?.recipes)
        ? ((result as any).recipes as any[])
        : [];
      if (recipes.length > 0) {
        setPackNotice({
          title: "Recipe",
          message: `You received recipes: ${recipes.length}. You can use them in Craft → Recipes.`,
          tone: "info",
        });
      }
    } catch (error: any) {
      console.error("❌ Ошибка при покупке пака:", error);
      console.error("Детали ошибки:", {
        message: error.response?.data?.message,
        status: error.response?.status,
        data: error.response?.data,
      });

      setPackNotice({
        title: "Pack purchase",
        message:
          error.response?.data?.message ||
          "Something went wrong",
        tone: "error",
      });
    }
  };

  return (
    <>
      <div>
        {isLoading && (
          <div className="text-center py-8">
            <div className="text-2xl mb-2">📦</div>
            <p className="text-sm text-gray-500">Loading packs…</p>
          </div>
        )}

        {isError && (
          <div className="text-center py-8">
            <div className="text-2xl mb-2">⚠️</div>
            <p className="text-sm text-red-500">
              Failed to load packs. Showing fallback.
            </p>
          </div>
        )}

        <div className="grid grid-cols-2 gap-3 items-stretch">
          {packsUi.map((pack, i) => (
            <div
              key={i}
              onClick={() => setSelectedPack(pack)}
              className="relative flex h-full min-h-[11rem] rounded-2xl overflow-hidden cursor-pointer transition-all duration-300 hover:scale-105"
              style={{
                background: pack.gradient,
                border: "3px solid",
                borderColor: pack.borderColor,
                boxShadow: `0 8px 30px ${pack.glowColor}, inset 0 2px 4px rgba(255, 255, 255, 0.4)`,
              }}
            >
              {/* Decorative stripes */}
              <div
                className="absolute top-0 left-0 right-0 h-3"
                style={{
                  background:
                    "repeating-linear-gradient(45deg, rgba(255, 255, 255, 0.3), rgba(255, 255, 255, 0.3) 8px, transparent 8px, transparent 16px)",
                }}
              />
              <div
                className="absolute bottom-0 left-0 right-0 h-3"
                style={{
                  background:
                    "repeating-linear-gradient(-45deg, rgba(255, 255, 255, 0.3), rgba(255, 255, 255, 0.3) 8px, transparent 8px, transparent 16px)",
                }}
              />

              {/* Shine effect */}
              <div
                className="absolute inset-0 opacity-40"
                style={{
                  background:
                    "linear-gradient(135deg, transparent 20%, rgba(255, 255, 255, 0.9) 50%, transparent 80%)",
                  animation: "shine 4s ease-in-out infinite",
                }}
              />

              {/* Content: низ (цена+прогресс) всегда на одном уровне */}
              <div className="relative z-[1] flex h-full min-h-0 w-full flex-col items-center p-2 text-center xs:p-3">
                <div className="w-full min-h-0 flex-1 mb-1.5 xs:mb-2">
                  <h3
                    className="font-black text-sm xs:text-base mb-0.5 xs:mb-1"
                    style={{
                      color: "white",
                      textShadow: "0 2px 4px rgba(0, 0, 0, 0.8)",
                    }}
                  >
                    {pack.name}
                  </h3>
                  <div
                    className="text-[9px] xs:text-[10px] font-bold mb-1.5 xs:mb-2 inline-block px-1.5 xs:px-2 py-0.5 rounded"
                    style={{
                      backgroundColor: "rgba(255, 255, 255, 0.9)",
                      color: "black",
                    }}
                  >
                    {pack.cards} cards
                  </div>
                  <div
                    className="text-[9px] font-black xs:text-[10px] space-y-0.5"
                    style={{ color: "black" }}
                  >
                    {pack.contents.map((content, idx) => (
                      <div key={idx}>• {content}</div>
                    ))}
                  </div>
                </div>

                <div className="mt-auto w-full shrink-0 flex flex-col items-center gap-1.5">
                  {/* Price */}
                  <div className="flex shrink-0 flex-col items-center gap-0.5">
                    {pack.promotionTitle ? (
                      <span
                        className="text-[8px] xs:text-[9px] font-black text-center leading-tight px-1"
                        style={{
                          color: "#ca8a04",
                          textShadow:
                            "0 0 10px #fde047, 0 0 18px #eab308, 0 0 6px rgba(255, 237, 74, 0.95), 0 1px 2px rgba(0,0,0,0.75)",
                        }}
                      >
                        {pack.promotionTitle}
                      </span>
                    ) : null}
                    <div
                      className="font-black text-lg xs:text-xl px-2.5 xs:px-3 py-1 xs:py-1.5 rounded-xl flex flex-col items-center"
                      style={{
                        backgroundColor: "rgba(0, 0, 0, 0.85)",
                        color: pack.borderColor,
                        boxShadow: `0 0 20px ${pack.glowColor}`,
                        textShadow: `0 0 12px ${pack.glowColor}`,
                      }}
                    >
                      {pack.basePrice != null &&
                      pack.basePrice > parseFloat(pack.price.replace("$", "")) ? (
                        <span
                          className="text-[10px] line-through opacity-70 font-bold"
                          style={{ color: "#fff" }}
                        >
                          ${pack.basePrice.toFixed(2)}
                        </span>
                      ) : null}
                      <span>{pack.price}</span>
                    </div>
                  </div>

                  {/* Bonus progress */}
                  {pack.type && (
                    <div className="w-full shrink-0 px-0.5">
                      <div
                        className="rounded-lg px-1.5 py-1 border border-black/20 shadow-sm"
                        style={{
                          background:
                            "linear-gradient(180deg, #fffef8 0%, #f3f0e6 100%)",
                        }}
                      >
                        <div className="flex items-center gap-1.5 w-full min-w-0">
                          <span className="text-[8px] xs:text-[9px] font-black text-black/85 tabular-nums shrink-0 leading-none">
                            BONUS{" "}
                            {
                              bonusProgressSlot(
                                purchaseProgress[pack.type] ?? 0
                              ).label
                            }
                          </span>
                          <div className="flex-1 min-w-0 h-1.5 rounded-full overflow-hidden bg-black/15 border border-amber-900/20">
                            <div
                              className="h-full rounded-full transition-all duration-500"
                              style={{
                                width: `${bonusProgressSlot(purchaseProgress[pack.type] ?? 0).widthPct}%`,
                                background:
                                  "linear-gradient(90deg, #eab308 0%, #F7D250 50%, #fde047 100%)",
                                boxShadow:
                                  "inset 0 1px 0 rgba(255,255,255,0.5)",
                              }}
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

      </div>

      {/* Purchase Modal */}
      {selectedPack && (
        <div
          className="fixed inset-0 bg-black/60 flex items-center justify-center p-4"
          style={{ zIndex: 9999 }}
          onClick={() => setSelectedPack(null)}
        >
          <div
            className="bg-white rounded-3xl p-6 max-w-md w-full relative overflow-hidden"
            onClick={(e) => e.stopPropagation()}
            style={{
              background: selectedPack.gradient,
              border: "4px solid",
              borderColor: selectedPack.borderColor,
              boxShadow: `0 10px 40px ${selectedPack.glowColor}`,
            }}
          >
            <div
              className="absolute top-0 left-0 right-0 h-3 pointer-events-none"
              style={{
                background:
                  "repeating-linear-gradient(45deg, rgba(255, 255, 255, 0.3), rgba(255, 255, 255, 0.3) 8px, transparent 8px, transparent 16px)",
              }}
            />
            <div
              className="absolute bottom-0 left-0 right-0 h-3 pointer-events-none"
              style={{
                background:
                  "repeating-linear-gradient(-45deg, rgba(255, 255, 255, 0.3), rgba(255, 255, 255, 0.3) 8px, transparent 8px, transparent 16px)",
              }}
            />
            <div
              className="absolute inset-0 opacity-25 pointer-events-none"
              style={{
                background:
                  "linear-gradient(135deg, transparent 20%, rgba(255, 255, 255, 0.85) 50%, transparent 80%)",
              }}
            />
            <div className="relative z-[1]">
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
              <h2
                className="text-2xl font-black"
                style={{
                  color: "white",
                  textShadow: "0 2px 6px rgba(0, 0, 0, 0.8)",
                }}
              >
                {selectedPack.name}
              </h2>
              <button
                onClick={() => setSelectedPack(null)}
                className="w-9 h-9 bg-white/90 rounded-full flex items-center justify-center hover:bg-white transition-colors"
                style={{ color: selectedPack.borderColor }}
              >
                ✕
              </button>
            </div>

            {/* Состав — тёмный блок как ценник на карточке пака */}
            <div
              className="rounded-2xl p-4 mb-5 border-2"
              style={{
                backgroundColor: "rgba(0, 0, 0, 0.82)",
                borderColor: "rgba(0, 0, 0, 0.5)",
                boxShadow: `inset 0 0 0 1px ${selectedPack.glowColor}33, 0 6px 24px rgba(0,0,0,0.35)`,
              }}
            >
              <p className="text-center text-sm font-black text-white mb-3 tabular-nums">
                Total cards to receive: {String(selectedPack.cards * purchaseQty)}
              </p>
              <div className="space-y-2 text-sm">
                {compositionLinesEn(
                  selectedPack.composition,
                  selectedPack.level,
                  purchaseQty
                ).map((content, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-center gap-2 font-bold text-white/95"
                  >
                    <span className="text-white/50">•</span>
                    <span>{content}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Quantity, price, buy */}
            <div className="space-y-3">
              {selectedPack.promotionTitle ? (
                <p
                  className="text-center text-sm font-black"
                  style={{
                    color: "#ca8a04",
                    textShadow:
                      "0 0 12px #fde047, 0 0 22px #eab308, 0 1px 3px rgba(0,0,0,0.5)",
                  }}
                >
                  {selectedPack.promotionTitle}
                </p>
              ) : null}

              <div
                className="rounded-xl px-3 py-3 border-2"
                style={{
                  backgroundColor: "rgba(0, 0, 0, 0.78)",
                  borderColor: "rgba(255,255,255,0.12)",
                  boxShadow: `inset 0 1px 0 ${selectedPack.glowColor}40`,
                }}
              >
                <div className="flex flex-wrap justify-center gap-2 mb-3">
                  {QTY_PRESETS.map((n) => (
                    <button
                      key={n}
                      type="button"
                      disabled={buyPackMutation.isPending}
                      onClick={() =>
                        setPurchaseQty(Math.min(MAX_PACKS_PER_BUY, n))
                      }
                      className="min-w-[3rem] px-3 py-1.5 rounded-lg text-sm font-black bg-white/15 text-white border border-white/20 shadow-sm active:scale-95 disabled:opacity-40"
                    >
                      {n}
                    </button>
                  ))}
                </div>
                <div className="flex items-center justify-center gap-4">
                  <button
                    type="button"
                    aria-label="Less"
                    disabled={purchaseQty <= 1 || buyPackMutation.isPending}
                    onClick={() =>
                      setPurchaseQty((q) => Math.max(1, q - 1))
                    }
                    className="w-11 h-11 rounded-xl flex items-center justify-center bg-white/15 text-white border border-white/25 shadow-md disabled:opacity-40 disabled:cursor-not-allowed active:scale-95"
                  >
                    <Minus className="w-5 h-5" strokeWidth={3} />
                  </button>
                  <span className="min-w-[2.5rem] text-center font-black text-2xl tabular-nums text-white">
                    {purchaseQty}
                  </span>
                  <button
                    type="button"
                    aria-label="More"
                    disabled={
                      purchaseQty >= MAX_PACKS_PER_BUY ||
                      buyPackMutation.isPending
                    }
                    onClick={() =>
                      setPurchaseQty((q) =>
                        Math.min(MAX_PACKS_PER_BUY, q + 1)
                      )
                    }
                    className="w-11 h-11 rounded-xl flex items-center justify-center bg-white/15 text-white border border-white/25 shadow-md disabled:opacity-40 disabled:cursor-not-allowed active:scale-95"
                  >
                    <Plus className="w-5 h-5" strokeWidth={3} />
                  </button>
                </div>
                <p className="text-center text-[10px] font-bold text-white/50 mt-2">
                  Max per purchase: {String(MAX_PACKS_PER_BUY)}
                </p>
              </div>

              <div
                className="text-center font-black text-3xl px-4 py-3 rounded-xl flex flex-col items-center justify-center gap-0.5 border-2"
                style={{
                  backgroundColor: "rgba(0, 0, 0, 0.88)",
                  borderColor: "rgba(0, 0, 0, 0.55)",
                  color: "#cbd5e1",
                  boxShadow: `0 0 28px ${selectedPack.glowColor}, inset 0 0 0 1px ${selectedPack.glowColor}55`,
                  textShadow: `0 0 18px ${selectedPack.glowColor}`,
                }}
              >
                {selectedPack.basePrice != null &&
                selectedPack.basePrice > selectedUnitUsd + 0.001 ? (
                  <span className="text-lg line-through text-slate-500 font-bold">
                    ${(selectedPack.basePrice * purchaseQty).toFixed(2)}
                  </span>
                ) : null}
                <span style={{ color: selectedPack.borderColor }}>
                  ${selectedTotalUsd.toFixed(2)}
                </span>
                {purchaseQty > 1 ? (
                  <span className="text-sm font-bold text-slate-400">
                    {purchaseQty} × ${selectedUnitUsd.toFixed(2)}
                  </span>
                ) : null}
              </div>
              <button
                type="button"
                onClick={() => handleBuyPack(selectedPack, purchaseQty)}
                disabled={buyPackMutation.isPending}
                className="w-full py-4 rounded-xl font-black text-lg flex items-center justify-center gap-2 hover:scale-105 transition-transform disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 border-2 border-black/20"
                style={{
                  backgroundColor: "rgba(0, 0, 0, 0.88)",
                  color: selectedPack.borderColor,
                  boxShadow: `0 0 20px ${selectedPack.glowColor}`,
                }}
              >
                {buyPackMutation.isPending ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Buying…
                  </>
                ) : (
                  <>
                    <ShoppingCart className="w-5 h-5" />
                    Buy
                    {purchaseQty > 1 ? ` · ${purchaseQty}` : ""}
                  </>
                )}
              </button>
            </div>
            </div>
          </div>
        </div>
      )}

      {/* Pack Opening Animation */}
      {packItems && (
        <PackRewardModal
          items={packItems}
          bonusCardCount={lastBonusCardCount}
          bonusPurchasePackCount={lastBonusPurchasePackCount}
          onClose={() => {
            setPackItems(null);
            setLastBonusCardCount(0);
            setLastBonusPurchasePackCount(0);
          }}
        />
      )}

      <MarketDialog
        open={packNotice !== null}
        onClose={() => setPackNotice(null)}
        title={packNotice?.title ?? ""}
        message={packNotice?.message ?? ""}
        tone={packNotice?.tone === "error" ? "error" : "info"}
      />

      <style jsx>{`
        @keyframes shine {
          0% {
            transform: translateX(-100%);
          }
          100% {
            transform: translateX(100%);
          }
        }
      `}</style>
    </>
  );
}
