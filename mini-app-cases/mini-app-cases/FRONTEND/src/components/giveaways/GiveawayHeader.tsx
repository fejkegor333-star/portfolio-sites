import React from "react";
import { Gift } from "@/data/gifts";
import { useI18n } from "@/i18n/I18nContext";

interface GiveawayHeaderProps {
  gift: Gift;
  entriesCount: number;
  month: string;
}

export function GiveawayHeader({
  gift,
  entriesCount,
  month,
}: GiveawayHeaderProps) {
  const { t, language } = useI18n();
  const formatMonth = (monthStr: string) => {
    const [year, month] = monthStr.split("-");
    const date = new Date(parseInt(year), parseInt(month) - 1);
    return date.toLocaleDateString(language, { month: "long", year: "numeric" });
  };

  return (
    <div className="flex items-center gap-3 p-4 bg-(--surface) rounded-xl border border-(--border)">
      <div className="text-4xl">{gift.emoji}</div>
      <div className="flex-1">
        <h3 className="text-lg font-bold text-(--text)">{gift.name}</h3>
        <p className="text-sm text-(--text-secondary)">
          {t("giveawayHeaderUi.monthlyGiveaway")
            .replace("{month}", formatMonth(month))}
        </p>
      </div>
      <div className="text-right">
        <div className="text-2xl font-bold text-(--text)">{entriesCount}</div>
        <p className="text-xs text-(--text-secondary)">{t("giveawayHeaderUi.entries")}</p>
      </div>
    </div>
  );
}
