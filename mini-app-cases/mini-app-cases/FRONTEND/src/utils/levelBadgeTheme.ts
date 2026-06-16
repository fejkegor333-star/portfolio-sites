/**
 * Фон круглого бейджа уровня (чёрный текст) и цвет рамки плитки по уровню (например крафт).
 * L1 — фирменное золото; остальные уровни — различимые оттенки.
 */

export const LEVEL_BADGE_BACKGROUND: Record<number, string> = {
  0: "#E2E8F0",
  1: "#F7D250",
  2: "#BFDBFE",
  3: "#A7F3D0",
  4: "#DDD6FE",
  5: "#FBCFE8",
  6: "#FDBA74",
  7: "#A5F3FC",
  8: "#FECDD3",
  9: "#D9F99D",
  10: "#E9D5FF",
};

/** Рамка карты по уровню (GiftCard и т.п.) — насыщеннее, чем фон бейджа */
export const LEVEL_TILE_BORDER: Record<number, string> = {
  0: "#64748b",
  1: "#CA8A04",
  2: "#2563eb",
  3: "#059669",
  4: "#7c3aed",
  5: "#db2777",
  6: "#d97706",
  7: "#0891b2",
  8: "#e11d48",
  9: "#65a30d",
  10: "#9333ea",
};

export function parseLevelIndex(
  label: string | number | null | undefined
): number {
  if (label === null || label === undefined) return 1;
  if (typeof label === "number") {
    return Number.isFinite(label)
      ? Math.max(0, Math.min(10, Math.floor(label)))
      : 1;
  }
  const t = String(label).trim().toUpperCase();
  const m = /^L(\d+)$/.exec(t);
  if (m) return Math.max(0, Math.min(10, parseInt(m[1], 10)));
  const d = parseInt(t.replace(/\D/g, ""), 10);
  if (Number.isFinite(d)) return Math.max(0, Math.min(10, d));
  return 1;
}

export function levelBadgeBackground(
  label: string | number | null | undefined
): string {
  const n = parseLevelIndex(label);
  return LEVEL_BADGE_BACKGROUND[n] ?? LEVEL_BADGE_BACKGROUND[1];
}

export function levelTileBorderColor(
  label: string | number | null | undefined
): string {
  const n = parseLevelIndex(label);
  return LEVEL_TILE_BORDER[n] ?? LEVEL_TILE_BORDER[1];
}
