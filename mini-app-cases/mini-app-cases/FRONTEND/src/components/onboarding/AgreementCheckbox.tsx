"use client";

import { useTheme } from "@/contexts/ThemeContext";
import { Check } from "lucide-react";

interface AgreementCheckboxProps {
  agreed: boolean;
  onToggle: () => void;
}

export function AgreementCheckbox({
  agreed,
  onToggle,
}: AgreementCheckboxProps) {
  const { theme } = useTheme();
  const isDark = false;
  const textColor = isDark ? "#ffffff" : "#1f2937";

  return (
    <button
      onClick={onToggle}
      className="w-full max-w-sm p-4 rounded-xl flex items-center gap-3 transition-all duration-200 border mb-6"
      style={{
        backgroundColor: agreed
          ? isDark
            ? "#3a3a3a"
            : "#d8d8d8"
          : isDark
          ? "#2a2a2a"
          : "#e8e8e8",
        borderColor: agreed
          ? isDark
            ? "#5a5a5a"
            : "#b0b0b0"
          : isDark
          ? "#4a4a4a"
          : "#c0c0c0",
      }}
    >
      <div
        className="w-6 h-6 rounded-md flex items-center justify-center shrink-0 transition-all duration-200"
        style={{
          backgroundColor: agreed ? "#E5B840" : "transparent",
          border: `2px solid ${
            agreed ? "#E5B840" : isDark ? "#9ca3af" : "#6b7280"
          }`,
        }}
      >
        {agreed && <Check className="w-4 h-4 text-white" strokeWidth={3} />}
      </div>
      <span
        className="text-sm font-bold text-left"
        style={{ color: textColor }}
      >
        Я принимаю Условия использования и Политику конфиденциальности
      </span>
    </button>
  );
}
