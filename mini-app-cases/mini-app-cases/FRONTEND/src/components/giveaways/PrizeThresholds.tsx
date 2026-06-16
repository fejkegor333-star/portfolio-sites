import React from "react";
import { useI18n } from "@/i18n/I18nContext";

interface PrizeThresholdsProps {
  thresholds: { entries: number; prizes: number }[];
  currentEntries: number;
}

export function PrizeThresholds({
  thresholds,
  currentEntries,
}: PrizeThresholdsProps) {
  const { t } = useI18n();
  const getNextThreshold = () => {
    return thresholds.find((t) => t.entries > currentEntries);
  };

  const getCurrentPrizes = () => {
    let prizes = 0;
    for (const threshold of thresholds) {
      if (currentEntries >= threshold.entries) {
        prizes = threshold.prizes;
      }
    }
    return prizes;
  };

  const nextThreshold = getNextThreshold();
  const currentPrizes = getCurrentPrizes();

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h4 className="text-base font-black text-black flex items-center gap-2">
          <span className="text-2xl">🏆</span>
          {t("prizeThresholdsUi.title")}
        </h4>
        <div
          className="px-4 py-2 rounded-full"
          style={{ backgroundColor: "#F7D250" }}
        >
          <span className="text-xl font-black text-black">
            {t("prizeThresholdsUi.prizesCount")
              .replace("{count}", String(currentPrizes))}
          </span>
        </div>
      </div>

      {nextThreshold && (
        <div className="space-y-3">
          <div className="flex justify-between text-sm">
            <span className="text-black font-bold">
              {t("prizeThresholdsUi.depositedL10").replace(
                "{count}",
                String(currentEntries)
              )}
            </span>
            <span className="text-black/70 font-semibold">
              {t("prizeThresholdsUi.nextThreshold")
                .replace("{count}", String(nextThreshold.entries))}
            </span>
          </div>
          <div className="relative h-3 bg-black/10 rounded-full overflow-hidden">
            <div
              className="absolute inset-0 transition-all duration-500 rounded-full"
              style={{
                backgroundColor: "#F7D250",
                width: `${Math.min(
                  (currentEntries / nextThreshold.entries) * 100,
                  100
                )}%`,
              }}
            >
              <div className="absolute inset-0 bg-white/20 animate-pulse"></div>
            </div>
          </div>
          <div className="flex items-center gap-2 p-3 bg-black/10 rounded-xl">
            <span className="text-xl">🎯</span>
            <p className="text-sm font-bold text-black">
              {t("prizeThresholdsUi.needMoreLine")
                .replace(
                  "{need}",
                  String(nextThreshold.entries - currentEntries)
                )
                .replace("{target}", String(nextThreshold.entries))
                .replace("{prizes}", String(nextThreshold.prizes))}
            </p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-5 gap-2 pt-2">
        {thresholds.slice(0, 10).map((threshold) => {
          const isUnlocked = currentEntries >= threshold.entries;
          const isCurrent =
            isUnlocked &&
            (!nextThreshold || threshold.entries < nextThreshold.entries);

          return (
            <div
              key={threshold.entries}
              className={`
                relative p-3 rounded-xl text-center transition-all transform
                ${isUnlocked ? "opacity-100" : "opacity-40"}
                ${isCurrent ? "scale-110 shadow-lg" : ""}
                ${isUnlocked && !isCurrent ? "hover:scale-105" : ""}
              `}
              style={{
                backgroundColor: isUnlocked ? "#F7D250" : "rgba(0, 0, 0, 0.1)",
                border: isCurrent
                  ? "2px solid #F7D250"
                  : "2px solid transparent",
              }}
            >
              {isUnlocked && (
                <div
                  className="absolute -top-2 -right-2 w-6 h-6 rounded-full flex items-center justify-center text-white text-xs font-bold shadow-lg"
                  style={{ backgroundColor: "#10b981" }}
                >
                  ✓
                </div>
              )}
              <div className="text-base font-black text-black">
                {threshold.prizes}
              </div>
              <div className="text-[9px] text-black/70 font-bold">
                {threshold.entries} L10
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
