/**
 * Seeds Gift (20), Price L0–L10 × rarities (from frontend CARD_PRICES / ТЗ),
 * VerticalPrice L1–L10, HorizontalPrice per gift.
 * Run: npx ts-node prisma/seed-tz-data.ts (from BACKEND/)
 */
import { PrismaClient, Level, Rarity, Prisma } from '@prisma/client';

const CARD_PRICES: Record<
  string,
  Record<'common' | 'rare' | 'epic' | 'legendary' | 'mythic', number>
> = {
  L0: { common: 0, rare: 0, epic: 0, legendary: 0, mythic: 0 },
  L1: {
    common: 0.034,
    rare: 0.066,
    epic: 0.194,
    legendary: 0.709,
    mythic: 3.127,
  },
  L2: {
    common: 0.068,
    rare: 0.132,
    epic: 0.388,
    legendary: 1.418,
    mythic: 6.254,
  },
  L3: {
    common: 0.136,
    rare: 0.264,
    epic: 0.776,
    legendary: 2.836,
    mythic: 12.508,
  },
  L4: {
    common: 0.272,
    rare: 0.528,
    epic: 1.552,
    legendary: 5.672,
    mythic: 25.016,
  },
  L5: {
    common: 0.544,
    rare: 1.056,
    epic: 3.104,
    legendary: 11.344,
    mythic: 50.032,
  },
  L6: {
    common: 1.088,
    rare: 2.112,
    epic: 6.208,
    legendary: 22.688,
    mythic: 100.064,
  },
  L7: {
    common: 2.176,
    rare: 4.224,
    epic: 12.416,
    legendary: 45.376,
    mythic: 200.128,
  },
  L8: {
    common: 4.352,
    rare: 8.448,
    epic: 24.832,
    legendary: 90.752,
    mythic: 400.256,
  },
  L9: {
    common: 8.704,
    rare: 16.896,
    epic: 49.664,
    legendary: 181.504,
    mythic: 800.512,
  },
  L10: {
    common: 17.408,
    rare: 33.792,
    epic: 99.328,
    legendary: 363.008,
    mythic: 1601.024,
  },
};

const R_MAP: Record<string, Rarity> = {
  common: Rarity.COMMON,
  rare: Rarity.RARE,
  epic: Rarity.EPIC,
  legendary: Rarity.LEGENDARY,
  mythic: Rarity.MYTHIC,
};

const GIFTS: { name: string; rarity: Rarity; url: string; horizontalPrize: number }[] =
  [
    {
      name: 'Sharp Tongue',
      rarity: Rarity.COMMON,
      url: 'https://nft.fragment.com/gift/SharpTongue-1.lottie.json',
      horizontalPrize: 1.7,
    },
    {
      name: 'Westside Sign',
      rarity: Rarity.COMMON,
      url: 'https://nft.fragment.com/gift/WestsideSign-1.lottie.json',
      horizontalPrize: 1.7,
    },
    {
      name: 'Scared Cat',
      rarity: Rarity.COMMON,
      url: 'https://nft.fragment.com/gift/ScaredCat-1.lottie.json',
      horizontalPrize: 1.7,
    },
    {
      name: 'Genie Lamp',
      rarity: Rarity.COMMON,
      url: 'https://nft.fragment.com/gift/GenieLamp-1.lottie.json',
      horizontalPrize: 1.7,
    },
    {
      name: 'Bonded Ring',
      rarity: Rarity.COMMON,
      url: 'https://nft.fragment.com/gift/BondedRing-1.lottie.json',
      horizontalPrize: 1.7,
    },
    {
      name: 'Gem Signet',
      rarity: Rarity.COMMON,
      url: 'https://nft.fragment.com/gift/GemSignet-1.lottie.json',
      horizontalPrize: 1.7,
    },
    {
      name: 'Magic Potion',
      rarity: Rarity.COMMON,
      url: 'https://nft.fragment.com/gift/MagicPotion-1.lottie.json',
      horizontalPrize: 1.7,
    },
    {
      name: 'Ion Gem',
      rarity: Rarity.RARE,
      url: 'https://nft.fragment.com/gift/IonGem-1.lottie.json',
      horizontalPrize: 3.4,
    },
    {
      name: 'Mini Oscar',
      rarity: Rarity.RARE,
      url: 'https://nft.fragment.com/gift/MiniOscar-1.lottie.json',
      horizontalPrize: 3.4,
    },
    {
      name: 'Perfume Bottle',
      rarity: Rarity.RARE,
      url: 'https://nft.fragment.com/gift/PerfumeBottle-1.lottie.json',
      horizontalPrize: 3.4,
    },
    {
      name: 'Loot Bag',
      rarity: Rarity.RARE,
      url: 'https://nft.fragment.com/gift/LootBag-1.lottie.json',
      horizontalPrize: 3.4,
    },
    {
      name: 'Astral Shard',
      rarity: Rarity.RARE,
      url: 'https://nft.fragment.com/gift/AstralShard-1.lottie.json',
      horizontalPrize: 3.4,
    },
    {
      name: 'Nail Bracelet',
      rarity: Rarity.RARE,
      url: 'https://nft.fragment.com/gift/NailBracelet-1.lottie.json',
      horizontalPrize: 3.4,
    },
    {
      name: 'Artisan Brick',
      rarity: Rarity.RARE,
      url: 'https://nft.fragment.com/gift/ArtisanBrick-1.lottie.json',
      horizontalPrize: 3.4,
    },
    {
      name: 'Heroic Helmet',
      rarity: Rarity.EPIC,
      url: 'https://nft.fragment.com/gift/HeroicHelmet-1.lottie.json',
      horizontalPrize: 9.9,
    },
    {
      name: 'Mighty Arm',
      rarity: Rarity.EPIC,
      url: 'https://nft.fragment.com/gift/MightyArm-1.lottie.json',
      horizontalPrize: 9.9,
    },
    {
      name: 'Precious Peach',
      rarity: Rarity.EPIC,
      url: 'https://nft.fragment.com/gift/PreciousPeach-1.lottie.json',
      horizontalPrize: 9.9,
    },
    {
      name: "Durov's Cap",
      rarity: Rarity.LEGENDARY,
      url: 'https://nft.fragment.com/gift/DurovsCap-1.lottie.json',
      horizontalPrize: 36.3,
    },
    {
      name: 'Heart Locket',
      rarity: Rarity.LEGENDARY,
      url: 'https://nft.fragment.com/gift/HeartLocket-1.lottie.json',
      horizontalPrize: 36.3,
    },
    {
      name: 'Plush Pepe',
      rarity: Rarity.MYTHIC,
      url: 'https://nft.fragment.com/gift/PlushPepe-1.lottie.json',
      horizontalPrize: 160.1,
    },
  ];

/** ТЗ §5.1 — награды за вертикаль (все 20 подарков на уровне Lk) */
const VERTICAL_USD = [0.6, 1.2, 2.3, 4.6, 9.3, 18.6, 37.3, 74.6, 149.2, 298.3];

const LEVELS_L1_L10: Level[] = [
  Level.L1,
  Level.L2,
  Level.L3,
  Level.L4,
  Level.L5,
  Level.L6,
  Level.L7,
  Level.L8,
  Level.L9,
  Level.L10,
];

/** Idempotent TZ seed; reuse the same PrismaClient as prisma/seed.ts */
export async function seedTzData(prisma: PrismaClient): Promise<void> {
  for (const g of GIFTS) {
    await prisma.gift.upsert({
      where: { name: g.name },
      create: {
        name: g.name,
        rarity: g.rarity,
        url: g.url,
      },
      update: {
        rarity: g.rarity,
        url: g.url,
      },
    });
  }

  const levelKeys = Object.keys(CARD_PRICES) as (keyof typeof CARD_PRICES)[];
  for (const lk of levelKeys) {
    const level = lk as Level;
    const row = CARD_PRICES[lk];
    for (const rk of Object.keys(R_MAP) as (keyof typeof R_MAP)[]) {
      const rarity = R_MAP[rk];
      const price = row[rk as keyof typeof row];
      await prisma.price.upsert({
        where: {
          level_rarity: { level, rarity },
        },
        create: { level, rarity, price: new Prisma.Decimal(price) },
        update: { price: new Prisma.Decimal(price) },
      });
    }
  }

  for (let i = 0; i < LEVELS_L1_L10.length; i++) {
    const level = LEVELS_L1_L10[i];
    const usd = VERTICAL_USD[i];
    await prisma.verticalPrice.upsert({
      where: { level },
      create: { level, price: new Prisma.Decimal(usd) },
      update: { price: new Prisma.Decimal(usd) },
    });
  }

  for (const g of GIFTS) {
    await prisma.horizontalPrice.upsert({
      where: {
        name_rarity: { name: g.name, rarity: g.rarity },
      },
      create: {
        name: g.name,
        rarity: g.rarity,
        price: new Prisma.Decimal(g.horizontalPrize),
      },
      update: {
        price: new Prisma.Decimal(g.horizontalPrize),
      },
    });
  }

  console.log(
    `seed-tz-data: gifts=${GIFTS.length}, price rows=${levelKeys.length * 5}, vertical=${LEVELS_L1_L10.length}, horizontal=${GIFTS.length}`,
  );
}

async function runStandalone() {
  const prisma = new PrismaClient();
  try {
    await seedTzData(prisma);
  } catch (e) {
    console.error(e);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

if (require.main === module) {
  void runStandalone();
}
