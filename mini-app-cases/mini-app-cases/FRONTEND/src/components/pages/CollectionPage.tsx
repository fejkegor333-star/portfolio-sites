"use client";

import { useState, useMemo } from "react";
import {
  Trophy,
  Lock,
  CheckCircle2,
  Calendar,
  Sparkles,
  Loader2,
} from "lucide-react";
import { useCollectionHistory, useGiftsQuery } from "@/hooks/useAuthQuery";
import { useI18n } from "@/i18n/I18nContext";

interface CollectionPageProps {
  theme: "light" | "dark";
}

type ViewMode = "all" | "common" | "rare" | "epic" | "legendary" | "mythic";

// 20 подарков по редкостям
const gifts = [
  // Common (7)
  {
    id: 1,
    name: "Sharp Tongue",
    nameKey: "collectionGiftsUi.1",
    rarity: "common",
    color: "#10b981",
    emoji: "👅",
  },
  {
    id: 2,
    name: "Westside Sign",
    nameKey: "collectionGiftsUi.2",
    rarity: "common",
    color: "#10b981",
    emoji: "🤘",
  },
  {
    id: 3,
    name: "Scared Cat",
    nameKey: "collectionGiftsUi.3",
    rarity: "common",
    color: "#10b981",
    emoji: "🙀",
  },
  {
    id: 4,
    name: "Genie Lamp",
    nameKey: "collectionGiftsUi.4",
    rarity: "common",
    color: "#10b981",
    emoji: "🪔",
  },
  {
    id: 5,
    name: "Bonded Ring",
    nameKey: "collectionGiftsUi.5",
    rarity: "common",
    color: "#10b981",
    emoji: "💍",
  },
  {
    id: 6,
    name: "Gem Signet",
    nameKey: "collectionGiftsUi.6",
    rarity: "common",
    color: "#10b981",
    emoji: "💎",
  },
  {
    id: 7,
    name: "Magic Potion",
    nameKey: "collectionGiftsUi.7",
    rarity: "common",
    color: "#10b981",
    emoji: "🧪",
  },
  // Rare (7)
  {
    id: 8,
    name: "Ion Gem",
    nameKey: "collectionGiftsUi.8",
    rarity: "rare",
    color: "#3b82f6",
    emoji: "⚡",
  },
  {
    id: 9,
    name: "Mini Oscar",
    nameKey: "collectionGiftsUi.9",
    rarity: "rare",
    color: "#3b82f6",
    emoji: "🏆",
  },
  {
    id: 10,
    name: "Perfume Bottle",
    nameKey: "collectionGiftsUi.10",
    rarity: "rare",
    color: "#3b82f6",
    emoji: "🧴",
  },
  {
    id: 11,
    name: "Loot Bag",
    nameKey: "collectionGiftsUi.11",
    rarity: "rare",
    color: "#3b82f6",
    emoji: "💰",
  },
  {
    id: 12,
    name: "Astral Shard",
    nameKey: "collectionGiftsUi.12",
    rarity: "rare",
    color: "#3b82f6",
    emoji: "✨",
  },
  {
    id: 13,
    name: "Nail Bracelet",
    nameKey: "collectionGiftsUi.13",
    rarity: "rare",
    color: "#3b82f6",
    emoji: "📿",
  },
  {
    id: 14,
    name: "Artisan Brick",
    nameKey: "collectionGiftsUi.14",
    rarity: "rare",
    color: "#3b82f6",
    emoji: "🧱",
  },
  // Epic (3)
  {
    id: 15,
    name: "Heroic Helmet",
    nameKey: "collectionGiftsUi.15",
    rarity: "epic",
    color: "#8b5cf6",
    emoji: "⚔️",
  },
  {
    id: 16,
    name: "Mighty Arm",
    nameKey: "collectionGiftsUi.16",
    rarity: "epic",
    color: "#8b5cf6",
    emoji: "💪",
  },
  {
    id: 17,
    name: "Precious Peach",
    nameKey: "collectionGiftsUi.17",
    rarity: "epic",
    color: "#8b5cf6",
    emoji: "🍑",
  },
  // Legendary (2)
  {
    id: 18,
    name: "Durov's Cap",
    nameKey: "collectionGiftsUi.18",
    rarity: "legendary",
    color: "#f59e0b",
    emoji: "🧢",
  },
  {
    id: 19,
    name: "Heart Locket",
    nameKey: "collectionGiftsUi.19",
    rarity: "legendary",
    color: "#f59e0b",
    emoji: "💝",
  },
  // Mythic (1)
  {
    id: 20,
    name: "Plush Pepe",
    nameKey: "collectionGiftsUi.20",
    rarity: "mythic",
    color: "#ef4444",
    emoji: "🐸",
  },
];

// Награды за вертикали (уровни)
const levelRewards = [
  { level: 1, reward: 50 },
  { level: 2, reward: 100 },
  { level: 3, reward: 200 },
  { level: 4, reward: 400 },
  { level: 5, reward: 800 },
  { level: 6, reward: 1600 },
  { level: 7, reward: 3200 },
  { level: 8, reward: 6400 },
  { level: 9, reward: 12800 },
  { level: 10, reward: 25000 },
];

export function CollectionPage({ theme }: CollectionPageProps) {
  const { t } = useI18n();
  const [collection, setCollection] = useState<Record<string, boolean>>({});
  const [viewMode, setViewMode] = useState<ViewMode>("all");
  const { data: historyData, isLoading: isHistoryLoading } =
    useCollectionHistory();
  const { data: giftsData, isLoading: isGiftsLoading } = useGiftsQuery();

  console.log("🔍 CollectionPage state:", {
    historyLoading: isHistoryLoading,
    historyData: historyData?.history?.length || 0,
    giftsLoading: isGiftsLoading,
    giftsData: giftsData?.length || 0,
  });

  // Конвертируем историю в коллекцию (giftId-level -> true)
  const collectionFromHistory = useMemo(() => {
    const result: Record<string, boolean> = {};

    if (historyData?.history && giftsData) {
      console.log("📦 Processing history:", {
        historyItems: historyData.history.length,
        giftsCount: giftsData.length,
      });

      historyData.history.forEach((item) => {
        // Заполняем только ячейки где userId !== null
        if (item.userId === null) {
          return;
        }

        // Найдём соответствие в моковых данных gifts по имени
        const mockGift = gifts.find((g) => g.name === item.name);
        if (!mockGift) {
          console.log("❌ Mock gift not found for name:", item.name);
          return;
        }

        // Извлекаем номер уровня из строки "L1", "L2" и т.д.
        const levelNum = parseInt(item.level.replace("L", ""));

        // Создаём ключ вида "giftId-level" используя mock ID
        const key = `${mockGift.id}-${levelNum}`;
        result[key] = true;
        console.log("✅ Unlocked:", key, `(${item.name} ${item.level})`);
      });
    }

    console.log("📊 Total unlocked cells:", Object.keys(result).length);
    return result;
  }, [historyData, giftsData]);

  // Объединяем с локальной коллекцией
  const mergedCollection = { ...collection, ...collectionFromHistory };

  const filteredGifts =
    viewMode === "all"
      ? gifts
      : gifts.filter((gift) => gift.rarity === viewMode);

  const isCellUnlocked = (giftId: number, level: number) => {
    return mergedCollection[`${giftId}-${level}`] || false;
  };

  const isVerticalComplete = (level: number) => {
    return gifts.every((gift) => isCellUnlocked(gift.id, level));
  };

  const isHorizontalComplete = (giftId: number) => {
    return Array.from({ length: 10 }, (_, i) => i + 1).every((level) =>
      isCellUnlocked(giftId, level)
    );
  };

  const getProgress = () => {
    const total = gifts.length * 10;
    const unlocked = Object.keys(mergedCollection).filter(
      (key) => mergedCollection[key]
    ).length;
    return Math.round((unlocked / total) * 100);
  };

  return (
    <div
      className="h-screen pb-32 flex flex-col transition-colors duration-300 overflow-hidden"
      style={{ backgroundColor: "var(--bg)" }}
    >
      <div className="flex-1 flex flex-col max-w-7xl mx-auto w-full">
        {/* Compact Header */}
        <div
          className="px-4 py-3 flex items-center justify-between"
          style={{
            background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
          }}
        >
          <div className="flex items-center gap-2">
            <Trophy className="w-5 h-5 text-white" />
            <div>
              <h1 className="text-lg font-bold text-white">
                {t("collectionPageUi.title")}
              </h1>
              <p className="text-white/80 text-[10px]">
                {t("collectionPageUi.progressLine").replace(
                  "{pct}",
                  String(getProgress())
                )}
              </p>
            </div>
          </div>

          {/* Compact Filters */}
          <div className="flex gap-1">
            {[
              { id: "all", label: t("collectionPageUi.filterAll"), color: "#667eea" },
              { id: "common", label: "C", color: "#10b981" },
              { id: "rare", label: "R", color: "#3b82f6" },
              { id: "epic", label: "E", color: "#8b5cf6" },
              { id: "legendary", label: "L", color: "#f59e0b" },
              { id: "mythic", label: "M", color: "#ef4444" },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setViewMode(tab.id as ViewMode)}
                className="w-8 h-8 rounded-lg text-[10px] font-bold transition-all duration-300"
                style={{
                  backgroundColor:
                    viewMode === tab.id ? tab.color : "rgba(255,255,255,0.2)",
                  color: "white",
                }}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Compact Table */}
        <div className="flex-1 overflow-auto px-2 py-2">
          <div className="min-w-max">
            {/* Header Row */}
            <div
              className="flex gap-1 mb-1 sticky top-0 z-10"
              style={{ backgroundColor: "var(--bg)" }}
            >
              {Array.from({ length: 10 }, (_, i) => i + 1).map((level) => (
                <div
                  key={level}
                  className="w-10 h-10 flex items-center justify-center font-bold text-[10px] rounded-lg"
                  style={{
                    color: "var(--text)",
                    backgroundColor: "var(--surface)",
                  }}
                >
                  L{level}
                </div>
              ))}
              <div className="w-16 shrink-0" />
            </div>

            {/* Gift Rows */}
            {filteredGifts.map((gift) => (
              <div key={gift.id} className="flex gap-1 mb-1">
                {/* Level Cells */}
                {Array.from({ length: 10 }, (_, i) => i + 1).map((level) => {
                  const unlocked = isCellUnlocked(gift.id, level);
                  return (
                    <div
                      key={level}
                      className="w-10 h-10 shrink-0 rounded-lg flex items-center justify-center transition-all duration-200"
                      style={{
                        backgroundColor: unlocked
                          ? gift.color
                          : "var(--surface)",
                        border: `2px solid ${
                          unlocked ? gift.color : "var(--border)"
                        }`,
                      }}
                    >
                      {unlocked ? (
                        <CheckCircle2 className="w-4 h-4 text-white" />
                      ) : (
                        <Lock
                          className="w-3 h-3"
                          style={{ color: "var(--text-secondary)" }}
                        />
                      )}
                    </div>
                  );
                })}

                {/* Reward Button */}
                <div className="w-16 h-10 shrink-0">
                  <button
                    disabled={!isHorizontalComplete(gift.id)}
                    aria-label={t("collectionPageUi.giftRowRewardAria")
                      .replace("{gift}", t(gift.nameKey))
                      .replace(
                        "{status}",
                        isHorizontalComplete(gift.id)
                          ? t("collectionPageUi.rewardReady")
                          : t("collectionPageUi.rewardLocked")
                      )}
                    className="w-full h-full rounded-lg text-[9px] font-bold transition-all duration-200 disabled:opacity-20"
                    style={{
                      backgroundColor: isHorizontalComplete(gift.id)
                        ? gift.color
                        : "var(--surface)",
                      color: isHorizontalComplete(gift.id)
                        ? "white"
                        : "var(--text-secondary)",
                      border: `2px solid ${
                        isHorizontalComplete(gift.id)
                          ? gift.color
                          : "var(--border)"
                      }`,
                    }}
                  >
                    $$$
                  </button>
                </div>
              </div>
            ))}

            {/* Bottom Rewards Row */}
            <div
              className="flex gap-1 mt-2 pt-2 pb-8 mb-8 border-t-2 sticky bottom-0"
              style={{
                borderColor: "var(--border)",
                backgroundColor: "var(--bg)",
              }}
            >
              {levelRewards.map(({ level, reward }) => (
                <div key={level} className="w-10 shrink-0">
                  <button
                    disabled={!isVerticalComplete(level)}
                    aria-label={t("collectionPageUi.levelRewardAria")
                      .replace("{level}", String(level))
                      .replace(
                        "{status}",
                        isVerticalComplete(level)
                          ? t("collectionPageUi.rewardReady")
                          : t("collectionPageUi.rewardLocked")
                      )}
                    className="w-full h-10 rounded-lg text-[9px] font-bold transition-all duration-200 disabled:opacity-20"
                    style={{
                      backgroundColor: isVerticalComplete(level)
                        ? "#f59e0b"
                        : "var(--surface)",
                      color: isVerticalComplete(level)
                        ? "white"
                        : "var(--text-secondary)",
                      border: `2px solid ${
                        isVerticalComplete(level) ? "#f59e0b" : "var(--border)"
                      }`,
                    }}
                  >
                    ${reward}
                  </button>
                </div>
              ))}
              <div className="w-16 shrink-0" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
