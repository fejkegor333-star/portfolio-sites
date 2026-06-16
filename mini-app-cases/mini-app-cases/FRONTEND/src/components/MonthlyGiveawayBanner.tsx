"use client";

import React from "react";
import { useTheme } from "@/contexts/ThemeContext";
import { Gift, Sparkles, Trophy, Crown } from "lucide-react";
import { useI18n } from "@/i18n/I18nContext";

const MonthlyGiveawayBanner = () => {
  const { theme } = useTheme();
  const { t } = useI18n();
  const isDark = theme === "dark";

  return (
    <div className="relative w-full h-32 rounded-2xl overflow-hidden mb-6 shadow-lg">
      {/* Background Gradient - Dark theme like the image */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(135deg, #2d3436 0%, #636e72 50%, #74b9ff 100%)",
        }}
      />

      {/* Grid Pattern Overlay */}
      <div
        className="absolute inset-0 opacity-20"
        style={{
          backgroundImage: `
            linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)
          `,
          backgroundSize: "20px 20px",
        }}
      />

      {/* Decorative Pattern */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute top-2 left-4">
          <Sparkles className="w-4 h-4 text-white animate-pulse" />
        </div>
        <div className="absolute top-8 right-8">
          <Sparkles className="w-3 h-3 text-white animate-pulse delay-300" />
        </div>
        <div className="absolute bottom-4 left-8">
          <Sparkles className="w-2 h-2 text-white animate-pulse delay-700" />
        </div>
        <div className="absolute bottom-8 right-4">
          <Sparkles className="w-3 h-3 text-white animate-pulse delay-500" />
        </div>
      </div>

      {/* Content */}
      <div className="relative z-10 h-full flex items-center justify-between px-6">
        {/* Left Side - Text */}
        <div className="flex-1">
          <div className="text-white font-black text-xl mb-1">
            {t("monthlyBannerUi.title")}
          </div>
          <div className="text-white font-black text-lg opacity-90">
            {t("monthlyBannerUi.subtitle")}
          </div>
          <div className="text-white/80 text-xs mt-1 font-medium">
            {t("monthlyBannerUi.hint")}
          </div>
        </div>

        {/* Center - Prize Cards */}
        <div className="flex gap-1 mx-4">
          {/* Card 1 - Blue/Pink gradient like duck cards */}
          <div className="relative">
            <div
              className="w-14 h-20 rounded-lg flex flex-col items-center justify-center shadow-lg border-2 border-white/20"
              style={{
                background: "linear-gradient(135deg, #74b9ff 0%, #fd79a8 100%)",
                transform: "rotate(-3deg)",
              }}
            >
              {/* Duck-like character representation */}
              <div className="w-6 h-6 bg-yellow-400 rounded-full mb-1 relative">
                <div className="w-2 h-1 bg-orange-500 rounded-sm absolute bottom-0 left-1/2 transform -translate-x-1/2" />
              </div>
              <div className="w-8 h-4 bg-yellow-300 rounded-full" />

              {/* Sparkles */}
              <div className="absolute top-1 left-1">
                <Sparkles className="w-2 h-2 text-white" />
              </div>
              <div className="absolute top-1 right-1">
                <Sparkles className="w-2 h-2 text-white" />
              </div>
            </div>
          </div>

          {/* Card 2 - Middle card with hat */}
          <div className="relative z-10">
            <div
              className="w-14 h-20 rounded-lg flex flex-col items-center justify-center shadow-lg border-2 border-white/20"
              style={{
                background: "linear-gradient(135deg, #fd79a8 0%, #a29bfe 100%)",
                transform: "rotate(1deg) scale(1.05)",
              }}
            >
              {/* Duck with hat */}
              <div className="relative">
                <div className="w-3 h-2 bg-blue-900 rounded-t-lg mb-1" />
                <div className="w-6 h-6 bg-yellow-400 rounded-full mb-1 relative">
                  <div className="w-2 h-1 bg-orange-500 rounded-sm absolute bottom-0 left-1/2 transform -translate-x-1/2" />
                </div>
              </div>
              <div className="w-8 h-4 bg-yellow-300 rounded-full" />

              {/* More sparkles */}
              <div className="absolute top-0 left-1">
                <Sparkles className="w-2 h-2 text-white animate-pulse" />
              </div>
              <div className="absolute top-1 right-0">
                <Sparkles className="w-2 h-2 text-white animate-pulse delay-300" />
              </div>
              <div className="absolute bottom-2 left-0">
                <Sparkles className="w-1 h-1 text-white animate-pulse delay-700" />
              </div>
            </div>
          </div>

          {/* Card 3 - Royal card with crown */}
          <div className="relative">
            <div
              className="w-14 h-20 rounded-lg flex flex-col items-center justify-center shadow-lg border-2 border-white/20"
              style={{
                background: "linear-gradient(135deg, #a29bfe 0%, #6c5ce7 100%)",
                transform: "rotate(4deg)",
              }}
            >
              {/* Duck with crown */}
              <div className="relative">
                <Crown className="w-3 h-3 text-yellow-400 mb-1" />
                <div className="w-6 h-6 bg-yellow-400 rounded-full mb-1 relative">
                  <div className="w-2 h-1 bg-orange-500 rounded-sm absolute bottom-0 left-1/2 transform -translate-x-1/2" />
                </div>
              </div>
              <div className="w-8 h-4 bg-yellow-300 rounded-full" />

              {/* Royal sparkles */}
              <div className="absolute top-1 left-1">
                <Sparkles className="w-2 h-2 text-yellow-300" />
              </div>
              <div className="absolute top-1 right-1">
                <Sparkles className="w-2 h-2 text-yellow-300" />
              </div>
              <div className="absolute bottom-1 right-1">
                <Sparkles className="w-1 h-1 text-yellow-300" />
              </div>
            </div>
          </div>
        </div>

        {/* Right Side - Action */}
        <div className="flex flex-col items-center relative">
          <button
            className="px-4 py-2 rounded-xl font-bold text-sm shadow-lg transition-all duration-200 active:scale-95 relative z-10"
            style={{
              background: "#F7D250",
              color: "#1a1a2e",
            }}
          >
            {t("monthlyBannerUi.cta")}
          </button>
          <div className="text-white/70 text-xs mt-1 font-medium relative z-10">
            {t("monthlyBannerUi.timeLeft")}
          </div>
        </div>
      </div>

      {/* Right Side Vertical Strip - Yellow/Green like in the image */}
      <div
        className="absolute right-0 top-0 w-16 h-full"
        style={{
          background: "linear-gradient(180deg, #F7D250 0%, #55efc4 100%)",
        }}
      >
        {/* Pixelated pattern */}
        <div
          className="absolute inset-0 opacity-30"
          style={{
            backgroundImage: `
              linear-gradient(rgba(0,0,0,0.1) 1px, transparent 1px),
              linear-gradient(90deg, rgba(0,0,0,0.1) 1px, transparent 1px)
            `,
            backgroundSize: "4px 4px",
          }}
        />

        {/* Small duck icon at bottom */}
        <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2">
          <div className="relative">
            <div className="w-8 h-8 bg-orange-400 rounded-full relative">
              <div className="w-3 h-2 bg-orange-600 rounded-sm absolute bottom-1 left-1/2 transform -translate-x-1/2" />
              <div className="w-1 h-1 bg-black rounded-full absolute top-2 left-2" />
            </div>
            <div className="w-10 h-4 bg-orange-300 rounded-full -mt-1" />
          </div>
        </div>
      </div>

      {/* Floating Sparkles Animation */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-4 left-1/4 w-1 h-1 bg-white/60 rounded-full animate-ping" />
        <div className="absolute top-1/2 right-1/4 w-1 h-1 bg-white/60 rounded-full animate-ping delay-1000" />
        <div className="absolute bottom-6 left-1/3 w-1 h-1 bg-white/60 rounded-full animate-ping delay-500" />
      </div>
    </div>
  );
};

export default MonthlyGiveawayBanner;
