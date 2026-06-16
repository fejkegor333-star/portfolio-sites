"use client";

import { X, Moon, Sun, Globe, Check } from "lucide-react";
import { useState } from "react";
import { useI18n } from "@/i18n/I18nContext";
import type { LanguageCode } from "@/i18n/languages";

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  theme: "light" | "dark";
  onThemeChange: (theme: "light" | "dark") => void;
}

const LANGUAGES = [
  { code: "en", nameKey: "languages.en", flag: "🇬🇧" },
  { code: "ru", nameKey: "languages.ru", flag: "🇷🇺" },
  { code: "es", nameKey: "languages.es", flag: "🇪🇸" },
  { code: "fr", nameKey: "languages.fr", flag: "🇫🇷" },
];

export function SettingsModal({
  isOpen,
  onClose,
  theme,
  onThemeChange,
}: SettingsModalProps) {
  const { language: lang, setLanguage: setLang, t } = useI18n();
  const [isLanguageDropdownOpen, setIsLanguageDropdownOpen] = useState(false);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-60 p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-2xl p-6 relative"
        style={{ backgroundColor: "var(--surface)" }}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-full hover:bg-white/10 transition-all"
          aria-label={t("common.close")}
        >
          <X className="w-5 h-5" style={{ color: "var(--text)" }} />
        </button>

        <h2
          className="text-2xl font-bold mb-6"
          style={{ color: "var(--text)" }}
        >
          {t("settings.title")}
        </h2>

        <div className="space-y-4">
          {/* Theme */}
          <div
            className="p-4 rounded-xl"
            style={{
              backgroundColor: "var(--bg)",
              border: "2px solid var(--border)",
            }}
          >
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-3">
                {theme === "dark" ? (
                  <Moon className="w-5 h-5" style={{ color: "var(--text)" }} />
                ) : (
                  <Sun className="w-5 h-5" style={{ color: "var(--text)" }} />
                )}
                <span
                  className="font-semibold"
                  style={{ color: "var(--text)" }}
                >
                  {t("settings.theme")}
                </span>
              </div>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => onThemeChange("light")}
                className={`flex-1 py-2 px-4 rounded-lg font-semibold transition-all ${
                  theme === "light" ? "scale-105" : ""
                }`}
                style={{
                  backgroundColor:
                    theme === "light" ? "#667eea" : "var(--surface)",
                  color: theme === "light" ? "white" : "var(--text)",
                  border: `2px solid ${
                    theme === "light" ? "#667eea" : "var(--border)"
                  }`,
                }}
              >
                {t("settings.themeLight")}
              </button>
              <button
                onClick={() => onThemeChange("dark")}
                className={`flex-1 py-2 px-4 rounded-lg font-semibold transition-all ${
                  theme === "dark" ? "scale-105" : ""
                }`}
                style={{
                  backgroundColor:
                    theme === "dark" ? "#667eea" : "var(--surface)",
                  color: theme === "dark" ? "white" : "var(--text)",
                  border: `2px solid ${
                    theme === "dark" ? "#667eea" : "var(--border)"
                  }`,
                }}
              >
                {t("settings.themeDark")}
              </button>
            </div>
          </div>
          {/* Language */}
          <div
            className="p-4 rounded-xl"
            style={{
              backgroundColor: "var(--bg)",
              border: "2px solid var(--border)",
            }}
          >
            <div className="flex items-center gap-3 mb-3">
              <Globe className="w-5 h-5" style={{ color: "var(--text)" }} />
              <span className="font-semibold" style={{ color: "var(--text)" }}>
                {t("settings.language")}
              </span>
            </div>
            <div className="relative">
              <button
                onClick={() =>
                  setIsLanguageDropdownOpen(!isLanguageDropdownOpen)
                }
                className="w-full p-3 rounded-lg font-semibold flex items-center justify-between transition-all hover:scale-[1.02]"
                style={{
                  backgroundColor: "var(--surface)",
                  color: "var(--text)",
                  border: "2px solid var(--border)",
                }}
              >
                <span className="flex items-center gap-2">
                  <span className="text-xl">
                    {LANGUAGES.find((l) => l.code === lang)?.flag}
                  </span>
                  {t(LANGUAGES.find((l) => l.code === lang)?.nameKey || "common.na")}
                </span>
              </button>

              {isLanguageDropdownOpen && (
                <div
                  className="absolute top-full left-0 right-0 mt-2 rounded-lg overflow-hidden shadow-xl z-50"
                  style={{
                    backgroundColor: "var(--surface)",
                    border: "2px solid var(--border)",
                  }}
                >
                  {LANGUAGES.map((opt) => (
                    <button
                      key={opt.code}
                      onClick={() => {
                        setLang(opt.code as LanguageCode);
                        setIsLanguageDropdownOpen(false);
                      }}
                      className="w-full p-3 flex items-center justify-between transition-all hover:bg-white/5"
                      style={{
                        color: "var(--text)",
                        borderBottom:
                          opt.code !== LANGUAGES[LANGUAGES.length - 1].code
                            ? "1px solid var(--border)"
                            : "none",
                      }}
                    >
                      <span className="flex items-center gap-2 font-semibold">
                        <span className="text-xl">{opt.flag}</span>
                        {t(opt.nameKey)}
                      </span>
                      {lang === opt.code && (
                        <Check className="w-5 h-5 text-green-500" />
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
