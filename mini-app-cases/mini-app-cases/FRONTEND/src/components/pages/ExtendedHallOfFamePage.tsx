"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useHallOfFameSeasonal } from "@/hooks/useAuthQuery";
import { OptimizedLottie } from "@/components/shared/OptimizedLottie";
import { Calendar, Loader2 } from "lucide-react";
import { LeaderCard, type LeaderCardData } from "@/components/home/hall-of-fame-preview";
import type { HallOfFameSeasonalResponse } from "@/lib/api";
import { categoryWinnersLeaders } from "@/utils/hallOfFameTopFive";
import {
  buildHomeHallOfFameLeaders,
  pickLeadersCommonRareEpic,
} from "@/utils/homeHallOfFameLeaders";
import {
  HALL_OF_FAME_FAKE_POOL,
  HALL_OF_FAME_PAGE_LEADERS,
} from "@/data/hallOfFameFake";
import { readGlobalStatsAddon } from "@/lib/globalStatsAddon";
import { GLOBAL_STATS_BASE } from "@/lib/globalStatsBase";
import { SURFACE_PANEL } from "@/lib/uiSurfaceTokens";
import { useI18n } from "@/i18n/I18nContext";

interface ExtendedHallOfFamePageProps {
  onBack?: () => void;
}

function LeadersRow({ leaders }: { leaders: LeaderCardData[] }) {
  return (
    <div
      className="flex gap-3 overflow-x-auto scrollbar-hide pb-1 -mx-1 px-1"
      style={{ WebkitOverflowScrolling: "touch" }}
    >
      {leaders.map((leader, i) => (
        <LeaderCard
          key={`${leader.userId}-${i}`}
          leader={leader}
          onClick={() => {}}
        />
      ))}
    </div>
  );
}

function MergedCycleHeader({
  tab,
  setTab,
  cycleTitle,
  titleMuted,
  data,
}: {
  tab: "current" | "history";
  setTab: (t: "current" | "history") => void;
  cycleTitle: string;
  titleMuted: boolean;
  data?: HallOfFameSeasonalResponse;
}) {
  const { t } = useI18n();
  return (
    <div className="rounded-2xl p-3 border border-black/10 bg-white space-y-3">
      <div className="flex gap-2.5">
        <button
          type="button"
          onClick={() => setTab("current")}
          className={`min-w-0 flex-1 rounded-xl border border-black/20 py-2.5 text-xs font-black transition-colors ${
            tab === "current"
              ? "bg-[#F7D250] text-black shadow-[inset_0_1px_0_rgba(255,255,255,0.35)]"
              : "bg-[rgb(147_144_165/0.34)] text-black hover:bg-[rgb(147_144_165/0.44)]"
          }`}
        >
          {t("extendedHofUi.tabs.current")}
        </button>
        <button
          type="button"
          onClick={() => setTab("history")}
          className={`min-w-0 flex-1 rounded-xl border border-black/20 py-2.5 text-xs font-black transition-colors ${
            tab === "history"
              ? "bg-[#F7D250] text-black shadow-[inset_0_1px_0_rgba(255,255,255,0.35)]"
              : "bg-[rgb(147_144_165/0.34)] text-black hover:bg-[rgb(147_144_165/0.44)]"
          }`}
        >
          {t("extendedHofUi.tabs.history")}
        </button>
      </div>
      {(cycleTitle.trim().length > 0 ||
        (tab === "current" &&
          data?.isCurrentCycle &&
          (data.daysRemaining ?? 0) > 0)) && (
        <div
          className={`flex items-baseline justify-between gap-2 ${
            cycleTitle.trim().length > 0 ? "" : "justify-end"
          }`}
        >
          {cycleTitle.trim().length > 0 ? (
            <p
              className={`min-w-0 flex-1 font-black text-lg leading-tight ${
                titleMuted ? "text-black/45" : "text-black"
              } whitespace-nowrap`}
            >
              <span className="inline-block max-w-full overflow-hidden text-ellipsis align-bottom">
                {cycleTitle}
              </span>
            </p>
          ) : (
            <span />
          )}

          {tab === "current" &&
            data?.isCurrentCycle &&
            (data.daysRemaining ?? 0) > 0 && (
              <p className="shrink-0 whitespace-nowrap text-[11px] font-bold text-black/75">
                {t("extendedHofUi.daysRemaining").replace(
                  "{days}",
                  String(data.daysRemaining)
                )}
              </p>
            )}
        </div>
      )}
    </div>
  );
}

const HALL_PAGE_THREE = [
  HALL_OF_FAME_PAGE_LEADERS[0],
  HALL_OF_FAME_PAGE_LEADERS[1],
  HALL_OF_FAME_PAGE_LEADERS[2],
] as const;

export function ExtendedHallOfFamePage({ onBack }: ExtendedHallOfFamePageProps) {
  const { t } = useI18n();
  const [tab, setTab] = useState<"current" | "history">("current");
  const [statsAddon, setStatsAddon] = useState(() => readGlobalStatsAddon());

  const { data: current, isLoading: loadCurrent } = useHallOfFameSeasonal(0);

  useEffect(() => {
    const sync = () => setStatsAddon(readGlobalStatsAddon());
    if (typeof window !== "undefined") {
      sync();
      window.addEventListener("mergeverse-global-stats", sync);
      return () =>
        window.removeEventListener("mergeverse-global-stats", sync);
    }
  }, []);

  const totalPrizes =
    GLOBAL_STATS_BASE.prizesDistributed + statsAddon.prizesDistributed;

  const winsSig = useMemo(() => {
    const w = statsAddon.recentHallOfFameWins;
    if (w.length === 0) return "";
    return w.map((x) => `${x.userId}:${x.wonAt}`).join("|");
  }, [statsAddon.recentHallOfFameWins]);

  const hallOfFameThreeLeaders = useMemo(() => {
    const merged = buildHomeHallOfFameLeaders(
      totalPrizes,
      statsAddon.recentHallOfFameWins,
      HALL_OF_FAME_FAKE_POOL
    );
    return pickLeadersCommonRareEpic(merged, HALL_PAGE_THREE);
  }, [totalPrizes, winsSig]);

  const cycleInProgress =
    Boolean(current?.isCurrentCycle) && (current?.daysRemaining ?? 0) > 0;

  const leaders = categoryWinnersLeaders(current);

  const mergedCycleTitle =
    tab === "current"
      ? (current?.cycleLabel ?? t("extendedHofUi.tabs.current"))
      : "";

  const mergedTitleMuted = tab === "history";

  useEffect(() => {
    if (typeof window === "undefined" || !window.Telegram?.WebApp) return;
    const tg = window.Telegram.WebApp;
    tg.BackButton.show();
    const handler = () => onBack?.();
    tg.BackButton.onClick(handler);
    return () => {
      tg.BackButton.hide();
      tg.BackButton.offClick(handler);
    };
  }, [onBack]);

  return (
    <div
      className="h-screen relative z-30 overflow-y-auto bg-(--bg)"
    >
      <div className="max-w-4xl mx-auto flex flex-col gap-4 p-4 pb-16">
        <div
          className="rounded-2xl p-4 space-y-3 border border-black/10 shadow-sm"
          style={{ backgroundColor: SURFACE_PANEL }}
        >
          <div className="flex items-center gap-2 min-h-[2rem]">
            {tab === "history" ? (
              <>
                <OptimizedLottie
                  lottieUrl="https://cdn.changes.tg/gifts/models/Desk%20Calendar/lottie/Pepe%20Plans.json"
                  loop
                  autoplay
                  className="w-8 h-8 shrink-0"
                  quality="low"
                  lazy={false}
                  fallback={
                    <Calendar className="w-5 h-5 text-[#F7D250]" aria-hidden />
                  }
                />
                <p className="font-black text-lg leading-tight text-black">
                  {t("extendedHofUi.cyclesListTitle")}
                </p>
              </>
            ) : (
              <>
                <OptimizedLottie
                  lottieUrl="https://cdn.changes.tg/gifts/models/Bonded%20Ring/lottie/Golden%20Star.json"
                  loop
                  autoplay
                  className="w-8 h-8 shrink-0"
                  quality="low"
                  lazy={false}
                  fallback={
                    <Calendar className="w-5 h-5 text-[#F7D250]" aria-hidden />
                  }
                />
                <p className="font-black text-lg leading-tight text-black">
                  {t("extendedHofUi.winnersTitle")}
                </p>
              </>
            )}
          </div>

          <MergedCycleHeader
            tab={tab}
            setTab={setTab}
            cycleTitle={mergedCycleTitle}
            titleMuted={mergedTitleMuted}
            data={current}
          />

          {tab === "current" && (
            <>
              <LeadersRow leaders={hallOfFameThreeLeaders} />
              {loadCurrent && !current ? (
                <div className="flex justify-center py-10">
                  <Loader2 className="w-10 h-10 animate-spin text-[#F7D250]" />
                </div>
              ) : null}
            </>
          )}

          {tab === "history" && (
            <div className="rounded-xl border border-black/10 bg-white p-3">
              <p className="text-xs font-bold text-black/60 text-center py-6">
                {t("extendedHofUi.noCompletedCycles")}
              </p>
            </div>
          )}
        </div>

        {tab === "current" && !(loadCurrent && !current) ? (
          <div
            className="rounded-2xl p-4 space-y-3 border border-black/10 shadow-sm"
            style={{ backgroundColor: SURFACE_PANEL }}
          >
            <div className="flex items-center gap-2 text-black/80">
              <OptimizedLottie
                lottieUrl="https://cdn.changes.tg/gifts/models/Desk%20Calendar/lottie/Pepe%20Plans.json"
                loop
                autoplay
                className="w-8 h-8 shrink-0"
                quality="low"
                lazy={false}
                fallback={<Calendar className="w-5 h-5 text-[#F7D250]" />}
              />
              <p className="font-black text-lg leading-tight text-black">
                {t("extendedHofUi.cycleTopsTitle")}
              </p>
            </div>
            {cycleInProgress ? (
              <div className="rounded-xl border border-black/10 bg-white p-3">
                <p className="text-xs font-bold text-black/75 text-center">
                  {t("extendedHofUi.winnersAfterCycle")}
                </p>
              </div>
            ) : (
              <LeadersRow leaders={leaders} />
            )}
          </div>
        ) : null}
      </div>

      <style jsx global>{`
        .scrollbar-hide::-webkit-scrollbar {
          display: none;
        }
        .scrollbar-hide {
          scrollbar-width: none;
        }
      `}</style>
    </div>
  );
}

export default ExtendedHallOfFamePage;
