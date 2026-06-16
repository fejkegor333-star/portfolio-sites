import React, { useState } from "react";
import { X, Gift as GiftIcon, DollarSign, Clock } from "lucide-react";
import { useI18n } from "@/i18n/I18nContext";

interface PrizeSelectionModalProps {
  isOpen: boolean;
  onClose: () => void;
  giftName: string;
  giftEmoji: string;
  compensationAmount: number;
  deadline: Date;
  onSelectPrize: (choice: "gift" | "compensation") => void;
}

export function PrizeSelectionModal({
  isOpen,
  onClose,
  giftName,
  giftEmoji,
  compensationAmount,
  deadline,
  onSelectPrize,
}: PrizeSelectionModalProps) {
  const { t } = useI18n();
  const [selectedChoice, setSelectedChoice] = useState<
    "gift" | "compensation" | null
  >(null);
  const [isConfirming, setIsConfirming] = useState(false);

  if (!isOpen) return null;

  const timeRemaining = Math.max(0, deadline.getTime() - Date.now());
  const hoursRemaining = Math.floor(timeRemaining / (1000 * 60 * 60));

  const handleConfirm = () => {
    if (selectedChoice) {
      onSelectPrize(selectedChoice);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-60 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
      />
      <div className="relative w-full max-w-md bg-(--bg) rounded-2xl shadow-xl overflow-visible">
        <div className="flex items-center justify-between p-4 border-b border-(--border)">
          <h3 className="text-lg font-bold text-(--text)">
            🎉 {t("prizeUi.congratulations")}
          </h3>
          <button
            onClick={onClose}
            className="p-2 hover:bg-(--surface) rounded-lg transition-colors"
          >
            <X className="w-5 h-5 text-(--text-secondary)" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          <div className="text-center">
            <div className="text-6xl mb-3">{giftEmoji}</div>
            <h4 className="text-xl font-bold text-(--text) mb-2">
              {t("prizeUi.youWon")}
            </h4>
            <p className="text-sm text-(--text-secondary)">
              {t("prizeUi.chooseWithinDeadline")}
            </p>
          </div>

          <div className="flex items-center justify-center gap-2 p-3 bg-orange-500/10 rounded-lg border border-orange-500/30">
            <Clock className="w-5 h-5 text-orange-500" />
            <span className="text-sm font-medium text-(--text)">
              {t("prizeUi.hoursRemaining").replace("{hours}", String(hoursRemaining))}
            </span>
          </div>

          <div className="space-y-3">
            <button
              onClick={() => {
                setSelectedChoice("gift");
                setIsConfirming(true);
              }}
              className={`
                w-full p-4 rounded-xl border-2 transition-all text-left
                ${
                  selectedChoice === "gift"
                    ? "border-purple-500 bg-purple-500/10"
                    : "border-(--border) hover:border-purple-500/50"
                }
              `}
            >
              <div className="flex items-start gap-3">
                <div className="w-12 h-12 rounded-full bg-(--surface) flex items-center justify-center shrink-0">
                  <GiftIcon className="w-6 h-6 text-purple-500" />
                </div>
                <div className="flex-1">
                  <h5 className="font-bold text-(--text) mb-1">
                    {t("prizeUi.physicalGift")}
                  </h5>
                  <p className="text-sm text-(--text-secondary)">
                    {t("prizeUi.receiveGiftToAddress").replace("{giftName}", giftName)}
                  </p>
                </div>
                {selectedChoice === "gift" && (
                  <div className="w-6 h-6 rounded-full bg-purple-500 flex items-center justify-center">
                    <span className="text-white text-sm">✓</span>
                  </div>
                )}
              </div>
            </button>

            <button
              onClick={() => {
                setSelectedChoice("compensation");
                setIsConfirming(true);
              }}
              className={`
                w-full p-4 rounded-xl border-2 transition-all text-left
                ${
                  selectedChoice === "compensation"
                    ? "border-green-500 bg-green-500/10"
                    : "border-(--border) hover:border-green-500/50"
                }
              `}
            >
              <div className="flex items-start gap-3">
                <div className="w-12 h-12 rounded-full bg-(--surface) flex items-center justify-center shrink-0">
                  <DollarSign className="w-6 h-6 text-green-500" />
                </div>
                <div className="flex-1">
                  <h5 className="font-bold text-(--text) mb-1">
                    {t("prizeUi.cashCompensation")}
                  </h5>
                  <p className="text-sm text-(--text-secondary)">
                    {t("prizeUi.receiveCashToWallet").replace(
                      "{amount}",
                      String(compensationAmount)
                    )}
                  </p>
                </div>
                {selectedChoice === "compensation" && (
                  <div className="w-6 h-6 rounded-full bg-green-500 flex items-center justify-center">
                    <span className="text-white text-sm">✓</span>
                  </div>
                )}
              </div>
            </button>
          </div>

          {isConfirming && selectedChoice && (
            <div className="space-y-3">
              <div className="p-3 bg-yellow-500/10 rounded-lg border border-yellow-500/30">
                <p className="text-xs text-(--text-secondary)">
                  {t("prizeUi.finalChoiceLong")}
                </p>
              </div>

              <button
                onClick={handleConfirm}
                className="w-full py-3 rounded-xl font-medium bg-gradient-linear-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white transition-all"
              >
                {t("common.confirm")}{" "}
                {selectedChoice === "gift"
                  ? t("prizeUi.physicalGift")
                  : t("prizeUi.cashAmountLabel").replace(
                      "{amount}",
                      String(compensationAmount)
                    )}
              </button>
            </div>
          )}

          <p className="text-xs text-center text-(--text-secondary)">
            {t("prizeUi.autoDefaultIn3Days")}
          </p>
        </div>
      </div>
    </div>
  );
}
