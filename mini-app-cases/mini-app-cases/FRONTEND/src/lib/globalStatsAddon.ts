const STORAGE_KEY = "mv_global_stats_addon";

/** Одна реальная победа для ленты «Зал славы» (новые — в начале массива). */
export type StoredHallOfFameWin = {
  userId: string;
  userName: string;
  photo?: string | null;
  giftId: string;
  giftName: string;
  rarity: string;
  giftLottieUrl: string;
  wonAt: string;
  winsCount?: number;
};

export type GlobalStatsAddon = {
  depositsUsd: number;
  participants: number;
  prizesDistributed: number;
  recentHallOfFameWins: StoredHallOfFameWin[];
};

const empty: GlobalStatsAddon = {
  depositsUsd: 0,
  participants: 0,
  prizesDistributed: 0,
  recentHallOfFameWins: [],
};

function parseWins(raw: unknown): StoredHallOfFameWin[] {
  if (!Array.isArray(raw)) return [];
  const out: StoredHallOfFameWin[] = [];
  for (const x of raw) {
    if (!x || typeof x !== "object") continue;
    const o = x as Record<string, unknown>;
    const userId = String(o.userId ?? "");
    const userName = String(o.userName ?? "");
    const giftId = String(o.giftId ?? "");
    const giftName = String(o.giftName ?? "");
    if (!userId || !giftName) continue;
    out.push({
      userId,
      userName,
      photo: o.photo != null ? String(o.photo) : null,
      giftId,
      giftName,
      rarity: String(o.rarity ?? "common"),
      giftLottieUrl: String(o.giftLottieUrl ?? ""),
      wonAt: String(o.wonAt ?? new Date().toISOString()),
      winsCount:
        typeof o.winsCount === "number" && Number.isFinite(o.winsCount)
          ? o.winsCount
          : undefined,
    });
  }
  return out;
}

export function readGlobalStatsAddon(): GlobalStatsAddon {
  if (typeof window === "undefined") return { ...empty };
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...empty };
    const p = JSON.parse(raw) as Partial<GlobalStatsAddon>;
    return {
      depositsUsd: Number(p.depositsUsd) || 0,
      participants: Number(p.participants) || 0,
      prizesDistributed: Number(p.prizesDistributed) || 0,
      recentHallOfFameWins: parseWins(p.recentHallOfFameWins),
    };
  } catch {
    return { ...empty };
  }
}

function write(addon: GlobalStatsAddon) {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(addon));
  window.dispatchEvent(new Event("mergeverse-global-stats"));
}

export function bumpGlobalStatsDepositUsd(amountUsd: number) {
  if (!Number.isFinite(amountUsd) || amountUsd <= 0) return;
  const cur = readGlobalStatsAddon();
  cur.depositsUsd += amountUsd;
  write(cur);
}

/**
 * Зафиксировать розыгрыш приза: +1 к «Призов разыграно» и карточка слева в зале славы.
 * Вызывать из места, где пользователь реально получил приз (после ответа API).
 */
export function bumpGlobalStatsPrizeDistributed(win: StoredHallOfFameWin) {
  const cur = readGlobalStatsAddon();
  cur.prizesDistributed += 1;
  const row: StoredHallOfFameWin = {
    ...win,
    wonAt: win.wonAt || new Date().toISOString(),
  };
  cur.recentHallOfFameWins = [row, ...cur.recentHallOfFameWins].slice(0, 100);
  write(cur);
}

const PARTICIPANT_COUNTED_IDS_KEY = "mv_stats_participants_counted_ids";

function readCountedParticipantIds(): Set<string> {
  if (typeof window === "undefined") return new Set();
  try {
    const raw = localStorage.getItem(PARTICIPANT_COUNTED_IDS_KEY);
    if (!raw) return new Set();
    const arr = JSON.parse(raw) as unknown;
    if (!Array.isArray(arr)) return new Set();
    return new Set(
      arr.filter((x): x is string => typeof x === "string" && x.length > 0)
    );
  } catch {
    return new Set();
  }
}

/** Один раз на этой связке «браузер + userId» увеличивает «участников» в блоке статистики. */
export function registerGlobalStatsParticipantOnce(userId: string) {
  if (!userId || typeof window === "undefined") return;
  const ids = readCountedParticipantIds();
  if (ids.has(userId)) return;
  ids.add(userId);
  localStorage.setItem(
    PARTICIPANT_COUNTED_IDS_KEY,
    JSON.stringify([...ids])
  );
  const cur = readGlobalStatsAddon();
  cur.participants += 1;
  write(cur);
}
