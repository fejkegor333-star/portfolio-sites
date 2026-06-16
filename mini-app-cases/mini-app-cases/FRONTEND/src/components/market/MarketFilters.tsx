import { useI18n } from "@/i18n/I18nContext";

interface MarketFiltersProps {
  activeFilter: string;
  onFilterChange: (filter: string) => void;
}

const FILTERS = [
  { id: "packs", labelKey: "marketFiltersUi.packs" },
  { id: "all", labelKey: "marketFiltersUi.all" },
  { id: "common", labelKey: "rarity.common" },
  { id: "rare", labelKey: "rarity.rare" },
  { id: "epic", labelKey: "rarity.epic" },
  { id: "legendary", labelKey: "rarity.legendary" },
  { id: "mythic", labelKey: "rarity.mythic" },
];

export function MarketFilters({
  activeFilter,
  onFilterChange,
}: MarketFiltersProps) {
  const { t } = useI18n();
  return (
    <div className="flex gap-2 mb-6 overflow-x-auto pb-2 scrollbar-hide">
      {FILTERS.map((filter) => (
        <button
          key={filter.id}
          onClick={() => onFilterChange(filter.id)}
          className="px-4 py-2 rounded-xl text-sm font-semibold transition-all duration-300 whitespace-nowrap"
          style={{
            backgroundColor:
              activeFilter === filter.id ? "#667eea" : "var(--surface)",
            color: activeFilter === filter.id ? "white" : "var(--text)",
            border: `2px solid ${
              activeFilter === filter.id ? "#667eea" : "var(--border)"
            }`,
          }}
        >
          {t(filter.labelKey)}
        </button>
      ))}
      <style jsx>{`
        .scrollbar-hide::-webkit-scrollbar {
          display: none;
        }
        .scrollbar-hide {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
      `}</style>
    </div>
  );
}
