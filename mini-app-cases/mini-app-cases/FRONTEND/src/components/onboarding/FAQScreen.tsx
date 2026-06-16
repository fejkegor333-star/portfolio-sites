"use client";

import { useTheme } from "@/contexts/ThemeContext";
import { ChevronDown, HelpCircle } from "lucide-react";
import { BackgroundPattern } from "../BackgroundPattern";
import { GradientButton, IconBox } from "../ui";
import { LottieIcon } from "./LottieIcon";
import { useState } from "react";
import { useI18n } from "@/i18n/I18nContext";

interface FAQScreenProps {
  onContinue: () => void;
}

const COLORS = {
  textLight: "#ffffff",
  textDark: "#1a1a1a",
  secondaryLight: "rgba(255, 255, 255, 0.8)",
  secondaryDark: "#6b7280",
  gold: "#F7D250",
  goldDark: "#F5C734",
  bgLight: "#F8F4E8",
  bgDark: "#F8F4E8",
  white: "#ffffff",
  black: "#F8F4E8",
  beige: "#F8F4E8",
};

const FAQ_ITEMS = [
  {
    id: 1,
    questionKey: "faqUi.items.1.q",
    answerKeys: [
      "faqUi.items.1.a1",
      "faqUi.items.1.a2",
      "faqUi.items.1.a3",
      "faqUi.items.1.a4",
    ],
    answerKind: "ordered" as const,
  },
  {
    id: 2,
    questionKey: "faqUi.items.2.q",
    answerKeys: ["faqUi.items.2.a1", "faqUi.items.2.a2", "faqUi.items.2.a3"],
    answerKind: "bullets" as const,
  },
  {
    id: 3,
    questionKey: "faqUi.items.3.q",
    answerKeys: ["faqUi.items.3.a1", "faqUi.items.3.a2"],
    answerKind: "bullets" as const,
  },
  {
    id: 4,
    questionKey: "faqUi.items.4.q",
    answerKeys: ["faqUi.items.4.a1", "faqUi.items.4.a2"],
    answerKind: "bullets" as const,
  },
  {
    id: 5,
    questionKey: "faqUi.items.5.q",
    answerKeys: ["faqUi.items.5.a1", "faqUi.items.5.a2"],
    answerKind: "paragraphs" as const,
  },
  {
    id: 6,
    questionKey: "faqUi.items.6.q",
    answerKeys: ["faqUi.items.6.a1"],
    answerKind: "paragraphs" as const,
  },
];

export function FAQScreen({ onContinue }: FAQScreenProps) {
  const { t } = useI18n();
  const { theme } = useTheme();
  const isDark = false;
  const bgColor = isDark ? COLORS.black : COLORS.beige;
  const textColor = isDark ? COLORS.white : COLORS.textDark;
  const secondaryTextColor = isDark ? "#9ca3af" : "#6b7280";

  const [openItems, setOpenItems] = useState<number[]>([]);

  const toggleItem = (id: number) => {
    setOpenItems((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col px-6 py-8 font-['Montserrat'] overflow-y-auto"
      style={{ backgroundColor: bgColor }}
    >
      <BackgroundPattern />

      {/* Header */}
      <div className="relative z-10 mb-6">
        <div className="flex items-center justify-center gap-3 mb-4">
          <IconBox
            size={114}
            goldColor={COLORS.gold}
            goldDarkColor={COLORS.goldDark}
          >
            <LottieIcon
              animationUrl="https://cdn.changes.tg/gifts/models/Hanging%20Star/lottie/Beach%20Ball.json"
              fallbackIcon={<HelpCircle className="w-full h-full text-white" />}
              size={90}
            />
          </IconBox>
        </div>
        <h1
          className="text-3xl font-black text-center mb-3"
          style={{ color: textColor }}
        >
          {t("faqUi.title")}
        </h1>
        <p
          className="text-sm text-center max-w-md mx-auto"
          style={{ color: secondaryTextColor }}
        >
          {t("faqUi.subtitle")}
        </p>
      </div>
      <div className="relative z-10 max-w-2xl mx-auto w-full space-y-3 mb-8">
        {FAQ_ITEMS.map((item) => {
          const isOpen = openItems.includes(item.id);
          return (
            <div
              key={item.id}
              className="rounded-xl border-2 overflow-hidden"
              style={{
                backgroundColor: "#ffffff",
                borderColor: isOpen ? COLORS.gold : COLORS.goldDark,
                boxShadow: isOpen
                  ? `0 8px 32px rgba(247, 210, 80, 0.4)`
                  : `0 4px 16px rgba(247, 210, 80, 0.2)`,
                transition: "all 0.5s cubic-bezier(0.4, 0, 0.2, 1)",
              }}
            >
              {/* Question Button */}
              <button
                onClick={() => toggleItem(item.id)}
                className="w-full p-4 flex items-center justify-between gap-3"
                style={{
                  background: isOpen ? COLORS.gold : "#ffffff",
                  transition: "all 0.4s cubic-bezier(0.4, 0, 0.2, 1)",
                }}
              >
                <span
                  className="text-sm font-bold text-left flex-1"
                  style={{
                    color: isOpen ? "#ffffff" : COLORS.textDark,
                    transition: "color 0.4s cubic-bezier(0.4, 0, 0.2, 1)",
                  }}
                >
                  {t(item.questionKey)}
                </span>
                <ChevronDown
                  className="w-5 h-5"
                  style={{
                    color: isOpen ? "#ffffff" : COLORS.gold,
                    transform: isOpen ? "rotate(180deg)" : "rotate(0deg)",
                    transition: "all 0.5s cubic-bezier(0.4, 0, 0.2, 1)",
                  }}
                />
              </button>

              {/* Answer */}
              <div
                style={{
                  maxHeight: isOpen ? "500px" : "0",
                  overflow: "hidden",
                  transition: "max-height 0.6s cubic-bezier(0.4, 0, 0.2, 1)",
                }}
              >
                <div
                  className="p-4 pt-0 text-xs leading-relaxed"
                  style={{
                    color: "#4a4a4a",
                    opacity: isOpen ? 1 : 0,
                    transition:
                      "opacity 0.5s cubic-bezier(0.4, 0, 0.2, 1) 0.1s",
                  }}
                >
                  {item.answerKind === "ordered" ? (
                    <ol className="list-decimal list-inside space-y-2">
                      {item.answerKeys.map((k) => (
                        <li key={k}>{t(k)}</li>
                      ))}
                    </ol>
                  ) : item.answerKind === "bullets" ? (
                    <ul className="list-disc list-inside space-y-2">
                      {item.answerKeys.map((k) => (
                        <li key={k}>{t(k)}</li>
                      ))}
                    </ul>
                  ) : (
                    <div className="space-y-2">
                      {item.answerKeys.map((k) => (
                        <p key={k}>{t(k)}</p>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Continue Button */}
      <div className="relative z-10 max-w-md mx-auto w-full pb-8">
        <GradientButton
          onClick={onContinue}
          goldColor={COLORS.gold}
          goldDarkColor={COLORS.goldDark}
        >
          {t("common.continue")}
        </GradientButton>
      </div>
    </div>
  );
}
