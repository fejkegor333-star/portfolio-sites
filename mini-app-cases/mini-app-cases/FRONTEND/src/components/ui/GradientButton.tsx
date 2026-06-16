"use client";

import { useTheme } from "@/contexts/ThemeContext";

interface GradientButtonProps {
  onClick: () => void;
  children: React.ReactNode;
  className?: string;
  goldColor?: string;
  goldDarkColor?: string;
  disabled?: boolean;
  fullWidth?: boolean;
}

export function GradientButton({
  onClick,
  children,
  className = "",
  goldColor = "#F7D250",
  goldDarkColor = "#F5C734",
  disabled = false,
  fullWidth = true,
}: GradientButtonProps) {
  const { theme } = useTheme();
  const isDark = theme === "dark";

  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`${
        fullWidth ? "w-full" : ""
      } py-4 rounded-xl font-black text-base transition-all duration-200 text-white ${className}`}
      style={{
        backgroundColor: goldColor,
        boxShadow: isDark
          ? "0 10px 40px rgba(247, 210, 80, 0.4)"
          : "0 10px 40px rgba(247, 210, 80, 0.3)",
        opacity: disabled ? 0.5 : 1,
        cursor: disabled ? "not-allowed" : "pointer",
      }}
    >
      {children}
    </button>
  );
}
