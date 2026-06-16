/** Правила ТЗ п.11 — пополнение и вывод (USD-эквивалент на внутреннем балансе) */
export const MIN_DEPOSIT_USD = 10;
export const MIN_WITHDRAW_NET_USD = 20;
/** Невыводимый остаток на балансе */
export const BALANCE_RESERVE_USD = 10;
/** Комиссия платформы MergeVerse на вывод */
export const MERGEVERSE_WITHDRAW_FEE = 0.06;
/** После любого депозита — пауза перед выводом (дней), отсчёт от последнего депозита */
export const WITHDRAWAL_AFTER_DEPOSIT_COOLDOWN_DAYS = 15;

/** Сеть USDT для выплат NOWPayments — только TON (USDt / jetton). */
export const NOWPAYOUT_USDT_CURRENCIES = ['usdtton'] as const;
export type NowPayoutUsdtCurrency = (typeof NOWPAYOUT_USDT_CURRENCIES)[number];

export function isNowPayoutUsdtCurrency(v: string): v is NowPayoutUsdtCurrency {
  return (NOWPAYOUT_USDT_CURRENCIES as readonly string[]).includes(v);
}

export function grossBalanceDebitForNetPayout(netUsd: number, networkFeeUsd: number): number {
  const beforeNetwork = netUsd / (1 - MERGEVERSE_WITHDRAW_FEE);
  return beforeNetwork + networkFeeUsd;
}

export function withdrawBlockedUntil(lastDepositAt: Date): Date {
  const d = new Date(lastDepositAt);
  d.setUTCDate(d.getUTCDate() + WITHDRAWAL_AFTER_DEPOSIT_COOLDOWN_DAYS);
  return d;
}
