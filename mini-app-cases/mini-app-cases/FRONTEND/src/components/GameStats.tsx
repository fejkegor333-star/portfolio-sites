"use client";

import { Trophy, Star } from "lucide-react";
import { useI18n } from "@/i18n/I18nContext";

interface GameStatsProps {
  level: number;
  giftsCollected: number;
  totalGifts: number;
}

export function GameStats({
  level,
  giftsCollected,
  totalGifts,
}: GameStatsProps) {
  const { t } = useI18n();
  return (
    <div
      className="flex items-center justify-center gap-6 py-4 px-4 rounded-2xl transition-colors shadow-md"
      style={{
        backgroundColor: "var(--surface)",
        border: "2px solid var(--border)",
      }}
    >
      <div className="flex items-center gap-3">
        <div
          className="p-2 rounded-xl"
          style={{
            background: "linear-gradient(135deg, #fbbf24 0%, #f59e0b 100%)",
          }}
        >
          <Trophy className="w-5 h-5 text-white" />
        </div>
        <div className="text-left">
          <p
            className="text-xs font-medium transition-colors uppercase tracking-wider"
            style={{ color: "var(--text-secondary)" }}
          >
            {t("gameStatsUi.level")}
          </p>
          <p
            className="text-lg font-black transition-colors"
            style={{ color: "var(--text)" }}
          >
            {level}
          </p>
        </div>
      </div>
      <div className="w-px h-10" style={{ backgroundColor: "var(--border)" }} />
      <div className="flex items-center gap-3">
        <div
          className="p-2 rounded-xl"
          style={{
            background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
          }}
        >
          <Star className="w-5 h-5 text-white" />
        </div>
        <div className="text-left">
          <p
            className="text-xs font-medium transition-colors uppercase tracking-wider"
            style={{ color: "var(--text-secondary)" }}
          >
            {t("gameStatsUi.gifts")}
          </p>
          <p
            className="text-lg font-black transition-colors"
            style={{ color: "var(--text)" }}
          >
            {giftsCollected} / {totalGifts}
          </p>
        </div>
      </div>
    </div>
  );
}
