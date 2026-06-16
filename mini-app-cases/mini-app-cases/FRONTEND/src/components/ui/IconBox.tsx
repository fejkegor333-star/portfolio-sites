"use client";

import { useTheme } from "@/contexts/ThemeContext";

interface IconBoxProps {
  children: React.ReactNode;
  size?: number;
  goldColor?: string;
  goldDarkColor?: string;
  className?: string;
}

export function IconBox({
  children,
  size = 96,
  goldColor = "#F7D250",
  goldDarkColor = "#F5C734",
  className = "",
}: IconBoxProps) {
  const { theme } = useTheme();
  const isDark = theme === "dark";

  return (
    <div
      className={`rounded-2xl flex items-center justify-center overflow-hidden ${className}`}
      style={{
        width: `${size}px`,
        height: `${size}px`,
        backgroundColor: goldColor,
        boxShadow: isDark
          ? `0 20px 60px rgba(247, 210, 80, 0.5)`
          : `0 20px 60px rgba(247, 210, 80, 0.35)`,
      }}
    >
      {children}
    </div>
  );
}
