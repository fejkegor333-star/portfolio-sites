import { create } from "zustand";
import { persist } from "zustand/middleware";

interface MonthlyHistory {
  month: string; // YYYY-MM format
  collections: {
    giftId: string;
    giftName: string;
    level: number;
    completedAt: string;
  }[];
  rewards: {
    type: string;
    amount: number;
    claimedAt: string;
  }[];
}

interface CollectionState {
  currentMonth: string;
  history: MonthlyHistory[];
  lastResetCheck: string | null;
  nextResetDate: string | null;

  // Actions
  checkMonthlyReset: () => boolean; // Returns true if reset occurred
  addToHistory: (month: string, data: MonthlyHistory) => void;
  getCurrentMonthHistory: () => MonthlyHistory | undefined;
  calculateNextReset: () => string;
}

const getYearMonth = (date: Date = new Date()): string => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  return `${year}-${month}`;
};

const getNextResetDate = (): string => {
  const now = new Date();
  const nextMonth = new Date(now.getFullYear(), now.getMonth() + 1, 1, 0, 1); // 1st day, 00:01
  return nextMonth.toISOString();
};

export const useCollectionStore = create<CollectionState>()(
  persist(
    (set, get) => ({
      currentMonth: getYearMonth(),
      history: [],
      lastResetCheck: null,
      nextResetDate: getNextResetDate(),

      checkMonthlyReset: () => {
        const now = new Date();
        const currentMonth = getYearMonth(now);
        const storedMonth = get().currentMonth;

        // Check if it's the 1st of the month at 00:01 or later
        const isFirstOfMonth = now.getDate() === 1 && now.getHours() >= 0;

        // If month changed and we haven't reset yet
        if (currentMonth !== storedMonth && isFirstOfMonth) {
          console.log("Monthly reset triggered!");

          // Save current month's data to history before reset
          // (This would be done with actual collection data in real implementation)

          set({
            currentMonth,
            lastResetCheck: now.toISOString(),
            nextResetDate: getNextResetDate(),
          });

          return true;
        }

        // Update next reset date if needed
        const storedNextReset = get().nextResetDate;
        if (!storedNextReset || new Date(storedNextReset) < now) {
          set({ nextResetDate: getNextResetDate() });
        }

        return false;
      },

      addToHistory: (month, data) => {
        set((state) => ({
          history: [...state.history, data],
        }));
      },

      getCurrentMonthHistory: () => {
        const currentMonth = get().currentMonth;
        return get().history.find((h) => h.month === currentMonth);
      },

      calculateNextReset: () => {
        return getNextResetDate();
      },
    }),
    {
      name: "collection-storage",
    }
  )
);
