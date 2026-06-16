/**
 * Список Telegram user id админов из env (через запятую, пробел или ;).
 * Пример: ADMIN_IDS=7533701927,123456789
 */
export function parseTelegramAdminIds(raw: string | undefined): Set<string> {
  if (!raw?.trim()) return new Set();
  return new Set(
    raw
      .split(/[\s,;]+/)
      .map((s) => s.trim())
      .filter(Boolean),
  );
}

export function isTelegramAdminId(
  telegramId: string | number,
  adminIds: Set<string>,
): boolean {
  return adminIds.has(String(telegramId));
}
