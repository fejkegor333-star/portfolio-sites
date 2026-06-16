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

const TERMS_TEXT = `1. Общие положения

Настоящее Пользовательское соглашение регулирует использование платформы MergeVerse.

Платформа является цифровым игровым сервисом. Все механики носят исключительно игровой характер и не являются финансовыми, инвестиционными или платёжными услугами.

Используя платформу, пользователь подтверждает согласие с условиями настоящего Соглашения.

Пользователь обязан самостоятельно ознакомиться со всеми правилами. Незнание правил не освобождает от ответственности.

Платформа доступна только лицам старше 18 лет.

2. Характер платформы

Платформа не является банком, брокером или инвестиционным инструментом и не гарантирует получение дохода.

Результаты действий пользователя носят игровой характер и не гарантированы.

Платформа не гарантирует получение каких-либо игровых результатов или достижений.

3. Игровые объекты

Все карты, паки и ресурсы являются частью платформы и не принадлежат пользователю.

Пользователь получает ограниченное право использования.

Платформа вправе изменять, удалять или корректировать любые игровые объекты.

4. Credits

Credits являются внутриигровой единицей.

Credits не являются деньгами, криптоактивами или ценными бумагами.

Credits используются только внутри платформы.

Credits не предоставляют имущественных прав.

Платформа не гарантирует их ценность или доступность.

Взаимодействие со сторонними сервисами осуществляется вне платформы и не гарантируется.

5. Платные функции

Платформа предоставляет платные функции.

Все покупки являются окончательными и не подлежат возврату, кроме случаев, предусмотренных законом.

Пользователь совершает оплату добровольно.

6. Механики с отложенной оплатой

Некоторые механики позволяют сначала использовать объекты, затем принять решение об оплате.

При отказе прогресс удаляется.

Механики не являются кредитом или финансовой услугой.

Все решения пользователя окончательны.

7. Случайные механики

Результаты формируются с использованием случайных алгоритмов.

Платформа не гарантирует получение конкретных результатов.

8. События и турниры

Участие добровольное.

Участие означает согласие с правилами события.

Размещение карт может привести к их списанию.

Платформа не гарантирует получение игровых призов.

Призы, полученные по итогам событий и турниров, передаются победителю администрацией Платформы. После передачи приз переходит в распоряжение пользователя согласно условиям экосистемы Telegram.

9. Реферальная система

Платформа может предоставлять игровые призы за привлечение пользователей.

Система не является финансовой пирамидой.

Пользователь отвечает за соблюдение законодательства своей страны.

10. Ограничения

Запрещено:

- мультиаккаунты
- боты
- эксплуатация багов
- вмешательство в систему

Платформа вправе аннулировать действия, противоречащие логике игры.

11. Блокировка

Платформа вправе ограничить доступ пользователя.

Доступ к функциям может быть временно ограничен для проверки.

12. Технические корректировки

Платформа вправе пересчитывать результаты, корректировать баланс и отменять операции.

Результаты, полученные из-за ошибок, могут быть аннулированы.

13. Ответственность

Платформа предоставляется «как есть».

Платформа не несёт ответственности за результаты, ожидания или решения пользователя.

14. Изменения

Платформа вправе изменять условия.

Продолжение использования означает согласие.

Пользователи уведомляются через интерфейс или официальные каналы.

15. Интерфейс и правила

В интерфейсе используются элементы (включая значки «?») для доступа к правилам.

Правила являются частью Соглашения.

Пользователь обязан с ними ознакомиться.

Использование платформы означает согласие с правилами.

Платформа не несёт ответственности за их непросмотр.

16. Заключение

Использование платформы добровольное.

Пользователь самостоятельно принимает решения.

Политика конфиденциальности и Платёжная политика являются частью Соглашения.

По всем вопросам, связанным с использованием платформы, вы можете обратиться в поддержку: mergeverse.help@gmail.com`;

export default function TermsPage() {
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
    setAccepted(Boolean(s.terms));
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
            ПОЛЬЗОВАТЕЛЬСКОЕ СОГЛАШЕНИЕ MergeVerse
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
            {TERMS_TEXT}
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
              setLegalDocAccepted("terms", true);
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
