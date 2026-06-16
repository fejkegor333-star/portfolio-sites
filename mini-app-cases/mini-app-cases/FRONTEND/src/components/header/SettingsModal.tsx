"use client";

import {
  X,
  Globe,
  Bell,
  Send,
  Mail,
  ChevronRight,
  Check,
  CircleHelp,
} from "lucide-react";
import { useState, useEffect } from "react";
import { useTheme } from "@/contexts/ThemeContext";
import { useI18n } from "@/i18n/I18nContext";
import { SUPPORTED_LANGUAGES, LanguageCode } from "@/i18n/languages";
import { useProfileQuery, useUpdateNotifications } from "@/hooks/useAuthQuery";
import {
  appModalOverlayRgb,
  appModalPanelStyle,
} from "@/components/ui/appModalTheme";
import { MarketDialog } from "@/components/market/MarketDialog";
import {
  FAQ_SETTINGS_FOOTER,
  FAQ_TEXT,
  TELEGRAM_CHANNEL_EN,
  TELEGRAM_CHANNEL_RU,
} from "@/lib/faqDocument";

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const COLORS = {
  gold: "#FFD700",
  goldDark: "#FFA500",
  black: "#F8F4E8",
  white: "#F8F4E8",
  gray: "#6b7280",
  grayDark: "#a0a0a0",
  textDark: "#1a1a1a",
} as const;

const SUPPORT_EMAIL = "mergeverse.help@gmail.com";

export function SettingsModal({ isOpen, onClose }: SettingsModalProps) {
  const { theme } = useTheme();
  const { language, setLanguage, t, availableLanguages } = useI18n();
  const isDark = false;

  const [showLanguages, setShowLanguages] = useState(false);
  const [showTelegramPick, setShowTelegramPick] = useState(false);
  const [showFaqModal, setShowFaqModal] = useState(false);
  const [showBalanceRulesModal, setShowBalanceRulesModal] = useState(false);
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const { data: profileData } = useProfileQuery();
  const updateNotifications = useUpdateNotifications();

  useEffect(() => {
    if (!isOpen) {
      setShowLanguages(false);
      setShowTelegramPick(false);
    }
  }, [isOpen]);

  useEffect(() => {
    if (typeof profileData?.notificationsEnabled === "boolean") {
      setNotificationsEnabled(profileData.notificationsEnabled);
    }
  }, [profileData?.notificationsEnabled]);

  const handleLanguageSelect = (langCode: string) => {
    setLanguage(langCode as LanguageCode);
  };

  const openTg = (url: string) => {
    if (typeof window !== "undefined" && window.Telegram?.WebApp) {
      window.Telegram.WebApp.openTelegramLink(url);
    } else {
      window.open(url, "_blank", "noopener,noreferrer");
    }
    setShowTelegramPick(false);
  };

  const handleContactSupport = () => {
    if (typeof window === "undefined") return;
    const to = encodeURIComponent(SUPPORT_EMAIL);
    const url = `https://mail.google.com/mail/?view=cm&fs=1&to=${to}`;
    window.open(url, "_blank", "noopener,noreferrer");
  };

  const handleOpenFaq = () => {
    setShowFaqModal(true);
  };

  if (!isOpen) return null;

  const textColor = isDark ? COLORS.gold : COLORS.textDark;
  const secondaryTextColor = isDark ? COLORS.grayDark : COLORS.gray;
  const selectedLang = availableLanguages.find((l) => l.code === language);

  return (
    <div
      className="fixed inset-0 z-[300] flex items-center justify-center p-4 font-['Montserrat']"
      style={{ backgroundColor: appModalOverlayRgb }}
      onClick={onClose}
    >
      <div
        className="w-full max-w-sm rounded-2xl p-5 border border-black/15 shadow-2xl"
        style={{
          ...appModalPanelStyle,
          boxShadow: isDark
            ? "0 20px 50px rgba(0,0,0,0.45), inset 0 1px 0 rgba(251, 191, 36, 0.25)"
            : "0 20px 50px rgba(0,0,0,0.2), 0 0 0 1px rgba(0,0,0,0.06), inset 0 1px 0 rgba(251, 191, 36, 0.35)",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-xl font-black" style={{ color: textColor }}>
            ⚙️ {t("settings.title")}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full flex items-center justify-center bg-black/10 hover:bg-black/15 transition-colors border border-black/10"
            aria-label={t("common.close")}
          >
            <X className="w-4 h-4 text-black" />
          </button>
        </div>

        {/* Divider */}
        <div
          className="h-0.5 w-full rounded-full mb-4"
          style={{
            backgroundColor: "#F7D250",
            boxShadow: "0 0 8px rgba(247, 210, 80, 0.45)",
          }}
        />

        {showTelegramPick ? (
          <div className="flex flex-col gap-2">
            <button
              type="button"
              onClick={() => setShowTelegramPick(false)}
              className="flex items-center gap-2 mb-1 text-xs font-bold transition-colors"
              style={{ color: secondaryTextColor }}
            >
              <ChevronRight className="w-4 h-4 rotate-180" />
              <span>{t("common.back")}</span>
            </button>
            <p className="text-xs font-bold mb-1" style={{ color: textColor }}>
              {t("settings.telegramChannel")}
            </p>
            <button
              type="button"
              onClick={() => openTg(TELEGRAM_CHANNEL_RU)}
              className="w-full p-3 rounded-xl font-bold text-sm border bg-black/10 text-black border-black/15"
            >
              {t("settings.telegramChannel")} · RU
            </button>
            <button
              type="button"
              onClick={() => openTg(TELEGRAM_CHANNEL_EN)}
              className="w-full p-3 rounded-xl font-bold text-sm border bg-black/10 text-black border-black/15"
            >
              {t("settings.telegramChannel")} · EN
            </button>
          </div>
        ) : showLanguages ? (
          <div className="flex flex-col">
            <button
              onClick={() => setShowLanguages(false)}
              className="flex items-center gap-2 mb-3 text-xs font-bold transition-colors"
              style={{ color: secondaryTextColor }}
            >
              <ChevronRight className="w-4 h-4 rotate-180" />
              <span>{t("common.back")}</span>
            </button>

            <div className="space-y-2 max-h-[60vh] overflow-y-auto pr-1">
              {availableLanguages.map((lang) => {
                const isSelected = language === lang.code;
                return (
                  <button
                    key={lang.code}
                    onClick={() => handleLanguageSelect(lang.code)}
                    className="w-full p-3 rounded-xl flex items-center justify-between transition-all duration-200 border"
                    style={{
                      backgroundColor: isSelected
                        ? "rgba(255, 215, 0, 0.15)"
                        : isDark
                        ? "rgba(255, 215, 0, 0.05)"
                        : "rgba(0, 0, 0, 0.03)",
                      borderColor: isSelected
                        ? COLORS.gold
                        : isDark
                        ? "rgba(255, 215, 0, 0.2)"
                        : "rgba(0, 0, 0, 0.1)",
                    }}
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-xl">{lang.flag}</span>
                      <span
                        className="text-sm font-bold"
                        style={{
                          color: isSelected ? COLORS.gold : secondaryTextColor,
                        }}
                      >
                        {lang.nativeName}
                      </span>
                    </div>
                    {isSelected && (
                      <Check
                        className="w-4 h-4"
                        style={{ color: COLORS.gold }}
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          /* Main Menu */
          <div className="space-y-2">
            {/* Balance rules */}
            <button
              type="button"
              onClick={() => setShowBalanceRulesModal(true)}
              className="w-full p-3 rounded-xl flex items-center justify-between transition-all duration-200 border"
              style={{
                backgroundColor: isDark
                  ? "rgba(255, 215, 0, 0.05)"
                  : "rgba(0, 0, 0, 0.03)",
                borderColor: isDark
                  ? "rgba(255, 215, 0, 0.2)"
                  : "rgba(0, 0, 0, 0.1)",
              }}
              aria-label="Правила баланса и операций"
            >
              <div className="flex items-center gap-3">
                <div
                  className="w-9 h-9 rounded-lg flex items-center justify-center"
                  style={{ backgroundColor: "rgba(255, 215, 0, 0.15)" }}
                >
                  <CircleHelp className="w-4 h-4" style={{ color: "#B8860B" }} />
                </div>
                <div className="flex flex-col items-start">
                  <span
                    className="text-xs font-black"
                    style={{ color: isDark ? COLORS.white : COLORS.textDark }}
                  >
                    Правила баланса и операций
                  </span>
                  <span
                    className="text-[10px] font-bold"
                    style={{ color: secondaryTextColor }}
                  >
                    MergeVerse
                  </span>
                </div>
              </div>
              <ChevronRight
                className="w-4 h-4"
                style={{ color: secondaryTextColor }}
              />
            </button>

            {/* Language */}
            <button
              onClick={() => setShowLanguages(true)}
              className="w-full p-3 rounded-xl flex items-center justify-between transition-all duration-200 border"
              style={{
                backgroundColor: isDark
                  ? "rgba(255, 215, 0, 0.05)"
                  : "rgba(0, 0, 0, 0.03)",
                borderColor: isDark
                  ? "rgba(255, 215, 0, 0.2)"
                  : "rgba(0, 0, 0, 0.1)",
              }}
            >
              <div className="flex items-center gap-3">
                <div
                  className="w-9 h-9 rounded-lg flex items-center justify-center"
                  style={{ backgroundColor: "rgba(255, 215, 0, 0.15)" }}
                >
                  <Globe className="w-4 h-4" style={{ color: "#B8860B" }} />
                </div>
                <div className="flex flex-col items-start">
                  <span
                    className="text-xs font-black"
                    style={{ color: isDark ? COLORS.white : COLORS.textDark }}
                  >
                    {t("settings.switchLanguage")}
                  </span>
                  <span
                    className="text-[10px] font-bold"
                    style={{ color: secondaryTextColor }}
                  >
                    {selectedLang?.name}
                  </span>
                </div>
              </div>
              <ChevronRight
                className="w-4 h-4"
                style={{ color: secondaryTextColor }}
              />
            </button>

            {/* Notifications */}
            <button
              onClick={() => {
                const next = !notificationsEnabled;
                setNotificationsEnabled(next);
                updateNotifications.mutate(next, {
                  onError: () => {
                    setNotificationsEnabled(!next);
                  },
                });
              }}
              className="w-full p-3 rounded-xl flex items-center justify-between transition-all duration-200 border"
              style={{
                backgroundColor: isDark
                  ? "rgba(255, 215, 0, 0.05)"
                  : "rgba(0, 0, 0, 0.03)",
                borderColor: isDark
                  ? "rgba(255, 215, 0, 0.2)"
                  : "rgba(0, 0, 0, 0.1)",
              }}
            >
              <div className="flex items-center gap-3">
                <div
                  className="w-9 h-9 rounded-lg flex items-center justify-center"
                  style={{
                    backgroundColor: notificationsEnabled
                      ? "rgba(255, 215, 0, 0.15)"
                      : "rgba(255, 165, 0, 0.15)",
                  }}
                >
                  <Bell className="w-4 h-4" style={{ color: "#B8860B" }} />
                </div>
                <div className="flex flex-col items-start">
                  <span
                    className="text-xs font-black"
                    style={{ color: isDark ? COLORS.white : COLORS.textDark }}
                  >
                    {t("settings.notifications")}
                  </span>
                  <span
                    className="text-[10px] font-bold"
                    style={{ color: secondaryTextColor }}
                  >
                    {notificationsEnabled ? t("common.enabled") : t("common.disabled")}
                  </span>
                </div>
              </div>
              <div
                className="w-11 h-5 rounded-full relative transition-all duration-300"
                style={{
                  backgroundColor: notificationsEnabled
                    ? COLORS.gold
                    : isDark
                    ? "rgba(255, 255, 255, 0.2)"
                    : "rgba(0, 0, 0, 0.2)",
                }}
              >
                <div
                  className="absolute top-0.5 w-4 h-4 rounded-full transition-all duration-300"
                  style={{
                    backgroundColor: COLORS.white,
                    left: notificationsEnabled ? "calc(100% - 18px)" : "2px",
                  }}
                />
              </div>
            </button>

            {/* Telegram */}
            <button
              type="button"
              onClick={() => setShowTelegramPick(true)}
              className="w-full p-3 rounded-xl flex items-center justify-between transition-all duration-200 border"
              style={{
                backgroundColor: isDark
                  ? "rgba(255, 215, 0, 0.05)"
                  : "rgba(0, 0, 0, 0.03)",
                borderColor: isDark
                  ? "rgba(255, 215, 0, 0.2)"
                  : "rgba(0, 0, 0, 0.1)",
              }}
            >
              <div className="flex items-center gap-3">
                <div
                  className="w-9 h-9 rounded-lg flex items-center justify-center"
                  style={{ backgroundColor: "rgba(255, 215, 0, 0.15)" }}
                >
                  <Send className="w-4 h-4" style={{ color: "#B8860B" }} />
                </div>
                <div className="flex flex-col items-start">
                  <span
                    className="text-xs font-black"
                    style={{ color: isDark ? COLORS.white : COLORS.textDark }}
                  >
                    {t("settings.telegramChannel")}
                  </span>
                  <span
                    className="text-[10px] font-bold"
                    style={{ color: secondaryTextColor }}
                  >
                    {t("settings.newsUpdates")}
                  </span>
                </div>
              </div>
              <ChevronRight
                className="w-4 h-4"
                style={{ color: secondaryTextColor }}
              />
            </button>

            {/* FAQ */}
            <button
              type="button"
              onClick={handleOpenFaq}
              className="w-full p-3 rounded-xl flex items-center justify-between transition-all duration-200 border"
              style={{
                backgroundColor: isDark
                  ? "rgba(255, 215, 0, 0.05)"
                  : "rgba(0, 0, 0, 0.03)",
                borderColor: isDark
                  ? "rgba(255, 215, 0, 0.2)"
                  : "rgba(0, 0, 0, 0.1)",
              }}
            >
              <div className="flex items-center gap-3">
                <div
                  className="w-9 h-9 rounded-lg flex items-center justify-center"
                  style={{ backgroundColor: "rgba(255, 215, 0, 0.15)" }}
                >
                  <CircleHelp className="w-4 h-4" style={{ color: "#B8860B" }} />
                </div>
                <div className="flex flex-col items-start">
                  <span
                    className="text-xs font-black"
                    style={{ color: isDark ? COLORS.white : COLORS.textDark }}
                  >
                    {t("navigation.faq")}
                  </span>
                  <span
                    className="text-[10px] font-bold"
                    style={{ color: secondaryTextColor }}
                  >
                    {t("navigation.faq")}
                  </span>
                </div>
              </div>
              <ChevronRight
                className="w-4 h-4"
                style={{ color: secondaryTextColor }}
              />
            </button>

            {/* Support */}
            <button
              onClick={handleContactSupport}
              className="w-full p-3 rounded-xl flex items-center justify-between transition-all duration-200 border"
              style={{
                backgroundColor: isDark
                  ? "rgba(255, 215, 0, 0.05)"
                  : "rgba(0, 0, 0, 0.03)",
                borderColor: isDark
                  ? "rgba(255, 215, 0, 0.2)"
                  : "rgba(0, 0, 0, 0.1)",
              }}
            >
              <div className="flex items-center gap-3">
                <div
                  className="w-9 h-9 rounded-lg flex items-center justify-center"
                  style={{ backgroundColor: "rgba(255, 215, 0, 0.15)" }}
                >
                  <Mail className="w-4 h-4" style={{ color: "#B8860B" }} />
                </div>
                <div className="flex flex-col items-start">
                  <span
                    className="text-xs font-black"
                    style={{ color: isDark ? COLORS.white : COLORS.textDark }}
                  >
                    {t("settings.emailSupport")}
                  </span>
                  <span
                    className="text-[10px] font-bold"
                    style={{ color: secondaryTextColor }}
                  >
                    {SUPPORT_EMAIL}
                  </span>
                </div>
              </div>
              <ChevronRight
                className="w-4 h-4"
                style={{ color: secondaryTextColor }}
              />
            </button>
          </div>
        )}
      </div>

      <MarketDialog
        open={showFaqModal}
        onClose={() => setShowFaqModal(false)}
        title="FAQ — MergeVerse"
        maxWidthClass="max-w-lg"
        contentAlign="start"
        closeLabel="Понятно"
        children={
          <div className="space-y-4 text-black">
            <div className="text-sm leading-relaxed whitespace-pre-wrap text-black/85">
              {FAQ_TEXT}
            </div>
            <div className="text-xs leading-relaxed text-black/60">
              {FAQ_SETTINGS_FOOTER}
            </div>
            <div className="rounded-2xl border p-4 bg-white border-black/10">
              <div className="text-sm font-black mb-2">Подписка на каналы</div>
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
        }
      />

      <MarketDialog
        open={showBalanceRulesModal}
        onClose={() => setShowBalanceRulesModal(false)}
        title="Правила баланса и операций MergeVerse"
        maxWidthClass="max-w-lg"
        contentAlign="start"
        closeLabel="Понятно"
      >
        <div className="text-sm text-black/90 leading-relaxed whitespace-pre-wrap">
          {`1. Общие положения
Настоящие правила регулируют порядок пополнения, использования и вывода внутреннего баланса платформы MergeVerse. Используя данные функции, пользователь подтверждает согласие с условиями.

2. Баланс пользователя
Баланс отображается во внутренней единице платформы — Credits.
Credits являются внутренней расчётной единицей платформы, используемой для доступа к функционалу и расчётов между пользователем и платформой.

3. Пополнение баланса
Доступные способы:
- Telegram Stars
- TON Connect (TON / USDT)
- Сторонние платёжные провайдеры

Условия пополнения:
- Минимальная сумма — эквивалент 10 Credits
- Комиссия зависит от выбранного способа
- Итоговая сумма отображается перед подтверждением

4. Использование баланса
- Покупка паков
- Участие в игровых механиках
- Использование других функций платформы

5. Вывод баланса
Условия:
- Минимальная сумма — эквивалент 20 Credits
- Невыводимый остаток — 10 Credits

Ограничения:
- Вывод доступен не ранее чем через 15 дней после последнего пополнения

Комиссия:
- Применяется сервисная комиссия, отображаемая перед подтверждением

6. Особенности операций
Пользователь обязан проверять корректность адреса и сети перед подтверждением.
Операции в блокчейне являются необратимыми.
Платформа не несёт ответственности за ошибки пользователя.

7. Риски
- Изменение курсов цифровых активов
- Задержки транзакций
- Ограничения со стороны платёжных провайдеров

8. Ограничения и безопасность
Может применяться дополнительная комиссия на операции.
Возможна временная приостановка операций.
Возможна блокировка аккаунта при выявлении нарушений.

9. Ответственность пользователя
- Действия сторонних сервисов
- Сетевые задержки
- Ошибки пользователя
- Ограничения банков и провайдеров

10. Подтверждение согласия
Использование функций пополнения и вывода означает полное принятие данных правил.`}
        </div>
      </MarketDialog>
    </div>
  );
}
