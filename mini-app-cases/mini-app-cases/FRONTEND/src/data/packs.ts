import { CardRarity, CardLevel } from "./cardPrices";

export interface PackCard {
  level: CardLevel;
  rarity: CardRarity;
  count: number;
}

export interface Pack {
  id: string;
  nameKey: string;
  price: number;
  cards: PackCard[];
  totalCards: number;
  isFree: boolean;
  descriptionKey: string;
}

// Бесплатные паки (только L0, нельзя продавать)
export const FREE_PACKS = {
  daily: {
    id: "free-daily",
    nameKey: "packsUi.free.dailyName",
    price: 0,
    cards: [
      { level: "L0" as CardLevel, rarity: "common" as CardRarity, count: 7 },
      { level: "L0" as CardLevel, rarity: "rare" as CardRarity, count: 2 },
      { level: "L0" as CardLevel, rarity: "epic" as CardRarity, count: 1 },
    ],
    totalCards: 10,
    isFree: true,
    descriptionKey: "packsUi.free.dailyDesc",
  },
  weekly: {
    id: "free-weekly",
    nameKey: "packsUi.free.weeklyName",
    price: 0,
    cards: [
      { level: "L0" as CardLevel, rarity: "common" as CardRarity, count: 9 },
      { level: "L0" as CardLevel, rarity: "rare" as CardRarity, count: 4 },
      { level: "L0" as CardLevel, rarity: "epic" as CardRarity, count: 2 },
    ],
    totalCards: 15,
    isFree: true,
    descriptionKey: "packsUi.free.weeklyDesc",
  },
};

// Платные паки (L1 карты, можно продавать)
export const PREMIUM_PACKS: Pack[] = [
  {
    id: "common-pack",
    nameKey: "packsUi.premium.commonName",
    price: 0.7,
    cards: [
      { level: "L1", rarity: "common", count: 10 },
      { level: "L1", rarity: "rare", count: 5 },
    ],
    totalCards: 15,
    isFree: false,
    descriptionKey: "packsUi.premium.commonDesc",
  },
  {
    id: "rare-pack",
    nameKey: "packsUi.premium.rareName",
    price: 1.4,
    cards: [
      { level: "L1", rarity: "rare", count: 12 },
      { level: "L1", rarity: "epic", count: 3 },
    ],
    totalCards: 15,
    isFree: false,
    descriptionKey: "packsUi.premium.rareDesc",
  },
  {
    id: "epic-pack",
    nameKey: "packsUi.premium.epicName",
    price: 4.0,
    cards: [
      { level: "L1", rarity: "epic", count: 13 },
      { level: "L1", rarity: "legendary", count: 2 },
    ],
    totalCards: 15,
    isFree: false,
    descriptionKey: "packsUi.premium.epicDesc",
  },
  {
    id: "legendary-pack",
    nameKey: "packsUi.premium.legendaryName",
    price: 13.0,
    cards: [
      { level: "L1", rarity: "legendary", count: 14 },
      { level: "L1", rarity: "mythic", count: 1 },
    ],
    totalCards: 15,
    isFree: false,
    descriptionKey: "packsUi.premium.legendaryDesc",
  },
];

// Цвета для редкостей
export const RARITY_COLORS = {
  common: "#10b981",
  rare: "#3b82f6",
  epic: "#8b5cf6",
  legendary: "#f59e0b",
  mythic: "#ef4444",
};

// Названия редкостей
export const RARITY_NAMES = {
  common: "rarity.common",
  rare: "rarity.rare",
  epic: "rarity.epic",
  legendary: "rarity.legendary",
  mythic: "rarity.mythic",
} as const;

// Конверсия для крафта
export const CRAFT_CONVERSION = {
  L0_TO_L1: 2, // 2× L0 → 1× L1
};
