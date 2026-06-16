"use client";

import React, { useState, useEffect } from "react";
import { AxiosError } from "axios";
import { useDailyRewardsStore } from "@/store/dailyRewardsStore";
import { useClaimFreeDailyPack } from "@/hooks/useAuthQuery";
import { PackRewardModal } from "@/components/PackRewardModal";
import Lottie from "lottie-react";
import { X, Gift } from "lucide-react";
import {
  appModalOverlayRgb,
  appModalPanelStyle,
} from "@/components/ui/appModalTheme";
import { useI18n } from "@/i18n/I18nContext";

function cardsInDailyReward(reward: {
  type: "pack" | "enhanced-pack";
  cardCount?: number;
}): number {
  if (reward.cardCount != null) return reward.cardCount;
  return reward.type === "enhanced-pack" ? 15 : 10;
}

export function DailyRewardsModal() {
  const { t } = useI18n();
  const {
    isDailyModalOpen,
    closeDailyModal,
    currentStreak,
    rewards,
    claimReward,
  } = useDailyRewardsStore();
  const claimFreeMut = useClaimFreeDailyPack();
  const [packPreviewItems, setPackPreviewItems] = useState<
    Array<{
      id: string;
      name: string;
      rarity: string;
      url: string;
      level?: string;
    }> | null
  >(null);
  const [claimError, setClaimError] = useState<string | null>(null);

  const [giftAnimation, setGiftAnimation] = useState<any>(null);

  useEffect(() => {
    fetch(
      "https://cdn.changes.tg/gifts/models/Jack-in-the-Box/lottie/Super%20Block.json"
    )
      .then((res) => res.json())
      .then((data) => setGiftAnimation(data))
      .catch((err) => console.error("Failed to load animation:", err));
  }, []);

  /** В UI день серии не ниже 1 (после сброса в сторе может быть 0) */
  const streakDay = Math.max(1, currentStreak);
  const currentReward = rewards.find((r) => r.day === streakDay);
  const canClaimToday = Boolean(currentReward && !currentReward.claimed);

  const handleClaim = async () => {
    if (!canClaimToday || !currentReward) return;
    setClaimError(null);
    try {
      const res = await claimFreeMut.mutateAsync();
      if (res.isClaimed && res.pack.length === 0) {
        claimReward(currentReward.day);
        setClaimError(t("dailyRewardsUi.alreadyClaimedToday"));
        return;
      }
      if (res.pack.length > 0) {
        claimReward(currentReward.day);
        closeDailyModal();
        setPackPreviewItems(res.pack);
      }
    } catch (e) {
      const msg =
        (e as AxiosError<{ message?: string }>)?.response?.data?.message ||
        (e instanceof Error ? e.message : t("dailyRewardsUi.claimFailed"));
      setClaimError(String(msg));
    }
  };

  const handleClose = () => {
    closeDailyModal();
  };

  return (
    <>
      {packPreviewItems && packPreviewItems.length > 0 ? (
        <PackRewardModal
          key={`${packPreviewItems.length}-${packPreviewItems[0]?.id ?? ""}`}
          items={packPreviewItems}
          onClose={() => setPackPreviewItems(null)}
        />
      ) : null}
      {isDailyModalOpen ? (
    <div
      className="fixed inset-0 flex items-center justify-center p-4 font-['Montserrat']"
      style={{ zIndex: 9999, backgroundColor: appModalOverlayRgb }}
      onClick={handleClose}
    >
      <div
        className="relative w-full max-w-md max-h-[min(92vh,680px)] flex flex-col rounded-2xl border border-black/15 shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-300"
        style={{
          ...appModalPanelStyle,
          zIndex: 10000,
          boxShadow:
            "0 20px 50px rgba(0,0,0,0.2), 0 0 0 1px rgba(0,0,0,0.06), inset 0 1px 0 rgba(251, 191, 36, 0.35)",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close button */}
        <button
          type="button"
          onClick={handleClose}
          className="absolute top-3 right-3 z-10 w-8 h-8 rounded-full flex items-center justify-center bg-black/10 hover:bg-black/15 transition-colors border border-black/10"
          aria-label={t("common.close")}
        >
          <X className="w-4 h-4 text-black" />
        </button>

        {/* Header */}
        <div className="relative p-6 pt-5 text-center pr-12 shrink-0">
          <h2
            className="text-2xl font-black"
            style={{
              fontFamily: "Montserrat, sans-serif",
              color: "#000000",
            }}
          >
            {t("dailyRewardsUi.title")}
          </h2>
        </div>

        <div className="shrink-0 px-6">
          <div
            className="h-0.5 w-full rounded-full"
            style={{
              backgroundColor: "#F7D250",
              boxShadow: "0 0 8px rgba(247, 210, 80, 0.45)",
            }}
          />
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto">
        {/* Animation */}
        <div className="flex justify-center p-4">
          {giftAnimation ? (
            <Lottie
              animationData={giftAnimation}
              loop={false}
              className="w-24 h-24"
            />
          ) : (
            <div className="w-24 h-24" />
          )}
        </div>

        {/* Rewards Grid */}
        <div className="px-6 pb-6">
          {/* First 6 days - Gifts */}
          <div className="grid grid-cols-6 gap-2 mb-4">
            {rewards.slice(0, 6).map((reward) => {
              const isLockedFuture = reward.day > streakDay;
              const isToday = reward.day === streakDay;
              const isPastUnclaimed =
                reward.day < streakDay && !reward.claimed;

              return (
                <div
                  key={reward.day}
                  className={`relative w-14 h-14 rounded-xl flex flex-col items-center justify-center border-2 transition-all ${
                    isToday ? "scale-110 shadow-lg" : ""
                  } ${isLockedFuture ? "opacity-45" : ""} ${
                    isPastUnclaimed ? "ring-2 ring-amber-500/60" : ""
                  }`}
                  style={{
                    backgroundColor: reward.claimed
                      ? "#90EE90"
                      : isToday
                        ? "#FFD700"
                        : "#ffffff",
                    borderColor: isToday
                      ? "#FFD700"
                      : reward.claimed
                        ? "#32CD32"
                        : isPastUnclaimed
                          ? "#f59e0b"
                          : "#9390A5",
                  }}
                >
                  {/* Day number */}
                  <div
                    className="absolute -top-2 -left-1 text-[8px] font-black bg-white rounded-full w-4 h-4 flex items-center justify-center border"
                    style={{
                      color: "#000000",
                      borderColor: isToday
                        ? "#FFD700"
                        : reward.claimed
                          ? "#32CD32"
                          : "#9390A5",
                    }}
                  >
                    {reward.day}
                  </div>

                  {/* Gift icon */}
                  <div className="flex-1 flex items-center justify-center">
                    <div className="text-2xl">🎁</div>
                  </div>

                  {/* Amount */}
                  <div
                    className="absolute -bottom-1 -right-1 text-[8px] font-bold bg-white rounded-full w-4 h-4 flex items-center justify-center border"
                    style={{
                      color: "#000000",
                      borderColor: isToday
                        ? "#FFD700"
                        : reward.claimed
                          ? "#32CD32"
                          : isPastUnclaimed
                            ? "#f59e0b"
                            : "#9390A5",
                    }}
                  >
                    {cardsInDailyReward(reward.reward)}
                  </div>

                  {/* Claimed checkmark */}
                  {reward.claimed && (
                    <div className="absolute inset-0 flex items-center justify-center bg-black/20 rounded-xl">
                      <div className="text-xl text-green-600">✓</div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* День 7 — усиленный пак */}
          {rewards[6] ? (
            <div className="mb-4 flex justify-center">
              {(() => {
                const reward = rewards[6];
                const isLockedFuture = reward.day > streakDay;
                const isToday = reward.day === streakDay;
                const isPastUnclaimed =
                  reward.day < streakDay && !reward.claimed;
                return (
                  <div
                    className={`relative w-[calc(50%-0.25rem)] max-w-[7.5rem] h-16 rounded-xl flex flex-col items-center justify-center border-2 transition-all ${
                      isToday ? "scale-105 shadow-lg" : ""
                    } ${isLockedFuture ? "opacity-45" : ""} ${
                      isPastUnclaimed ? "ring-2 ring-amber-500/60" : ""
                    }`}
                    style={{
                      backgroundColor: reward.claimed
                        ? "#90EE90"
                        : isToday
                          ? "#FFD700"
                          : "#ffffff",
                      borderColor: isToday
                        ? "#FFD700"
                        : reward.claimed
                          ? "#32CD32"
                          : isPastUnclaimed
                            ? "#f59e0b"
                            : "#9390A5",
                    }}
                  >
                    <div
                      className="absolute -top-2 right-2 text-[9px] font-black uppercase tracking-wide rounded-full px-2 h-5 flex items-center justify-center border"
                      style={{
                        backgroundColor: "rgba(0,0,0,0.78)",
                        color: "#F7D250",
                        borderColor: "rgba(255,255,255,0.18)",
                      }}
                    >
                      STREAK
                    </div>
                    <div
                      className="absolute -top-2 left-2 text-[8px] font-black bg-white rounded-full px-1 min-w-4 h-4 flex items-center justify-center border"
                      style={{
                        color: "#000000",
                        borderColor: isToday ? "#FFD700" : "#9390A5",
                      }}
                    >
                      {t("dailyRewardsUi.day7")}
                    </div>
                    <div className="text-2xl mt-1">🎁</div>
                    <div
                      className="absolute -bottom-1 -right-1 text-[8px] font-bold bg-white rounded-full min-w-4 h-4 px-0.5 flex items-center justify-center border"
                      style={{
                        color: "#000000",
                        borderColor: isToday ? "#FFD700" : "#9390A5",
                      }}
                    >
                      {cardsInDailyReward(reward.reward)}
                    </div>
                    {reward.claimed ? (
                      <div className="absolute inset-0 flex items-center justify-center bg-black/20 rounded-xl">
                        <div className="text-xl text-green-600">✓</div>
                      </div>
                    ) : null}
                  </div>
                );
              })()}
            </div>
          ) : null}

          {claimError ? (
            <p className="text-center text-xs font-bold text-red-700 mb-2 leading-snug px-1">
              {claimError}
            </p>
          ) : null}
          <button
            type="button"
            onClick={() => void handleClaim()}
            disabled={!canClaimToday || claimFreeMut.isPending}
            className="w-full py-3 rounded-xl font-black text-sm border-2 border-black/15 shadow-sm transition-all transform active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
            style={{
              backgroundColor: canClaimToday ? "#F7D250" : "#cccccc",
              color: "#000000",
              fontFamily: "Montserrat, sans-serif",
            }}
          >
            {claimFreeMut.isPending
              ? t("dailyRewardsUi.claiming")
              : canClaimToday
                ? t("dailyRewardsUi.claimReward")
                : currentReward?.claimed
                  ? t("dailyRewardsUi.claimedToday")
                  : t("dailyRewardsUi.comeBackTomorrow")}
          </button>
          <p className="text-center text-xs text-black font-black mt-3 leading-snug px-1">
            {t("dailyRewardsUi.streakResetHint")}
          </p>
        </div>
        </div>
      </div>
    </div>
      ) : null}
    </>
  );
}
