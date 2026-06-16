"use client";

import { ArrowLeft } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { useTheme } from "@/contexts/ThemeContext";
import { readLegalAcceptance, setLegalDocAccepted } from "@/lib/legalAcceptance";
import {
  FAQ_SETTINGS_FOOTER,
  FAQ_TEXT,
  TELEGRAM_CHANNEL_EN,
  TELEGRAM_CHANNEL_RU,
} from "@/lib/faqDocument";

const COLORS = {
  accent: "#64748b",
  accentDark: "#475569",
  black: "#F8F4E8",
  white: "#F8F4E8",
} as const;

export default function FaqDocumentPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { theme } = useTheme();
  const isDark = false;
  const bgColor = isDark ? COLORS.black : COLORS.white;
  const textColor = "#1a1a1a";
  const secondaryTextColor = "#4a4a4a";

  const [accepted, setAccepted] = useState(false);

  useEffect(() => {
    const s = readLegalAcceptance();
    setAccepted(Boolean(s.faq));
  }, []);

  const handleBack = () => {
    if (searchParams.get("onboarding") === "agreement") {
      router.push("/?onboarding=agreement");
      return;
    }
    router.back();
  };

  const openTg = (url: string) => {
    if (typeof window !== "undefined" && window.Telegram?.WebApp) {
      window.Telegram.WebApp.openTelegramLink(url);
      return;
    }
    window.open(url, "_blank", "noopener,noreferrer");
  };

  return (
    <div className="min-h-screen font-['Montserrat'] pb-28 touch-pan-y" style={{ backgroundColor: bgColor }}>
      <div
        className="px-6 py-4 border-b"
        style={{ backgroundColor: bgColor, borderColor: "rgba(0, 0, 0, 0.1)" }}
      >
        <div className="flex items-center gap-4">
          <button
            onClick={handleBack}
            className="w-10 h-10 rounded-xl flex items-center justify-center transition-all duration-200"
            style={{ backgroundColor: "rgba(0, 0, 0, 0.05)" }}
          >
            <ArrowLeft className="w-5 h-5" style={{ color: COLORS.accent }} />
          </button>
          <h1 className="text-xl font-black" style={{ color: textColor }}>
            FAQ
          </h1>
        </div>
      </div>

      <div
        className="h-0.5 w-full"
        style={{
          background: `linear-gradient(90deg, ${COLORS.accent} 0%, ${COLORS.accentDark} 100%)`,
        }}
      />

      <div className="max-w-4xl mx-auto px-6 py-8 space-y-4 touch-pan-y">
        <div className="rounded-2xl border p-5 bg-black/[0.03] border-black/10">
          <div className="text-sm leading-relaxed whitespace-pre-wrap select-text" style={{ color: secondaryTextColor }}>
            {FAQ_TEXT}
          </div>
        </div>

        <div className="text-xs leading-relaxed" style={{ color: secondaryTextColor }}>
          {FAQ_SETTINGS_FOOTER}
        </div>

      </div>

      <div
        className="fixed bottom-0 left-0 right-0 z-20 border-t border-black/10 px-6 py-3"
        style={{ backgroundColor: bgColor }}
      >
        <div className="mx-auto w-full max-w-4xl">
          <button
            type="button"
            onClick={() => {
              if (accepted) return;
              setAccepted(true);
              setLegalDocAccepted("faq", true);
            }}
            disabled={accepted}
            className="w-full p-4 rounded-xl flex items-center justify-between gap-3 border bg-white"
            style={{ borderColor: "rgba(0,0,0,0.12)" }}
          >
            <span className="text-sm font-black" style={{ color: textColor }}>
              Я ознакомился и согласен с этим документом
            </span>
            <span
              className="w-10 h-10 rounded-xl flex items-center justify-center"
              style={{ backgroundColor: accepted ? "#E5B840" : "rgba(0,0,0,0.06)" }}
            >
              {accepted ? (
                <span className="text-white font-black">✓</span>
              ) : (
                <span className="sr-only">Not accepted</span>
              )}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}

