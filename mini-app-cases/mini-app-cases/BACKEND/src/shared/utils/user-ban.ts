/**
 * Постоянный бан: isBanned=true, bannedUntil=null.
 * Временный: isBanned=true, bannedUntil в будущем.
 */
export function isEffectivelyBanned(
  isBanned: boolean,
  bannedUntil: Date | null,
  now = new Date(),
): boolean {
  if (!isBanned) return false;
  if (!bannedUntil) return true;
  return bannedUntil > now;
}

export function shouldClearExpiredTempBan(
  isBanned: boolean,
  bannedUntil: Date | null,
  now = new Date(),
): boolean {
  return isBanned && bannedUntil != null && bannedUntil <= now;
}
