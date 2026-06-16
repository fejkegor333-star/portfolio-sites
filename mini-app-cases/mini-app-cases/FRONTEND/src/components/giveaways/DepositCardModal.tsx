"use client";

import React, { useState, useEffect } from "react";
import { X, Gift as GiftIcon } from "lucide-react";
import Lottie from "lottie-react";
import { Gift } from "@/data/gifts";
import { PRIZE_THRESHOLDS } from "@/data/giveaways";
import { useI18n } from "@/i18n/I18nContext";
import { appModalOverlayRgb, appModalPanelStyle } from "@/components/ui/appModalTheme";

interface DepositCardModalProps {
  isOpen: boolean;
  onClose: () => void;
  giftName: string;
  onDeposit: () => void | Promise<void>;
  gift?: Gift;
  isSubmitting?: boolean;
  errorMessage?: string | null;
  /** Сколько L10 уже внесено по этому розыгрышу */
  entriesCount?: number | null;
}

const COLORS = {
  gold: "#F7D250",
  goldDark: "#e5bc2e",
  textDark: "#1a1a1a",
  gray: "#6b7280",
} as const;

const PRIZE_SEGMENTS = 10;
/** L10 на один «ступень» до следующего приза по сетке; полная шкала 10 призов */
const L10_PER_PRIZE_STEP = 30;
const L10_FULL_GRID = PRIZE_SEGMENTS * L10_PER_PRIZE_STEP;

/** Подпись к прогрессу: 1 карта внесена; 2+ — … внесено (без «L10» в этой строке) */
function depositedCardsSummary(
  n: number,
  t: (key: string) => string
): string {
  if (n === 1) return t("depositCardUi.depositedOne");
  return t("depositCardUi.depositedMany").replace("{count}", String(n));
}

function nextPrizeHint(
  entries: number,
  t: (key: string) => string
): string {
  const next = PRIZE_THRESHOLDS.find((r) => r.entries > entries);
  if (!next) {
    return t("depositCardUi.maxReached");
  }
  const need = next.entries - entries;
  return t("depositCardUi.toNextPrize")
    .replace("{prize}", String(next.prizes))
    .replace("{need}", String(need));
}

export function DepositCardModal({
  isOpen,
  onClose,
  giftName,
  onDeposit,
  gift,
  isSubmitting = false,
  errorMessage = null,
  entriesCount = null,
}: DepositCardModalProps) {
  const { t } = useI18n();
  const [giftAnimation, setGiftAnimation] = useState<unknown>(null);

  useEffect(() => {
    if (!isOpen) {
      setGiftAnimation(null);
      return;
    }
    if (!gift?.lottieUrl) return;
    let cancelled = false;
    fetch(gift.lottieUrl)
      .then((res) => res.json())
      .then((data) => {
        if (!cancelled) setGiftAnimation(data);
      })
      .catch(() => {
        if (!cancelled) setGiftAnimation(null);
      });
    return () => {
      cancelled = true;
    };
  }, [isOpen, gift?.lottieUrl]);

  if (!isOpen) return null;

  const textColor = COLORS.textDark;
  const secondaryColor = COLORS.gray;
  const entries =
    typeof entriesCount === "number" && Number.isFinite(entriesCount)
      ? Math.max(0, entriesCount)
      : 0;
  /** Доля заполнения полосы до максимума сетки (300 L10 = 10 призов) */
  const barFillPercent = Math.min(
    100,
    (entries / L10_FULL_GRID) * 100,
  );

  return (
    <div
      className="fixed inset-0 z-[9999] flex items-end justify-center px-3 pb-3 pt-10 font-['Montserrat'] sm:items-center sm:p-4"
      style={{
        backgroundColor: appModalOverlayRgb,
      }}
      onClick={onClose}
      role="presentation"
    >
      <div
        className="flex max-h-[min(88dvh,560px)] w-full max-w-sm flex-col overflow-hidden rounded-2xl border border-black/15 shadow-2xl"
        style={{
          ...appModalPanelStyle,
          boxShadow:
            "0 20px 50px rgba(0,0,0,0.2), 0 0 0 1px rgba(0,0,0,0.06), inset 0 1px 0 rgba(251, 191, 36, 0.35)",
        }}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-labelledby="deposit-card-title"
      >
        <div
          className="flex shrink-0 items-center justify-between gap-2 border-b border-black/10 px-3 py-2.5 sm:px-4"
        >
          <h2
            id="deposit-card-title"
            className="pr-2 text-sm font-black leading-tight sm:text-base"
            style={{ color: textColor }}
          >
            {t("depositCardUi.title")}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-black/10 bg-black/10 transition-colors hover:bg-black/15"
            aria-label={t("common.close")}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="shrink-0 px-3 sm:px-4">
          <div
            className="h-0.5 w-full rounded-full"
            style={{
              backgroundColor: "#F7D250",
              boxShadow: "0 0 8px rgba(247, 210, 80, 0.45)",
            }}
          />
        </div>

        <div
          className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 py-3 sm:px-4"
          style={{ WebkitOverflowScrolling: "touch" }}
        >
          <div
            className="mb-3 flex flex-col items-center rounded-xl border px-3 py-2.5 text-center"
            style={{
              borderColor: "rgba(0,0,0,0.15)",
              backgroundColor: "rgba(0,0,0,0.06)",
            }}
          >
            <div className="mb-2 flex h-16 w-16 items-center justify-center overflow-hidden rounded-xl">
              {giftAnimation ? (
                <div className="h-16 w-16">
                  <Lottie animationData={giftAnimation} loop />
                </div>
              ) : gift?.emoji ? (
                <span className="text-4xl leading-none">{gift.emoji}</span>
              ) : (
                <GiftIcon className="h-10 w-10" style={{ color: COLORS.gold }} />
              )}
            </div>
            <p
              className="text-[15px] font-black leading-tight"
              style={{ color: textColor }}
            >
              {giftName}
            </p>
          </div>

          <div
            className="mb-3 rounded-xl border px-2.5 py-2.5 sm:px-3"
            style={{
              borderColor: "rgba(0,0,0,0.15)",
              backgroundColor: "rgba(0,0,0,0.06)",
            }}
          >
            <div className="mb-2 flex items-center justify-between gap-2">
              <span
                className="text-xs font-black leading-tight"
                style={{ color: textColor }}
              >
                {t("depositCardUi.progressTitle")}
              </span>
              <span
                className="text-right text-xs font-black tabular-nums leading-tight"
                style={{ color: textColor }}
              >
                {depositedCardsSummary(entries, t)}
              </span>
            </div>
            <p className="sr-only">
              {t("depositCardUi.progressAria")
                .replace("{full}", String(L10_FULL_GRID))
                .replace("{step}", String(L10_PER_PRIZE_STEP))}
            </p>
            <div
              className="relative px-0.5 pt-1 pb-0.5"
              role="group"
              aria-label={t("depositCardUi.progressAriaLabel")}
            >
              <div className="relative h-3.5 w-full">
                <div
                  className="absolute inset-0 rounded-full"
                  style={{ backgroundColor: "rgba(0,0,0,0.1)" }}
                />
                <div className="absolute inset-0 overflow-hidden rounded-full">
                  <div
                    className="h-full rounded-full transition-[width] duration-500 ease-out"
                    style={{
                      width: `${barFillPercent}%`,
                      background:
                        "linear-gradient(90deg, #f59e0b 0%, #ffb800 45%, #ffd54a 100%)",
                      boxShadow: "0 0 10px rgba(255, 184, 0, 0.45)",
                    }}
                  />
                </div>
                {Array.from({ length: PRIZE_SEGMENTS + 1 }, (_, i) => {
                  const milestoneCards = i * L10_PER_PRIZE_STEP;
                  const passed =
                    i > 0 && entries >= milestoneCards;
                  return (
                    <div
                      key={i}
                      className="pointer-events-none absolute top-1/2 z-[2] w-[2px] -translate-x-1/2 -translate-y-1/2 rounded-full"
                      style={{
                        left: `${(i / PRIZE_SEGMENTS) * 100}%`,
                        height: "1.125rem",
                        backgroundColor: passed ? "#22c55e" : "rgba(0,0,0,0.22)",
                        boxShadow: passed
                          ? "0 0 6px rgba(34, 197, 94, 0.65)"
                          : "none",
                      }}
                      aria-hidden
                    />
                  );
                })}
              </div>
            </div>
            <p
              className="mt-2 text-center text-[10px] font-bold leading-snug sm:text-[11px]"
              style={{ color: textColor }}
            >
              {nextPrizeHint(entries, t)}
            </p>
          </div>

          <p
            className="mb-1.5 text-[10px] font-black uppercase tracking-wide"
            style={{ color: secondaryColor }}
          >
            {t("depositCardUi.prizesTitle")}
          </p>
          <div
            className="max-h-[min(28vh,200px)] overflow-y-auto rounded-lg border px-2 py-1.5 text-[10px] sm:text-[11px]"
            style={{
              borderColor: "rgba(0,0,0,0.15)",
              backgroundColor: "rgba(0,0,0,0.06)",
            }}
          >
            <ul className="divide-y divide-black/10">
              {PRIZE_THRESHOLDS.map((row) => (
                <li
                  key={row.entries}
                  className="flex justify-between gap-2 py-1 font-bold"
                  style={{ color: textColor }}
                >
                  <span className="text-black/65">
                    {row.entries} L10
                  </span>
                  <span>
                    {t("depositCardUi.prizesCountLabel")}{" "}
                    <span className="font-black">{row.prizes}</span>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div
          className="shrink-0 space-y-2 border-t border-black/10 px-3 py-3 sm:px-4"
        >
          {errorMessage ? (
            <p
              className="rounded-lg bg-red-500/10 px-2 py-2 text-center text-[11px] font-bold leading-snug text-red-800"
              role="alert"
            >
              {errorMessage}
            </p>
          ) : null}
          <button
            type="button"
            onClick={() => void onDeposit()}
            disabled={isSubmitting}
            className="w-full rounded-xl border-2 py-3 text-sm font-black transition-opacity disabled:cursor-not-allowed disabled:opacity-50"
            style={{
              background: COLORS.gold,
              borderColor: COLORS.goldDark,
              color: "#000",
              boxShadow: "0 2px 12px rgba(247, 210, 80, 0.35)",
            }}
          >
            {isSubmitting
              ? t("depositCardUi.submitting")
              : t("depositCardUi.depositL10")}
          </button>
        </div>
      </div>
    </div>
  );
}
