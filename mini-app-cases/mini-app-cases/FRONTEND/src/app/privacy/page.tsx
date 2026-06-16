"use client";

import { ArrowLeft } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useTheme } from "@/contexts/ThemeContext";
import { useEffect, useState } from "react";
import {
  readLegalAcceptance,
  setLegalDocAccepted,
} from "@/lib/legalAcceptance";

const COLORS = {
  accent: "#64748b",
  accentDark: "#475569",
  black: "#F8F4E8",
  white: "#F8F4E8",
  gray: "#9ca3af",
  textDark: "#1f2937",
  bgLight: "#F8F4E8",
} as const;

const PRIVACY_TEXT = `1. Общие положения

Настоящая Политика конфиденциальности регулирует порядок сбора, хранения и использования данных пользователей платформы MergeVerse.

Используя платформу, пользователь соглашается с условиями данной политики.

2. Какие данные собираются

Платформа может собирать следующие данные:

— идентификаторы пользователя (Telegram ID и др.)
— технические данные (устройство, IP-адрес, язык, версия приложения)
— данные об активности (действия внутри платформы)
— данные об операциях внутри платформы

3. Цели использования данных

Собранные данные используются для:

— предоставления доступа к функционалу платформы
— обеспечения работы игровых механик
— предотвращения злоупотреблений
— улучшения сервиса

4. Хранение данных

Данные хранятся на защищённых серверах.

Данные хранятся не дольше чем необходимо для целей, указанных в настоящей Политике, либо до момента удаления аккаунта по запросу пользователя.

Платформа принимает меры для защиты данных от несанкционированного доступа.

5. Передача данных третьим лицам

Данные могут передаваться третьим лицам только в следующих случаях:

— для обработки платежей
— при использовании внешних сервисов
— при выполнении требований законодательства

6. Права пользователя

Пользователь имеет право прекратить использование платформы и запросить удаление своих данных при наличии технической возможности.

Для запроса на удаление данных или получения информации об их обработке обратитесь в поддержку: mergeverse.help@gmail.com

7. Ограничение ответственности

Платформа не несёт ответственности за действия сторонних сервисов.

8. Изменения политики

Платформа вправе изменять настоящую Политику конфиденциальности.

Продолжение использования означает согласие с обновлениями.

Об изменениях пользователи уведомляются через интерфейс Платформы или официальный канал.`;

export default function PrivacyPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { theme } = useTheme();

  const isDark = false;
  const bgColor = isDark ? COLORS.black : COLORS.white;
  const textColor = isDark ? "#1a1a1a" : "#1a1a1a";
  const secondaryTextColor = isDark ? "#4a4a4a" : "#4a4a4a";

  const [accepted, setAccepted] = useState(false);

  useEffect(() => {
    const s = readLegalAcceptance();
    setAccepted(Boolean(s.privacy));
  }, []);

  const handleBack = () => {
    if (searchParams.get("onboarding") === "agreement") {
      router.push("/?onboarding=agreement");
      return;
    }
    router.back();
  };

  return (
    <div
      className="min-h-screen font-['Montserrat'] pb-20 touch-pan-y"
      style={{ backgroundColor: bgColor }}
    >
      {/* Header */}
      <div
        className="px-6 py-4 border-b"
        style={{
          backgroundColor: bgColor,
          borderColor: isDark ? "rgba(0, 0, 0, 0.12)" : "rgba(0, 0, 0, 0.1)",
        }}
      >
        <div className="flex items-center gap-4">
          <button
            onClick={handleBack}
            className="w-10 h-10 rounded-xl flex items-center justify-center transition-all duration-200"
            style={{
              backgroundColor: isDark
                ? "rgba(0, 0, 0, 0.08)"
                : "rgba(0, 0, 0, 0.05)",
            }}
          >
            <ArrowLeft className="w-5 h-5" style={{ color: COLORS.accent }} />
          </button>
          <h1 className="text-xl font-black" style={{ color: textColor }}>
            Политика конфиденциальности
          </h1>
        </div>
      </div>

      {/* Golden divider */}
      <div
        className="h-0.5 w-full"
        style={{
          background: `linear-gradient(90deg, ${COLORS.accent} 0%, ${COLORS.accentDark} 100%)`,
        }}
      />

      {/* Content */}
      <div className="max-w-4xl mx-auto px-6 py-8 touch-pan-y">
        <div className="rounded-2xl border p-5 bg-black/[0.03] border-black/10">
          <div
            className="text-sm leading-relaxed whitespace-pre-wrap select-text"
            style={{ color: secondaryTextColor }}
          >
            {PRIVACY_TEXT}
          </div>
        </div>
      </div>

      {/* Acceptance footer */}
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
              setLegalDocAccepted("privacy", true);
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
              style={{
                backgroundColor: accepted ? "#E5B840" : "rgba(0,0,0,0.06)",
              }}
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
