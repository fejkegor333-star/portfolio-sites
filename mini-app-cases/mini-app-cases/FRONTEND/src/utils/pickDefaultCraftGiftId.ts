import { COLLECTION_GIFT_ORDER } from "@/data/collectionTz";

type GiftRow = { id: string; name: string };
type InvRow = {
  gift: { id: string; name: string };
  quantity: number;
  level: string;
};

/**
 * Подарок по умолчанию на крафте: первый по порядку коллекции, по которому есть карты в инвентаре;
 * иначе первый из каталога (как раньше).
 */
export function pickDefaultCraftGiftId(
  gifts: GiftRow[] | undefined,
  collection: InvRow[] | undefined
): string | null {
  if (!gifts?.length) return null;
  const orderIdx = new Map(
    COLLECTION_GIFT_ORDER.map((name, i) => [name, i])
  );
  const withStock = new Set<string>();
  for (const row of collection ?? []) {
    if (row.quantity <= 0) continue;
    withStock.add(row.gift.id);
  }
  const candidates = gifts.filter((g) => withStock.has(g.id));
  if (candidates.length === 0) return gifts[0].id;
  const sorted = [...candidates].sort((a, b) => {
    const ia = orderIdx.get(a.name) ?? 999;
    const ib = orderIdx.get(b.name) ?? 999;
    if (ia !== ib) return ia - ib;
    return a.name.localeCompare(b.name);
  });
  return sorted[0].id;
}
