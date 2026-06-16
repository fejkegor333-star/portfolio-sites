import type { GiftWin, LeaderCardData } from "@/components/home/hall-of-fame-preview";
import { GIFTS } from "@/data/gifts";
import type { StoredHallOfFameWin } from "@/lib/globalStatsAddon";
import { GLOBAL_STATS_BASE } from "@/lib/globalStatsBase";

function giftByName(name: string) {
  return GIFTS.find((g) => g.name === name);
}

export function storedWinToLeaderCard(w: StoredHallOfFameWin): LeaderCardData {
  const g =
    GIFTS.find((x) => x.id === w.giftId) ?? giftByName(w.giftName);
  const rarity = String(g?.rarity ?? w.rarity).toLowerCase();
  const winDate = w.wonAt ? new Date(w.wonAt) : new Date();
  const mainGift: GiftWin = {
    giftId: g?.id ?? w.giftId,
    giftName: w.giftName,
    giftRarity: rarity,
    giftColor: g?.color ?? "#F7D250",
    giftLottieUrl: (w.giftLottieUrl || g?.lottieUrl || "").trim(),
    winDate: Number.isFinite(winDate.getTime()) ? winDate : new Date(),
    winsCount: w.winsCount ?? 1,
  };
  return {
    userId: w.userId,
    userName: w.userName || "Игрок",
    avatarUrl: w.photo ?? undefined,
    totalWins: w.winsCount ?? 1,
    mainGift,
    otherGifts: [],
  };
}

/**
 * Лента «Зал славы» на главной: слева направо — сначала реальные победители (новые слева),
 * затем фейковый хвост из пула. Без сортировки по редкости подарка.
 */
export function buildHomeHallOfFameLeaders(
  totalPrizes: number,
  recentWinsNewestFirst: StoredHallOfFameWin[],
  fakePoolLeftToRight: LeaderCardData[]
): LeaderCardData[] {
  const n = Math.max(0, Math.floor(totalPrizes));
  if (n === 0) return [];

  const baseline = GLOBAL_STATS_BASE.prizesDistributed;
  const extraPrizes = Math.max(0, n - baseline);
  const realCount = Math.min(
    recentWinsNewestFirst.length,
    extraPrizes,
    n
  );
  const realPart = recentWinsNewestFirst
    .slice(0, realCount)
    .map(storedWinToLeaderCard);

  let fakeNeeded = n - realPart.length;
  const out = [...realPart];

  let fi = 0;
  while (fakeNeeded > 0 && fakePoolLeftToRight.length > 0) {
    const src = fakePoolLeftToRight[fi % fakePoolLeftToRight.length];
    const dupIndex = Math.floor(fi / fakePoolLeftToRight.length);
    out.push({
      ...src,
      userId:
        dupIndex === 0 ? src.userId : `${src.userId}~${fi}`,
    });
    fi += 1;
    fakeNeeded -= 1;
  }

  return out;
}

const SHOWCASE_RARITIES = ["common", "rare", "epic"] as const;

/**
 * Три карточки для страницы «Топ»: по одной записи common / rare / epic
 * в порядке ленты `leaders` (как на главной), с подстановкой из `fallbacks` если редкость не найдена.
 */
export function pickLeadersCommonRareEpic(
  leaders: LeaderCardData[],
  fallbacks: readonly [LeaderCardData, LeaderCardData, LeaderCardData]
): LeaderCardData[] {
  const norm = (r: string) => r.toLowerCase();
  return SHOWCASE_RARITIES.map((rarity, i) => {
    const hit = leaders.find((l) => norm(l.mainGift.giftRarity) === rarity);
    return hit ?? fallbacks[i];
  });
}
