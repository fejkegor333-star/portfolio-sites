"use client";

import React, { useState } from "react";
import { X, Gift, DollarSign, Sparkles, Trophy } from "lucide-react";
import { useI18n } from "@/i18n/I18nContext";

interface WinnerPrizeModalProps {
  isOpen: boolean;
  onClose: () => void;
  category: "common" | "rare" | "epic" | "legendary" | "mythic";
  onSelectChoice: (choice: "gift" | "compensation") => void;
}

const CATEGORY_COLORS = {
  common: "#10b981",
  rare: "#3b82f6",
  epic: "#8b5cf6",
  legendary: "#f59e0b",
  mythic: "#ef4444",
};

const COMPENSATION_AMOUNTS = {
  common: 15,
  rare: 50,
  epic: 150,
  legendary: 500,
  mythic: 2000,
};

export function WinnerPrizeModal({
  isOpen,
  onClose,
  category,
  onSelectChoice,
}: WinnerPrizeModalProps) {
  const { t } = useI18n();
  const [selectedChoice, setSelectedChoice] = useState<
    "gift" | "compensation" | null
  >(null);
  const [isConfirming, setIsConfirming] = useState(false);

  if (!isOpen) return null;

  const handleConfirm = () => {
    if (!selectedChoice) return;
    setIsConfirming(true);
    // Имитация задержки для отправки на сервер
    setTimeout(() => {
      onSelectChoice(selectedChoice);
      setIsConfirming(false);
      setSelectedChoice(null);
      onClose();
    }, 1000);
  };

  const categoryColor = CATEGORY_COLORS[category];
  const categoryName = t(`prizeUi.category.${category}`);
  const prize = t(`prizeUi.prize.${category}`);
  const compensation = COMPENSATION_AMOUNTS[category];

  return (
    <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="bg-(--surface) rounded-2xl border border-(--border) max-w-md w-full overflow-hidden shadow-2xl">
        {/* Заголовок с градиентом */}
        <div
          className="p-6 relative overflow-hidden"
          style={{
            background: `linear-gradient(135deg, ${categoryColor}15, ${categoryColor}05)`,
          }}
        >
          <button
            onClick={onClose}
            className="absolute top-4 right-4 w-8 h-8 rounded-full bg-(--bg) flex items-center justify-center text-(--text-secondary) hover:text-(--text) transition-colors"
            aria-label={t("common.close")}
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex flex-col items-center text-center">
            <div
              className="w-16 h-16 rounded-full flex items-center justify-center mb-3"
              style={{ backgroundColor: `${categoryColor}20` }}
            >
              <Trophy className="w-8 h-8" style={{ color: categoryColor }} />
            </div>
            <h2 className="text-2xl font-bold text-(--text) mb-1">
              {t("prizeUi.congratulations")}
            </h2>
            <p className="text-(--text-secondary)">
              {t("prizeUi.youWonThe")}{" "}
              <span className="font-bold" style={{ color: categoryColor }}>
                {categoryName}
              </span>{" "}
              {t("prizeUi.categorySuffix")}
            </p>
          </div>
        </div>

        {/* Контент */}
        <div className="p-6 space-y-4">
          <div className="text-center mb-6">
            <p className="text-sm text-(--text-secondary) mb-2">
              {t("prizeUi.chooseYourPrize")}
            </p>
            <div className="flex items-center justify-center gap-2">
              <Sparkles className="w-4 h-4 text-yellow-500" />
              <span className="text-xs text-(--text-secondary)">
                {t("prizeUi.chooseOnce")}
              </span>
            </div>
          </div>

          {/* Опции выбора */}
          <div className="space-y-3">
            {/* Подарок */}
            <button
              onClick={() => setSelectedChoice("gift")}
              className={`
                w-full p-4 rounded-xl border-2 transition-all text-left
                ${
                  selectedChoice === "gift"
                    ? "shadow-lg scale-[1.02]"
                    : "hover:scale-[1.01]"
                }
              `}
              style={{
                borderColor:
                  selectedChoice === "gift" ? categoryColor : "var(--border)",
                backgroundColor:
                  selectedChoice === "gift"
                    ? `${categoryColor}10`
                    : "var(--bg)",
              }}
            >
              <div className="flex items-start gap-3">
                <div
                  className="w-12 h-12 rounded-lg flex items-center justify-center shrink-0"
                  style={{ backgroundColor: `${categoryColor}20` }}
                >
                  <Gift className="w-6 h-6" style={{ color: categoryColor }} />
                </div>
                <div className="flex-1">
                  <h3 className="font-bold text-(--text) mb-1">
                    {t("prizeUi.getGift")}
                  </h3>
                  <p className="text-sm text-(--text-secondary) mb-2">
                    {prize}
                  </p>
                  <div className="flex items-center gap-1">
                    <Sparkles className="w-3 h-3 text-yellow-500" />
                    <span className="text-xs text-(--text-secondary)">
                      {t("prizeUi.physicalShipped")}
                    </span>
                  </div>
                </div>
                {selectedChoice === "gift" && (
                  <div
                    className="w-6 h-6 rounded-full flex items-center justify-center"
                    style={{ backgroundColor: categoryColor }}
                  >
                    <svg
                      className="w-4 h-4 text-white"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={3}
                        d="M5 13l4 4L19 7"
                      />
                    </svg>
                  </div>
                )}
              </div>
            </button>

            {/* Компенсация */}
            <button
              onClick={() => setSelectedChoice("compensation")}
              className={`
                w-full p-4 rounded-xl border-2 transition-all text-left
                ${
                  selectedChoice === "compensation"
                    ? "shadow-lg scale-[1.02]"
                    : "hover:scale-[1.01]"
                }
              `}
              style={{
                borderColor:
                  selectedChoice === "compensation"
                    ? "#10b981"
                    : "var(--border)",
                backgroundColor:
                  selectedChoice === "compensation" ? "#10b98110" : "var(--bg)",
              }}
            >
              <div className="flex items-start gap-3">
                <div className="w-12 h-12 rounded-lg bg-green-500/20 flex items-center justify-center shrink-0">
                  <DollarSign className="w-6 h-6 text-green-500" />
                </div>
                <div className="flex-1">
                  <h3 className="font-bold text-(--text) mb-1">
                    {t("prizeUi.getCompensation")}
                  </h3>
                  <p className="text-sm text-green-500 font-bold mb-2">
                    ${compensation}
                  </p>
                  <div className="flex items-center gap-1">
                    <Sparkles className="w-3 h-3 text-yellow-500" />
                    <span className="text-xs text-(--text-secondary)">
                      {t("prizeUi.instantCash")}
                    </span>
                  </div>
                </div>
                {selectedChoice === "compensation" && (
                  <div className="w-6 h-6 rounded-full bg-green-500 flex items-center justify-center">
                    <svg
                      className="w-4 h-4 text-white"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={3}
                        d="M5 13l4 4L19 7"
                      />
                    </svg>
                  </div>
                )}
              </div>
            </button>
          </div>

          {/* Кнопка подтверждения */}
          <button
            onClick={handleConfirm}
            disabled={!selectedChoice || isConfirming}
            className={`
              w-full py-3 rounded-xl font-bold text-white transition-all
              ${
                selectedChoice && !isConfirming
                  ? "opacity-100 hover:scale-[1.02]"
                  : "opacity-50 cursor-not-allowed"
              }
            `}
            style={{
              background:
                selectedChoice === "gift"
                  ? `linear-gradient(135deg, ${categoryColor}, ${categoryColor}cc)`
                  : selectedChoice === "compensation"
                  ? "linear-gradient(135deg, #10b981, #059669)"
                  : "var(--border)",
            }}
          >
            {isConfirming ? t("prizeUi.processing") : t("prizeUi.confirmChoice")}
          </button>

          {/* Предупреждение */}
          <div className="bg-yellow-500/10 rounded-lg p-3 border border-yellow-500/30">
            <p className="text-xs text-(--text-secondary) text-center">
              {t("prizeUi.finalChoiceWarning")}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
