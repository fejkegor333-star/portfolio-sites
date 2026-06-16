"use client";

import { Target, Trophy } from "lucide-react";
import { useI18n } from "@/i18n/I18nContext";

interface ActionCard {
  id: string;
  title: string;
  description: string;
  gradient: string;
  icon: React.ReactNode;
  onClick: () => void;
}

interface ActionCardsProps {
  onNavigateToGiveaways: () => void;
  onNavigateToHallOfFame: () => void;
}

export function ActionCards({
  onNavigateToGiveaways,
  onNavigateToHallOfFame,
}: ActionCardsProps) {
  const { t } = useI18n();
  const cards: ActionCard[] = [
    {
      id: "giveaways",
      title: t("homeActionsUi.giveawaysTitle"),
      description: t("homeActionsUi.giveawaysBody"),
      gradient: "#F7D250",
      icon: <Target className="w-8 h-8 mb-3 opacity-80" />,
      onClick: onNavigateToGiveaways,
    },
    {
      id: "hall-of-fame",
      title: t("homeActionsUi.hofTitle"),
      description: t("homeActionsUi.hofBody"),
      gradient: "#F7D250",
      icon: <Trophy className="w-8 h-8 mb-3 opacity-80" />,
      onClick: onNavigateToHallOfFame,
    },
  ];

  return (
    <div className="relative z-30 grid grid-cols-1 gap-4 max-w-md mx-auto">
      {cards.map((card) => (
        <div
          key={card.id}
          className="relative z-40 rounded-2xl p-6 text-white cursor-pointer transition-all duration-300 hover:scale-105 hover:shadow-2xl"
          style={{
            backgroundColor: card.gradient,
            boxShadow: "0 8px 32px rgba(247, 210, 80, 0.3)",
          }}
          onClick={card.onClick}
        >
          <div className="flex flex-col items-start">
            {card.icon}
            <h2 className="text-xl font-bold mb-2">{card.title}</h2>
            <p className="text-sm opacity-90 leading-relaxed">
              {card.description}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}
