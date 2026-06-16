"use client";

import { Gift, Calendar } from "lucide-react";
import Lottie from "lottie-react";
import { useEffect, useState } from "react";
import { useDailyRewardsStore } from "@/store/dailyRewardsStore";
import { useI18n } from "@/i18n/I18nContext";

const COLORS = {
  gold: "#FFD700",
  goldDark: "#FFA500",
};

interface DailyFreePackCardProps {
  onNavigateToShop: () => void;
}

export function DailyFreePackCard({
  onNavigateToShop,
}: DailyFreePackCardProps) {
  const { t } = useI18n();
  const { currentStreak, openDailyModal } = useDailyRewardsStore();
  const [lottieAnimation, setLottieAnimation] = useState<any>(null);

  useEffect(() => {
    fetch(
      "https://cdn.changes.tg/gifts/models/Jack-in-the-Box/lottie/Recursion.json"
    )
      .then((res) => res.json())
      .then((data) => setLottieAnimation(data))
      .catch((err) => console.error("Failed to load Lottie animation:", err));
  }, []);

  const handleClaimClick = () => {
    openDailyModal();
  };

  const packs = [
    {
      price: "$0.70",
      cards: 15,
      gradient: "linear-gradient(180deg, #94a3b8 0%, #64748b 100%)",
      borderColor: "#94a3b8",
      glowColor: "rgba(148, 163, 184, 0.5)",
      textColor: "#1e293b",
    },
    {
      price: "$1.40",
      cards: 15,
      gradient: "linear-gradient(180deg, #3b82f6 0%, #1d4ed8 100%)",
      borderColor: "#3b82f6",
      glowColor: "rgba(59, 130, 246, 0.6)",
      textColor: "#dbeafe",
    },
    {
      price: "$4.00",
      cards: 15,
      gradient: "linear-gradient(180deg, #a855f7 0%, #7e22ce 100%)",
      borderColor: "#a855f7",
      glowColor: "rgba(168, 85, 247, 0.7)",
      textColor: "#fae8ff",
    },
    {
      price: "$13.00",
      cards: 15,
      gradient: "linear-gradient(180deg, #fbbf24 0%, #d97706 100%)",
      borderColor: "#fbbf24",
      glowColor: "rgba(251, 191, 36, 0.8)",
      textColor: "#451a03",
    },
  ];

  return (
    <div className="w-full mb-6">
      <div
        className="relative overflow-hidden rounded-3xl px-4 py-4"
        style={{
          backgroundColor: "#9390A5",
          height: "160px",
        }}
      >
        <div className="relative z-10 h-full flex flex-col">
          {/* Header */}
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl flex items-center justify-center overflow-hidden">
                {lottieAnimation ? (
                  <Lottie
                    animationData={lottieAnimation}
                    loop={true}
                    autoplay={true}
                    style={{ width: "100%", height: "100%" }}
                  />
                ) : (
                  <Gift className="w-5 h-5 text-white" />
                )}
              </div>
              <h3 className="font-bold text-xl text-black">
                {t("dailyFreePackCardUi.paidPacksTitle")}
              </h3>
            </div>
          </div>
          <div className="relative flex-1">
            <div
              className="flex gap-3 overflow-x-auto snap-x snap-mandatory scrollbar-hide pb-1"
              style={{
                scrollbarWidth: "none",
                msOverflowStyle: "none",
                WebkitOverflowScrolling: "touch",
              }}
            >
              {packs.map((pack, i) => {
                return (
                  <div
                    key={i}
                    onClick={onNavigateToShop}
                    className="shrink-0 relative transition-all duration-300 hover:scale-105"
                    style={{
                      width: "150px",
                      height: "85px",
                      scrollSnapAlign: "start",
                      cursor: "pointer",
                    }}
                  >
                    {/* Booster Pack Card */}
                    <div
                      className="w-full h-full rounded-xl relative overflow-hidden"
                      style={{
                        background: pack.gradient,
                        border: "3px solid",
                        borderColor: pack.borderColor,
                        boxShadow: `0 6px 25px ${pack.glowColor}, inset 0 2px 4px rgba(255, 255, 255, 0.4)`,
                      }}
                    >
                      {/* Left decorative stripe */}
                      <div
                        className="absolute top-0 left-0 bottom-0 w-2"
                        style={{
                          background:
                            "repeating-linear-gradient(0deg, rgba(255, 255, 255, 0.3), rgba(255, 255, 255, 0.3) 6px, transparent 6px, transparent 12px)",
                        }}
                      />

                      {/* Right decorative stripe */}
                      <div
                        className="absolute top-0 right-0 bottom-0 w-2"
                        style={{
                          background:
                            "repeating-linear-gradient(0deg, rgba(255, 255, 255, 0.3), rgba(255, 255, 255, 0.3) 6px, transparent 6px, transparent 12px)",
                        }}
                      />

                      {/* Shine effect */}
                      <div
                        className="absolute inset-0 opacity-40"
                        style={{
                          background:
                            "linear-gradient(135deg, transparent 20%, rgba(255, 255, 255, 0.9) 50%, transparent 80%)",
                          animation: "shine 4s ease-in-out infinite",
                        }}
                      />

                      {/* Content - Horizontal layout */}
                      <div className="absolute inset-0 flex flex-col items-center justify-between px-3 py-2">
                        {/* Left side - Icon */}
                        <div className="relative">
                          <div
                            className="absolute -top-0.5 -left-0.5 w-10 h-10 rounded-lg opacity-40"
                            style={{
                              backgroundColor: "rgba(255, 255, 255, 0.3)",
                            }}
                          />
                        </div>
                        <div className="flex-1 flex flex-col items-center justify-center gap-1 px-2">
                          {/* Cards count */}
                          <div
                            className="text-[12px] font-bold px-2 py-0.5 rounded"
                            style={{
                              backgroundColor: "rgba(255, 255, 255, 0.9)",
                              color: "black",
                            }}
                          >
                            {t("dailyFreePackCardUi.cardsCaps").replace(
                              "{count}",
                              String(pack.cards)
                            )}
                          </div>
                        </div>
                        <div
                          className="font-black text-sm px-2.5 py-1.5 rounded-lg"
                          style={{
                            backgroundColor: "rgba(0, 0, 0, 0.85)",
                            color: pack.borderColor,
                            boxShadow: `0 0 12px ${pack.glowColor}`,
                            textShadow: `0 0 8px ${pack.glowColor}`,
                          }}
                        >
                          {pack.price}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      <style jsx>{`
        .scrollbar-hide::-webkit-scrollbar {
          display: none;
        }
        @keyframes shine {
          0% {
            transform: translateX(-100%);
          }
          100% {
            transform: translateX(100%);
          }
        }
      `}</style>
    </div>
  );
}
