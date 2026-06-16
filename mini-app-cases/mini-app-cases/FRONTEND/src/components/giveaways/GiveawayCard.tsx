"use client";

import React from "react";
import { Gift } from "@/data/gifts";
import { OptimizedLottie } from "@/components/shared/OptimizedLottie";
import { useI18n } from "@/i18n/I18nContext";

interface GiveawayCardProps {
  gift: Gift;
  entriesCount: number;
  currentPrizes: number;
  hasEntered?: boolean;
  onEnter: () => void;
  /** Клик по карточке (кроме кнопки) — открыть детали */
  onOpenDetail?: () => void;
  enterDisabled?: boolean;
  enterLabel?: string;
}

export function GiveawayCard({
  gift,
  entriesCount,
  currentPrizes,
  hasEntered = false,
  onEnter,
  onOpenDetail,
  enterDisabled = false,
  enterLabel,
}: GiveawayCardProps) {
  const { t } = useI18n();
  /** Светло-салатовый фон для блоков «L10 внесено» и «Призов» — чёрный текст хорошо читается */
  const statBlockBg = "#D4F2DC";
  const statBlockBorder = "rgba(15, 81, 50, 0.14)";

  return (
    <div
      role={onOpenDetail ? "button" : undefined}
      tabIndex={onOpenDetail ? 0 : undefined}
      onClick={onOpenDetail}
      onKeyDown={
        onOpenDetail
          ? (e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                onOpenDetail();
              }
            }
          : undefined
      }
      className="group relative z-30 flex h-[5.25rem] w-full max-w-full flex-row items-stretch overflow-hidden rounded-lg border transition-all hover:shadow-lg sm:h-[5.5rem]"
      style={{
        background: "linear-gradient(160deg, #ffffff 0%, #ffffff 100%)",
        borderColor: "rgba(0,0,0,0.12)",
      }}
    >
      {hasEntered && (
        <div
          className="absolute top-1.5 right-1.5 z-40 flex items-center gap-1 rounded-full px-2 py-0.5 text-[9px] font-black text-white shadow-lg"
          style={{ backgroundColor: "#10b981" }}
        >
          <span>✓</span>
        </div>
      )}

      <div className="relative h-full min-h-0 min-w-[3.25rem] flex-1 overflow-hidden bg-white sm:min-w-[3.5rem]">
        <OptimizedLottie
          lottieUrl={gift.lottieUrl}
          loop={false}
          objectFit="cover"
          className="absolute inset-0 h-full min-h-0 w-full min-w-0"
          quality="medium"
          fallback={
            <div className="absolute inset-0 flex h-full w-full items-center justify-center">
              <div className="text-2xl opacity-30 sm:text-3xl">{gift.emoji}</div>
            </div>
          }
        />
      </div>

      <div className="flex h-full min-h-0 w-max shrink-0 flex-col self-stretch py-1 pl-1.5 pr-1 sm:py-1 sm:pl-2 sm:pr-1">
        <div className="grid h-full min-h-0 w-max max-w-full flex-1 grid-cols-1 grid-rows-[1fr_1fr_1fr] gap-0.5">
          <div
            className="flex min-h-0 w-full flex-col items-center justify-center rounded border px-1 text-center"
            style={{
              backgroundColor: statBlockBg,
              borderColor: statBlockBorder,
            }}
          >
            <div className="text-[12px] font-black leading-none text-neutral-900 sm:text-[13px]">
              {entriesCount}
            </div>
            <p className="mt-0.5 whitespace-nowrap text-[8px] font-bold uppercase leading-tight tracking-wide text-neutral-900 sm:text-[9px]">
              {t("giveawaysUi.l10Deposited")}
            </p>
          </div>
          <div
            className="flex min-h-0 w-full flex-col items-center justify-center rounded border px-1 text-center"
            style={{
              backgroundColor: statBlockBg,
              borderColor: statBlockBorder,
            }}
          >
            <div className="text-[12px] font-black leading-none text-neutral-900 sm:text-[13px]">
              {currentPrizes}
            </div>
            <p className="mt-0.5 whitespace-nowrap text-[8px] font-bold uppercase leading-tight tracking-wide text-neutral-900 sm:text-[9px]">
              {t("common.prizes")}
            </p>
          </div>

          <button
            onClick={(e) => {
              e.stopPropagation();
              onEnter();
            }}
            disabled={hasEntered || enterDisabled}
            className={`
              flex h-full min-h-0 w-full flex-col items-center justify-center rounded border border-black/15 px-1 text-center
              text-[9px] font-black uppercase leading-tight tracking-wide text-black sm:text-[10px]
              ${
                hasEntered || enterDisabled
                  ? "cursor-not-allowed opacity-60"
                  : "shadow-sm hover:shadow-md active:scale-[0.99]"
              }
            `}
            style={{
              backgroundColor:
                hasEntered || enterDisabled ? "rgba(0, 0, 0, 0.2)" : "#F7D250",
              color: "#000000",
            }}
          >
            {hasEntered
              ? t("giveawaysUi.participating")
              : enterLabel ?? t("giveawaysUi.participate")}
          </button>
        </div>
      </div>
    </div>
  );
}
