/**
 * ТЗ «Розыгрыши»: активная фаза до 1-го числа 00:01 UTC; с 1-го 00:01 до 2-го 00:01 UTC — пауза
 * (проведение розыгрыша, без внесения L10).
 */
export function isGiveawayEntryPausedUtc(now = new Date()): boolean {
  const y = now.getUTCFullYear();
  const m = now.getUTCMonth();
  const pauseStart = Date.UTC(y, m, 1, 0, 1, 0, 0);
  const pauseEnd = Date.UTC(y, m, 2, 0, 1, 0, 0);
  const t = now.getTime();
  return t >= pauseStart && t < pauseEnd;
}
