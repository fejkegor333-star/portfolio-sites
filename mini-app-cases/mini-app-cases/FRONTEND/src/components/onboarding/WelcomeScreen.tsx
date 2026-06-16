"use client";

import { useTheme } from "@/contexts/ThemeContext";
import { ChevronDown, MoreHorizontal, ArrowRight, X } from "lucide-react";
import { BackgroundPattern } from "../BackgroundPattern";
import { GradientButton } from "../ui";
import { useI18n } from "@/i18n/I18nContext";
import { closeApp } from "@/lib/utils/telegram";

interface WelcomeScreenProps {
  onContinue: () => void;
  onOpenTerms: () => void;
  onOpenPrivacy: () => void;
}

const COLORS = {
  textDark: "#1a1a1a",
  secondaryDark: "#6b7280",
  gold: "#F7D250",
  goldDark: "#F5C734",
  /** Акцент бренда на экране приветствия (заголовок + выделения в тексте) */
  brandPurple: "#7c3aed",
  beige: "#F8F4E8",
};

export function WelcomeScreen({
  onContinue,
  onOpenTerms,
  onOpenPrivacy,
}: WelcomeScreenProps) {
  const { t } = useI18n();
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const bgColor = COLORS.beige;
  const textColor = COLORS.textDark;

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col font-['Montserrat']"
      style={{ backgroundColor: bgColor }}
    >
      <BackgroundPattern />
      <div className="relative z-10 flex min-h-0 flex-1 flex-col">
        {/* Top bar */}
        <div className="px-4 pt-[max(0.75rem,env(safe-area-inset-top))]">
          <div className="mx-auto flex w-full max-w-md items-center justify-between">
            <button
              type="button"
              onClick={() => closeApp()}
              className="inline-flex items-center gap-2 rounded-full bg-black/10 px-4 py-2 text-[13px] font-bold text-black backdrop-blur-sm"
              aria-label={t("common.close")}
              style={{ boxShadow: "0 8px 22px rgba(0,0,0,0.08)" }}
            >
              <X className="h-4 w-4" />
              <span>{t("common.close")}</span>
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-black/10 text-black backdrop-blur-sm"
                aria-label="Меню"
                style={{ boxShadow: "0 8px 22px rgba(0,0,0,0.08)" }}
              >
                <ChevronDown className="h-5 w-5" />
              </button>
              <button
                type="button"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-black/10 text-black backdrop-blur-sm"
                aria-label="Действия"
                style={{ boxShadow: "0 8px 22px rgba(0,0,0,0.08)" }}
              >
                <MoreHorizontal className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="flex min-h-0 flex-1 flex-col items-center justify-center px-6">
          <div className="mx-auto w-full max-w-md">
            <div className="flex flex-col items-center">
              <div className="mb-6 mt-2">
                <img
                  src="/shkatulka.jpg"
                  alt="Шкатулка"
                  width={220}
                  height={220}
                  className="select-none"
                  draggable={false}
                />
              </div>

              <h1
                className="text-[40px] font-black tracking-[-0.02em] text-center leading-none"
                style={{ color: textColor }}
              >
                <span>Merge</span>
                <span style={{ color: COLORS.brandPurple }}>Verse</span>
              </h1>

              <p
                className="mt-3 text-[15px] font-semibold text-center leading-snug"
                style={{ color: COLORS.secondaryDark }}
              >
                Система прогресса
                <br />и стратегической игры
              </p>

              <p
                className="mt-4 text-[17px] font-extrabold text-center leading-snug max-w-sm"
                style={{ color: textColor }}
              >
                Развивайтесь, участвуйте в событиях
                <br />и открывайте новые возможности
              </p>

              {/* Starter pack card */}
              <div
                className="mt-7 w-full rounded-2xl bg-white/80 p-4 backdrop-blur-sm"
                style={{
                  boxShadow: "0 14px 38px rgba(0,0,0,0.10)",
                }}
              >
                <div className="flex items-center gap-4">
                  <div
                    className="h-14 w-14 shrink-0 rounded-2xl bg-white flex items-center justify-center"
                    style={{ boxShadow: "0 10px 26px rgba(0,0,0,0.10)" }}
                  >
                    <img
                      src="/start.jpg"
                      alt="Стартовый набор"
                      width={56}
                      height={56}
                      className="select-none"
                      draggable={false}
                    />
                  </div>
                  <div className="min-w-0">
                    <div
                      className="text-[15px] font-black"
                      style={{ color: COLORS.brandPurple }}
                    >
                      Стартовый набор ждёт вас!
                    </div>
                    <div
                      className="mt-1 text-[13px] font-semibold leading-snug"
                      style={{ color: "#6b7280" }}
                    >
                      Получите первые карты
                      <br />
                      сразу после входа в игру.
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Continue button */}
        <div className="px-6 pb-[max(1.75rem,env(safe-area-inset-bottom))]">
          <div className="mx-auto w-full max-w-md">
            <GradientButton
              onClick={onContinue}
              goldColor={COLORS.gold}
              goldDarkColor={COLORS.goldDark}
              className="flex items-center justify-between px-6"
            >
              <span className="text-[18px] font-black text-black">
                Начать играть
              </span>
              <ArrowRight className="h-5 w-5 text-black" strokeWidth={3} />
            </GradientButton>
          </div>
        </div>
      </div>
    </div>
  );
}
