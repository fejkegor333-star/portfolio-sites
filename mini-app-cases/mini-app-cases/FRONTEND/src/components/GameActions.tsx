"use client";

import { Play, BookOpen } from "lucide-react";
import { useI18n } from "@/i18n/I18nContext";

interface GameActionsProps {
  onStartGame: () => void;
  onHowToPlay: () => void;
}

export function GameActions({ onStartGame, onHowToPlay }: GameActionsProps) {
  const { t } = useI18n();
  return (
    <div className="space-y-3">
      <button
        onClick={onHowToPlay}
        className="w-full font-bold py-4 px-6 rounded-2xl transition-all active:scale-95 shadow-md hover:shadow-lg"
        style={{
          backgroundColor: "var(--surface)",
          color: "var(--text)",
          border: "2px solid var(--border)",
        }}
      >
        <span className="flex items-center justify-center gap-2">
          <BookOpen className="w-5 h-5" />
          {t("gameActionsUi.howToPlay")}
        </span>
      </button>
    </div>
  );
}
