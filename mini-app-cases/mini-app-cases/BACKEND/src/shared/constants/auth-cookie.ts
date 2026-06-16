/** Имя httpOnly-cookie с JWT (без __Host-: в Telegram WebView префикс часто ломает установку cookie). */
export const AUTH_ACCESS_COOKIE_BASE = "mv_access_token";

/** @deprecated используйте getAuthAccessCookieName() */
export const AUTH_ACCESS_COOKIE = AUTH_ACCESS_COOKIE_BASE;

export const AUTH_ACCESS_COOKIE_MAX_AGE_MS = 8 * 60 * 60 * 1000;

export function getAuthAccessCookieName(): string {
  return AUTH_ACCESS_COOKIE_BASE;
}

/** Старое имя после отката __Host- — чистим при logout. */
export const AUTH_ACCESS_COOKIE_HOST_PREFIX = `__Host-${AUTH_ACCESS_COOKIE_BASE}`;

/**
 * Общий domain для сессии на apex и www (иначе cookie с одного хоста не видна с другого).
 * Явно: AUTH_COOKIE_DOMAIN=.testappdgsg.sbs
 * Иначе: из WEBAPP_URL берётся eTLD+1 из последних двух меток (достаточно для *.sbs и т.п.).
 */
export function getAuthAccessCookieDomain(): string | undefined {
  const explicit = process.env.AUTH_COOKIE_DOMAIN?.trim();
  if (explicit) return explicit;
  const webapp = process.env.WEBAPP_URL?.trim();
  if (!webapp) return undefined;
  try {
    const host = new URL(webapp).hostname.toLowerCase();
    if (host === 'localhost' || host.endsWith('.local')) return undefined;
    const labels = host.split('.').filter(Boolean);
    if (labels.length < 2) return undefined;
    return `.${labels.slice(-2).join('.')}`;
  } catch {
    return undefined;
  }
}

export type AuthAccessCookieOpts = {
  httpOnly: boolean;
  secure: boolean;
  sameSite: 'lax';
  path: string;
  maxAge?: number;
  domain?: string;
};

export function getAuthAccessCookieWriteOpts(
  maxAgeMs: number,
): AuthAccessCookieOpts {
  const isProd = process.env.NODE_ENV === 'production';
  const domain = getAuthAccessCookieDomain();
  return {
    httpOnly: true,
    secure: isProd,
    sameSite: 'lax',
    path: '/',
    maxAge: maxAgeMs,
    ...(domain ? { domain } : {}),
  };
}

/** Те же path/domain, что при установке — иначе clearCookie не сработает. */
export function getAuthAccessCookieClearOpts(): AuthAccessCookieOpts {
  const isProd = process.env.NODE_ENV === 'production';
  const domain = getAuthAccessCookieDomain();
  return {
    httpOnly: true,
    secure: isProd,
    sameSite: 'lax',
    path: '/',
    ...(domain ? { domain } : {}),
  };
}
