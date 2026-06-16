"use client";

import Lottie from "lottie-react";
import { useEffect, useMemo, useState } from "react";
import { LeaderCard } from "./hall-of-fame-preview";
import { HelpCircle } from "lucide-react";
import { useHallOfFameSeasonal } from "@/hooks/useAuthQuery";
import { HallOfFameRulesPanel } from "@/components/hall-of-fame/HallOfFameRulesPanel";
import { HALL_OF_FAME_FAKE_POOL } from "@/data/hallOfFameFake";
import { readGlobalStatsAddon } from "@/lib/globalStatsAddon";
import { GLOBAL_STATS_BASE } from "@/lib/globalStatsBase";
import { buildHomeHallOfFameLeaders } from "@/utils/homeHallOfFameLeaders";
import { SURFACE_PANEL } from "@/lib/uiSurfaceTokens";
import { useI18n } from "@/i18n/I18nContext";

interface HallOfFamePreviewProps {
  onNavigateToHallOfFame: () => void;
}

export function HallOfFamePreview({
  onNavigateToHallOfFame,
}: HallOfFamePreviewProps) {
  const { t, language } = useI18n();
  const [trophyAnimation, setTrophyAnimation] = useState<any>(null);
  const [rulesOpen, setRulesOpen] = useState(false);
  const [statsAddon, setStatsAddon] = useState(() => readGlobalStatsAddon());
  const { data, isLoading } = useHallOfFameSeasonal(0);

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

  const leaders = useMemo(
    () =>
      buildHomeHallOfFameLeaders(
        totalPrizes,
        statsAddon.recentHallOfFameWins,
        HALL_OF_FAME_FAKE_POOL
      ),
    [totalPrizes, winsSig]
  );

  useEffect(() => {
    fetch(
      "https://cdn.changes.tg/gifts/models/Bonded%20Ring/lottie/Golden%20Star.json"
    )
      .then((res) => res.json())
      .then((d) => setTrophyAnimation(d))
      .catch((err) => console.error("Failed to load trophy animation:", err));
  }, []);

  const cycleEndDisplay = data?.cycleEndExclusive
    ? new Date(new Date(data.cycleEndExclusive).getTime() - 1)
    : null;

  const cycle = {
    name: data?.cycleLabel,
    endDate: cycleEndDisplay,
    daysLeft: data?.daysRemaining ?? 0,
  };

  return (
    <div className="relative z-30">
      <div
        className="relative rounded-2xl pt-4 px-4 pb-3 overflow-hidden group transition-all duration-500 border border-black/10 shadow-sm"
        style={{
          backgroundColor: SURFACE_PANEL,
        }}
      >
        <div
          className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-700"
          style={{
            background:
              "radial-gradient(circle at 30% 30%, rgba(255, 255, 255, 0.1) 0%, transparent 50%)",
          }}
        />
        <div className="relative z-10">
          <div className="flex items-center justify-between relative z-10">
            <div className="flex items-center gap-4 min-w-0 flex-1">
              <div className="transition-all duration-300 min-w-0 flex-1 group-hover:translate-x-1">
                <div className="flex items-center justify-between min-w-0">
                  <div className="flex items-center gap-2">
                    {trophyAnimation && (
                      <div className="w-8 h-8">
                        <Lottie
                          animationData={trophyAnimation}
                          loop={true}
                          autoplay={true}
                          style={{ width: "100%", height: "100%" }}
                        />
                      </div>
                    )}
                    <h3 className="xxs:text-lg xs:text-2xl font-black text-black transition-all duration-300">
                      {t("hofPreviewUi.title")}
                    </h3>
                  </div>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onNavigateToHallOfFame();
                }}
                style={{
                  backgroundColor: "#F7D250",
                  border: "1.5px solid #E5B840",
                }}
                className="flex items-center gap-1  text-black font-black xxs:text-sm xs:text-base hover:bg-yellow-500 transition-all hover:scale-105 px-4 py-2 rounded-lg"
              >
                {t("hofPreviewUi.topsButton")}
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setRulesOpen(true);
                }}
                className="w-8 h-8 rounded-full  flex items-center justify-center hover:bg-black/20 transition-colors"
                aria-label={t("hofPreviewUi.rulesAria")}
              >
                <HelpCircle strokeWidth={3} className="w-5 h-5 text-black" />
              </button>
            </div>
          </div>
          <div className="relative mt-4">
            <div
              className="flex gap-2 overflow-x-auto snap-x snap-mandatory scrollbar-hide"
              style={{
                scrollbarWidth: "none",
                msOverflowStyle: "none",
                WebkitOverflowScrolling: "touch",
              }}
            >
              {leaders.map((leader, index) => (
                <LeaderCard
                  key={`${leader.userId}-${index}`}
                  leader={leader}
                  onClick={() => {}}
                />
              ))}
            </div>
          </div>

          <div className="mt-2">
            <div className="flex items-center justify-between gap-2 flex-wrap leading-tight">
              <span className="text-black font-semibold xxs:text-xs xs:text-sm">
                {isLoading && !data
                  ? t("hofPreviewUi.loadingCycle")
                  : cycle.name
                    ? t("hofPreviewUi.cycleLabel").replace("{cycle}", String(cycle.name))
                    : t("hofPreviewUi.currentCycle")}
              </span>
              <span className="text-black font-semibold xxs:text-xs xs:text-sm text-right">
                {cycle.endDate
                  ? t("hofPreviewUi.untilDate").replace(
                      "{date}",
                      cycle.endDate.toLocaleDateString(language, {
                        day: "numeric",
                        month: "long",
                        year: "numeric",
                      })
                    )
                  : t("common.na")}
                {data?.isCurrentCycle && cycle.daysLeft > 0
                  ? t("hofPreviewUi.daysLeft").replace(
                      "{days}",
                      String(cycle.daysLeft)
                    )
                  : ""}
              </span>
            </div>
          </div>
        </div>
      </div>
      {rulesOpen && (
        <HallOfFameRulesPanel onClose={() => setRulesOpen(false)} />
      )}
      <style jsx>{`
        .scrollbar-hide::-webkit-scrollbar {
          display: none;
        }
      `}</style>
    </div>
  );
}
