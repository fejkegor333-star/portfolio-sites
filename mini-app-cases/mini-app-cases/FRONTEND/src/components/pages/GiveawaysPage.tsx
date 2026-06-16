"use client";

import React, { useMemo } from "react";
import { Gift } from "@/data/gifts";
import { PRIZE_THRESHOLDS } from "@/data/giveaways";
import { GiveawayCard } from "@/components/giveaways/GiveawayCard";
import { GiveawayCardSkeleton } from "@/components/giveaways/GiveawayCardSkeleton";
import { Gift as GiftIcon, HelpCircle } from "lucide-react";
import {
  GiftLottieTile,
  OptimizedLottie,
} from "@/components/shared/OptimizedLottie";
import { useModalStore } from "@/store/modalStore";
import {
  useGiveaways,
  useGiftsQuery,
  useMyGiveawayEntries,
  useUserInventory,
} from "@/hooks/useAuthQuery";
import { giftFromGiveawayDto } from "@/lib/giveawayUi";
import { apiGiftToUiGift } from "@/lib/giftCatalog";
import { isGiveawayEntryPausedUtc } from "@/utils/giveawayEntryPauseUtc";
import { SURFACE_PANEL } from "@/lib/uiSurfaceTokens";
import { useI18n } from "@/i18n/I18nContext";

function getCurrentPrizes(entriesCount: number) {
  let prizes = 0;
  for (const threshold of PRIZE_THRESHOLDS) {
    if (entriesCount >= threshold.entries) {
      prizes = threshold.prizes;
    }
  }
  return prizes;
}

export function GiveawaysPage() {
  const { openDepositModal, openRulesModal } = useModalStore();
  const { t, language } = useI18n();

  const { data: giveawaysData, isLoading: giveawaysLoading, error } =
    useGiveaways();
  const { data: giftsApi, isLoading: giftsLoading } = useGiftsQuery();
  const { data: invData, isLoading: invLoading } = useUserInventory();
  const { data: myEntriesData, isLoading: myEntriesLoading } = useMyGiveawayEntries();

  const giveawaysList = giveawaysData?.giveaways ?? [];
  const listPauseDeposit = isGiveawayEntryPausedUtc();

  /** Всегда 20 слотов: каталог подарков по возрастанию цены, розыгрыш подставляется по id/имени. */
  const showcaseRows = useMemo(() => {
    if (!giftsApi?.length) return [];
    const ui = [...giftsApi.map(apiGiftToUiGift)]
      .sort((a, b) => a.price - b.price || a.name.localeCompare(b.name))
      .slice(0, 20);
    return ui.map((gift) => {
      const giveaway = giveawaysList.find(
        (w) => w.gift.id === gift.id || w.gift.name === gift.name
      );
      return { gift, giveaway };
    });
  }, [giftsApi, giveawaysList]);

  const listLoading = giveawaysLoading || giftsLoading;

  const l10Stacks = useMemo(
    () =>
      (invData?.collection ?? []).filter(
        (it) => it.level === "L10" && it.quantity > 0
      ),
    [invData?.collection]
  );
  const l10TotalQty = useMemo(
    () => l10Stacks.reduce((s, it) => s + it.quantity, 0),
    [l10Stacks]
  );

  const myActiveEvents = useMemo(() => {
    const rows = myEntriesData ?? [];
    const nowTs = Date.now();
    const grouped = new Map<
      string,
      {
        giveawayId: string;
        giveaway: (typeof rows)[number]["giveaway"];
        entriesCount: number;
      }
    >();

    for (const row of rows) {
      const g = row.giveaway;
      if (!g) continue;
      if (g.status !== "ACTIVE") continue;
      if (new Date(g.endsAt).getTime() <= nowTs) continue;

      const existing = grouped.get(row.giveawayId);
      if (!existing) {
        grouped.set(row.giveawayId, {
          giveawayId: row.giveawayId,
          giveaway: g,
          entriesCount: 1,
        });
        continue;
      }
      existing.entriesCount += 1;
    }

    return [...grouped.values()].sort(
      (a, b) =>
        new Date(a.giveaway.endsAt).getTime() - new Date(b.giveaway.endsAt).getTime()
    );
  }, [myEntriesData]);

  const handleEnterGiveaway = (
    gift: Gift,
    giveawayId: string,
    count?: number
  ) => {
    openDepositModal(gift, giveawayId, count);
  };

  return (
    <div className="relative bg-(--bg) z-30 pb-32 sm:pb-28 md:pb-32">
      <div className="max-w-6xl mx-auto xxs:p-4 xs:p-4 space-y-4 sm:space-y-5 md:space-y-6">
        <div
          className="relative z-30 rounded-2xl xxs:p-4 xs:p-4 sm:p-6 transition-all duration-300 hover:scale-[1.01]"
          style={{ backgroundColor: SURFACE_PANEL }}
        >
          <div className="flex items-center justify-between xxs:mb-2 xs:mb-2 sm:mb-4">
            <div className="flex items-center gap-2">
              <OptimizedLottie
                lottieUrl="https://cdn.changes.tg/gifts/models/Jack-in-the-Box/lottie/Joker.json"
                loop={true}
                className="xxs:w-6 xxs:h-6 xs:w-8 xs:h-8"
                quality="low"
                lazy={false}
                fallback={
                  <GiftIcon className="xxs:w-6 xxs:h-6 xs:w-8 xs:h-8 text-black" />
                }
              />
              <h2 className="xxs:text-lg xs:text-2xl font-black text-black transition-all duration-300">
                {t("giveawaysUi.activeEvents")}
              </h2>
            </div>
            <button
              onClick={() => openRulesModal()}
              className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-black/20 transition-colors"
              aria-label={t("rulesUi.title")}
            >
              <HelpCircle
                strokeWidth={3}
                className="w-5 h-5 text-black"
              />
            </button>
          </div>

          {listLoading ? (
            <div
              className="flex max-w-full min-w-0 flex-nowrap gap-3 overflow-x-auto overflow-y-hidden pl-1.5 xxs:pl-2 scrollbar-hide"
              style={{ WebkitOverflowScrolling: "touch" }}
            >
              {Array.from({ length: 10 }).map((_, i) => (
                <div
                  key={i}
                  className="w-[min(86vw,12.5rem)] shrink-0"
                >
                  <GiveawayCardSkeleton />
                </div>
              ))}
            </div>
          ) : error ? (
            <div className="text-center py-8 text-black/70">
              <p>{t("giveawaysUi.loadFailed")}</p>
            </div>
          ) : showcaseRows.length === 0 ? (
            <div className="text-center py-8 text-black/80 font-semibold">
              {t("giveawaysUi.catalogNotLoaded")}
            </div>
          ) : (
            <div
              className="flex max-w-full min-w-0 flex-nowrap gap-3 overflow-x-auto overflow-y-hidden pl-1.5 xxs:pl-2 scrollbar-hide"
              style={{ WebkitOverflowScrolling: "touch" }}
            >
              {showcaseRows.map(({ gift, giveaway }) => {
                const entriesCount = giveaway?.entriesCount ?? 0;
                const currentPrizes = getCurrentPrizes(entriesCount);
                const isActive = giveaway?.status === "ACTIVE";
                const canQuickEnter =
                  Boolean(giveaway) && isActive && !listPauseDeposit;

                return (
                  <div
                    key={gift.id}
                    className={`w-[min(86vw,12.5rem)] shrink-0 min-w-0 ${giveaway ? "cursor-pointer" : ""}`}
                  >
                    <GiveawayCard
                      gift={gift}
                      entriesCount={entriesCount}
                      currentPrizes={currentPrizes}
                      hasEntered={false}
                      onOpenDetail={undefined}
                      enterDisabled={!canQuickEnter}
                      enterLabel={
                        !giveaway
                          ? t("giveawaysUi.enterSoon")
                          : listPauseDeposit
                            ? t("giveawaysUi.enterPause")
                            : isActive
                              ? t("giveawaysUi.enterDepositL10")
                              : t("giveawaysUi.enterSoon")
                      }
                      onEnter={() => {
                        if (giveaway) {
                          handleEnterGiveaway(
                            gift,
                            giveaway.id,
                            giveaway.entriesCount
                          );
                        }
                      }}
                    />
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div
          className="relative z-30 rounded-2xl xxs:p-4 xs:p-4 sm:p-6 transition-all duration-300 hover:scale-[1.01]"
          style={{ backgroundColor: SURFACE_PANEL }}
        >
          <div className="flex items-center xxs:mb-2 xs:mb-2 sm:mb-4">
            <div className="flex items-center gap-2">
              <OptimizedLottie
                lottieUrl="https://cdn.changes.tg/gifts/models/Jack-in-the-Box/lottie/Joker.json"
                loop={true}
                className="xxs:w-6 xxs:h-6 xs:w-8 xs:h-8"
                quality="low"
                lazy={false}
                fallback={
                  <GiftIcon className="xxs:w-6 xxs:h-6 xs:w-8 xs:h-8 text-black" />
                }
              />
              <h2 className="xxs:text-lg xs:text-2xl font-black text-black transition-all duration-300">
                {t("giveawaysUi.eventsYouParticipate")}
              </h2>
            </div>
          </div>

          <div className="mt-2">
            {myEntriesLoading ? (
              <div className="text-sm font-semibold text-black/60 py-4 px-2">
                {t("giveawaysUi.loadingMyEntries")}
              </div>
            ) : myActiveEvents.length === 0 ? (
              <div className="text-center py-6">
                <p className="text-sm font-bold text-black/70">
                  {t("giveawaysUi.noActiveEvents")}
                </p>
                <p className="text-xs font-semibold text-black/50 mt-2">
                  {t("giveawaysUi.noActiveEventsHint")}
                </p>
              </div>
            ) : (
              <div
                className="flex max-w-full min-w-0 flex-nowrap gap-3 overflow-x-auto overflow-y-hidden pl-1.5 xxs:pl-2 scrollbar-hide"
                style={{ WebkitOverflowScrolling: "touch" }}
              >
                {myActiveEvents.map((item) => {
                  const gift = giftFromGiveawayDto(item.giveaway.gift);
                  return (
                    <div
                      key={item.giveawayId}
                      className="w-[min(86vw,18rem)] shrink-0 min-w-0 flex items-center justify-between gap-3 p-3 rounded-xl border border-black/10 bg-white hover:bg-black/5 transition-colors"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-10 h-10 rounded-lg overflow-hidden bg-black/5 shrink-0">
                          <OptimizedLottie
                            lottieUrl={gift.lottieUrl}
                            loop={false}
                            className="w-full h-full"
                            quality="low"
                            fallback={
                              <div className="w-full h-full flex items-center justify-center text-lg">
                                {gift.emoji}
                              </div>
                            }
                          />
                        </div>
                        <div className="text-left min-w-0">
                          <p className="text-sm font-black text-black truncate">
                            {gift.name}
                          </p>
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                      <p className="text-xs font-bold text-black/70">
                        {t("giveawaysUi.untilDate").replace(
                          "{date}",
                          new Date(item.giveaway.endsAt).toLocaleDateString(language)
                        )}
                      </p>
                      <p className="mt-0.5 text-xs font-black text-black/80">
                        Внесено:{" "}
                        <span className="font-mono tabular-nums">
                          {item.entriesCount}
                        </span>
                      </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        <div
          className="relative z-30 rounded-2xl xxs:p-4 xs:p-4 sm:p-6 transition-all duration-300 hover:scale-[1.01]"
          style={{ backgroundColor: SURFACE_PANEL }}
        >
          <div className="flex items-center justify-between xxs:mb-2 xs:mb-2 sm:mb-4">
            <div className="flex items-center gap-2">
              <OptimizedLottie
                lottieUrl="https://cdn.changes.tg/gifts/models/Jack-in-the-Box/lottie/Unicorn.json"
                loop={false}
                className="xxs:w-6 xxs:h-6 xs:w-8 xs:h-8"
                quality="low"
                lazy={false}
                fallback={
                  <GiftIcon className="xxs:w-6 xxs:h-6 xs:w-8 xs:h-8 text-black" />
                }
              />
              <h2 className="xxs:text-lg xs:text-2xl font-black text-black transition-all duration-300">
                {t("giveawaysUi.yourL10Cards")}
              </h2>
            </div>
            <span
              className="xxs:text-lg xs:text-2xl font-black xxs:px-2 xs:px-3 xxs:py-1 xs:py-1.5 rounded-lg"
              style={{
                color: "#000000",
              }}
            >
              {invLoading ? "…" : l10TotalQty}
            </span>
          </div>

          <div className="flex gap-2 xs:gap-3 overflow-x-auto snap-x snap-mandatory scrollbar-hide">
            {invLoading ? (
              <div className="text-sm font-semibold text-black/60 py-6 px-2">
                {t("giveawaysUi.loadingInventory")}
              </div>
            ) : (
              l10Stacks.map((it) => {
                const g = giftFromGiveawayDto(it.gift);
                return (
                  <GiftLottieTile
                    key={it.id}
                    gift={{
                      color: g.color,
                      lottieUrl: g.lottieUrl,
                      emoji: g.emoji,
                    }}
                    isTradeable={it.isTradeable}
                    levelBadge="L10"
                    quantityBadge={
                      it.quantity > 1 ? it.quantity : undefined
                    }
                  />
                );
              })
            )}
          </div>

          {!invLoading && l10TotalQty === 0 && (
            <div className="text-center py-8">
              <p className="text-lg font-bold text-black/70">
                {t("giveawaysUi.noL10Title")}
              </p>
              <p className="text-sm font-semibold text-black/50 mt-2">
                {t("giveawaysUi.noL10Body")}
              </p>
            </div>
          )}
        </div>
      </div>

      <style jsx>{`
        .scrollbar-hide::-webkit-scrollbar {
          display: none;
        }
        .scrollbar-hide {
          scrollbar-width: none;
          -ms-overflow-style: none;
        }
      `}</style>
    </div>
  );
}
