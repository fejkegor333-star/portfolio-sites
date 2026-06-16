"use client";

import { useEffect, useState, useMemo, useRef } from "react";
import Link from "next/link";
import { AppHeader } from "@/components/header/AppHeader";
import { GameBoard } from "@/components/GameBoard";
import { GiftInventory } from "@/components/GiftInventory";
import { GiftsCarousel } from "@/components/GiftsCarousel";
import { BottomTabs } from "@/components/BottomTabs";
import { RulesModal } from "@/components/RulesModal";
import {
  PackOpeningAnimation,
  type PackOpeningAnimationItem,
} from "@/components/PackOpeningAnimation";
import {
  useMoveItemToCraftTable,
  useGiftsQuery,
  useCraftTable,
  useUserInventory,
} from "@/hooks/useAuthQuery";
import { CollectionGridPanel } from "@/components/collection/CollectionGridPanel";
import { CollectionMechanicsPanel } from "@/components/collection/CollectionMechanicsPanel";
import {
  COLLECTION_GIFT_ORDER,
  COLLECTION_TOTAL_LINES,
  countCollectionLinesCompleted,
} from "@/data/collectionTz";
import { MarketDialog } from "@/components/market/MarketDialog";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import type { AxiosError } from "axios";
import { useAuthStore } from "@/store/authStore";
import { useSessionReady } from "@/hooks/useAuthQuery";
import { getMiniAppGreetingName } from "@/lib/utils/telegram";
import { useTheme } from "@/contexts/ThemeContext";
import { Toast } from "@/components/Toast";
import { LottieIcon } from "@/components/onboarding/LottieIcon";
import { HelpCircle } from "lucide-react";
import { pickDefaultCraftGiftId } from "@/utils/pickDefaultCraftGiftId";
import { RecipePanel } from "@/components/craft/RecipePanel";
import { useI18n } from "@/i18n/I18nContext";

type PackItem = PackOpeningAnimationItem;

const TOY_BEAR_LOTTIE_BASE =
  "https://cdn.changes.tg/gifts/models/Toy%20Bear/lottie/";

/** Варианты «полярных» / зимних медведей (Toy Bear) — три случайных на баннер «Инвентарь» */
const INVENTORY_POLAR_LOTTIE_POOL = [
  `${TOY_BEAR_LOTTIE_BASE}Polar%20Bear.json`,
  `${TOY_BEAR_LOTTIE_BASE}Night%20Cub.json`,
  `${TOY_BEAR_LOTTIE_BASE}Bearly%20Visible.json`,
  `${TOY_BEAR_LOTTIE_BASE}Snowman.json`,
  `${TOY_BEAR_LOTTIE_BASE}Lunaris.json`,
  `${TOY_BEAR_LOTTIE_BASE}Cotton.json`,
  `${TOY_BEAR_LOTTIE_BASE}Ursa%20Major.json`,
] as const;

function pickThreeRandomPolarLotties(): string[] {
  const pool = [...INVENTORY_POLAR_LOTTIE_POOL];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, 3);
}

function firstEmptyCraftCell(
  craftTable: { positionX: number; positionY: number }[],
  width = 4,
  height = 4
): { positionX: number; positionY: number } | null {
  const occupied = new Set(
    craftTable.map((i) => `${i.positionX},${i.positionY}`)
  );
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (!occupied.has(`${x},${y}`)) {
        return { positionX: x, positionY: y };
      }
    }
  }
  return null;
}

export default function CraftPage() {
  const { t } = useI18n();
  const [user, setUser] = useState<string>(t("common.player"));
  const [balance, setBalance] = useState(123.45);
  const [isRulesOpen, setIsRulesOpen] = useState(false);
  const [isCollectionOpen, setIsCollectionOpen] = useState(false);
  const [collectionRulesOpen, setCollectionRulesOpen] = useState(false);
  const [packItems, setPackItems] = useState<PackItem[] | null>(null);
  const [selectedGiftId, setSelectedGiftId] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [craftDialog, setCraftDialog] = useState<string | null>(null);
  const [packMovedOpen, setPackMovedOpen] = useState(false);
  const [craftMode, setCraftMode] = useState<"crafts" | "recipes">("crafts");
  const inventoryPolarLottiesRef = useRef<string[] | null>(null);
  if (inventoryPolarLottiesRef.current === null) {
    inventoryPolarLottiesRef.current = pickThreeRandomPolarLotties();
  }
  const inventoryPolarLotties = inventoryPolarLottiesRef.current;
  const { theme } = useTheme();
  const moveItemMutation = useMoveItemToCraftTable();
  const craftTableQuery = useCraftTable(selectedGiftId);
  const { user: profileUser, token: authToken } = useAuthStore();
  const sessionReady = useSessionReady();
  const { data: seasonInfo } = useQuery({
    queryKey: ["collection", "season"],
    queryFn: () => api.getCollectionSeasonInfo(),
    enabled: sessionReady,
  });

  const { data: giftsData, isLoading: isGiftsLoading } = useGiftsQuery();
  const { data: invData, isLoading: invLoading } = useUserInventory();

  useEffect(() => {
    if (selectedGiftId != null) return;
    if (!giftsData?.length) return;
    if (invLoading) return;
    const id = pickDefaultCraftGiftId(giftsData, invData?.collection);
    if (id) setSelectedGiftId(id);
  }, [giftsData, invData, invLoading, selectedGiftId]);

  const orderedCollectionGifts = useMemo(() => {
    if (!giftsData?.length) return [];
    const byName = new Map(giftsData.map((g) => [g.name, g]));
    return COLLECTION_GIFT_ORDER.map((name) => byName.get(name)).filter(
      Boolean
    ) as {
      id: string;
      name: string;
      rarity: string;
      url: string;
    }[];
  }, [giftsData]);

  const unlockedCells = useMemo(() => {
    const s = new Set<string>();
    for (const it of invData?.collection ?? []) {
      if (it.level === "L0" || it.quantity <= 0) continue;
      s.add(`${it.gift.id}|${it.level}`);
    }
    return s;
  }, [invData?.collection]);

  const completedCollectionLines = useMemo(
    () => countCollectionLinesCompleted(orderedCollectionGifts, unlockedCells),
    [orderedCollectionGifts, unlockedCells]
  );

  const collectionLineProgressPct =
    COLLECTION_TOTAL_LINES > 0
      ? Math.min(
          100,
          (completedCollectionLines / COLLECTION_TOTAL_LINES) * 100
        )
      : 0;

  const handleInventoryItemClick = (item: {
    giftName: string;
    level: number;
    count: number;
    lottieUrl: string;
    itemId: string;
  }) => {
    if (!selectedGiftId) {
      setToastMessage(t("craftPageUi.pickGiftFirst"));
      return;
    }
    if (moveItemMutation.isPending) {
      return;
    }

    if (craftTableQuery.isPending) {
      setToastMessage(t("craftPageUi.craftTableLoading"));
      return;
    }

    if (craftTableQuery.isError) {
      const err = craftTableQuery.error as AxiosError<{ message?: string }>;
      setToastMessage(
        err.response?.data?.message ||
          t("craftPageUi.craftTableLoadFailed")
      );
      void craftTableQuery.refetch();
      return;
    }

    const empty = firstEmptyCraftCell(craftTableQuery.data?.craftTable ?? []);

    if (!empty) {
      setToastMessage(t("craftPageUi.noFreeCells"));
      return;
    }

    moveItemMutation.mutate(
      {
        itemId: item.itemId,
        positionX: empty.positionX,
        positionY: empty.positionY,
        giftId: selectedGiftId,
      },
      {
        onError: (e) => {
          const ax = e as AxiosError<{ message?: string }>;
          setToastMessage(
            ax.response?.data?.message ||
              ax.message ||
              t("craftPageUi.placeCardFailed")
          );
        },
      }
    );
  };

  useEffect(() => {
    setUser(getMiniAppGreetingName(profileUser, t("common.player")));
  }, [profileUser, authToken, sessionReady]);

  useEffect(() => {
    if (typeof window === "undefined" || !window.Telegram?.WebApp) return;
    let n = 0;
    const id = setInterval(() => {
      n += 1;
      setUser(
        getMiniAppGreetingName(useAuthStore.getState().user, t("common.player"))
      );
      if (n >= 80 || window.Telegram?.WebApp?.initData?.trim()) {
        clearInterval(id);
      }
    }, 100);
    return () => clearInterval(id);
  }, []);

  const handleTabChange = (
    tab: "home" | "giveaways" | "craft" | "market" | "profile"
  ) => {
    switch (tab) {
      case "home":
        window.location.href = "/";
        break;
      case "giveaways":
        window.location.href = "/?tab=giveaways";
        break;
      case "craft":
        setIsCollectionOpen(false);
        break;
      case "market":
        window.location.href = "/?tab=market";
        break;
      case "profile":
        window.location.href = "/?tab=profile";
        break;
    }
  };

  return (
    <main
      className="flex flex-col transition-colors duration-300"
      style={{ backgroundColor: "#ffffff" }}
    >
      <AppHeader balance={balance} onBalanceUpdate={setBalance} />

      <div className="mx-auto flex min-w-0 w-full max-w-4xl flex-1 flex-col gap-4 px-4 pb-24 pt-4">
        <div
          className="relative w-full overflow-hidden rounded-xl border border-white/25 shadow-[0_8px_24px_rgba(0,0,0,0.12)]"
          style={{
            background: "linear-gradient(135deg, #7b5dfb 0%, #a78bfa 100%)",
          }}
        >
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setCollectionRulesOpen(true);
            }}
            className="absolute top-2.5 right-2.5 z-20 w-8 h-8 rounded-full flex items-center justify-center hover:bg-black/20 transition-colors"
            aria-label={t("craftPageUi.collectionRulesAria")}
          >
            <HelpCircle strokeWidth={3} className="w-5 h-5 text-black" />
          </button>

          <div
            role="button"
            tabIndex={0}
            onClick={() => setIsCollectionOpen((prev) => !prev)}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                setIsCollectionOpen((prev) => !prev);
              }
            }}
            className="relative cursor-pointer min-h-[80px] px-4 py-4 pr-14 transition-transform duration-300 hover:scale-[1.01] flex flex-row items-center justify-center gap-2 sm:gap-4"
          >
            <div
              className="absolute pointer-events-none"
              style={{
                top: "-40px",
                left: "-40px",
                width: "180px",
                height: "180px",
                background:
                  "radial-gradient(circle, rgba(255,255,255,0.22), transparent 70%)",
                zIndex: 0,
              }}
            />
            <div
              className="absolute inset-0 pointer-events-none opacity-40"
              style={{
                backgroundImage: `
                  linear-gradient(135deg, rgba(255,255,255,0.06) 25%, transparent 25%),
                  linear-gradient(225deg, rgba(255,255,255,0.06) 25%, transparent 25%)
                `,
                backgroundSize: "18px 18px",
              }}
            />
            <div className="relative z-10 flex min-w-0 flex-row flex-nowrap items-center justify-center gap-2 sm:gap-3">
              <div className="flex h-[34px] shrink-0 items-center gap-1 sm:gap-1.5">
                <LottieIcon
                  size={34}
                  animationUrl="https://cdn.changes.tg/gifts/models/Plush%20Pepe/lottie/Amalgam.json"
                  fallbackIcon={<span className="text-2xl">🎁</span>}
                />
                <LottieIcon
                  size={34}
                  animationUrl="https://cdn.changes.tg/gifts/models/Plush%20Pepe/lottie/Cozy%20Galaxy.json"
                  fallbackIcon={<span className="text-2xl">🎁</span>}
                />
                <LottieIcon
                  size={34}
                  animationUrl="https://cdn.changes.tg/gifts/models/Plush%20Pepe/lottie/Hothead.json"
                  fallbackIcon={<span className="text-2xl">🎁</span>}
                />
              </div>
              <h2
                className="shrink-0 font-extrabold text-xl sm:text-2xl leading-tight ml-3"
                style={{
                  color: "#F7D250",
                  textShadow: "0 2px 8px rgba(0,0,0,0.4)",
                  letterSpacing: "0.5px",
                }}
              >
                {t("craftPageUi.collectionTitle")}
              </h2>
            </div>
          </div>

          <div
            className="px-3 pb-3 pt-2 border-t border-white/25"
            style={{ backgroundColor: "rgba(0,0,0,0.08)" }}
            role="status"
          >
            <div className="flex min-w-0 items-center justify-between text-sm font-bold text-black gap-2">
              <span className="shrink-0">{t("craftPageUi.collectionProgress")}</span>
              <span className="font-mono text-right tabular-nums text-black text-xs sm:text-sm">
                {t("craftPageUi.collectionProgressRight")
                  .replace("{done}", String(completedCollectionLines))
                  .replace("{total}", String(COLLECTION_TOTAL_LINES))
                  .replace("{pct}", String(Math.round(collectionLineProgressPct)))}
              </span>
            </div>
            <div
              className="h-2.5 w-full rounded-full overflow-hidden shrink-0 mt-2"
              style={{ backgroundColor: "rgba(255,255,255,0.35)" }}
              role="progressbar"
              aria-valuenow={Math.round(collectionLineProgressPct)}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <div
                className="h-full rounded-full transition-all duration-500 ease-out box-border"
                style={{
                  width: `${collectionLineProgressPct}%`,
                  maxWidth: "100%",
                  background:
                    collectionLineProgressPct >= 100
                      ? "linear-gradient(90deg, #15803d, #4ade80)"
                      : "linear-gradient(90deg, #1e40af, #60a5fa, #F7D250)",
                }}
              />
            </div>
            {seasonInfo?.resetNotice ? (
              <p className="mt-2 text-center text-sm font-bold text-black leading-snug">
                {t("craftPageUi.fullCollectionValue")}
              </p>
            ) : null}
          </div>
        </div>

        {isCollectionOpen ? (
          <div className="relative -mx-2 min-w-0 w-[calc(100%+1rem)] max-w-none sm:-mx-3 sm:w-[calc(100%+1.5rem)]">
            <CollectionGridPanel
              giftsOrdered={orderedCollectionGifts}
              unlockedSet={unlockedCells}
              loading={isGiftsLoading || invLoading}
            />
          </div>
        ) : (
          <div className="mx-auto flex w-full min-w-0 max-w-4xl flex-col gap-4 pb-8">
            <Link
              href="/craft/assortment"
              className="relative block w-full overflow-hidden rounded-xl border border-white/25 shadow-[0_8px_24px_rgba(0,0,0,0.12)] no-underline transition-transform duration-300 hover:scale-[1.01] active:scale-[0.99]"
              style={{
                background: "linear-gradient(135deg, #7b5dfb 0%, #a78bfa 100%)",
              }}
            >
              <div className="relative flex min-h-[80px] flex-row items-center justify-center gap-2 px-4 py-4 pr-14 transition-transform duration-300 sm:gap-4">
                <div
                  className="pointer-events-none absolute"
                  style={{
                    top: "-40px",
                    left: "-40px",
                    width: "180px",
                    height: "180px",
                    background:
                      "radial-gradient(circle, rgba(255,255,255,0.22), transparent 70%)",
                    zIndex: 0,
                  }}
                />
                <div
                  className="pointer-events-none absolute inset-0 opacity-40"
                  style={{
                    backgroundImage: `
                  linear-gradient(135deg, rgba(255,255,255,0.06) 25%, transparent 25%),
                  linear-gradient(225deg, rgba(255,255,255,0.06) 25%, transparent 25%)
                `,
                    backgroundSize: "18px 18px",
                  }}
                />
                <div className="relative z-10 flex min-w-0 flex-row flex-nowrap items-center justify-center gap-2 sm:gap-3">
                  <div className="flex h-[34px] shrink-0 items-center gap-1 sm:gap-1.5">
                    {inventoryPolarLotties.map((url) => (
                      <LottieIcon
                        key={url}
                        size={34}
                        animationUrl={url}
                        fallbackIcon={<span className="text-2xl">🐻</span>}
                      />
                    ))}
                  </div>
                  <span
                    className="shrink-0 font-extrabold text-xl sm:text-2xl leading-tight ml-3"
                    style={{
                      color: "#F7D250",
                      textShadow: "0 2px 8px rgba(0,0,0,0.4)",
                      letterSpacing: "0.5px",
                    }}
                  >
                    {t("craftPageUi.inventoryTitle")}
                  </span>
                </div>
              </div>
            </Link>
            <div className="flex flex-col gap-4">
              <GiftsCarousel
                onOpenRules={() => setIsRulesOpen(true)}
                selectedGiftId={selectedGiftId}
                onGiftSelect={setSelectedGiftId}
                inventorySlot={
                  selectedGiftId ? (
                    <div className="flex flex-col gap-2">
                      <div className="rounded-2xl p-3 border border-black/10 bg-white">
                        <div className="flex gap-2.5">
                          <button
                            type="button"
                            onClick={() => setCraftMode("crafts")}
                            className={`min-w-0 flex-1 rounded-xl border border-black/20 py-3 text-xs font-black transition-colors ${
                              craftMode === "crafts"
                                ? "bg-[#F7D250] text-black shadow-[inset_0_1px_0_rgba(255,255,255,0.35)]"
                                : "bg-[rgb(147_144_165/0.34)] text-black hover:bg-[rgb(147_144_165/0.44)]"
                            }`}
                          >
                            {t("craftUi.crafts")}
                          </button>
                          <button
                            type="button"
                            onClick={() => setCraftMode("recipes")}
                            className={`min-w-0 flex-1 rounded-xl border border-black/20 py-3 text-xs font-black transition-colors ${
                              craftMode === "recipes"
                                ? "bg-[#F7D250] text-black shadow-[inset_0_1px_0_rgba(255,255,255,0.35)]"
                                : "bg-[rgb(147_144_165/0.34)] text-black hover:bg-[rgb(147_144_165/0.44)]"
                            }`}
                          >
                            {t("craftUi.recipes")}
                          </button>
                        </div>
                      </div>

                      {craftMode === "crafts" ? (
                        <GiftInventory
                          variant="embedded"
                          theme={theme}
                          onItemClick={handleInventoryItemClick}
                          selectedGiftId={selectedGiftId}
                          moveToCraftPending={moveItemMutation.isPending}
                        />
                      ) : (
                        <RecipePanel selectedGiftId={selectedGiftId} />
                      )}
                    </div>
                  ) : (
                    <p className="py-1 text-center text-xs font-bold text-black/75">
                      {t("craftPageUi.pickGiftHint")}
                    </p>
                  )
                }
              />
              <GameBoard
                theme={theme}
                selectedGiftId={selectedGiftId}
                onActionMessage={(msg) => setCraftDialog(msg)}
              />
            </div>
          </div>
        )}
      </div>
      <BottomTabs activeTab="craft" onTabChange={handleTabChange} />
      <RulesModal isOpen={isRulesOpen} onClose={() => setIsRulesOpen(false)} />
      {packItems && (
        <PackOpeningAnimation
          items={packItems}
          onComplete={() => {
            setPackItems(null);
            setPackMovedOpen(true);
          }}
        />
      )}
      <MarketDialog
        open={collectionRulesOpen}
        onClose={() => setCollectionRulesOpen(false)}
        title=""
        hideTitle
        message=""
        tone="info"
        closeLabel={t("rulesUi.closeLabel")}
        maxWidthClass="max-w-lg sm:max-w-xl"
        contentAlign="start"
        children={
          <CollectionMechanicsPanel
            seasonInfo={seasonInfo}
            hideProgressSummary
          />
        }
      />
      <MarketDialog
        open={craftDialog !== null}
        onClose={() => setCraftDialog(null)}
        title={t("navigation.craft")}
        message={craftDialog ?? ""}
        tone="info"
      />
      <MarketDialog
        open={packMovedOpen}
        onClose={() => setPackMovedOpen(false)}
        title=""
        hideTitle
        message={t("craftPageUi.movedToInventory")}
        tone="success"
        closeLabel={t("common.ok")}
        panelVariant="inventory"
      />
      {toastMessage && (
        <Toast
          message={toastMessage}
          type="info"
          onClose={() => setToastMessage(null)}
          duration={4000}
        />
      )}
    </main>
  );
}
