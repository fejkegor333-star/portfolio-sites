import { create } from "zustand";
import { Gift } from "@/data/gifts";

interface ModalStore {
  isDepositModalOpen: boolean;
  depositingGift: Gift | null;
  /** Розыгрыш, в который вносится L10 (UUID с бэкенда) */
  depositingGiveawayId: string | null;
  /** Уже внесено L10 по этому розыгрышу (для подсказки в модалке) */
  depositingEntriesCount: number | null;
  openDepositModal: (
    gift: Gift,
    giveawayId: string,
    entriesCount?: number
  ) => void;
  closeDepositModal: () => void;

  isRulesModalOpen: boolean;
  openRulesModal: () => void;
  closeRulesModal: () => void;
}

export const useModalStore = create<ModalStore>((set) => ({
  isDepositModalOpen: false,
  depositingGift: null,
  depositingGiveawayId: null,
  depositingEntriesCount: null,
  openDepositModal: (gift: Gift, giveawayId: string, entriesCount?: number) =>
    set({
      isDepositModalOpen: true,
      depositingGift: gift,
      depositingGiveawayId: giveawayId,
      depositingEntriesCount:
        typeof entriesCount === "number" ? entriesCount : null,
    }),
  closeDepositModal: () =>
    set({
      isDepositModalOpen: false,
      depositingGift: null,
      depositingGiveawayId: null,
      depositingEntriesCount: null,
    }),

  isRulesModalOpen: false,
  openRulesModal: () => set({ isRulesModalOpen: true }),
  closeRulesModal: () => set({ isRulesModalOpen: false }),
}));
