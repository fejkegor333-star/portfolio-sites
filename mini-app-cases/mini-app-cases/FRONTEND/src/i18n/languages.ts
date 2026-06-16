export const SUPPORTED_LANGUAGES = [
  { code: "en", name: "English", flag: "🇬🇧", nativeName: "English" },
  { code: "ru", name: "Русский", flag: "🇷🇺", nativeName: "Русский" },
  { code: "es", name: "Español", flag: "🇪🇸", nativeName: "Español" },
  { code: "pt", name: "Português", flag: "🇵🇹", nativeName: "Português" },
  { code: "ar", name: "العربية", flag: "🇸🇦", nativeName: "العربية" },
  {
    code: "id",
    name: "Bahasa Indonesia",
    flag: "🇮🇩",
    nativeName: "Bahasa Indonesia",
  },
  { code: "tr", name: "Türkçe", flag: "🇹🇷", nativeName: "Türkçe" },
  { code: "fr", name: "Français", flag: "🇫🇷", nativeName: "Français" },
  { code: "de", name: "Deutsch", flag: "🇩🇪", nativeName: "Deutsch" },
  { code: "it", name: "Italiano", flag: "🇮🇹", nativeName: "Italiano" },
  { code: "pl", name: "Polski", flag: "🇵🇱", nativeName: "Polski" },
  { code: "vi", name: "Tiếng Việt", flag: "🇻🇳", nativeName: "Tiếng Việt" },
  { code: "fa", name: "فارسی", flag: "🇮🇷", nativeName: "فارسی" },
] as const;

export type LanguageCode = (typeof SUPPORTED_LANGUAGES)[number]["code"];

export const DEFAULT_LANGUAGE: LanguageCode = "en";
