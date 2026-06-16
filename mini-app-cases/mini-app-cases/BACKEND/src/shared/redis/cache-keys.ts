/** Префикс ключей (версия схемы кэша). */
export const CACHE_PREFIX = 'mv:v1';

export const CacheKeys = {
  giftsCatalog: () => `${CACHE_PREFIX}:gifts:catalog`,
  giftsPrices: () => `${CACHE_PREFIX}:gifts:prices`,
  statsPublic: () => `${CACHE_PREFIX}:stats:public`,
  tonPriceUsd: () => `${CACHE_PREFIX}:ton:price:usd`,
  marketListings: (fingerprint: string) =>
    `${CACHE_PREFIX}:market:listings:${fingerprint}`,
} as const;

/** TTL в секундах */
export const CacheTtl = {
  /** Каталог подарков меняется редко */
  giftsCatalog: 600,
  /** Цены по редкости/уровню */
  giftsPrices: 600,
  /** Публичная статистика главной */
  statsPublic: 45,
  /** Лента маркета */
  marketListings: 20,
  /** Курс TON (дополнительно к cron; короче интервала опроса API) */
  tonPriceUsd: 240,
} as const;
