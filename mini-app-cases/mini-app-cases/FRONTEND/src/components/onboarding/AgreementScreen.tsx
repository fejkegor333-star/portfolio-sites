"use client";

import { useEffect, useMemo, useState } from "react";
import { useTheme } from "@/contexts/ThemeContext";
import { Check, FileText, Shield, WalletCards, HelpCircle, ArrowRight } from "lucide-react";
import { BackgroundPattern } from "../BackgroundPattern";
import { LottieIcon } from "./LottieIcon";
import { GradientButton, IconBox } from "../ui";
import { useRouter } from "next/navigation";
import { useI18n } from "@/i18n/I18nContext";
import {
  isAllLegalAccepted,
  readLegalAcceptance,
  setLegalDocAccepted,
  type LegalAcceptanceState,
  type LegalDocId,
} from "@/lib/legalAcceptance";
import { TELEGRAM_CHANNEL_EN, TELEGRAM_CHANNEL_RU } from "@/lib/faqDocument";

interface AgreementScreenProps {
  onOpenTerms: () => void;
  onOpenPrivacy: () => void;
  onOpenPayments: () => void;
  onOpenFaq: () => void;
  onAgree: () => void;
  onBack: () => void;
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

export function AgreementScreen({
  onOpenTerms,
  onOpenPrivacy,
  onOpenPayments,
  onOpenFaq,
  onAgree,
  onBack,
}: AgreementScreenProps) {
  const { t } = useI18n();
  const { theme } = useTheme();
  const isDark = false;
  const bgColor = isDark ? COLORS.black : COLORS.beige;
  const textColor = isDark ? COLORS.white : COLORS.textDark;
  const router = useRouter();

  const [acceptance, setAcceptance] = useState<LegalAcceptanceState>(() =>
    readLegalAcceptance()
  );

  useEffect(() => {
    const refresh = () => setAcceptance(readLegalAcceptance());
    refresh();
    window.addEventListener("focus", refresh);
    window.addEventListener("storage", refresh);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      window.removeEventListener("focus", refresh);
      window.removeEventListener("storage", refresh);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, []);

  const allAccepted = useMemo(
    () => isAllLegalAccepted(acceptance),
    [acceptance]
  );

  const docs = useMemo(
    () =>
      [
        {
          id: "terms" as const,
          title: "Пользовательское соглашение",
          icon: FileText,
          onOpen: onOpenTerms,
        },
        {
          id: "privacy" as const,
          title: "Политика конфиденциальности",
          icon: Shield,
          onOpen: onOpenPrivacy,
        },
        {
          id: "payments" as const,
          title: "Политика платежей",
          icon: WalletCards,
          onOpen: onOpenPayments,
        },
        {
          id: "faq" as const,
          title: "FAQ",
          icon: HelpCircle,
          onOpen: onOpenFaq,
        },
      ] as const,
    [onOpenFaq, onOpenPayments, onOpenPrivacy, onOpenTerms]
  );

  const toggleDoc = (docId: LegalDocId) => {
    const next = setLegalDocAccepted(docId, !acceptance[docId]);
    setAcceptance(next);
  };

  const acceptDocOnly = (docId: LegalDocId) => {
    if (acceptance[docId]) return;
    const next = setLegalDocAccepted(docId, true);
    setAcceptance(next);
  };

  const openTg = (url: string) => {
    if (typeof window !== "undefined" && window.Telegram?.WebApp) {
      window.Telegram.WebApp.openTelegramLink(url);
      return;
    }
    window.open(url, "_blank", "noopener,noreferrer");
  };

  return (
    <div
      className="fixed inset-0 z-50 flex min-h-0 flex-col overflow-hidden font-['Montserrat']"
      style={{ backgroundColor: bgColor }}
    >
      <BackgroundPattern />
      <div
        className="relative z-10 flex h-full min-h-0 flex-1 flex-col overflow-y-auto overscroll-y-contain px-6 pt-[max(0.75rem,env(safe-area-inset-top))] [-webkit-overflow-scrolling:touch]"
        style={{ scrollbarGutter: "stable" }}
      >
        <div className="mx-auto flex w-full max-w-md flex-col items-center pt-10 pb-4 gap-4">
        <div className="mt-6">
          <LottieIcon
            size={128}
            animationUrl="https://cdn.changes.tg/gifts/models/Plush%20Pepe/lottie/Cozy%20Galaxy.json"
            fallbackIcon={
              <Check className="w-10 h-10 text-white" strokeWidth={3} />
            }
          />
        </div>

        <div
          className="w-full max-w-sm p-3 rounded-xl border"
          style={{
            backgroundColor: "#ffffff",
            borderColor: "rgba(0,0,0,0.10)",
          }}
        >
          <p
            className="text-[12px] leading-relaxed"
            style={{ color: "#1a1a1a" }}
          >
            <strong style={{ color: "#000000" }}>
              {t("agreementUi.disclaimerTitle")}
            </strong>{" "}
            {t("agreementUi.disclaimerBody")}
          </p>
        </div>

        {/* Documents (required) */}
        <div className="w-full max-w-sm space-y-2">
          {docs.map((d) => {
            const Icon = d.icon;
            const agreed = acceptance[d.id];
            return (
              <div
                key={d.id}
                className="w-full p-3 rounded-xl flex items-center gap-3 transition-all duration-200 border"
                style={{
                  backgroundColor: "#ffffff",
                  borderColor: "rgba(0,0,0,0.10)",
                }}
              >
                <button
                  type="button"
                  onClick={d.onOpen}
                  className="flex items-center gap-3 flex-1 min-w-0"
                >
                  <div
                    className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 bg-black/[0.06]"
                    style={{
                      boxShadow: "inset 0 1px 0 rgba(255,255,255,0.35)",
                    }}
                  >
                    <Icon className="w-4 h-4 text-slate-600" />
                  </div>
                  <span
                    className="text-xs font-bold flex-1 text-left leading-snug"
                    style={{ color: textColor }}
                  >
                    {d.title}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => acceptDocOnly(d.id)}
                  disabled={agreed}
                  className="shrink-0 w-9 h-9 rounded-xl flex items-center justify-center border disabled:opacity-100"
                  aria-label={agreed ? "Согласие подтверждено" : "Подтвердить согласие"}
                  style={{
                    backgroundColor: agreed ? "#E5B840" : "transparent",
                    borderColor: agreed ? "#E5B840" : isDark ? "#9ca3af" : "#6b7280",
                  }}
                >
                  {agreed ? (
                    <Check className="w-5 h-5 text-white" strokeWidth={3} />
                  ) : (
                    <span className="sr-only">Not accepted</span>
                  )}
                </button>
              </div>
            );
          })}
        </div>

        <div className="w-full max-w-sm rounded-xl border border-black/10 bg-white p-4">
          <div className="text-sm font-black mb-2" style={{ color: textColor }}>
            Подписка на каналы
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => openTg(TELEGRAM_CHANNEL_RU)}
              className="flex-1 rounded-xl border px-3 py-3 text-xs font-black bg-black/[0.03] border-black/10"
            >
              Telegram канал · RU
            </button>
            <button
              type="button"
              onClick={() => openTg(TELEGRAM_CHANNEL_EN)}
              className="flex-1 rounded-xl border px-3 py-3 text-xs font-black bg-black/[0.03] border-black/10"
            >
              Telegram канал · EN
            </button>
          </div>
        </div>
        </div>
      </div>
      <div
        className="relative z-10 shrink-0 border-t border-black/10 px-6 pt-3 pb-[max(1.5rem,env(safe-area-inset-bottom))]"
        style={{
          backgroundColor: bgColor,
          boxShadow: "0 -8px 24px rgba(0,0,0,0.06)",
        }}
      >
        <div className="mx-auto w-full max-w-md space-y-3">
          <GradientButton
            onClick={onAgree}
            disabled={!allAccepted}
            goldColor={allAccepted ? COLORS.gold : undefined}
            goldDarkColor={allAccepted ? COLORS.goldDark : undefined}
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
  );
}
