"use client";

import { useEffect } from "react";
import { useDailyRewardsStore } from "@/store/dailyRewardsStore";

export function DailyRewardChecker() {
  const checkDailyReward = useDailyRewardsStore(
    (state) => state.checkDailyReward
  );

  useEffect(() => {
    // Check on mount (first visit of the day)
    const shouldShow = checkDailyReward();

    if (shouldShow) {
      console.log("Daily reward available! Modal should open.");
    }
  }, [checkDailyReward]);

  return null; // This component doesn't render anything
}
