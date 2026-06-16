"use client";

import { Loader2, Users, TrendingUp, History, ShoppingBag, Wallet } from "lucide-react";
import type { ReferralStatsResponse } from "@/lib/api";
import { SURFACE_CARD, SURFACE_PANEL } from "@/lib/uiSurfaceTokens";
import { useI18n } from "@/i18n/I18nContext";

interface ReferralSystemProps {
  isLoading: boolean;
  stats: ReferralStatsResponse | undefined;
  fetchError: boolean;
}

function kindLabel(
  kind: string,
  level: number | null,
  t: (key: string) => string
): string {
  if (kind === "FULL_COLLECTION") return t("referralUi.kind.fullCollection");
  if (kind === "DEPOSIT_LEVEL_1") return t("referralUi.kind.depositL1");
  if (kind === "DEPOSIT_LEVEL_2") return t("referralUi.kind.depositL2");
  if (level === 1) return t("referralUi.kind.level1");
  if (level === 2) return t("referralUi.kind.level2");
  return t("referralUi.kind.accrual");
}

const statCellClass =
  "rounded-lg xxs:p-1.5 xs:p-2";
const statCellStyle = {
  backgroundColor: SURFACE_CARD,
  border: "2px solid rgba(0,0,0,0.12)",
} as const;

/** Сетка метрик реферальной программы (без обёртки — для вставки под вкладки). */
export function ReferralStatsGrid({
  isLoading,
  stats,
  fetchError,
}: ReferralSystemProps) {
  const { t } = useI18n();
  /** Только реальный fetch; `stats == null` бывает при отключённом query — иначе вечный спиннер. */
  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center gap-2 py-6">
        <Loader2 className="w-8 h-8 animate-spin text-black" />
        <p className="text-sm font-bold text-black/70">
          {t("referralUi.loadingStats")}
        </p>
      </div>
    );
  }

  if (fetchError) {
    return (
      <div className="rounded-xl p-4 text-center text-sm font-bold text-black/80">
        {t("referralUi.loadFailed")}
      </div>
    );
  }

  if (!stats) {
    return null;
  }

  const {
    level1Count,
    level2Count,
    level1ReferralsWithPurchasesCount = 0,
    level2ReferralsWithPurchasesCount = 0,
    level1DepositsUsd,
    level2DepositsUsd,
    level1PurchasesCount = 0,
    level2PurchasesCount = 0,
    level1BonusEarnedUsd = 0,
    level2BonusEarnedUsd = 0,
  } = stats;

  return (
    <div className="grid grid-cols-2 gap-2">
      <div className={statCellClass} style={statCellStyle}>
        <div className="flex justify-between items-center gap-1 mb-1">
          <div className="flex items-center gap-1">
            <Users className="xxs:w-3 xxs:h-3 xs:w-4 xs:h-4 text-[#3b82f6]" />
            <p className="xxs:text-[10px] xs:text-xs text-black/70 font-semibold">
              {t("referralUi.level1")}
            </p>
          </div>
        </div>
        <p className="xxs:text-base xs:text-xl font-black tabular-nums">
          <span className="text-black">{level1Count}</span>
          <span className="text-black">/</span>
          <span className="text-emerald-800">
            {level1ReferralsWithPurchasesCount}
          </span>
        </p>
      </div>

      <div className={statCellClass} style={statCellStyle}>
        <div className="flex justify-between items-center gap-1 mb-1">
          <div className="flex items-center gap-1">
            <Users className="xxs:w-3 xxs:h-3 xs:w-4 xs:h-4 text-[#8b5cf6]" />
            <p className="xxs:text-[10px] xs:text-xs text-black/70 font-semibold">
              {t("referralUi.level2")}
            </p>
          </div>
        </div>
        <p className="xxs:text-base xs:text-xl font-black tabular-nums">
          <span className="text-black">{level2Count}</span>
          <span className="text-black">/</span>
          <span className="text-emerald-800">
            {level2ReferralsWithPurchasesCount}
          </span>
        </p>
      </div>

      <div className={statCellClass} style={statCellStyle}>
        <div className="flex items-center gap-1 mb-1">
          <TrendingUp className="xxs:w-3 xxs:h-3 xs:w-4 xs:h-4 text-[#3b82f6]" />
          <p className="xxs:text-[10px] xs:text-xs text-black/70 font-semibold">
            {t("referralUi.depositsL1")}
          </p>
        </div>
        <p className="xxs:text-base xs:text-xl font-black text-emerald-800">
          ${level1DepositsUsd.toFixed(2)}
        </p>
      </div>

      <div className={statCellClass} style={statCellStyle}>
        <div className="flex items-center gap-1 mb-1">
          <TrendingUp className="xxs:w-3 xxs:h-3 xs:w-4 xs:h-4 text-[#8b5cf6]" />
          <p className="xxs:text-[10px] xs:text-xs text-black/70 font-semibold">
            {t("referralUi.depositsL2")}
          </p>
        </div>
        <p className="xxs:text-base xs:text-xl font-black text-emerald-800">
          ${level2DepositsUsd.toFixed(2)}
        </p>
      </div>

      <div className={statCellClass} style={statCellStyle}>
        <div className="flex items-center gap-1 mb-1">
          <ShoppingBag className="xxs:w-3 xxs:h-3 xs:w-4 xs:h-4 text-black/70" />
          <p className="xxs:text-[10px] xs:text-xs text-black/70 font-semibold">
            {t("referralUi.purchasesL1")}
          </p>
        </div>
        <p className="xxs:text-base xs:text-xl font-black text-emerald-800 tabular-nums">
          {level1PurchasesCount}
        </p>
      </div>

      <div className={statCellClass} style={statCellStyle}>
        <div className="flex items-center gap-1 mb-1">
          <ShoppingBag className="xxs:w-3 xxs:h-3 xs:w-4 xs:h-4 text-black/70" />
          <p className="xxs:text-[10px] xs:text-xs text-black/70 font-semibold">
            {t("referralUi.purchasesL2")}
          </p>
        </div>
        <p className="xxs:text-base xs:text-xl font-black text-emerald-800 tabular-nums">
          {level2PurchasesCount}
        </p>
      </div>

      <div className={statCellClass} style={statCellStyle}>
        <div className="flex items-center gap-1 mb-1">
          <Wallet className="xxs:w-3 xxs:h-3 xs:w-4 xs:h-4 text-[#3b82f6]" />
          <p className="xxs:text-[10px] xs:text-xs text-black/70 font-semibold">
            {t("referralUi.earnedL1")}
          </p>
        </div>
        <p className="xxs:text-base xs:text-xl font-black text-[#ca8a04]">
          ${level1BonusEarnedUsd.toFixed(2)}
        </p>
      </div>

      <div className={statCellClass} style={statCellStyle}>
        <div className="flex items-center gap-1 mb-1">
          <Wallet className="xxs:w-3 xxs:h-3 xs:w-4 xs:h-4 text-[#8b5cf6]" />
          <p className="xxs:text-[10px] xs:text-xs text-black/70 font-semibold">
            {t("referralUi.earnedL2")}
          </p>
        </div>
        <p className="xxs:text-base xs:text-xl font-black text-[#ca8a04]">
          ${level2BonusEarnedUsd.toFixed(2)}
        </p>
      </div>
    </div>
  );
}

export function ReferralHistorySection({
  isLoading,
  stats,
  fetchError,
}: ReferralSystemProps) {
  const { t, language } = useI18n();
  if (isLoading || fetchError || !stats) return null;

  const historyRows = stats.history;

  return (
    <div
      className="rounded-2xl p-4 space-y-2 border border-black/10 shadow-sm"
      style={{
        backgroundColor: SURFACE_PANEL,
      }}
    >
      <div className="flex items-center gap-2 mb-1">
        <History className="w-5 h-5 text-[#F7D250]" strokeWidth={2.5} />
        <h3 className="text-sm font-black text-black">
          {t("referralUi.historyTitle")}
        </h3>
      </div>
      <ul className="space-y-2 max-h-[min(50vh,320px)] overflow-y-auto pr-1">
        {historyRows.length === 0 ? (
          <li className="text-center text-sm font-semibold text-black/60 py-4">
            {t("referralUi.noAccruals")}
          </li>
        ) : (
          historyRows.map((row) => (
          <li
            key={row.id}
            className="rounded-xl p-2.5 text-xs border border-black/10"
            style={{
              backgroundColor: SURFACE_CARD,
            }}
          >
            <div className="flex justify-between gap-2 items-start">
              <div className="min-w-0">
                <p className="font-black text-black truncate">
                  {row.referralLabel}
                </p>
                <p className="text-black/65 font-semibold mt-0.5">
                  {row.action}
                </p>
                <p className="text-[10px] text-black/50 font-semibold mt-1">
                  {kindLabel(row.kind, row.level, t)} ·{" "}
                  {new Date(row.createdAt).toLocaleString(language, {
                    day: "2-digit",
                    month: "short",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </p>
              </div>
              <p className="font-black text-emerald-800 shrink-0 tabular-nums">
                +${row.amount.toFixed(2)}
              </p>
            </div>
              </li>
          ))
        )}
      </ul>
    </div>
  );
}

/** Полный блок (сетка + история) — для обратной совместимости. */
export function ReferralSystem(props: ReferralSystemProps) {
  return (
    <div className="space-y-4 relative z-40">
      <div
        className="rounded-2xl p-4 border border-black/10 shadow-sm"
        style={{ backgroundColor: SURFACE_PANEL }}
      >
        <ReferralStatsGrid {...props} />
      </div>
      <ReferralHistorySection {...props} />
    </div>
  );
}
