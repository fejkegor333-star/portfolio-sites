"use client";

import { type LucideIcon } from "lucide-react";
import { useI18n } from "@/i18n/I18nContext";

type TabId = "home" | "giveaways" | "craft" | "market" | "profile";

type TabConfig = {
  id: TabId;
  label: string;
  color: string;
  icon?: LucideIcon;
  /** Путь из `public/` (например `/events.png`) — вместо Lucide-иконки */
  iconSrc?: string;
};

interface BottomTabsProps {
  activeTab: TabId;
  onTabChange: (tab: TabId) => void;
}

export function BottomTabs({ activeTab, onTabChange }: BottomTabsProps) {
  const { t } = useI18n();
  const tabs: TabConfig[] = [
    {
      id: "home",
      iconSrc: "/main.jpg",
      label: t("navigation.home"),
      color: "#F7D250",
    },
    {
      id: "giveaways",
      iconSrc: "/events.png",
      label: t("navigation.events"),
      color: "#F5C734",
    },
    {
      id: "craft",
      iconSrc: "/craft.jpg",
      label: t("navigation.craft"),
      color: "#F9DD6C",
    },
    {
      id: "market",
      iconSrc: "/rinok.jpg",
      label: t("navigation.market"),
      color: "#E5B840",
    },
    {
      id: "profile",
      iconSrc: "/profile.jpg",
      label: t("navigation.profile"),
      color: "#FFD700",
    },
  ];

  return (
    <div
      className="fixed bottom-0 left-0 right-0 safe-area-bottom z-50 backdrop-blur-2xl border-t"
      style={{
        backgroundColor: "#f8f4e8",
        borderTopColor: "rgba(247, 210, 80, 0.2)",
        boxShadow:
          "0 -20px 60px rgba(247, 210, 80, 0.15), 0 -5px 20px rgba(0, 0, 0, 0.08)",
      }}
    >
      {/* Simple Top Border */}
      <div
        className="absolute left-1/2 top-0 h-0.5 w-12 -translate-x-1/2 transform rounded-full"
        style={{
          backgroundColor: "#F7D250",
        }}
      />

      <div className="relative mx-auto flex max-w-4xl items-center justify-around px-4 py-3 xxs:py-2">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;

          return (
            <button
              key={tab.id}
              onClick={() => onTabChange(tab.id)}
              className={`
                group relative flex min-w-[65px] shrink-0 flex-col items-center gap-1.5 rounded-2xl px-2 py-2
                transition-all duration-300 ease-out
                ${isActive ? "scale-105" : "scale-100 hover:scale-102"}
              `}
              style={{
                backgroundColor: isActive
                  ? "rgba(247, 210, 80, 0.1)"
                  : "transparent",
              }}
            >
              <div
                className={`
                  relative flex items-center justify-center overflow-hidden rounded-xl transition-all duration-300 ease-out
                  ${tab.iconSrc ? "h-10 w-10 p-0" : "h-10 w-10 p-2.5"}
                  ${isActive ? "shadow-lg" : "group-hover:shadow-md"}
                `}
                style={{
                  background: isActive ? "#F7D250" : "rgba(147, 144, 165, 0.1)",
                  border: isActive
                    ? "2px solid #F7D250"
                    : "2px solid rgba(147, 144, 165, 0.2)",
                  boxShadow: isActive
                    ? "0 8px 24px rgba(247, 210, 80, 0.25)"
                    : "0 2px 8px rgba(147, 144, 165, 0.1)",
                }}
              >
                {tab.iconSrc ? (
                  <img
                    src={tab.iconSrc}
                    alt=""
                    className={`h-full w-full object-cover object-center transition-all duration-300 ${
                      isActive ? "opacity-100" : "opacity-80"
                    }`}
                    draggable={false}
                  />
                ) : Icon ? (
                  <Icon
                    className="h-5 w-5 transition-all duration-300"
                    style={{
                      color: isActive ? "#ffffff" : "#9390A5",
                    }}
                  />
                ) : null}
              </div>

              <span
                className={`
                  text-[10px] font-semibold tracking-wide transition-all duration-300
                  ${
                    isActive
                      ? "opacity-100"
                      : "opacity-70 group-hover:opacity-85"
                  }
                `}
                style={{
                  color: "black",
                }}
              >
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
