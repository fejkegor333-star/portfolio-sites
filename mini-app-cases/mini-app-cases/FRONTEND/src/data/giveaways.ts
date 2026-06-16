import { Gift } from "./gifts";

export interface GiveawayEntry {
  id: string;
  userId: string;
  userName: string;
  userAvatar?: string;
  entryDate: Date;
}

/** Пороги: внесено L10 по подарку → число призов (ТЗ, как `prizeCountFromEntries` на бэкенде) */
export const PRIZE_THRESHOLDS: { entries: number; prizes: number }[] = [
  { entries: 30, prizes: 1 },
  { entries: 60, prizes: 2 },
  { entries: 90, prizes: 3 },
  { entries: 120, prizes: 4 },
  { entries: 150, prizes: 5 },
  { entries: 180, prizes: 6 },
  { entries: 210, prizes: 7 },
  { entries: 240, prizes: 8 },
  { entries: 270, prizes: 9 },
  { entries: 300, prizes: 10 },
];

export interface Giveaway {
  id: string;
  gift: Gift;
  month: string; // "2024-01"
  entries: GiveawayEntry[];
  winners: {
    userId: string;
    userName: string;
    prizeChoice: "gift" | "compensation" | null;
    selectionDeadline: Date | null;
  }[];
  status: "active" | "calculating" | "completed";
  prizeThresholds: {
    entries: number;
    prizes: number;
  }[];
}

// Mock data for current month
export const MOCK_GIVEAWAYS: Giveaway[] = [
  {
    id: "giveaway-2024-01-sharp-tongue",
    gift: {
      id: "sharp-tongue",
      name: "Sharp Tongue",
      rarity: "common",
      emoji: "👅",
      color: "#10b981",
      lottieUrl: "https://nft.fragment.com/gift/SharpTongue-1.lottie.json",
      price: 1.7,
    },
    month: "2024-01",
    entries: [
      {
        id: "entry-1",
        userId: "user-1",
        userName: "Alex",
        entryDate: new Date("2024-01-15"),
      },
      {
        id: "entry-2",
        userId: "user-2",
        userName: "Maria",
        entryDate: new Date("2024-01-16"),
      },
    ],
    winners: [],
    status: "active",
    prizeThresholds: PRIZE_THRESHOLDS,
  },
];
