import React from "react";
import { GiveawayEntry } from "@/data/giveaways";
import { Users } from "lucide-react";
import { useI18n } from "@/i18n/I18nContext";

interface EntriesListProps {
  entries: GiveawayEntry[];
}

export function EntriesList({ entries }: EntriesListProps) {
  const { t, language } = useI18n();
  if (entries.length === 0) {
    return (
      <div className="p-8 text-center">
        <Users className="w-12 h-12 mx-auto mb-3 text-black/50" />
        <p className="text-sm text-black/70 font-bold">
          {t("entriesListUi.emptyTitle")}
        </p>
        <p className="text-xs text-black/60 mt-1 font-semibold">
          {t("entriesListUi.emptyBody")}
        </p>
      </div>
    );
  }

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString(language, {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className="space-y-2">
      <h4 className="text-sm font-black text-black px-4 py-4">
        {t("entriesListUi.title")
          .replace("{count}", String(entries.length))}
      </h4>
      <div className="space-y-2 max-h-64 pb-4 overflow-y-auto">
        {entries
          .slice()
          .reverse()
          .map((entry, index) => (
            <div
              key={entry.id}
              className="flex items-center gap-3 p-3 rounded-lg mx-2 transition-all duration-200 hover:scale-[1.02]"
              style={{ backgroundColor: "rgba(0, 0, 0, 0.1)" }}
            >
              <div
                className="w-10 h-10 rounded-full flex items-center justify-center text-lg font-black text-black"
                style={{ backgroundColor: "#F7D250" }}
              >
                {entry.userName.charAt(0).toUpperCase()}
              </div>
              <div className="flex-1">
                <p className="text-sm font-bold text-black">{entry.userName}</p>
                <p className="text-xs text-black/70 font-semibold">
                  {formatDate(entry.entryDate)}
                </p>
              </div>
              <div className="text-xs font-mono text-black/60 font-bold">
                #{entries.length - index}
              </div>
            </div>
          ))}
      </div>
    </div>
  );
}
