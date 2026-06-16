export type Rarity = "common" | "rare" | "epic" | "legendary" | "mythic";

export interface Gift {
  id: string;
  name: string;
  rarity: Rarity;
  emoji: string;
  color: string;
  lottieUrl: string;
  price: number; // Награда в долларах
}

export const GIFTS: Gift[] = [
  // Common (7) - $1.70
  {
    id: "sharp-tongue",
    name: "Sharp Tongue",
    rarity: "common",
    emoji: "👅",
    color: "#10b981",
    lottieUrl: "https://nft.fragment.com/gift/SharpTongue-1.lottie.json",
    price: 1.7,
  },
  {
    id: "westside-sign",
    name: "Westside Sign",
    rarity: "common",
    emoji: "🤘",
    color: "#10b981",
    lottieUrl: "https://nft.fragment.com/gift/WestsideSign-505XXX.lottie.json",
    price: 1.7,
  },
  {
    id: "scared-cat",
    name: "Scared Cat",
    rarity: "common",
    emoji: "🙀",
    color: "#10b981",
    lottieUrl: "https://nft.fragment.com/gift/ScaredCat-505XXX.lottie.json",
    price: 1.7,
  },
  {
    id: "genie-lamp",
    name: "Genie Lamp",
    rarity: "common",
    emoji: "🪔",
    color: "#10b981",
    lottieUrl: "https://nft.fragment.com/gift/GenieLamp-505XXX.lottie.json",
    price: 1.7,
  },
  {
    id: "bonded-ring",
    name: "Bonded Ring",
    rarity: "common",
    emoji: "💍",
    color: "#10b981",
    lottieUrl: "https://nft.fragment.com/gift/BondedRing-505XXX.lottie.json",
    price: 1.7,
  },
  {
    id: "gem-signet",
    name: "Gem Signet",
    rarity: "common",
    emoji: "💎",
    color: "#10b981",
    lottieUrl: "https://nft.fragment.com/gift/GemSignet-505XXX.lottie.json",
    price: 1.7,
  },
  {
    id: "magic-potion",
    name: "Magic Potion",
    rarity: "common",
    emoji: "🧪",
    color: "#10b981",
    lottieUrl: "https://nft.fragment.com/gift/MagicPotion-505XXX.lottie.json",
    price: 1.7,
  },
  // Rare (7) - $3.40
  {
    id: "ion-gem",
    name: "Ion Gem",
    rarity: "rare",
    emoji: "💠",
    color: "#3b82f6",
    lottieUrl: "https://nft.fragment.com/gift/IonGem-505XXX.lottie.json",
    price: 3.4,
  },
  {
    id: "mini-oscar",
    name: "Mini Oscar",
    rarity: "rare",
    emoji: "🏆",
    color: "#3b82f6",
    lottieUrl: "https://nft.fragment.com/gift/MiniOscar-505XXX.lottie.json",
    price: 3.4,
  },
  {
    id: "perfume-bottle",
    name: "Perfume Bottle",
    rarity: "rare",
    emoji: "🧴",
    color: "#3b82f6",
    lottieUrl: "https://nft.fragment.com/gift/PerfumeBottle-505XXX.lottie.json",
    price: 3.4,
  },
  {
    id: "loot-bag",
    name: "Loot Bag",
    rarity: "rare",
    emoji: "💰",
    color: "#3b82f6",
    lottieUrl: "https://nft.fragment.com/gift/LootBag-505XXX.lottie.json",
    price: 3.4,
  },
  {
    id: "astral-shard",
    name: "Astral Shard",
    rarity: "rare",
    emoji: "✨",
    color: "#3b82f6",
    lottieUrl: "https://nft.fragment.com/gift/AstralShard-505XXX.lottie.json",
    price: 3.4,
  },
  {
    id: "nail-bracelet",
    name: "Nail Bracelet",
    rarity: "rare",
    emoji: "📿",
    color: "#3b82f6",
    lottieUrl: "https://nft.fragment.com/gift/NailBracelet-505XXX.lottie.json",
    price: 3.4,
  },
  {
    id: "artisan-brick",
    name: "Artisan Brick",
    rarity: "rare",
    emoji: "🧱",
    color: "#3b82f6",
    lottieUrl: "https://nft.fragment.com/gift/ArtisanBrick-505XXX.lottie.json",
    price: 3.4,
  },
  // Epic (3) - $9.90
  {
    id: "heroic-helmet",
    name: "Heroic Helmet",
    rarity: "epic",
    emoji: "⛑️",
    color: "#8b5cf6",
    lottieUrl: "https://nft.fragment.com/gift/HeroicHelmet-505.lottie.json",
    price: 9.9,
  },
  {
    id: "mighty-arm",
    name: "Mighty Arm",
    rarity: "epic",
    emoji: "💪",
    color: "#8b5cf6",
    lottieUrl: "https://nft.fragment.com/gift/MightyArm-505XXX.lottie.json",
    price: 9.9,
  },
  {
    id: "precious-peach",
    name: "Precious Peach",
    rarity: "epic",
    emoji: "🍑",
    color: "#8b5cf6",
    lottieUrl: "https://nft.fragment.com/gift/PreciousPeach-505XXX.lottie.json",
    price: 9.9,
  },
  // Legendary (2) - $36.30
  {
    id: "durovs-cap",
    name: "Durov's Cap",
    rarity: "legendary",
    emoji: "🧢",
    color: "#f59e0b",
    lottieUrl: "https://nft.fragment.com/gift/DurovsCap-1.lottie.json",
    price: 36.3,
  },
  {
    id: "heart-locket",
    name: "Heart Locket",
    rarity: "legendary",
    emoji: "💝",
    color: "#f59e0b",
    lottieUrl: "https://nft.fragment.com/gift/HeartLocket-505XXX.lottie.json",
    price: 36.3,
  },
  {
    id: "plush-pepe",
    name: "Plush Pepe",
    rarity: "mythic",
    emoji: "🐸",
    color: "#ef4444",
    lottieUrl: "https://nft.fragment.com/gift/PlushPepe-1.lottie.json",
    price: 160.1,
  },
];

export const RARITY_COLORS: Record<Rarity, string> = {
  common: "#10b981",
  rare: "#3b82f6",
  epic: "#8b5cf6",
  legendary: "#f59e0b",
  mythic: "#ef4444",
};

export const RARITY_LABELS: Record<Rarity, string> = {
  common: "Common",
  rare: "Rare",
  epic: "Epic",
  legendary: "Legendary",
  mythic: "Mythic",
};
