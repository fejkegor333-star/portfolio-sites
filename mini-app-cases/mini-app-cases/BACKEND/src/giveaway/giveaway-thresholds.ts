/**
 * ТЗ «Розыгрыши: пороги и количество призов» — одна сетка на всё приложение.
 * L10 внесено (по подарку) → число призов (макс. 10).
 * Порог по умолчанию совпадает с `GIVEAWAY_STEPS` в БД (30).
 */
export const GIVEAWAY_L10_PER_PRIZE = 30;

export const GIVEAWAY_MAX_PRIZES = 10;

/**
 * Число призов по сетке ТЗ: 30→1 … 270→9, 300+→10.
 * Эквивалентно ⌊entries / l10PerPrize⌋ с cap 10 при entries ≥ порога.
 */
export function prizeCountFromEntries(
  entryCount: number,
  l10PerPrize: number,
): number {
  if (entryCount < l10PerPrize) return 0;
  return Math.min(
    GIVEAWAY_MAX_PRIZES,
    Math.floor(entryCount / l10PerPrize),
  );
}
