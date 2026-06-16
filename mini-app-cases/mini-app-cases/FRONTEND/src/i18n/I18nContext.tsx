"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import {
  LanguageCode,
  DEFAULT_LANGUAGE,
  SUPPORTED_LANGUAGES,
} from "./languages";

// Import translations
import { translations as enTranslations } from "./translations/en";
import { translations as ruTranslations } from "./translations/ru";
import { translations as esTranslations } from "./translations/es";
import { translations as ptTranslations } from "./translations/pt";
import { translations as arTranslations } from "./translations/ar";
import { translations as idTranslations } from "./translations/id";
import { translations as trTranslations } from "./translations/tr";
import { translations as frTranslations } from "./translations/fr";
import { translations as deTranslations } from "./translations/de";
import { translations as itTranslations } from "./translations/it";
import { translations as plTranslations } from "./translations/pl";
import { translations as viTranslations } from "./translations/vi";
import { translations as faTranslations } from "./translations/fa";

const translationsMap = {
  en: enTranslations,
  ru: ruTranslations,
  es: esTranslations,
  pt: ptTranslations,
  ar: arTranslations,
  id: idTranslations,
  tr: trTranslations,
  fr: frTranslations,
  de: deTranslations,
  it: itTranslations,
  pl: plTranslations,
  vi: viTranslations,
  fa: faTranslations,
} as const;

type AnyTranslations = Record<string, any>;

interface I18nContextType {
  language: LanguageCode;
  setLanguage: (language: LanguageCode) => void;
  /** Перевод по ключу вида "settings.title" с fallback на English */
  t: (key: string) => string;
  /** Сырые переводы текущего языка (для редких случаев) */
  tr: AnyTranslations;
  availableLanguages: typeof SUPPORTED_LANGUAGES;
}

const I18nContext = createContext<I18nContextType | undefined>(undefined);

const STORAGE_KEY = "mergeverse_language";

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<LanguageCode>(DEFAULT_LANGUAGE);

  // Load saved language from localStorage
  useEffect(() => {
    const savedLanguage = localStorage.getItem(STORAGE_KEY) as LanguageCode;
    if (
      savedLanguage &&
      SUPPORTED_LANGUAGES.some((lang) => lang.code === savedLanguage)
    ) {
      setLanguageState(savedLanguage);
    } else {
      // Try to detect browser language
      const browserLang = navigator.language.split("-")[0] as LanguageCode;
      if (SUPPORTED_LANGUAGES.some((lang) => lang.code === browserLang)) {
        setLanguageState(browserLang);
      }
    }
  }, []);

  const setLanguage = (newLanguage: LanguageCode) => {
    setLanguageState(newLanguage);
    localStorage.setItem(STORAGE_KEY, newLanguage);
  };

  // Get translations for current language, fallback to English
  const getTranslations = (lang: LanguageCode): AnyTranslations => {
    return (translationsMap[lang as keyof typeof translationsMap] ||
      translationsMap.en) as AnyTranslations;
  };

  const tr = getTranslations(language);
  const en = translationsMap.en as AnyTranslations;
  const t = (key: string): string => {
    const v =
      getNestedTranslation(tr, key) ?? getNestedTranslation(en, key) ?? key;
    return typeof v === "string" ? v : String(v ?? key);
  };

  const value: I18nContextType = {
    language,
    setLanguage,
    t,
    tr,
    availableLanguages: SUPPORTED_LANGUAGES,
  };

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const context = useContext(I18nContext);
  if (context === undefined) {
    throw new Error("useI18n must be used within an I18nProvider");
  }
  return context;
}

// Utility function for getting nested translation keys
export function getNestedTranslation(translations: any, key: string): unknown {
  return key.split(".").reduce((obj, k) => obj?.[k], translations);
}
