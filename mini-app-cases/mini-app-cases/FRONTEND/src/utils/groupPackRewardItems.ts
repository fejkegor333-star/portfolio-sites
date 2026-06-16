/** Схлопывание одинаковых карт в стак (как в модалке награды за пак). */

export type PackRewardItemLike = {
  id: string;
  name?: string;
  rarity: string;
  url: string;
  level?: string;
};

export type GroupedPackRewardItem = PackRewardItemLike & {
  count: number;
  level: string;
};

export function groupPackRewardItems(
  items: PackRewardItemLike[]
): GroupedPackRewardItem[] {
  const map = new Map<string, GroupedPackRewardItem>();
  for (const item of items) {
    const level = item.level?.trim() || "L1";
    const key = `${item.id}|${level}|${item.rarity}`;
    const prev = map.get(key);
    if (prev) {
      prev.count += 1;
    } else {
      map.set(key, { ...item, level, count: 1 });
    }
  }
  return Array.from(map.values());
}
