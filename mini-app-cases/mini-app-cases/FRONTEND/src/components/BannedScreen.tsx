"use client";

import { useI18n } from "@/i18n/I18nContext";

export function BannedScreen() {
  const { t } = useI18n();
  return (
    <div className="fixed inset-0 z-9999 flex items-center justify-center bg-linear-to-br from-red-900 via-red-800 to-black">
      <div className="text-center px-6 max-w-md animate-[slideDown_0.6s_ease-out]">
        {/* Ban Icon */}
        <div className="mb-8 flex justify-center">
          <div className="relative animate-[slideDown_0.8s_ease-out]">
            <div className="w-32 h-32 rounded-full bg-red-500/20 flex items-center justify-center border-4 border-red-500">
              <svg
                className="w-20 h-20 text-red-500"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636"
                />
              </svg>
            </div>
            <div className="absolute inset-0 rounded-full bg-red-500 animate-ping opacity-20"></div>
          </div>
        </div>

        {/* Title */}
        <h1 className="text-4xl font-black text-white mb-4 tracking-tight">
          {t("bannedUi.title")}
        </h1>

        {/* Message */}
        <div className="bg-black/40 backdrop-blur-sm rounded-2xl p-6 mb-6 border-2 border-red-500/50">
          <p className="text-xl text-red-200 font-semibold mb-3">
            {t("bannedUi.subtitle")}
          </p>
          <p className="text-sm text-red-300/80 leading-relaxed">
            {t("bannedUi.body")}
          </p>
        </div>

        {/* Warning Icon Animation */}
        <div className="flex justify-center gap-2 text-red-400">
          <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse"></div>
          <div
            className="w-2 h-2 rounded-full bg-red-500 animate-pulse"
            style={{ animationDelay: "0.2s" }}
          ></div>
          <div
            className="w-2 h-2 rounded-full bg-red-500 animate-pulse"
            style={{ animationDelay: "0.4s" }}
          ></div>
        </div>

        {/* Additional Info */}
        <p className="mt-8 text-xs text-red-300/60">
          {t("bannedUi.hint")}
        </p>
      </div>
    </div>
  );
}
