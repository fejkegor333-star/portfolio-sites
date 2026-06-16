import type { LeaderCardData } from "@/components/home/hall-of-fame-preview";
import type {
  HallOfFameSeasonalRanking,
  HallOfFameSeasonalResponse,
} from "@/lib/api";

const CYCLE_PREVIEW_COUNT = 12;

function rarityColor(rarity: string): string {
  const r = rarity.toLowerCase();
  if (r === "common") return "#10b981";
  if (r === "rare") return "#3b82f6";
  if (r === "epic") return "#a855f7";
  if (r === "legendary") return "#eab308";
  if (r === "mythic") return "#dc2626";
  return "#F7D250";
}

function rankingToLeader(u: HallOfFameSeasonalRanking): LeaderCardData {
  const latestWinning = u.winnings[0];
  const gift = latestWinning?.gift ?? u.gift;
  const winDateIso = latestWinning?.wonAt;

  return {
    userId: u.userId,
    userName: u.username || "Игрок",
    avatarUrl: u.photo ?? undefined,
    totalWins: u.totalWinsInCycle,
    mainGift: {
      giftId: gift.id,
      giftName: gift.name,
      giftRarity: gift.rarity.toLowerCase(),
      giftColor: rarityColor(gift.rarity),
      giftLottieUrl: gift.url,
      winsCount: u.winsInCategory,
      winDate: winDateIso ? new Date(winDateIso) : new Date(),
    },
    otherGifts: [],
  };
}

/** Лента на главной: реальные участники текущего цикла без фейк-данных. */
export function topTwelveLeaders(
  data: HallOfFameSeasonalResponse | undefined
): LeaderCardData[] {
  const rows = (data?.categories ?? [])
    .flatMap((c) => c.rankings ?? [])
    .sort((a, b) => {
      if (b.winsInCategory !== a.winsInCategory) {
        return b.winsInCategory - a.winsInCategory;
      }
      if (b.totalWinsInCycle !== a.totalWinsInCycle) {
        return b.totalWinsInCycle - a.totalWinsInCycle;
      }
      return a.userId.localeCompare(b.userId);
    })
    .slice(0, CYCLE_PREVIEW_COUNT);
  return rows.map(rankingToLeader);
}

/** По одному победителю в каждой категории текущего цикла. */
export function categoryWinnersLeaders(
  data: HallOfFameSeasonalResponse | undefined
): LeaderCardData[] {
  return (data?.categories ?? [])
    .map((c) => (c.rankings && c.rankings.length > 0 ? c.rankings[0] : null))
    .filter((row): row is HallOfFameSeasonalRanking => row !== null)
    .map(rankingToLeader);
}

export function cycleLabelByOffset(offset: number, refDate = new Date()): string {
  const safeOffset = Math.max(0, Math.floor(offset));
  const month = refDate.getUTCMonth();
  const year = refDate.getUTCFullYear();
  const currentHalf = month < 6 ? 1 : 2;
  const absoluteHalfIndex = year * 2 + (currentHalf - 1) - safeOffset;
  const cycleYear = Math.floor(absoluteHalfIndex / 2);
  const half = absoluteHalfIndex % 2 === 0 ? "H1" : "H2";
  return `${cycleYear} ${half}`;
}
