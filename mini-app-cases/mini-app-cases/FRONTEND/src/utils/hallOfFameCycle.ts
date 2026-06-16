/** Метки циклов Зала славы (совпадает с BACKEND hall-of-fame-cycle.ts, UTC). */

export function cycleLabelForOffset(
  offset: number,
  ref: Date = new Date()
): string {
  const safe = Math.max(0, Math.floor(offset));
  const y = ref.getUTCFullYear();
  const m = ref.getUTCMonth();
  const curIndex = y * 2 + (m < 6 ? 0 : 1);
  const target = curIndex - safe;
  const year = Math.floor(target / 2);
  const half = target % 2;
  return half === 0 ? `H1 ${year}` : `H2 ${year}`;
}
