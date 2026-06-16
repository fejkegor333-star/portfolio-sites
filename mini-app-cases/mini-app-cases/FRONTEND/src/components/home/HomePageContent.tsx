"use client";

import { HallOfFamePreview } from "./HallOfFamePreview";
import { GlobalStats } from "./GlobalStats";
import { PromoBanner } from "./PromoBanner";

interface HomePageContentProps {
  onNavigateToGiveaways: () => void;
  onNavigateToHallOfFame: () => void;
}

export function HomePageContent({
  onNavigateToGiveaways,
  onNavigateToHallOfFame,
}: HomePageContentProps) {
  return (
    <div className="relative z-20 mx-auto w-full max-w-4xl pb-32 sm:pb-28 md:pb-32">
      <div className="relative mb-4 sm:mb-6 md:mb-8 -mx-4 sm:-mx-6">
        <PromoBanner onNavigateToGiveaways={onNavigateToGiveaways} />
      </div>
      <div className="px-4 sm:px-6 space-y-4 sm:space-y-5 md:space-y-6">
        <HallOfFamePreview onNavigateToHallOfFame={onNavigateToHallOfFame} />
        <GlobalStats />
      </div>
    </div>
  );
}
