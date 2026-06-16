/**
 * Синхронный JWT для axios до записи zustand-persist в localStorage
 * (иначе сразу после POST /user/telegram getProfile уходит без Bearer).
 */
let bearer: string | null = null;

export function setSessionBearerToken(token: string | null): void {
  bearer = token && token.length > 0 ? token : null;
}

export function getSessionBearerToken(): string | null {
  return bearer;
}
