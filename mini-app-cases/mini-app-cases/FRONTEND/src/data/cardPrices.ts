// Таблица цен карт L1-L10
export const CARD_PRICES = {
  L0: { common: 0, rare: 0, epic: 0, legendary: 0, mythic: 0 }, // L0 нельзя продавать
  L1: {
    common: 0.034,
    rare: 0.066,
    epic: 0.194,
    legendary: 0.709,
    mythic: 3.127,
  },
  L2: {
    common: 0.068,
    rare: 0.132,
    epic: 0.388,
    legendary: 1.418,
    mythic: 6.254,
  },
  L3: {
    common: 0.136,
    rare: 0.264,
    epic: 0.776,
    legendary: 2.836,
    mythic: 12.508,
  },
  L4: {
    common: 0.272,
    rare: 0.528,
    epic: 1.552,
    legendary: 5.672,
    mythic: 25.016,
  },
  L5: {
    common: 0.544,
    rare: 1.056,
    epic: 3.104,
    legendary: 11.344,
    mythic: 50.032,
  },
  L6: {
    common: 1.088,
    rare: 2.112,
    epic: 6.208,
    legendary: 22.688,
    mythic: 100.064,
  },
  L7: {
    common: 2.176,
    rare: 4.224,
    epic: 12.416,
    legendary: 45.376,
    mythic: 200.128,
  },
  L8: {
    common: 4.352,
    rare: 8.448,
    epic: 24.832,
    legendary: 90.752,
    mythic: 400.256,
  },
  L9: {
    common: 8.704,
    rare: 16.896,
    epic: 49.664,
    legendary: 181.504,
    mythic: 800.512,
  },
  L10: {
    common: 17.408,
    rare: 33.792,
    epic: 99.328,
    legendary: 363.008,
    mythic: 1601.024,
  },
};

export type CardLevel =
  | "L0"
  | "L1"
  | "L2"
  | "L3"
  | "L4"
  | "L5"
  | "L6"
  | "L7"
  | "L8"
  | "L9"
  | "L10";
export type CardRarity = "common" | "rare" | "epic" | "legendary" | "mythic";

export function getCardPrice(level: CardLevel, rarity: CardRarity): number {
  return CARD_PRICES[level][rarity];
}

// Проверка, можно ли продать карту (только L1+)
export function canSellCard(level: CardLevel): boolean {
  return level !== "L0";
}
