"use client";

import {
  BannerBackground,
  BannerHeader,
  BannerActionButton,
  PrizeCardsGrid,
  SideStrip,
  useLottieLoader,
} from "./promo-banner";
import { useI18n } from "@/i18n/I18nContext";

interface PromoBannerProps {
  onNavigateToGiveaways: () => void;
}

export function PromoBanner({ onNavigateToGiveaways }: PromoBannerProps) {
  const { t } = useI18n();
  const { lottieData1, lottieData2, lottieData3 } = useLottieLoader();

  return (
    <div
      className="relative cursor-pointer rounded-2xl mt-4 transition-all duration-300 hover:scale-[1.02] overflow-hidden"
      style={{
        width: "clamp(320px, 91vw, 100%)",
        height: "clamp(160px, 180px, 200px)",
        marginLeft: "50%",
        transform: "translateX(-50%)",
        maxWidth: "91vw",
      }}
    >
      <BannerBackground />
      <div className="relative z-10 h-full flex flex-col justify-between px-5 py-4">
        {/* Top Row - Text and Action */}
        <div className="flex items-start justify-between">
          <BannerHeader
            title={t("homePromoUi.title")}
            subtitle={t("homePromoUi.subtitle")}
          />
        </div>
        <div className="flex items-end justify-between">
          <PrizeCardsGrid
            lottieData1={lottieData1}
            lottieData2={lottieData2}
            lottieData3={lottieData3}
          />
        </div>
      </div>
      <SideStrip onClick={onNavigateToGiveaways} />
    </div>
  );
}
