"use client";

import { useI18n } from "@/i18n/I18nContext";

interface ScoreCardProps {
  score: number;
  bestScore: number;
}

export function ScoreCard({ score, bestScore }: ScoreCardProps) {
  const { t } = useI18n();
  return (
    <div className="grid grid-cols-2 gap-3">
      <div
        className="rounded-2xl p-5 text-center transition-all duration-300 shadow-lg hover:shadow-xl"
        style={{
          backgroundColor: "var(--surface)",
          border: "2px solid var(--border)",
        }}
      >
        <p
          className="text-xs font-bold mb-2 uppercase tracking-widest transition-colors"
          style={{ color: "var(--text-secondary)" }}
        >
          {t("scoreCardUi.score")}
        </p>
        <p
          className="text-4xl font-black transition-colors"
          style={{ color: "var(--text)" }}
        >
          {score}
        </p>
      </div>
      <div
        className="rounded-2xl p-5 text-center transition-all duration-300 shadow-lg hover:shadow-xl"
        style={{
          backgroundColor: "var(--surface)",
          border: "2px solid var(--border)",
        }}
      >
        <p
          className="text-xs font-bold mb-2 uppercase tracking-widest transition-colors"
          style={{ color: "var(--text-secondary)" }}
        >
          {t("scoreCardUi.best")}
        </p>
        <p
          className="text-4xl font-black transition-colors"
          style={{ color: "var(--color-accent)" }}
        >
          {bestScore}
        </p>
      </div>
    </div>
  );
}
