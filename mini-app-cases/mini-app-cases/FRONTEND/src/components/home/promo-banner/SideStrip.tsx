import { LottieIcon } from "@/components/onboarding/LottieIcon";
import { BannerActionButton } from "./BannerActionButton";
import { useI18n } from "@/i18n/I18nContext";

interface SideStripProps {
  onClick?: () => void;
}

export function SideStrip({ onClick }: SideStripProps) {
  const { t } = useI18n();
  return (
    <div
      className="absolute right-0 top-0 w-20 h-full cursor-pointer z-20"
      onClick={onClick}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onClick?.();
        }
      }}
      role="button"
      tabIndex={0}
      aria-label={t("homePromoUi.goToEventsAria")}
      style={{
        background:
          "linear-gradient(180deg, #f7d250 0%, #f5c734 50%, #f9dd6c 100%)",
      }}
    >
      {/* Текст только в зоне над лягушкой — не по центру всей полосы */}
      <div className="pointer-events-none absolute inset-x-0 top-1 bottom-[5.75rem] z-10 flex items-center justify-center">
        <BannerActionButton />
      </div>

      {/* Pixelated pattern */}
      <div
        className="absolute inset-0 opacity-30 z-[1]"
        style={{
          backgroundImage: `
            linear-gradient(rgba(0,0,0,0.1) 1px, transparent 1px),
            linear-gradient(90deg, rgba(0,0,0,0.1) 1px, transparent 1px)
          `,
          backgroundSize: "4px 4px",
        }}
      />
      <div className="absolute bottom-3 left-1/2 z-[2] -translate-x-1/2">
        <LottieIcon
          size={48}
          animationUrl="https://cdn.changes.tg/gifts/models/Plush%20Pepe/lottie/Cozy%20Galaxy.json"
        />
      </div>
    </div>
  );
}
