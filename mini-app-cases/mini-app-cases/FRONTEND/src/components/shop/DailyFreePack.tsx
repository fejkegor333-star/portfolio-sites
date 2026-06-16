import { Gift } from "lucide-react";
import { useI18n } from "@/i18n/I18nContext";

interface DailyFreePackProps {
  completedDays: number;
}

export function DailyFreePack({ completedDays }: DailyFreePackProps) {
  const { t } = useI18n();
  return (
    <div
      className="p-4 rounded-2xl mb-8 relative overflow-hidden"
      style={{
        backgroundColor: "var(--surface)",
        border: "2px solid var(--border)",
      }}
    >
      <div className="flex flex-col gap-5">
        <div className="flex items-center gap-2">
          <div
            className="p-2 rounded-xl"
            style={{
              background: "linear-gradient(135deg, #10b981 0%, #059669 100%)",
            }}
          >
            <Gift className="w-5 h-5 text-white" />
          </div>
          <h3 className="text-xl font-bold" style={{ color: "var(--text)" }}>
            {t("dailyFreePackUi.title")}
          </h3>
        </div>
        <p className="text-xs" style={{ color: "var(--text-secondary)" }}>
          {t("dailyFreePackUi.subtitle")}
        </p>
        <div className="flex items-center w-full justify-between">
          {Array.from({ length: 7 }).map((_, i) => (
            <div
              key={i}
              className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold transition-all duration-300"
              style={{
                backgroundColor:
                  i < completedDays ? "#10b981" : "var(--border)",
                color: i < completedDays ? "white" : "var(--text-secondary)",
                transform: i < completedDays ? "scale(1.1)" : "scale(1)",
                boxShadow:
                  i < completedDays
                    ? "0 4px 12px rgba(16, 185, 129, 0.3)"
                    : "none",
              }}
            >
              {i + 1}
            </div>
          ))}
        </div>
        <button
          className="w-full px-6 py-3 rounded-xl font-bold text-white transition-all duration-300 hover:scale-105 hover:shadow-lg"
          style={{
            background: "linear-gradient(135deg, #10b981 0%, #059669 100%)",
            boxShadow: "0 4px 12px rgba(16, 185, 129, 0.3)",
          }}
        >
          {t("dailyFreePackUi.claim")}
        </button>
      </div>
    </div>
  );
}
