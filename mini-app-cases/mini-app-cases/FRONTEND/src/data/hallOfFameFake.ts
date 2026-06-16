import type { GiftWin, LeaderCardData } from "@/components/home/hall-of-fame-preview";
import { GIFTS, type Gift, type Rarity } from "@/data/gifts";

/** Дата выигрыша на демо-карточках (2 мая 2026). */
export const HALL_OF_FAME_WIN_DATE = new Date(2026, 4, 2);

const AVA = [
  "https://api.dicebear.com/7.x/avataaars/png?seed=mv_kravtsov&size=128&backgroundColor=b6e3f4",
  "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=128&h=128&fit=crop&crop=entropy&q=80",
  "https://api.dicebear.com/7.x/lorelei/png?seed=elena_ph_92&size=128&backgroundColor=ffdfbf",
  "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=128&h=128&fit=crop&q=80",
  "https://api.dicebear.com/7.x/notionists/png?seed=dmitry_ok&size=128&backgroundColor=e0e7ff",
  "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=128&h=128&fit=crop&crop=center&q=80",
  "https://api.dicebear.com/7.x/micah/png?seed=ivan_msc&size=128&backgroundColor=fee2e2",
  "https://images.unsplash.com/photo-1514888286974-6c03a2d4fb0d?w=128&h=128&fit=crop&crop=center&q=80",
  "https://api.dicebear.com/7.x/pixel-art/png?seed=ksenia_l7&size=128&backgroundColor=c7d2fe",
  "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=128&h=128&fit=crop&crop=center&q=80",
  "https://api.dicebear.com/7.x/adventurer/png?seed=pasha_dev_x&size=128&backgroundColor=d9f99d",
  "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=128&h=128&fit=crop&crop=center&q=80",
] as const;

const DEMO_USER_ALIASES = [
  "m_kravtsov",
  "elena.photo",
  "_dmitry_ok",
  "ivan.msc",
  "ksenia_l",
  "artem_travel",
  "maria_writes",
  "pasha_dev",
  "olga_v",
  "sergey_k",
  "nikita_g",
  "anna_plush",
] as const;

function catalogGiftWin(gift: Gift, wins: number, winDate: Date): GiftWin {
  return {
    giftId: gift.id,
    giftName: gift.name,
    giftRarity: gift.rarity,
    giftColor: gift.color,
    giftLottieUrl: gift.lottieUrl,
    winDate,
    winsCount: wins,
  };
}

/**
 * 12 фейков: ровно 5× common, 4× rare, 3× epic — вперемешку (не блоками по редкости).
 * Дата выигрыша у всех — `HALL_OF_FAME_WIN_DATE` (2 мая 2026).
 */
const FAKE_POOL_RARITY_SCRAMBLE: Array<"common" | "rare" | "epic"> = [
  "common",
  "rare",
  "epic",
  "common",
  "rare",
  "common",
  "epic",
  "rare",
  "common",
  "rare",
  "epic",
  "common",
];

function buildFakePoolTwelve(): LeaderCardData[] {
  const commons = GIFTS.filter((g) => g.rarity === "common");
  const rares = GIFTS.filter((g) => g.rarity === "rare");
  const epics = GIFTS.filter((g) => g.rarity === "epic");
  if (commons.length < 5 || rares.length < 4 || epics.length < 3) {
    throw new Error(
      "hallOfFameFake: в GIFTS нужно ≥5 common, ≥4 rare, ≥3 epic для демо-пула"
    );
  }

  let ci = 0;
  let ri = 0;
  let ei = 0;
  const takeNext = (r: "common" | "rare" | "epic"): Gift => {
    if (r === "common") return commons[ci++]!;
    if (r === "rare") return rares[ri++]!;
    return epics[ei++]!;
  };

  return FAKE_POOL_RARITY_SCRAMBLE.map((slot, i) => {
    const gift = takeNext(slot);
    const wins = Math.max(3, 22 - i);
    const totalWins = wins + i * 2;
    return {
      userId: `hof-demo-${gift.id}`,
      userName: DEMO_USER_ALIASES[i] ?? `player_${i + 1}`,
      avatarUrl: AVA[i % AVA.length],
      totalWins,
      mainGift: catalogGiftWin(gift, wins, HALL_OF_FAME_WIN_DATE),
      otherGifts: [],
    };
  });
}

export const HALL_OF_FAME_FAKE_POOL: LeaderCardData[] = buildFakePoolTwelve();

function firstGiftByRarity(rarity: Rarity): Gift {
  const g = GIFTS.find((x) => x.rarity === rarity);
  if (!g) throw new Error(`GIFTS: нет подарка с редкостью "${rarity}"`);
  return g;
}

const SHOWCASE_ORDER: Rarity[] = [
  "common",
  "rare",
  "epic",
  "legendary",
  "mythic",
];

const DEMO_USERNAMES_5 = [
  "m_kravtsov",
  "elena.photo",
  "_dmitry_ok",
  "ivan.msc",
  "ksenia_l",
] as const;
const DEMO_TOTAL_WINS_5 = [31, 28, 24, 22, 19] as const;
const DEMO_GIFT_WINS_5 = [18, 14, 12, 11, 9] as const;

/** Короткий набор по редкостям (для экспорта / страницы «Зал славы»). */
export const HALL_OF_FAME_FAKE_LEADERS: LeaderCardData[] = SHOWCASE_ORDER.map(
  (rarity, i) => {
    const gift = firstGiftByRarity(rarity);
    return {
      userId: `fake-showcase-${i + 1}`,
      userName: DEMO_USERNAMES_5[i] ?? `player_${i + 1}`,
      avatarUrl: AVA[i % AVA.length],
      totalWins: DEMO_TOTAL_WINS_5[i] ?? 20,
      mainGift: catalogGiftWin(
        gift,
        DEMO_GIFT_WINS_5[i] ?? 10,
        HALL_OF_FAME_WIN_DATE
      ),
      otherGifts: [],
    };
  }
);

export const HALL_OF_FAME_PAGE_LEADERS: LeaderCardData[] = [
  HALL_OF_FAME_FAKE_LEADERS[0],
  HALL_OF_FAME_FAKE_LEADERS[1],
  HALL_OF_FAME_FAKE_LEADERS[2],
];
