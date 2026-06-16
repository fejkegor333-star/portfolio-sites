import { setSessionBearerToken } from "@/lib/sessionBearer";

let onUnauthorized: (() => void) | null = null;

/** Регистрируется из клиента (AuthProvider), чтобы api.ts не импортировал store (циклический импорт). */
export function registerUnauthorizedCleanup(fn: () => void) {
  onUnauthorized = fn;
}

/** 401: сбросить синхронный Bearer и вызвать logout в store (очистка LS и состояния). */
export function runUnauthorizedCleanup() {
  setSessionBearerToken(null);
  try {
    onUnauthorized?.();
  } catch {
    /* ignore */
  }
}
