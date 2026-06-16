import type { Gift as ApiGift } from "@/lib/api";
import { GIFTS, type Gift } from "@/data/gifts";

const RARITY_MAP: Record<string, Gift["rarity"]> = {
  COMMON: "common",
  RARE: "rare",
  EPIC: "epic",
  LEGENDARY: "legendary",
  MYTHIC: "mythic",
};

/** UI-подарок из API: цена и Lottie из локального каталога по имени/id. */
export function apiGiftToUiGift(g: ApiGift): Gift {
  const staticMatch =
    GIFTS.find((x) => x.name === g.name) ||
    GIFTS.find((x) => g.id === x.id) ||
    GIFTS.find((x) => g.url.includes(x.id));
  const isLottie =
    /\.(json|lottie)(\?|$)/i.test(g.url) || g.url.includes(".lottie.json");
  return {
    id: g.id,
    name: g.name,
    rarity: RARITY_MAP[g.rarity.toUpperCase()] ?? "common",
    emoji: staticMatch?.emoji ?? "🎁",
    color: staticMatch?.color ?? "#94a3b8",
    lottieUrl: isLottie ? g.url : staticMatch?.lottieUrl ?? GIFTS[0].lottieUrl,
    price: staticMatch?.price ?? 0,
  };
}
