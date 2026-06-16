"use client";

import { ArrowRight, Loader2, Plus, X } from "lucide-react";
import { useMemo, useState } from "react";
import { useI18n } from "@/i18n/I18nContext";
import {
  useExchangeCards,
  useExchangeQuote,
  useSessionReady,
  useUserInventory,
} from "@/hooks/useAuthQuery";
import type { UserGift } from "@/lib/api";
import {
  GiftLottieTile,
  OptimizedLottie,
  giftBorderColorFromRarity,
  type GiftLottieTileGift,
} from "@/components/shared/OptimizedLottie";
import {
  levelBadgeBackground,
  levelTileBorderColor,
} from "@/utils/levelBadgeTheme";
import { MarketDialog } from "./MarketDialog";

const LEVELS = [
  "L1",
  "L2",
  "L3",
  "L4",
  "L5",
  "L6",
  "L7",
  "L8",
  "L9",
  "L10",
];

function formatExchangeCardPrice(usd: number | null | undefined): string {
  if (usd == null || !Number.isFinite(usd)) return "—";
  return `$${usd.toFixed(3)}`;
}

function normalizeLevelBadge(level: string | null | undefined): string {
  const raw = String(level ?? "").trim().toUpperCase();
  if (/^L\d+$/.test(raw)) return raw;
  const n = Number.parseInt(raw.replace(/[^\d]/g, ""), 10);
  if (Number.isFinite(n)) return `L${n}`;
  return "L0";
}

function getDisplayLevel(item: UserGift): string {
  const fallbackLevel = (item as UserGift & { gift?: { level?: unknown } }).gift
    ?.level;
  const source = item.level ?? (typeof fallbackLevel === "string" ? fallbackLevel : null);
  return normalizeLevelBadge(source);
}

function getOwnedQuantity(item: UserGift): number {
  const fallbackCount = (item as UserGift & { count?: unknown }).count;
  const raw = item.quantity ?? (typeof fallbackCount === "number" ? fallbackCount : 0);
  const value = Number(raw);
  return Number.isFinite(value) && value > 0 ? Math.floor(value) : 1;
}

/** Панель над рядом карт: наглядный «ползунок» и счётчик при массовом добавлении */
function ExchangeBulkAddRail({
  targetQty,
  ownedQty,
  giftName,
  onQtyChange,
  onClose,
}: {
  targetQty: number;
  ownedQty: number;
  giftName: string;
  onQtyChange: (next: number) => void;
  onClose: () => void;
}) {
  const { t } = useI18n();
  const pct =
    ownedQty > 0
      ? Math.min(100, Math.max(0, (targetQty / ownedQty) * 100))
      : 0;
  return (
    <div
      className="w-full shrink-0 overflow-hidden rounded-2xl border-2 border-black/[0.08] bg-gradient-to-br from-white via-white to-amber-50/90 px-3 py-2.5 shadow-[0_6px_24px_rgba(0,0,0,0.07),inset_0_1px_0_rgba(255,255,255,0.9)]"
      role="status"
      aria-live="polite"
      aria-label={t("exchangeUi.bulkAria")
        .replace("{target}", String(targetQty))
        .replace("{owned}", String(ownedQty))}
    >
      <div className="mb-2.5 flex min-w-0 items-start justify-between gap-2">
        <p
          className="min-w-0 flex-1 truncate text-left text-xs font-black leading-snug text-black"
          title={giftName}
        >
          {giftName}
        </p>
        <button
          type="button"
          onClick={onClose}
          className="shrink-0 rounded-lg p-1 text-black/50 transition-colors hover:bg-black/10 hover:text-black"
          aria-label={t("exchangeUi.closeQtyPicker")}
        >
          <X className="h-5 w-5" strokeWidth={2.5} />
        </button>
      </div>
      <div
        className="relative h-3.5 w-full overflow-hidden rounded-full bg-black/[0.07] ring-1 ring-black/[0.06]"
        role="group"
        aria-label={t("exchangeUi.qtyInExchange")}
      >
        <div
          className="pointer-events-none absolute inset-y-0 left-0 rounded-full transition-[width] duration-75 ease-out"
          style={{
            width: `${pct}%`,
            background:
              "linear-gradient(90deg, #1d4ed8 0%, #38bdf8 35%, #F7D250 72%, #fbbf24 100%)",
            boxShadow:
              "inset 0 1px 0 rgba(255,255,255,0.35), 0 0 14px rgba(247, 210, 80, 0.45)",
          }}
        />
        <div
          className="pointer-events-none absolute top-1/2 z-[1] h-5 w-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-[2.5px] border-white bg-gradient-to-br from-[#F7D250] to-amber-400 shadow-[0_2px_8px_rgba(0,0,0,0.2)] transition-[left] duration-75 ease-out"
          style={{ left: `${pct}%` }}
        />
        <input
          type="range"
          min={0}
          max={Math.max(0, ownedQty)}
          step={1}
          value={Math.min(targetQty, ownedQty)}
          onChange={(e) => onQtyChange?.(Number(e.target.value))}
          className="absolute inset-0 z-[2] h-full w-full cursor-pointer opacity-0 touch-none"
          aria-valuenow={targetQty}
          aria-valuemin={0}
          aria-valuemax={ownedQty}
          aria-label={t("exchangeUi.qtySliderAria")
            .replace("{target}", String(targetQty))
            .replace("{owned}", String(ownedQty))}
        />
      </div>
      <div className="mt-2.5 flex items-end justify-between gap-2">
        <div className="flex items-baseline gap-1.5 tabular-nums">
          <span className="text-[11px] font-bold text-black/45">
            {t("exchangeUi.inExchange")}
          </span>
          <span className="text-2xl font-black leading-none tracking-tight text-black sm:text-[1.65rem]">
            {targetQty}
          </span>
        </div>
        <span className="text-sm font-bold tabular-nums text-black/40">
          {t("exchangeUi.outOf").replace("{owned}", String(ownedQty))}
        </span>
      </div>
    </div>
  );
}

type ExchangeCandidateTileProps = {
  it: UserGift;
  ownedQty: number;
  inCart: number;
  displayLevel: string;
  giftToTile: (g: UserGift["gift"]) => GiftLottieTileGift;
  bumpAdd: (itemId: string, max: number) => void;
  isSliderOpen: boolean;
  onTileActivate: () => void;
};

function ExchangeCandidateTile({
  it,
  ownedQty,
  inCart,
  displayLevel,
  giftToTile,
  bumpAdd,
  isSliderOpen,
  onTileActivate,
}: ExchangeCandidateTileProps) {
  const remaining = ownedQty - inCart;
  const noInteraction = remaining <= 0 && ownedQty <= 1;
  const dimmedAllInCart = remaining <= 0 && ownedQty > 1;

  const handleClick = () => {
    if (noInteraction) return;
    if (ownedQty > 1) {
      onTileActivate();
      return;
    }
    bumpAdd(it.id, ownedQty);
  };

  return (
    <div className="flex shrink-0 flex-col items-center gap-2 snap-start touch-manipulation select-none">
      <div
        className={`relative shrink-0 ${noInteraction ? "" : "cursor-pointer"}`}
        onClick={handleClick}
        role="presentation"
      >
        <GiftLottieTile
          gift={giftToTile(it.gift)}
          levelBadge={displayLevel}
          quantityBadge={remaining > 0 ? remaining : undefined}
          quantityBadgeTone="green"
          showQuantityWhenOne
          lottieLazy={false}
          className={
            noInteraction
              ? "!opacity-35 pointer-events-none saturate-50"
              : dimmedAllInCart
                ? "!opacity-55 pointer-events-none saturate-75"
                : "pointer-events-none"
          }
        />
        {isSliderOpen ? (
          <div
            className="pointer-events-none absolute inset-0 z-[60] rounded-xl bg-black/30 ring-2 ring-inset ring-[#F7D250]/70 shadow-[0_0_20px_rgba(247,210,80,0.35)]"
            aria-hidden
          />
        ) : null}
      </div>
      <span className="text-sm font-black text-black tabular-nums leading-none">
        {formatExchangeCardPrice(it.basePriceUsd)}
      </span>
    </div>
  );
}

function quoteErrorMessage(err: unknown): string {
  if (err && typeof err === "object" && "response" in err) {
    const data = (err as { response?: { data?: { message?: string } } })
      .response?.data;
    if (data && typeof data.message === "string") return data.message;
  }
  return "";
}

export function ExchangePanel() {
  const { t } = useI18n();
  const [targetLevel, setTargetLevel] = useState<string>("L1");
  const sessionReady = useSessionReady();
  const {
    data: quote,
    isLoading: qLoading,
    isError: qError,
    error: qErr,
  } = useExchangeQuote(targetLevel);
  const { data: inv, isLoading: invLoading } = useUserInventory();
  const exchangeMut = useExchangeCards();

  const [notice, setNotice] = useState<{
    title: string;
    message: string;
    tone?: "info" | "error";
  } | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [exchangeSuccess, setExchangeSuccess] = useState<{
    id: string;
    name: string;
    rarity: string;
    level: string;
    url: string;
  } | null>(null);
  const [inventoryAckOpen, setInventoryAckOpen] = useState(false);

  const candidates = useMemo(() => {
    return (
      inv?.collection.filter((it) => {
        if (!it.isTradeable) return false;
        const r = it.gift.rarity;
        if (r !== "COMMON" && r !== "RARE") return false;
        const lvl = getDisplayLevel(it);
        const n = parseInt(lvl.replace(/^L/i, ""), 10);
        return Number.isFinite(n) && n >= 1 && n <= 4;
      }) ?? []
    );
  }, [inv]);

  const [qty, setQty] = useState<Record<string, number>>({});
  /**
   * Плитка с >1 копией: по нажатию показываем ползунок количества.
   * Ползунок делаем на уровне группы (gift + level), чтобы им можно было
   * быстро как добавлять, так и снимать карты (вплоть до 0).
   */
  const [qtySliderGroup, setQtySliderGroup] = useState<{
    giftId: string;
    level: string;
  } | null>(null);

  const qtySliderRows = useMemo(() => {
    if (!qtySliderGroup) return [];
    return candidates.filter(
      (c) =>
        c.gift.id === qtySliderGroup.giftId &&
        getDisplayLevel(c) === qtySliderGroup.level
    );
  }, [qtySliderGroup, candidates]);

  const qtySliderOwned = useMemo(() => {
    let total = 0;
    for (const r of qtySliderRows) total += getOwnedQuantity(r);
    return total;
  }, [qtySliderRows]);

  const qtySliderTarget = useMemo(() => {
    let total = 0;
    for (const r of qtySliderRows) total += qty[r.id] ?? 0;
    return total;
  }, [qtySliderRows, qty]);

  const contributions = useMemo(() => {
    return Object.entries(qty)
      .filter(([, q]) => q > 0)
      .map(([itemId, quantity]) => ({ itemId, quantity }));
  }, [qty]);

  /** Одна плитка в «корзине»: один подарок + уровень, сумма выбранных с любых строк инвентаря */
  const cartDisplayLines = useMemo(() => {
    const groups = new Map<
      string,
      { gift: UserGift["gift"]; level: string; qty: number }
    >();
    for (const it of candidates) {
      const q = qty[it.id] ?? 0;
      if (q <= 0) continue;
      const levelNorm = getDisplayLevel(it);
      const key = `${it.gift.id}|${levelNorm}`;
      const prev = groups.get(key);
      if (prev) prev.qty += q;
      else
        groups.set(key, {
          gift: it.gift,
          level: levelNorm,
          qty: q,
        });
    }
    return Array.from(groups.entries()).map(([key, v]) => ({
      key,
      giftId: v.gift.id,
      level: v.level,
      qty: v.qty,
      gift: v.gift,
    }));
  }, [candidates, qty]);

  const selectedSum = useMemo(() => {
    let s = 0;
    for (const it of candidates) {
      const q = qty[it.id] ?? 0;
      if (q <= 0) continue;
      const unit = it.basePriceUsd ?? 0;
      s += unit * q;
    }
    return s;
  }, [candidates, qty]);

  const requiredSum = quote?.requiredSum ?? 0;

  const progressPct =
    requiredSum > 0 ? Math.min(100, (selectedSum / requiredSum) * 100) : 0;

  const canExchange =
    contributions.length > 0 &&
    requiredSum > 0 &&
    selectedSum + 1e-8 >= requiredSum;

  const bumpAdd = (itemId: string, max: number) => {
    setQty((prev) => {
      const cur = prev[itemId] ?? 0;
      if (cur >= max) return prev;
      const next = { ...prev, [itemId]: cur + 1 };
      return next;
    });
  };

  const setItemQty = (itemId: string, nextQty: number, maxOwned: number) => {
    const clamped = Math.max(0, Math.min(maxOwned, Math.floor(nextQty)));
    setQty((prev) => {
      const n = { ...prev };
      if (clamped <= 0) delete n[itemId];
      else n[itemId] = clamped;
      return n;
    });
  };

  const setGroupQty = (giftId: string, level: string, nextTotal: number) => {
    const rows = candidates.filter(
      (c) => c.gift.id === giftId && getDisplayLevel(c) === level
    );
    if (rows.length === 0) return;

    const totalOwned = rows.reduce((s, r) => s + getOwnedQuantity(r), 0);
    const clamped = Math.max(0, Math.min(totalOwned, Math.floor(nextTotal)));

    setQty((prev) => {
      const next = { ...prev };

      // Сбрасываем текущие значения группы.
      for (const r of rows) {
        if (next[r.id] != null) delete next[r.id];
      }

      // Распределяем clamped "слева направо" по строкам инвентаря.
      let remaining = clamped;
      for (const r of rows) {
        if (remaining <= 0) break;
        const cap = getOwnedQuantity(r);
        const take = Math.min(cap, remaining);
        if (take > 0) next[r.id] = take;
        remaining -= take;
      }

      return next;
    });
  };

  /** Снять одну карту с группы (подарок + уровень) — снимаем с первой непустой строки инвентаря */
  const removeOneFromGroup = (giftId: string, level: string) => {
    setQty((prev) => {
      const next = { ...prev };
      for (const it of candidates) {
        if (it.gift.id !== giftId || getDisplayLevel(it) !== level) continue;
        const cur = next[it.id] ?? 0;
        if (cur > 0) {
          const n = cur - 1;
          if (n <= 0) delete next[it.id];
          else next[it.id] = n;
          break;
        }
      }
      return next;
    });
  };

  const toggleQtySliderGroup = (giftId: string, level: string) => {
    setQtySliderGroup((prev) => {
      const next = { giftId, level };
      return prev && prev.giftId === next.giftId && prev.level === next.level
        ? null
        : next;
    });
  };

  const giftToTile = (g: UserGift["gift"]) => ({
    color: giftBorderColorFromRarity(g.rarity),
    lottieUrl: g.url,
    emoji: "🎁" as const,
  });

  const runExchange = async () => {
    if (contributions.length === 0) {
      setNotice({
        title: t("exchangeUi.noCardsTitle"),
        message: t("exchangeUi.noCardsMessage"),
        tone: "info",
      });
      return;
    }
    try {
      const res = await exchangeMut.mutateAsync({
        targetLevel,
        contributions,
      });
      setQty({});
      setQtySliderGroup(null);
      setExchangeSuccess(res.received);
    } catch (e: unknown) {
      const msg =
        e && typeof e === "object" && "response" in e
          ? (e as { response?: { data?: { message?: string } } }).response?.data
              ?.message
          : null;
      setNotice({
        title: t("exchangeUi.failedTitle"),
        message: msg || t("exchangeUi.failedMessage"),
        tone: "error",
      });
    }
  };

  const onExchangeClick = () => {
    if (exchangeMut.isPending) return;
    if (!canExchange) {
      setNotice({
        title: t("exchangeUi.insufficientTitle"),
        message:
          requiredSum > 0
            ? t("exchangeUi.insufficientMessage")
                .replace("{required}", requiredSum.toFixed(4))
                .replace("{current}", selectedSum.toFixed(4))
            : t("exchangeUi.waitQuote"),
        tone: "info",
      });
      return;
    }
    setConfirmOpen(true);
  };

  /** Как неактивные «Паки / Карточки / Обмен» в шапке рынка */
  const innerPanelStyle = {
    backgroundColor: "#ffffff",
    border: "1px solid rgba(0,0,0,0.10)",
  } as const;

  /** Внутри секций: воздух по краям и между заголовком и контентом */
  const innerSectionClass =
    "rounded-xl box-border flex w-full min-w-0 flex-col gap-3 px-3.5 py-3.5 sm:px-4 sm:py-4 sm:gap-3.5";

  return (
    <>
      <div className="flex w-full min-w-0 flex-col text-black gap-4 sm:gap-5">
        <div className={innerSectionClass} style={innerPanelStyle}>
          <p className="text-sm font-black text-black shrink-0 leading-snug pr-1">
            {t("exchangeUi.pickTargetLevel")}
          </p>
          <div className="flex min-w-0 flex-nowrap gap-2 sm:gap-2.5 overflow-x-auto -mx-0.5 px-0.5 pb-0.5 scrollbar-hide">
            {LEVELS.map((l) => (
              <button
                key={l}
                type="button"
                onClick={() => setTargetLevel(l)}
                className={`shrink-0 px-3 py-2 rounded-lg text-sm font-bold min-h-[2.5rem] ${
                  targetLevel === l ? "" : "bg-white/50"
                }`}
                style={{
                  boxShadow: "inset 0 0 0 1px rgba(0,0,0,0.08)",
                  ...(targetLevel === l
                    ? {
                        backgroundColor: levelBadgeBackground(l),
                        border: `2px solid ${levelTileBorderColor(l)}`,
                      }
                    : {}),
                }}
              >
                {l}
              </button>
            ))}
          </div>
        </div>

        <div className={innerSectionClass} style={innerPanelStyle}>
          {!sessionReady ? (
            <p className="text-sm font-bold text-black/65 leading-relaxed py-0.5">
              {t("exchangeUi.loginToSeeTerms")}
            </p>
          ) : qLoading ? (
            <div className="flex items-center gap-2.5 text-sm font-bold text-black/75 py-0.5">
              <Loader2 className="w-5 h-5 animate-spin shrink-0" />
              {t("exchangeUi.loadingTerms")}
            </div>
          ) : qError ? (
            <p className="text-sm font-bold text-red-700 leading-relaxed py-0.5">
              {quoteErrorMessage(qErr) ||
                t("exchangeUi.failedLoadTerms")}
            </p>
          ) : quote ? (
            <div className="flex min-w-0 flex-col gap-4">
              <div className="flex min-w-0 flex-col gap-2.5">
                <div className="flex min-w-0 items-center justify-between gap-3 text-sm font-black text-black">
                  <span className="shrink-0 text-black">
                    {t("exchangeUi.collected")}
                  </span>
                  <span className="min-w-0 font-mono text-sm text-right tabular-nums text-black leading-snug">
                    ${selectedSum.toFixed(2)} / ${requiredSum.toFixed(2)} ·{" "}
                    {progressPct.toFixed(0)}%
                  </span>
                </div>
                <div
                  className="h-2.5 w-full rounded-full overflow-hidden shrink-0"
                  style={{ backgroundColor: "rgba(255,255,255,0.35)" }}
                  role="progressbar"
                  aria-valuenow={Math.round(progressPct)}
                  aria-valuemin={0}
                  aria-valuemax={100}
                >
                  <div
                    className="h-full rounded-full transition-all duration-500 ease-out box-border"
                    style={{
                      width: `${progressPct}%`,
                      maxWidth: "100%",
                      background:
                        progressPct >= 100
                          ? "linear-gradient(90deg, #15803d, #4ade80)"
                          : "linear-gradient(90deg, #1e40af, #60a5fa, #F7D250)",
                    }}
                  />
                </div>
              </div>

              <div className="flex min-w-0 flex-col gap-3 pt-0.5 border-t border-black/10">
                <div className="flex min-h-[5rem] w-full min-w-0 flex-nowrap items-center justify-start gap-2.5 overflow-x-auto -mx-0.5 px-0.5 py-1 scrollbar-hide snap-x snap-mandatory">
                  {cartDisplayLines.length === 0 ? (
                    <div className="w-full min-h-[5rem] rounded-xl border-2 border-dashed border-black/25 bg-white/20 flex items-center justify-center">
                      <div className="flex flex-col items-center gap-2 text-black/60">
                        <div className="w-7 h-7 rounded-full border border-black/25 bg-white/45 flex items-center justify-center">
                          <Plus className="w-4 h-4" />
                        </div>
                        <span className="text-sm font-bold text-center">
                          Добавить карты для обмена
                        </span>
                      </div>
                    </div>
                  ) : (
                    cartDisplayLines.map((line) => (
                        <GiftLottieTile
                          key={line.key}
                          gift={giftToTile(line.gift)}
                          levelBadge={line.level}
                          quantityBadge={line.qty > 1 ? line.qty : undefined}
                          quantityBadgePlacement="top-left"
                          quantityBadgeTone="green"
                          lottieLazy={false}
                          onClick={() => {
                            if (line.qty > 1) {
                              toggleQtySliderGroup(line.giftId, line.level);
                              return;
                            }
                            removeOneFromGroup(line.giftId, line.level);
                          }}
                        />
                      ))
                  )}
                </div>
              </div>
            </div>
          ) : (
            <p className="text-sm font-bold text-black/65 leading-relaxed py-0.5">
              {t("exchangeUi.noQuote")}
            </p>
          )}
        </div>

        <div className={innerSectionClass} style={innerPanelStyle}>
          {invLoading ? (
            <div className="flex min-h-[5.5rem] items-center justify-start py-1">
              <Loader2 className="w-6 h-6 animate-spin" />
            </div>
          ) : (
            <div className="flex min-w-0 flex-col gap-3">
              <p className="text-sm font-black text-black shrink-0 leading-snug pr-1">
                {t("exchangeUi.availableCards")}
              </p>
              {qtySliderGroup && qtySliderOwned > 1 ? (
                <ExchangeBulkAddRail
                  targetQty={qtySliderTarget}
                  ownedQty={qtySliderOwned}
                  giftName={
                    qtySliderRows[0]?.gift?.name?.trim() || t("common.card")
                  }
                  onQtyChange={(n) =>
                    setGroupQty(qtySliderGroup.giftId, qtySliderGroup.level, n)
                  }
                  onClose={() => setQtySliderGroup(null)}
                />
              ) : null}
              <div className="flex w-full min-w-0 flex-nowrap items-start justify-start gap-2 overflow-x-auto -mx-0.5 px-0.5 py-1 scrollbar-hide snap-x snap-mandatory">
                {candidates.map((it) => {
                  const ownedQty = getOwnedQuantity(it);
                  const inCart = qty[it.id] ?? 0;
                  const rowLevel = getDisplayLevel(it);
                  const sliderActive =
                    qtySliderGroup != null &&
                    qtySliderGroup.giftId === it.gift.id &&
                    qtySliderGroup.level === rowLevel;
                  return (
                    <ExchangeCandidateTile
                      key={it.id}
                      it={it}
                      ownedQty={ownedQty}
                      inCart={inCart}
                      displayLevel={rowLevel}
                      giftToTile={giftToTile}
                      bumpAdd={bumpAdd}
                      isSliderOpen={sliderActive}
                      onTileActivate={() =>
                        setQtySliderGroup((prev) => {
                          const next = { giftId: it.gift.id, level: rowLevel };
                          return prev &&
                            prev.giftId === next.giftId &&
                            prev.level === next.level
                            ? null
                            : next;
                        })
                      }
                    />
                  );
                })}
                {candidates.length === 0 && (
                  <p className="text-sm font-bold text-black/65 w-full py-3 text-left leading-relaxed">
                    {t("exchangeUi.noEligible")}
                  </p>
                )}
              </div>

              <button
                type="button"
                disabled={exchangeMut.isPending}
                onClick={onExchangeClick}
                className={`relative z-10 mt-1 w-full rounded-xl font-black border-2 transition-all duration-300 touch-manipulation ${
                  canExchange && !exchangeMut.isPending
                    ? "bg-[#F7D250] text-black border-black/15 shadow-[0_0_20px_rgba(247,210,80,0.65)]"
                    : "bg-black/[0.06] text-black/45 border-black/10 shadow-none"
                } disabled:opacity-60 py-4 text-base`}
              >
                {exchangeMut.isPending
                  ? t("exchangeUi.exchanging")
                  : t("exchangeUi.exchange")}
              </button>
            </div>
          )}
        </div>
      </div>

      <MarketDialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        title={t("exchangeUi.confirmTitle")}
        tone="info"
        confirmLabel={t("exchangeUi.confirmYes")}
        cancelLabel={t("common.cancel")}
        onConfirm={() => {
          setConfirmOpen(false);
          void runExchange();
        }}
        children={
          <div className="w-full min-w-0 max-w-full text-black flex flex-row flex-nowrap items-center justify-start gap-2 sm:gap-2.5">
            <div
              className="min-w-0 max-w-[calc(100%-7.5rem)] sm:max-w-[calc(100%-8rem)] overflow-x-auto overflow-y-hidden py-1.5 touch-pan-x overscroll-x-contain scrollbar-hide"
              style={{
                WebkitOverflowScrolling: "touch",
                scrollbarWidth: "thin",
                msOverflowStyle: "auto",
              }}
            >
              <div className="flex w-max flex-nowrap items-center justify-start gap-2 sm:gap-2.5">
                {cartDisplayLines.map((line) => (
                  <GiftLottieTile
                    key={`confirm-${line.key}`}
                    className="!w-[4.25rem] !h-[4.25rem] xs:!w-[4.75rem] xs:!h-[4.75rem] shrink-0 !rounded-lg !border-[3px]"
                    gift={giftToTile(line.gift)}
                    levelBadge={line.level}
                    quantityBadge={line.qty > 1 ? line.qty : undefined}
                    quantityBadgePlacement="top-left"
                    quantityBadgeTone="green"
                    lottieLazy={false}
                  />
                ))}
              </div>
            </div>
            <ArrowRight
              className="w-6 h-6 xs:w-7 xs:h-7 shrink-0 text-black/40 self-center pointer-events-none"
              strokeWidth={2.25}
              aria-hidden
            />
            <div
              className="relative flex h-[4.5rem] w-[4.5rem] xs:h-[5.25rem] xs:w-[5.25rem] shrink-0 flex-col items-center justify-center rounded-xl overflow-hidden self-center pointer-events-none"
              style={{
                border: `2px solid ${giftBorderColorFromRarity("EPIC")}`,
                background:
                  "linear-gradient(145deg, rgba(139,92,246,0.2), rgba(255,255,255,0.55))",
                boxShadow:
                  "0 0 16px rgba(139, 92, 246, 0.35), inset 0 0 0 1px rgba(255,255,255,0.4)",
              }}
              aria-hidden
            >
              <span
                className="absolute top-1 right-1 z-[2] w-7 h-7 xs:w-8 xs:h-8 rounded-full flex items-center justify-center text-[10px] xs:text-xs font-black border-2 leading-none shadow-sm"
                style={{
                  backgroundColor: levelBadgeBackground(targetLevel),
                  color: "#000000",
                  borderColor: giftBorderColorFromRarity("EPIC"),
                  boxShadow: `0 0 0 1px rgba(0,0,0,0.1), 0 0 10px ${giftBorderColorFromRarity("EPIC")}45`,
                }}
              >
                {targetLevel}
              </span>
              <span className="text-3xl font-black text-black/20 select-none">
                ?
              </span>
              <span className="absolute bottom-1 left-0 right-0 text-center text-[7px] xs:text-[8px] font-black text-black/80 leading-tight px-0.5">
                Случайная Epic
              </span>
            </div>
          </div>
        }
      />

      <MarketDialog
        open={exchangeSuccess !== null}
        onClose={() => setExchangeSuccess(null)}
        title={t("exchangeUi.dropTitle")}
        message=""
        tone="success"
        confirmLabel={t("exchangeUi.claim")}
        onConfirm={() => {
          setExchangeSuccess(null);
          setInventoryAckOpen(true);
        }}
        hideCancel
        children={
          exchangeSuccess ? (
            <div
              className="relative w-[9rem] h-[9rem] xs:w-[10.5rem] xs:h-[10.5rem] rounded-2xl overflow-hidden flex items-center justify-center"
              style={{
                border: `3px solid ${giftBorderColorFromRarity("EPIC")}`,
                boxShadow: `0 0 20px ${giftBorderColorFromRarity("EPIC")}45`,
                background: "rgba(247,210,80,0.08)",
              }}
              aria-hidden
            >
              <span
                className="absolute top-1.5 right-1.5 z-[2] w-9 h-9 rounded-full flex items-center justify-center text-sm font-black border-2 shadow-sm"
                style={{
                  backgroundColor: levelBadgeBackground(exchangeSuccess.level),
                  color: "#000000",
                  borderColor: giftBorderColorFromRarity(
                    exchangeSuccess.rarity || "EPIC"
                  ),
                  boxShadow: `0 0 0 1px rgba(0,0,0,0.1), 0 0 10px ${giftBorderColorFromRarity(exchangeSuccess.rarity || "EPIC")}50`,
                }}
              >
                {exchangeSuccess.level}
              </span>
              <OptimizedLottie
                lottieUrl={exchangeSuccess.url}
                loop
                autoplay
                lazy={false}
                className="h-full w-full"
                quality="medium"
                fallback={
                  <div className="flex h-full w-full items-center justify-center text-3xl">
                    🎁
                  </div>
                }
              />
            </div>
          ) : undefined
        }
      />

      <MarketDialog
        open={inventoryAckOpen}
        onClose={() => setInventoryAckOpen(false)}
        title=""
        hideTitle
        message=""
        tone="success"
        closeLabel={t("common.ok")}
        panelVariant="inventory"
        children={
          <p className="text-lg font-black text-center text-black leading-snug px-1">
            {t("exchangeUi.movedToInventory")}
          </p>
        }
      />

      <MarketDialog
        open={notice !== null}
        onClose={() => setNotice(null)}
        title={notice?.title ?? ""}
        message={notice?.message ?? ""}
        tone={notice?.tone === "error" ? "error" : "info"}
      />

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
