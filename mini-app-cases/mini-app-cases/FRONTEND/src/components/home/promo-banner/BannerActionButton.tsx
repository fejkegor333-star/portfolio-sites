import { useI18n } from "@/i18n/I18nContext";

interface BannerActionButtonProps {
  onClick?: () => void;
}

export function BannerActionButton({ onClick }: BannerActionButtonProps) {
  const { t } = useI18n();
  return (
    <div className="flex items-center justify-center relative z-10">
      <button
        onClick={onClick}
        className="rounded-xl font-bold text-base transition-all duration-200 active:scale-95 whitespace-nowrap origin-center"
        style={{
          color: "#1a1a2e",
          transform: "rotate(-90deg)",
        }}
      >
        {t("promoBannerUi.events")}
      </button>
    </div>
  );
}
