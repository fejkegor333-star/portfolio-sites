"use client";

import React from "react";
import { OptimizedLottie } from "@/components/shared/OptimizedLottie";
import { SURFACE_CARD } from "@/lib/uiSurfaceTokens";
import { useI18n } from "@/i18n/I18nContext";
import {
  Calendar,
  Gift,
  Trophy,
  ShoppingBag,
  DollarSign,
  TrendingUp,
  TrendingDown,
} from "lucide-react";
interface StatsEntry {
  id: string;
  date: Date | string;
  type:
    | "l10_created"
    | "l10_exchange"
    | "giveaway_entry"
    | "giveaway_win"
    | "card_sold"
    | "card_bought"
    | "collection_completed"
    | "deposit"
    | "withdrawal";
  details: string;
  amount?: number;
  choice?: "gift" | "compensation";
  giftLottieUrl?: string;
}

interface PersonalStatsProps {
  stats: StatsEntry[];
  /** Без отдельной серой оболочки и заголовка — для объединения с вкладками профиля */
  embedded?: boolean;
}

export function PersonalStats({ stats, embedded = false }: PersonalStatsProps) {
  const { t } = useI18n();
  const formatDate = (date: Date | string) => {
    const d = date instanceof Date ? date : new Date(date);
    const day = d.getDate().toString().padStart(2, "0");
    const month = (d.getMonth() + 1).toString().padStart(2, "0");
    const year = d.getFullYear().toString().slice(-2);
    return `${day}.${month}.${year}`;
  };

  const getIcon = (type: string) => {
    switch (type) {
      case "l10_created":
      case "l10_exchange":
        return <Gift className="w-5 h-5 text-slate-600" />;
      case "giveaway_entry":
        return <Trophy className="w-5 h-5 text-[#F7D250]" />;
      case "giveaway_win":
        return <Trophy className="w-5 h-5 text-[#10b981]" />;
      case "card_sold":
        return <TrendingUp className="w-5 h-5 text-[#10b981]" />;
      case "card_bought":
        return <TrendingDown className="w-5 h-5 text-[#ef4444]" />;
      case "collection_completed":
        return <Trophy className="w-5 h-5 text-[#8b5cf6]" />;
      case "deposit":
        return <DollarSign className="w-5 h-5 text-[#10b981]" />;
      case "withdrawal":
        return <DollarSign className="w-5 h-5 text-[#ef4444]" />;
      default:
        return <Calendar className="w-5 h-5 text-black/70" />;
    }
  };

  const getTypeLabel = (type: string) => {
    switch (type) {
      case "l10_created":
        return t("personalStatsUi.type.l10Created");
      case "l10_exchange":
        return t("personalStatsUi.type.l10Exchange");
      case "giveaway_entry":
        return t("personalStatsUi.type.giveawayEntry");
      case "giveaway_win":
        return t("personalStatsUi.type.giveawayWin");
      case "card_sold":
        return t("personalStatsUi.type.cardSold");
      case "card_bought":
        return t("personalStatsUi.type.cardBought");
      case "collection_completed":
        return t("personalStatsUi.type.collectionCompleted");
      case "deposit":
        return t("personalStatsUi.type.deposit");
      case "withdrawal":
        return t("personalStatsUi.type.withdrawal");
      default:
        return type;
    }
  };

  // Сортируем все записи по дате (от новых к старым)
  const sortedStats = [...stats].sort(
    (a, b) =>
      new Date(b.date).getTime() - new Date(a.date).getTime()
  );

  const getCategoryInfo = (type: string) => {
    if (type === "l10_created" || type === "l10_exchange")
      return { label: t("personalStatsUi.category.l10Cards"), emoji: "🎴" };
    if (type.includes("giveaway"))
      return { label: t("personalStatsUi.category.events"), emoji: "🎁" };
    if (type.includes("card"))
      return { label: t("personalStatsUi.category.market"), emoji: "🛒" };
    if (type === "collection_completed")
      return { label: t("personalStatsUi.category.collections"), emoji: "🏆" };
    if (type === "deposit" || type === "withdrawal")
      return { label: t("personalStatsUi.category.finance"), emoji: "💰" };
    return { label: t("personalStatsUi.category.finance"), emoji: "💰" };
  };

  const outerClass = embedded
    ? "space-y-0 relative z-40"
    : "space-y-4 relative z-40";
  const tableWrapClass = embedded ? "" : "rounded-2xl p-4";
  const tableWrapStyle = embedded
    ? undefined
    : { backgroundColor: SURFACE_CARD };

  return (
    <div className={outerClass}>
      {sortedStats.length > 0 && (
        <div className={tableWrapClass} style={tableWrapStyle}>
          {/* Таблица */}
          <div
            className="overflow-x-auto overflow-y-auto rounded-xl scrollbar-hide max-h-[500px]"
            style={{
              backgroundColor: SURFACE_CARD,
              border: "2px solid rgba(0,0,0,0.12)",
              padding: "16px",
            }}
          >
            <table className="w-full min-w-[500px]">
              <thead>
                <tr className="border-b-2" style={{ borderColor: "rgba(0,0,0,0.12)" }}>
                  <th className="text-left py-3 px-2 text-xs font-black text-black/70">
                    {t("personalStatsUi.table.date")}
                  </th>
                  <th className="text-left py-3 px-2 text-xs font-black text-black/70">
                    {t("personalStatsUi.table.action")}
                  </th>
                  <th className="text-right py-3 px-2 text-xs font-black text-black/70">
                    {t("personalStatsUi.table.amount")}
                  </th>
                </tr>
              </thead>
              <tbody>
                {sortedStats.map((stat) => {
                  return (
                    <tr
                      key={stat.id}
                      className="border-b hover:bg-white/50 transition-colors"
                      style={{ borderColor: "rgba(147, 144, 165, 0.3)" }}
                    >
                      {/* Дата */}
                      <td className="py-3 px-2">
                        <div className="flex items-center gap-1 text-[10px] text-black/70 font-semibold whitespace-nowrap">
                          <Calendar className="w-3 h-3" />
                          {formatDate(stat.date)}
                        </div>
                      </td>

                      {/* Действие */}
                      <td className="py-3 px-2">
                        <div className="flex items-center gap-2">
                          <div
                            className="p-1.5 rounded-lg shrink-0 flex items-center justify-center overflow-hidden min-w-[2rem] min-h-[2rem]"
                            style={{ backgroundColor: "rgba(0,0,0,0.08)" }}
                          >
                            {(stat.type === "l10_created" ||
                              stat.type === "l10_exchange") &&
                            stat.giftLottieUrl ? (
                              <div className="w-5 h-5 flex items-center justify-center overflow-hidden">
                                <div className="scale-[0.5] origin-center shrink-0">
                                  <OptimizedLottie
                                    lottieUrl={stat.giftLottieUrl}
                                    className="!w-10 !h-10 pointer-events-none"
                                    loop
                                    autoplay
                                    lazy
                                    quality="low"
                                    fallback={getIcon(stat.type)}
                                  />
                                </div>
                              </div>
                            ) : (
                              getIcon(stat.type)
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-black text-black text-xs">
                              {getTypeLabel(stat.type)}
                            </p>
                            <p className="text-[10px] text-black/60 font-semibold truncate">
                              {stat.details}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* Сумма */}
                      <td className="py-3 px-2 text-right">
                        {stat.amount !== undefined ? (
                          <span
                            className="text-sm font-black whitespace-nowrap"
                            style={{
                              color:
                                stat.type === "deposit" ||
                                stat.type === "card_sold" ||
                                stat.type === "collection_completed"
                                  ? "#10b981"
                                  : "#ef4444",
                            }}
                          >
                            {stat.type === "withdrawal" ||
                            stat.type === "card_bought"
                              ? "-"
                              : "+"}
                            ${stat.amount.toFixed(2)}
                          </span>
                        ) : (
                          <span className="text-xs text-black/40">—</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {sortedStats.length === 0 && (
        <div
          className="rounded-2xl p-12 text-center border border-black/10"
          style={{ backgroundColor: SURFACE_CARD }}
        >
          <div className="text-6xl mb-4">📊</div>
          <p className="text-black/80 font-semibold">
            {t("personalStatsUi.emptyTitle")}
          </p>
          <p className="text-sm text-black/60 font-semibold mt-2">
            {t("personalStatsUi.emptyBody")}
          </p>
        </div>
      )}

      <style jsx>{`
        .scrollbar-hide::-webkit-scrollbar {
          display: none;
        }
        .scrollbar-hide {
          scrollbar-width: none;
          -ms-overflow-style: none;
        }
      `}</style>
    </div>
  );
}
