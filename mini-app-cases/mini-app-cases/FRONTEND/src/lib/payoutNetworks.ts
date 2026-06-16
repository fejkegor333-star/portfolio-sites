/** Код NOWPayments — синхронно с BACKEND `NOWPAYOUT_USDT_CURRENCIES` */
export const PAYOUT_NETWORK_USDT_TON = "usdtton" as const;

export type PayoutUsdtNetwork = typeof PAYOUT_NETWORK_USDT_TON;
