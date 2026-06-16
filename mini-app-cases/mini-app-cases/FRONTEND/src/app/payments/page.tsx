"use client";

import { ArrowLeft } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { useTheme } from "@/contexts/ThemeContext";
import { readLegalAcceptance, setLegalDocAccepted } from "@/lib/legalAcceptance";

const COLORS = {
  accent: "#64748b",
  accentDark: "#475569",
  black: "#F8F4E8",
  white: "#F8F4E8",
} as const;

const PAYMENTS_TEXT = `1. Общие положения

Настоящая политика регулирует порядок пополнения, использования и взаимодействия с внутренней игровой валютой Credits на платформе MergeVerse.

Все операции с Credits носят исключительно игровой характер и являются частью игрового процесса.

2. Статус Credits

Credits являются внутриигровой единицей и используются только внутри платформы.

Credits не являются денежными средствами, криптоактивами, инвестиционным инструментом или платёжным средством вне платформы.

Credits не предоставляют пользователю права требования денежных средств или иной компенсации.

3. Пополнение баланса

Пользователь может пополнить баланс с использованием доступных платёжных методов.

Перед подтверждением операции пользователю отображается итоговая сумма и возможные комиссии.

Платформа не обрабатывает платёжные данные напрямую — операции осуществляются через сторонние платёжные сервисы.

4. Использование Credits

Credits могут использоваться для доступа к игровым функциям, включая:

приобретение паков
участие в игровых механиках
активацию дополнительных функций

Использование Credits не гарантирует получение конкретных результатов.

5. Окончательность операций

Все операции пополнения и использования Credits являются окончательными.

Возврат средств не осуществляется, за исключением случаев, предусмотренных применимым законодательством или подтверждённых технических ошибок.

6. Взаимодействие со сторонними сервисами

Для проведения платёжных операций Платформа использует сторонние сервисы: Telegram Stars, TON Connect, Nowpayments. Операции через эти сервисы регулируются их собственными условиями использования.

Любые операции, осуществляемые вне платформы, регулируются условиями этих сервисов.

Платформа не контролирует такие операции и не несёт ответственности за их результат.

7. Ограничения и риски

Пользователь принимает, что:

доступность функций может изменяться
операции могут быть ограничены или приостановлены
курсы и условия могут изменяться
возможны задержки или технические сбои

8. Антиабьюз и контроль

Платформа вправе ограничивать операции пользователя в случае подозрительной активности.

В случае нарушения правил платформа может аннулировать операции, ограничить доступ или заблокировать аккаунт.

9. Технические корректировки

В случае технических ошибок платформа вправе пересчитать баланс, отменить операции и внести корректировки.

10. Изменение условий

Платформа вправе изменять условия настоящей политики.

Продолжение использования означает согласие с изменениями.

Об изменениях пользователи уведомляются через интерфейс Платформы или официальный канал.

11. Заключение

Все операции с Credits являются частью игрового процесса.

Пользователь самостоятельно принимает решения об использовании средств.

По вопросам, связанным с платёжными операциями, обращайтесь в поддержку: mergeverse.help@gmail.com`;

export default function PaymentsPolicyPage() {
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
    setAccepted(Boolean(s.payments));
  }, []);

  const handleBack = () => {
    if (searchParams.get("onboarding") === "agreement") {
      router.push("/?onboarding=agreement");
      return;
    }
    router.back();
  };

  return (
    <div className="min-h-screen font-['Montserrat'] pb-20 touch-pan-y" style={{ backgroundColor: bgColor }}>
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
            Политика платежей
          </h1>
        </div>
      </div>

      <div
        className="h-0.5 w-full"
        style={{
          background: `linear-gradient(90deg, ${COLORS.accent} 0%, ${COLORS.accentDark} 100%)`,
        }}
      />

      <div className="max-w-4xl mx-auto px-6 py-8 touch-pan-y">
        <div className="rounded-2xl border p-5 bg-black/[0.03] border-black/10">
          <div className="text-sm leading-relaxed whitespace-pre-wrap select-text" style={{ color: secondaryTextColor }}>
            {PAYMENTS_TEXT}
          </div>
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
              setLegalDocAccepted("payments", true);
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

