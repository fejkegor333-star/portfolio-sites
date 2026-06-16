"use client";

import { useTheme } from "@/contexts/ThemeContext";
import { LucideIcon } from "lucide-react";

interface DocumentButtonProps {
  title: string;
  subtitle: string;
  icon: LucideIcon;
  onClick: () => void;
  goldColor: string;
}

const COLORS = {
  gold: "#F7D250",
} as const;

export function DocumentButton({
  title,
  subtitle,
  icon: Icon,
  onClick,
  goldColor,
}: DocumentButtonProps) {
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const textColor = isDark ? "#ffffff" : "#1f2937";
  const secondaryTextColor = isDark ? "#9ca3af" : "#6b7280";

  return (
    <button
      onClick={onClick}
      className="w-full p-4 rounded-xl flex items-center gap-3 transition-all duration-200 border cursor-pointer hover:scale-[1.02]"
      style={{
        backgroundColor: isDark ? "#2a2a2a" : "#e8e8e8",
        borderColor: isDark ? "#4a4a4a" : "#c0c0c0",
        boxShadow: isDark
          ? "0 4px 12px rgba(0, 0, 0, 0.3)"
          : "0 4px 12px rgba(0, 0, 0, 0.1)",
      }}
    >
      <div
        className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0"
        style={{
          backgroundColor: isDark
            ? "rgba(255, 165, 50, 0.2)"
            : "rgba(255, 165, 50, 0.15)",
          boxShadow: `0 0 12px rgba(255, 140, 0, 0.3)`,
        }}
      >
        <Icon className="w-5 h-5" style={{ color: "#FF8C00" }} />
      </div>
      <div className="flex flex-col items-start flex-1">
        <span className="text-sm font-black" style={{ color: textColor }}>
          {title}
        </span>
        <span
          className="text-xs font-medium"
          style={{ color: secondaryTextColor }}
        >
          {subtitle}
        </span>
      </div>
    </button>
  );
}
