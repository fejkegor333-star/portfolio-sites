import { Users } from "lucide-react";
import { useI18n } from "@/i18n/I18nContext";

interface ReferralCardProps {
  referralsCount: number;
  onShareLink: () => void;
}

export function ReferralCard({
  referralsCount,
  onShareLink,
}: ReferralCardProps) {
  const { t } = useI18n();
  return (
    <div
      className="p-6 rounded-2xl mb-6"
      style={{
        backgroundColor: "var(--surface)",
        border: "2px solid var(--border)",
      }}
    >
      <div className="flex items-center gap-3 mb-4">
        <Users className="w-6 h-6" style={{ color: "#10b981" }} />
        <h2 className="text-xl font-bold" style={{ color: "var(--text)" }}>
          {t("referralCardUi.title")}
        </h2>
      </div>

      <div className="mb-4">
        <p style={{ color: "var(--text-secondary)" }} className="text-sm mb-2">
          {t("referralCardUi.invitedLine").replace(
            "{count}",
            String(referralsCount)
          )}
        </p>
        <div className="flex gap-2 text-xs mb-3">
          <span
            className="px-3 py-1 rounded-full"
            style={{ backgroundColor: "#10b98120", color: "#10b981" }}
          >
            {t("referralCardUi.level1")}
          </span>
          <span
            className="px-3 py-1 rounded-full"
            style={{ backgroundColor: "#3b82f620", color: "#3b82f6" }}
          >
            {t("referralCardUi.level2")}
          </span>
        </div>
      </div>

      <button
        onClick={onShareLink}
        className="w-full py-3 rounded-xl font-semibold text-white transition-all duration-300 hover:scale-[1.02]"
        style={{
          background: "linear-gradient(135deg, #10b981 0%, #059669 100%)",
        }}
      >
        {t("shareModalUi.title")}
      </button>
    </div>
  );
}
