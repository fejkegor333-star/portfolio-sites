import { LucideIcon } from "lucide-react";
import { useI18n } from "@/i18n/I18nContext";

interface PremiumPackCardProps {
  name: string;
  price: number;
  cards: number;
  icon: LucideIcon;
  gradient: string;
  description: string;
}

export function PremiumPackCard({
  name,
  price,
  cards,
  icon: Icon,
  gradient,
  description,
}: PremiumPackCardProps) {
  const { t } = useI18n();
  return (
    <div
      className="rounded-2xl p-6 shadow-lg transition-all duration-300 hover:scale-105"
      style={{
        background: gradient,
      }}
    >
      <Icon className="w-12 h-12 text-white mb-4" />
      <h3 className="text-xl font-bold text-white mb-2">{name}</h3>
      <p className="text-white/80 text-sm mb-4">{description}</p>
      <div className="flex items-end justify-between">
        <div>
          <p className="text-white/80 text-xs">
            {cards} {t("common.cards")}
          </p>
          <p className="text-white text-2xl font-bold">${price}</p>
        </div>
        <button className="px-6 py-2 bg-white/20 hover:bg-white/30 backdrop-blur-sm rounded-xl text-white font-semibold transition-all duration-300">
          {t("common.buy")}
        </button>
      </div>
    </div>
  );
}
