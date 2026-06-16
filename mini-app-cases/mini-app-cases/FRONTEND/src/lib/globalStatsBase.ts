/**
 * Базовые (демо) числа на главной. Реальные действия пользователя на этом устройстве
 * добавляются через `globalStatsAddon` (localStorage): депозиты,
 * участник после первой загрузки профиля, призы — если вызвать bumpGlobalStatsPrizeDistributed.
 * Счётчик L10 на главной: база + `GET /stats/public` (агрегат по всем игрокам).
 * Это не серверная аналитика: у других игроков цифры не меняются.
 */
export const GLOBAL_STATS_BASE = {
  participants: 320,
  l10Cards: 391,
  /** Фейковое число разыгранных призов до реальных начислений */
  prizesDistributed: 12,
  totalDeposits: 15705,
} as const;
