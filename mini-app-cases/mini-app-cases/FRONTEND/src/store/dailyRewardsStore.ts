import { create } from "zustand";
import { persist } from "zustand/middleware";

interface DailyReward {
  day: number;
  claimed: boolean;
  reward: {
    /** Дни 1–6: ежедневный пак; день 7: усиленный (больше карт, тот же пул редкостей L0) */
    type: "pack" | "enhanced-pack";
    /** число паков (всегда 1) */
    amount: number;
    /** карт в паке: 10 или 15 (у старых записей в persist может не быть) */
    cardCount?: number;
  };
}

interface DailyRewardsState {
  lastCheckIn: string | null; // ISO date string
  currentStreak: number;
  rewards: DailyReward[];
  isDailyModalOpen: boolean;
  /** При смене аккаунта Telegram — сбрасываем локальный прогресс */
  boundTelegramUserId: string | null;
  /** persist гидратирован (чтобы не перезатереть open/close после checkDailyReward) */
  hasHydrated: boolean;

  // Actions
  checkDailyReward: () => boolean; // Returns true if should show modal
  /** Вызвать после Splash: если другой tg user — чистое состояние наград */
  ensureForTelegramUser: (telegramUserId: number | undefined) => void;
  claimReward: (day: number) => void;
  resetStreak: () => void;
  openDailyModal: () => void;
  closeDailyModal: () => void;
  setHasHydrated: (v: boolean) => void;
  /** Страховка: если награда за сегодня не получена — открыть модалку */
  openIfUnclaimedToday: () => void;
}

const createInitialRewards = (): DailyReward[] => [
  { day: 1, claimed: false, reward: { type: "pack", amount: 1, cardCount: 10 } },
  { day: 2, claimed: false, reward: { type: "pack", amount: 1, cardCount: 10 } },
  { day: 3, claimed: false, reward: { type: "pack", amount: 1, cardCount: 10 } },
  { day: 4, claimed: false, reward: { type: "pack", amount: 1, cardCount: 10 } },
  { day: 5, claimed: false, reward: { type: "pack", amount: 1, cardCount: 10 } },
  { day: 6, claimed: false, reward: { type: "pack", amount: 1, cardCount: 10 } },
  {
    day: 7,
    claimed: false,
    reward: { type: "enhanced-pack", amount: 1, cardCount: 15 },
  },
];

export const useDailyRewardsStore = create<DailyRewardsState>()(
  persist(
    (set, get) => ({
      lastCheckIn: null,
      currentStreak: 0,
      rewards: createInitialRewards(),
      isDailyModalOpen: false,
      boundTelegramUserId: null,
      hasHydrated: false,

      setHasHydrated: (v) => set({ hasHydrated: v }),

      ensureForTelegramUser: (telegramUserId) => {
        const id =
          telegramUserId != null && Number.isFinite(telegramUserId)
            ? String(telegramUserId)
            : null;
        if (id == null) return;
        const prev = get().boundTelegramUserId;
        if (prev != null && prev !== id) {
          set({
            boundTelegramUserId: id,
            lastCheckIn: null,
            currentStreak: 0,
            rewards: createInitialRewards(),
            isDailyModalOpen: false,
          });
          return;
        }
        if (prev == null) {
          // Старые persist-версии могли не иметь boundTelegramUserId и хранить состояние другого аккаунта.
          // Поэтому при первом биндинге к telegram user всегда начинаем с чистого состояния.
          set({
            boundTelegramUserId: id,
            lastCheckIn: null,
            currentStreak: 0,
            rewards: createInitialRewards(),
            isDailyModalOpen: false,
          });
        }
      },

      checkDailyReward: () => {
        const { lastCheckIn, currentStreak } = get();
        const now = new Date();
        const today = now.toISOString().split("T")[0]; // YYYY-MM-DD

        // First time user or new day
        if (!lastCheckIn || lastCheckIn !== today) {
          const shouldShowModal = true;

          // Первый заход: всегда чистая сетка наград (старый persist мог оставить claimed: true)
          if (!lastCheckIn) {
            set({
              lastCheckIn: today,
              currentStreak: 1,
              rewards: createInitialRewards(),
              isDailyModalOpen: shouldShowModal,
            });
            return shouldShowModal;
          }

          const lastDate = new Date(`${lastCheckIn}T12:00:00.000Z`);
          const diffTime = now.getTime() - lastDate.getTime();
          const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24));

          if (diffDays === 1) {
            const newStreak = currentStreak >= 7 ? 1 : currentStreak + 1;
            // Новый 7-дневный цикл после 7-го дня — сбрасываем флаги наград
            const freshRewards =
              newStreak === 1 ? createInitialRewards() : get().rewards;
            set({
              lastCheckIn: today,
              currentStreak: newStreak,
              rewards: freshRewards,
              isDailyModalOpen: shouldShowModal,
            });
          } else if (diffDays > 1 || diffDays < 0) {
            // Пропуск дней или сбой даты — новая серия с чистой сеткой
            set({
              lastCheckIn: today,
              currentStreak: 1,
              rewards: createInitialRewards(),
              isDailyModalOpen: shouldShowModal,
            });
          } else {
            // diffDays === 0 при lastCheckIn !== today не должно случаться; на всякий случай только дата
            set({
              lastCheckIn: today,
              isDailyModalOpen: shouldShowModal,
            });
          }

          return shouldShowModal;
        }

        return false;
      },

      claimReward: (day: number) => {
        set((state) => ({
          rewards: state.rewards.map((r) =>
            r.day === day ? { ...r, claimed: true } : r
          ),
        }));
      },

      resetStreak: () => {
        set({
          currentStreak: 0,
          lastCheckIn: null,
          rewards: createInitialRewards(),
        });
      },

      openDailyModal: () => set({ isDailyModalOpen: true }),
      closeDailyModal: () => set({ isDailyModalOpen: false }),

      openIfUnclaimedToday: () => {
        const { currentStreak, rewards, isDailyModalOpen } = get();
        if (isDailyModalOpen) return;
        const streakDay = Math.max(1, currentStreak);
        const currentReward = rewards.find((r) => r.day === streakDay);
        if (!currentReward) return;
        if (currentReward.claimed) return;
        set({ isDailyModalOpen: true });
      },
    }),
    {
      name: "daily-rewards-storage",
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    }
  )
);
