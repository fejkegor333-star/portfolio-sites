/** Ключ календарного месяца UTC для клеймов линий / сезона UI (YYYY-MM). */
export function collectionPrizeCycleKeyUtc(d = new Date()): string {
  const y = d.getUTCFullYear();
  const m = d.getUTCMonth() + 1;
  return `${y}-${String(m).padStart(2, '0')}`;
}

/** Следующий сброс крафт-стола коллекции: 1-е число 20:00 UTC (если уже прошло в этом месяце — следующий месяц). */
export function nextCraftTableResetUtc(from = new Date()): Date {
  const y = from.getUTCFullYear();
  const m = from.getUTCMonth();
  const thisMonthReset = new Date(Date.UTC(y, m, 1, 20, 0, 0, 0));
  if (from.getTime() < thisMonthReset.getTime()) {
    return thisMonthReset;
  }
  return new Date(Date.UTC(y, m + 1, 1, 20, 0, 0, 0));
}

/**
 * ТЗ: компенсационные карты не в сетке текущего и следующего месячных циклов —
 * учёт в сетке 200 с начала UTC-месяца через два полных месяца от даты выдачи.
 */
export function collectionGridEligibleFromAfterTwoUtcMonths(from = new Date()): Date {
  const y = from.getUTCFullYear();
  const m = from.getUTCMonth();
  return new Date(Date.UTC(y, m + 2, 1, 0, 1, 0, 0));
}
