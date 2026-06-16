"use client";

import { Users, Layers, Gift, DollarSign } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { StatsHeader } from "./StatsHeader";
import { usePublicGlobalStats } from "@/hooks/useAuthQuery";
import { readGlobalStatsAddon } from "@/lib/globalStatsAddon";
import { GLOBAL_STATS_BASE } from "@/lib/globalStatsBase";
import { SURFACE_PANEL } from "@/lib/uiSurfaceTokens";
import { useI18n } from "@/i18n/I18nContext";

export function GlobalStats() {
  const { t, language } = useI18n();
  const { data: publicStats } = usePublicGlobalStats();
  const [addon, setAddon] = useState(() => readGlobalStatsAddon());

  useEffect(() => {
    const sync = () => setAddon(readGlobalStatsAddon());
    if (typeof window !== "undefined") {
      sync();
      window.addEventListener("mergeverse-global-stats", sync);
      return () =>
        window.removeEventListener("mergeverse-global-stats", sync);
    }
  }, []);

  const serverL10 = publicStats?.l10CardsCreated ?? 0;

  const totals = useMemo(
    () => ({
      participants: GLOBAL_STATS_BASE.participants + addon.participants,
      /** База + число событий L10_CRAFT на сервере (одинаково для всех клиентов) */
      l10Cards: GLOBAL_STATS_BASE.l10Cards + serverL10,
      prizesDistributed:
        GLOBAL_STATS_BASE.prizesDistributed + addon.prizesDistributed,
      totalDeposits: GLOBAL_STATS_BASE.totalDeposits + addon.depositsUsd,
    }),
    [addon, serverL10]
  );

  const statAccent = "#a89445";

  const stats = [
    {
      id: "participants",
      icon: Users,
      label: t("globalStatsUi.participantsLabel"),
      value: Math.floor(totals.participants).toLocaleString(language),
      color: statAccent,
    },
    {
      id: "prizes",
      icon: Gift,
      label: t("globalStatsUi.prizesLabel"),
      value: Math.floor(totals.prizesDistributed).toLocaleString(language),
      color: statAccent,
    },
    {
      id: "l10Cards",
      icon: Layers,
      label: t("globalStatsUi.l10CardsLabel"),
      value: Math.floor(totals.l10Cards).toLocaleString(language),
      color: statAccent,
    },
    {
      id: "deposits",
      icon: DollarSign,
      label: t("globalStatsUi.depositsLabel"),
      value: `$${Math.floor(totals.totalDeposits).toLocaleString(language)}`,
      color: statAccent,
    },
  ];

  return (
    <div className="relative z-30">
      <div
        className="relative rounded-2xl p-4 overflow-hidden transition-all duration-500 border border-black/10 shadow-sm"
        style={{
          backgroundColor: SURFACE_PANEL,
        }}
      >
        <div
          className="absolute inset-0 rounded-2xl opacity-0 hover:opacity-100 transition-opacity duration-700"
          style={{
            background:
              "radial-gradient(circle at 30% 30%, rgba(255, 255, 255, 0.1) 0%, transparent 50%)",
          }}
        />
        <div className="relative z-10">
          <StatsHeader title={t("globalStatsUi.title")} />
          <div className="grid grid-cols-2 gap-2 mt-4">
            {stats.map((stat, index) => {
              const Icon = stat.icon;
              return (
                <div
                  key={stat.id}
                  className="group relative cursor-pointer rounded-lg border border-black/[0.08] bg-white p-2 text-center shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition-all duration-500 ease-out hover:-translate-y-1 hover:scale-105"
                  style={{
                    animationDelay: `${index * 100}ms`,
                  }}
                >
                  <div
                    className="absolute inset-0 rounded-lg opacity-0 transition-opacity duration-500 group-hover:opacity-100"
                    style={{
                      background:
                        "radial-gradient(circle at center, rgba(0,0,0,0.04), transparent 70%)",
                    }}
                  />
                  <div className="flex items-center justify-between">
                    <div
                      className="relative w-7 h-7 rounded-lg flex items-center justify-center mb-1.5 transition-all duration-500 group-hover:scale-110 group-hover:rotate-6"
                      style={{
                        backgroundColor: "rgba(0,0,0,0.05)",
                        boxShadow: "inset 0 1px 0 rgba(255, 255, 255, 0.85)",
                      }}
                    >
                      <Icon
                        className="h-4 w-4"
                        style={{ color: stat.color }}
                      />
                    </div>
                    <div
                      className="mb-0.5 text-sm font-black transition-all duration-300 group-hover:scale-105"
                      style={{ color: stat.color }}
                    >
                      {stat.value}
                    </div>
                  </div>
                  <div className="xxs:text-[10px] xs:text-[12px]  text-left font-black text-gray-600 leading-tight px-1 transition-colors duration-300 group-hover:text-gray-700">
                    {stat.label}
                  </div>
                  <div
                    className="absolute top-1.5 right-1.5 w-0.5 h-0.5 rounded-full opacity-60"
                    style={{ backgroundColor: stat.color }}
                  />
                  <div
                    className="absolute bottom-1.5 left-1.5 w-0.5 h-0.5 rounded-full opacity-40"
                    style={{ backgroundColor: stat.color }}
                  />
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
