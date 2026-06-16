/**
 * Зал славы: календарные полугодия UTC (6 мес).
 * H1: 1 янв 00:00 UTC — 1 июл 00:00 UTC
 * H2: 1 июл 00:00 UTC — 1 янв следующего года 00:00 UTC
 */

export type HallOfFameCycleBounds = {
  /** Напр. "H1 2026" */
  label: string;
  cycleStart: Date;
  /** Полуинтервал [cycleStart, cycleEndExclusive) */
  cycleEndExclusive: Date;
};

function cycleIndexFromUtcDate(d: Date): number {
  const y = d.getUTCFullYear();
  const m = d.getUTCMonth();
  const half = m < 6 ? 0 : 1;
  return y * 2 + half;
}

function boundsFromCycleIndex(index: number): HallOfFameCycleBounds {
  const year = Math.floor(index / 2);
  const half = index % 2;
  if (half === 0) {
    const cycleStart = new Date(Date.UTC(year, 0, 1, 0, 0, 0, 0));
    const cycleEndExclusive = new Date(Date.UTC(year, 6, 1, 0, 0, 0, 0));
    return {
      label: `H1 ${year}`,
      cycleStart,
      cycleEndExclusive,
    };
  }
  const cycleStart = new Date(Date.UTC(year, 6, 1, 0, 0, 0, 0));
  const cycleEndExclusive = new Date(Date.UTC(year + 1, 0, 1, 0, 0, 0, 0));
  return {
    label: `H2 ${year}`,
    cycleStart,
    cycleEndExclusive,
  };
}

/** Текущий цикл UTC, в который попадает дата `ref`. */
export function getCurrentHallOfFameCycleBounds(
  ref: Date = new Date(),
): HallOfFameCycleBounds {
  return boundsFromCycleIndex(cycleIndexFromUtcDate(ref));
}

/**
 * @param offset 0 — текущий цикл, 1 — предыдущий полугодовой цикл, …
 */
export function getHallOfFameCycleBoundsByOffset(
  offset: number,
  ref: Date = new Date(),
): HallOfFameCycleBounds {
  const safeOffset = Math.max(0, Math.floor(offset));
  const cur = cycleIndexFromUtcDate(ref);
  const target = cur - safeOffset;
  return boundsFromCycleIndex(target);
}

export function isHallOfFameCycleCurrent(
  bounds: HallOfFameCycleBounds,
  ref: Date = new Date(),
): boolean {
  const t = ref.getTime();
  return (
    t >= bounds.cycleStart.getTime() &&
    t < bounds.cycleEndExclusive.getTime()
  );
}

/** Дней до конца цикла (для текущего); иначе 0. */
export function daysRemainingInCycle(
  bounds: HallOfFameCycleBounds,
  ref: Date = new Date(),
): number {
  if (!isHallOfFameCycleCurrent(bounds, ref)) return 0;
  const ms = bounds.cycleEndExclusive.getTime() - ref.getTime();
  return Math.max(0, Math.ceil(ms / (1000 * 60 * 60 * 24)));
}
