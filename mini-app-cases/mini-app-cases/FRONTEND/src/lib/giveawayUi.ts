import type { GiveawayGiftDto } from "@/lib/api";
import { GIFTS, type Gift, type Rarity } from "@/data/gifts";

const RARITY_FROM_API: Record<string, Rarity> = {
  COMMON: "common",
  RARE: "rare",
  EPIC: "epic",
  LEGENDARY: "legendary",
  MYTHIC: "mythic",
};

/** Подставляет Lottie/emoji из локального каталога по имени, если url в БД не JSON Lottie */
export function giftFromGiveawayDto(g: GiveawayGiftDto): Gift {
  const staticMatch =
    GIFTS.find((x) => x.name === g.name) ||
    GIFTS.find((x) => g.url.includes(x.id));
  const rarity = (RARITY_FROM_API[g.rarity] ?? "common") as Rarity;
  const isLottie =
    /\.(json|lottie)(\?|$)/i.test(g.url) || g.url.includes(".lottie.json");
  const lottieUrl = isLottie
    ? g.url
    : (staticMatch?.lottieUrl ?? GIFTS[0].lottieUrl);
  return {
    id: g.id,
    name: g.name,
    rarity,
    emoji: staticMatch?.emoji ?? "🎁",
    color: staticMatch?.color ?? "#9390A5",
    lottieUrl,
    price: staticMatch?.price ?? 0,
  };
}
