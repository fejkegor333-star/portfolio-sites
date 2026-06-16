"use client";

import { useEffect } from "react";
import { useCollectionStore } from "@/store/collectionStore";

export function MonthlyResetChecker() {
  const checkMonthlyReset = useCollectionStore(
    (state) => state.checkMonthlyReset
  );

  useEffect(() => {
    // Check on mount
    const didReset = checkMonthlyReset();

    if (didReset) {
      console.log("Monthly collection reset occurred!");
      // TODO: Show notification to user about reset
      // TODO: Calculate and award monthly rewards
    }

    // Check every hour for the reset
    const interval = setInterval(() => {
      const didReset = checkMonthlyReset();
      if (didReset) {
        console.log("Monthly collection reset occurred!");
        // TODO: Show notification to user about reset
        // TODO: Calculate and award monthly rewards
      }
    }, 60 * 60 * 1000); // Check every hour

    return () => clearInterval(interval);
  }, [checkMonthlyReset]);

  return null;
}
