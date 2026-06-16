/**
 * Порядок подарков в сетке коллекции (20 строк × 10 уровней L1–L10), совпадает с ТЗ / seed-tz-data.
 */
export const COLLECTION_GIFT_ORDER: string[] = [
  "Sharp Tongue",
  "Westside Sign",
  "Scared Cat",
  "Genie Lamp",
  "Bonded Ring",
  "Gem Signet",
  "Magic Potion",
  "Ion Gem",
  "Mini Oscar",
  "Perfume Bottle",
  "Loot Bag",
  "Astral Shard",
  "Artisan Brick",
  "Nail Bracelet",
  "Heroic Helmet",
  "Mighty Arm",
  "Precious Peach",
  "Durov's Cap",
  "Heart Locket",
  "Plush Pepe",
];

export const COLLECTION_LEVELS = [
  "L1",
  "L2",
  "L3",
  "L4",
  "L5",
  "L6",
  "L7",
  "L8",
  "L9",
  "L10",
] as const;

/** Награды за вертикаль: полная строка уровня Lk по всем 20 подаркам */
export const COLLECTION_VERTICAL_REWARDS_USD: { level: string; usd: number }[] =
  [
    { level: "L1", usd: 0.6 },
    { level: "L2", usd: 1.2 },
    { level: "L3", usd: 2.3 },
    { level: "L4", usd: 4.6 },
    { level: "L5", usd: 9.3 },
    { level: "L6", usd: 18.6 },
    { level: "L7", usd: 37.3 },
    { level: "L8", usd: 74.6 },
    { level: "L9", usd: 149.2 },
    { level: "L10", usd: 298.3 },
  ];

export type CollectionHorizontalRow = {
  n: number;
  name: string;
  rarityLabel: string;
  usd: number;
};

export const COLLECTION_HORIZONTAL_REWARDS: CollectionHorizontalRow[] = [
  { n: 1, name: "Sharp Tongue", rarityLabel: "Common", usd: 1.7 },
  { n: 2, name: "Westside Sign", rarityLabel: "Common", usd: 1.7 },
  { n: 3, name: "Scared Cat", rarityLabel: "Common", usd: 1.7 },
  { n: 4, name: "Genie Lamp", rarityLabel: "Common", usd: 1.7 },
  { n: 5, name: "Bonded Ring", rarityLabel: "Common", usd: 1.7 },
  { n: 6, name: "Gem Signet", rarityLabel: "Common", usd: 1.7 },
  { n: 7, name: "Magic Potion", rarityLabel: "Common", usd: 1.7 },
  { n: 8, name: "Ion Gem", rarityLabel: "Rare", usd: 3.4 },
  { n: 9, name: "Mini Oscar", rarityLabel: "Rare", usd: 3.4 },
  { n: 10, name: "Perfume Bottle", rarityLabel: "Rare", usd: 3.4 },
  { n: 11, name: "Loot Bag", rarityLabel: "Rare", usd: 3.4 },
  { n: 12, name: "Astral Shard", rarityLabel: "Rare", usd: 3.4 },
  { n: 13, name: "Artisan Brick", rarityLabel: "Rare", usd: 3.4 },
  { n: 14, name: "Nail Bracelet", rarityLabel: "Rare", usd: 3.4 },
  { n: 15, name: "Heroic Helmet", rarityLabel: "Epic", usd: 9.9 },
  { n: 16, name: "Mighty Arm", rarityLabel: "Epic", usd: 9.9 },
  { n: 17, name: "Precious Peach", rarityLabel: "Epic", usd: 9.9 },
  { n: 18, name: "Durov's Cap", rarityLabel: "Legendary", usd: 36.3 },
  { n: 19, name: "Heart Locket", rarityLabel: "Legendary", usd: 36.3 },
  { n: 20, name: "Plush Pepe", rarityLabel: "Mythic", usd: 160.1 },
];

export const COLLECTION_FULL_REWARD_USD = 450;
export const COLLECTION_REFERRER_BONUS_USD = 22.5;
export const COLLECTION_TOTAL_CELLS = 200;

/** 10 вертикалей (уровни L1–L10 закрыты по всем подаркам) + 20 горизонталей (L1–L10 по каждому подарку). */
export const COLLECTION_TOTAL_LINES = 30;

export function countCollectionLinesCompleted(
  giftsOrdered: { id: string }[],
  unlockedSet: Set<string>
): number {
  if (giftsOrdered.length === 0) return 0;
  const cell = (giftId: string, level: string) => `${giftId}|${level}`;
  let lines = 0;
  for (const level of COLLECTION_LEVELS) {
    if (giftsOrdered.every((g) => unlockedSet.has(cell(g.id, level)))) {
      lines++;
    }
  }
  for (const g of giftsOrdered) {
    if (COLLECTION_LEVELS.every((level) => unlockedSet.has(cell(g.id, level)))) {
      lines++;
    }
  }
  return lines;
}
