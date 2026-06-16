"use client";

import { X, Loader2, DollarSign, HelpCircle } from "lucide-react";
import { useState, useEffect } from "react";
import { useTheme } from "@/contexts/ThemeContext";
import {
  useCreateInvoice,
  useCreateAnyPayInvoice,
} from "@/hooks/useAuthQuery";
import { useTonConnectUI, useTonWallet } from "@tonconnect/ui-react";
import { beginCell } from "@ton/ton";
import { useToast } from "@/contexts/ToastContext";
import { useI18n } from "@/i18n/I18nContext";
import {
  api,
  type AnyPayCheckoutResponse,
  type CryptoBotInvoiceResponse,
} from "@/lib/api";
import { AxiosError } from "axios";
import { bumpGlobalStatsDepositUsd } from "@/lib/globalStatsAddon";
import {
  appModalOverlayRgb,
  appModalPanelStyle,
} from "@/components/ui/appModalTheme";
import { MarketDialog } from "@/components/market/MarketDialog";

function toTelegramHttps(url: string): string {
  const t = url.trim();
  if (t.startsWith("http://t.me/")) {
    return `https://t.me/${t.slice("http://t.me/".length)}`;
  }
  return t;
}

function isTelegramTMeLink(url: string): boolean {
  const u = toTelegramHttps(url);
  return u.startsWith("https://t.me/") || u.startsWith("tg://");
}

function submitAnyPayPostForm(payload: AnyPayCheckoutResponse) {
  const form = document.createElement("form");
  form.method = "POST";
  form.action = payload.actionUrl;
  form.acceptCharset = "utf-8";
  form.style.display = "none";
  for (const [name, value] of Object.entries(payload.fields)) {
    const input = document.createElement("input");
    input.type = "hidden";
    input.name = name;
    input.value = value;
    form.appendChild(input);
  }
  document.body.appendChild(form);
  form.submit();
}

/**
 * Crypto Pay: приоритет mini_app → счёт в боте (t.me), без браузера;
 * веб pay.crypt.bot только если других ссылок нет.
 */
/** Сообщения для Ton Connect / кошелька (в т.ч. [TON_CONNECT_SDK_ERROR]). */
function describeTonConnectFlowError(
  error: unknown,
  requiredTonApprox: string,
  t: (key: string) => string
): string {
  const parts: string[] = [];
  const collect = (e: unknown) => {
    if (e instanceof Error && e.message) parts.push(e.message);
    const c =
      e && typeof e === "object" && "cause" in e
        ? (e as { cause?: unknown }).cause
        : undefined;
    if (c instanceof Error) collect(c);
  };
  collect(error);
  const raw = parts.join(" ");
  const m = raw.toLowerCase();

  if (
    m.includes("user reject") ||
    m.includes("rejects the action") ||
    m.includes("cancel") ||
    m.includes("cancelled") ||
    m.includes("rejected") ||
    m.includes("declined") ||
    m.includes("denied") ||
    m.includes("abort") ||
    m.includes("отмен")
  ) {
    return t("depositUi.walletCancelled");
  }

  if (
    m.includes("insufficient") ||
    m.includes("not enough") ||
    m.includes("недостаточно") ||
    m.includes("не хватает") ||
    m.includes("no funds") ||
    m.includes("balance is too low") ||
    (m.includes("balance") &&
      (m.includes("low") || m.includes("run out") || m.includes("insufficient")))
  ) {
    return t("depositUi.walletInsufficientTon").replace(
      "{ton}",
      requiredTonApprox
    );
  }

  if (m.includes("previous request") || m.includes("already opened")) {
    return t("depositUi.walletAnotherRequest");
  }

  if (
    m.includes("network") ||
    m.includes("timeout") ||
    m.includes("connection") ||
    m.includes("failed to fetch")
  ) {
    return t("errors.networkError");
  }

  if (m.includes("connect wallet") || m.includes("not connected")) {
    return t("depositUi.connectWalletFirst");
  }

  if (m.includes("ton_connect_sdk") || m.includes("tonconnectuierror")) {
    return t("depositUi.walletNotConfirmed").replace("{ton}", requiredTonApprox);
  }

  if (error instanceof Error && raw.trim()) {
    return raw.length > 240 ? `${raw.slice(0, 240)}…` : raw;
  }

  return t("depositUi.paymentFailed");
}

function axiosNestMessage(
  error: unknown
): string | undefined {
  const ax = error as AxiosError<{ message?: string | string[] }>;
  const nest = ax.response?.data?.message;
  if (Array.isArray(nest)) return nest.map(String).join(", ");
  if (typeof nest === "string") return nest;
  return undefined;
}

function openCryptoBotInvoice(inv: CryptoBotInvoiceResponse) {
  const w = typeof window !== "undefined" ? window.Telegram?.WebApp : undefined;

  const openInsideTelegram = (raw?: string) => {
    if (!raw) return false;
    const url = toTelegramHttps(raw);
    if (!isTelegramTMeLink(url)) return false;
    w?.openTelegramLink?.(url);
    return !!w?.openTelegramLink;
  };

  if (openInsideTelegram(inv.miniAppInvoiceUrl)) return;
  if (openInsideTelegram(inv.botInvoiceUrl)) return;
  if (openInsideTelegram(inv.webPayUrl)) return;

  const fallback =
    inv.webPayUrl || inv.botInvoiceUrl || inv.miniAppInvoiceUrl;
  if (!fallback) return;
  const u = toTelegramHttps(fallback);
  if (w?.openLink) {
    w.openLink(u);
  } else {
    window.open(u, "_blank");
  }
}

interface DepositModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const paymentMethods = [
  {
    id: "stars",
    nameKey: "depositUi.methods.stars",
    logo: "",
    color: "#6b4fd8",
  },
  {
    id: "ton",
    nameKey: "depositUi.methods.ton",
    logo: "https://files.svgcdn.io/token-branded/ton.svg",
    color: "#0088cc",
  },
  {
    id: "cryptobot",
    nameKey: "depositUi.methods.cryptobot",
    logo: "/cb.png",
    color: "#3b82f6",
  },
  {
    id: "anypay",
    nameKey: "depositUi.methods.anypay",
    logo: "",
    color: "#0d9488",
  },
  {
    id: "nowpayments",
    nameKey: "depositUi.methods.nowpayments",
    logo: "",
    color: "#059669",
  },
];

const amounts = [10, 25, 50, 100, 200, 500];
const MIN_DEPOSIT = 10;

export function DepositModal({ isOpen, onClose }: DepositModalProps) {
  const { theme } = useTheme();
  const { t } = useI18n();
  const isDark = theme === "dark";
  const [selectedMethod, setSelectedMethod] = useState("stars");
  const [amount, setAmount] = useState(0);
  const [tonRate, setTonRate] = useState(5.5);
  const [isProcessing, setIsProcessing] = useState(false);
  const [balanceRulesOpen, setBalanceRulesOpen] = useState(false);
  
  const [tonConnectUI] = useTonConnectUI();
  const wallet = useTonWallet();
  const createInvoiceMutation = useCreateInvoice();
  const createAnyPayMutation = useCreateAnyPayInvoice();
  const { showToast } = useToast();

  useEffect(() => {
    const fetchTonRate = async () => {
      try {
        const response = await fetch(
          "https://api.coingecko.com/api/v3/simple/price?ids=the-open-network&vs_currencies=usd"
        );
        const data = await response.json();
        if (data["the-open-network"]?.usd) {
          setTonRate(data["the-open-network"].usd);
        }
      } catch (error) {
        console.error("Failed to fetch TON rate:", error);
      }
    };

    if (isOpen && selectedMethod === "ton") {
      fetchTonRate();
    }
  }, [isOpen, selectedMethod]);

  /** После пополнения через TON не держим сессию кошелька до следующего раза. */
  useEffect(() => {
    if (!isOpen && selectedMethod === "ton") {
      void tonConnectUI.disconnect().catch(() => undefined);
    }
  }, [isOpen, selectedMethod, tonConnectUI]);

  const getTonAmount = () => {
    return (amount / tonRate).toFixed(2);
  };

  const handleAmountChange = (value: string) => {
    const numValue = Number(value);
    if (value === "" || numValue === 0) {
      setAmount(0);
    } else {
      setAmount(numValue);
    }
  };

  const handleDeposit = async () => {
    if (!amount || amount === 0) return;
    if (amount < MIN_DEPOSIT) {
      showToast(
        t("depositUi.minDeposit").replace("{amount}", String(MIN_DEPOSIT)),
        "error"
      );
      return;
    }

    if (selectedMethod === "nowpayments") {
      try {
        const invoice = await createInvoiceMutation.mutateAsync(amount);

        if (typeof window !== "undefined" && window.Telegram?.WebApp) {
          window.Telegram.WebApp.openLink(invoice.url);
        } else {
          window.open(invoice.url, "_blank");
        }

        onClose();
      } catch (error) {
        console.error("Failed to create invoice:", error);
      }
    } else if (selectedMethod === "anypay") {
      try {
        const checkout = await createAnyPayMutation.mutateAsync(amount);
        submitAnyPayPostForm(checkout);
        onClose();
      } catch (error) {
        console.error("Failed to create AnyPay checkout:", error);
        showToast(t("depositUi.anyPayOpenFailed"), "error");
      }
    } else if (selectedMethod === "ton") {
      if (!wallet) {
        try {
          await tonConnectUI.openModal();
        } catch (error: unknown) {
          console.error("Failed to open TON Connect modal:", error);
          showToast(
            describeTonConnectFlowError(error, getTonAmount(), t),
            "error"
          );
        }
        return;
      }

      let requiredTonLabel = getTonAmount();
      try {
        setIsProcessing(true);

        const paymentData = await api.initiateTonPayment(amount);
        requiredTonLabel =
          typeof paymentData.tonAmount === "number" &&
          Number.isFinite(paymentData.tonAmount)
            ? paymentData.tonAmount.toFixed(4)
            : getTonAmount();

        const paymentId = paymentData.paymentId;

        const nanotons = Math.round(paymentData.tonAmount * 1e9);
        if (!Number.isFinite(nanotons) || nanotons <= 0) {
          throw new Error("Некорректная сумма TON от сервера");
        }

        const recipientAddress = paymentData.walletAddress;

        const transaction = {
          validUntil: Math.floor(Date.now() / 1000) + 600,
          messages: [
            {
              address: recipientAddress,
              amount: nanotons.toString(),
              payload: beginCell()
                .storeUint(0, 32)
                .storeStringTail(paymentId)
                .endCell()
                .toBoc()
                .toString("base64"),
            },
          ],
        };

        await tonConnectUI.sendTransaction(transaction, {
          modals: [],
          notifications: [],
        });

        try {
          await tonConnectUI.disconnect();
        } catch {
          /* ignore */
        }

        onClose();
        bumpGlobalStatsDepositUsd(amount);
        showToast(
          "Платёж подписан в кошельке. Баланс в приложении обновится после подтверждения в сети TON (обычно 1–2 минуты).",
          "success"
        );
      } catch (error: unknown) {
        console.error("Failed to send TON transaction:", error);
        const fromApi = axiosNestMessage(error);
        const errorMessage =
          fromApi ??
          describeTonConnectFlowError(error, requiredTonLabel, t);
        showToast(errorMessage, "error");
      } finally {
        setIsProcessing(false);
      }
    } else if (selectedMethod === "stars") {
      try {
        setIsProcessing(true);
        const { invoiceUrl } = await api.createStarsInvoice(amount);
        const w = typeof window !== "undefined" ? window.Telegram?.WebApp : undefined;
        if (w?.openInvoice) {
          w.openInvoice(invoiceUrl, (status) => {
            if (status === "paid") {
              bumpGlobalStatsDepositUsd(amount);
              showToast(t("depositUi.balanceUpdateSoon"), "success");
            }
          });
        } else {
          showToast(t("depositUi.starsTelegramOnly"), "error");
        }
        onClose();
      } catch (e: unknown) {
        const msg =
          e && typeof e === "object" && "message" in e
            ? String((e as Error).message)
            : t("common.error");
        showToast(msg, "error");
      } finally {
        setIsProcessing(false);
      }
    } else if (selectedMethod === "cryptobot") {
      try {
        setIsProcessing(true);
        const inv = await api.createCryptoBotInvoice(amount);
        openCryptoBotInvoice(inv);
        onClose();
        showToast(t("depositUi.cryptoBotOpens"), "success");
      } catch (e: unknown) {
        const ax = e as { response?: { data?: { message?: string } } };
        const m = ax.response?.data?.message;
        showToast(
          typeof m === "string" ? m : t("depositUi.cryptoBotUnavailable"),
          "error"
        );
      } finally {
        setIsProcessing(false);
      }
    }
  };

  if (!isOpen) return null;

  const isPending =
    isProcessing ||
    (selectedMethod === "nowpayments" && createInvoiceMutation.isPending) ||
    (selectedMethod === "anypay" && createAnyPayMutation.isPending);

  const panelShadow = isDark
    ? "0 20px 50px rgba(0,0,0,0.45), inset 0 1px 0 rgba(251, 191, 36, 0.25)"
    : "0 20px 50px rgba(0,0,0,0.2), 0 0 0 1px rgba(0,0,0,0.06), inset 0 1px 0 rgba(251, 191, 36, 0.35)";

  return (
    <div
      className="fixed inset-0 z-[300] flex items-center justify-center p-4 font-['Montserrat']"
      style={{ backgroundColor: appModalOverlayRgb }}
      onClick={onClose}
      role="presentation"
    >
      <div
        className="relative flex w-full max-w-sm max-h-[min(90vh,680px)] flex-col rounded-2xl border border-black/15 p-5 pt-4 shadow-2xl"
        style={{ ...appModalPanelStyle, boxShadow: panelShadow }}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-labelledby="deposit-modal-title"
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute top-3 right-3 z-10 w-7 h-7 rounded-full flex items-center justify-center bg-black/10 hover:bg-black/15 transition-colors border border-black/10"
          aria-label={t("common.close")}
        >
          <X className="w-3.5 h-3.5 text-black" />
        </button>

        <div className="flex items-center justify-start pr-10 mb-1 shrink-0">
          <h2 id="deposit-modal-title" className="text-lg font-black text-black flex items-center">
            <span>{t("depositUi.title")}</span>
            <button
              type="button"
              onClick={() => setBalanceRulesOpen(true)}
              className="ml-0 w-7 h-7 rounded-xl inline-flex items-center justify-center hover:bg-black/10 transition-colors"
              aria-label="Правила баланса и операций"
            >
              <HelpCircle className="w-4.5 h-4.5 text-black" strokeWidth={3} />
            </button>
          </h2>
        </div>
        <div
          className="h-0.5 w-full rounded-full mb-3 shrink-0"
          style={{
            backgroundColor: "#F7D250",
            boxShadow: "0 0 8px rgba(247, 210, 80, 0.45)",
          }}
        />

        <div className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden pr-1 -mr-0.5 overscroll-contain">
          <div className="grid grid-cols-2 gap-2 mb-3">
            {paymentMethods.map((method) => {
              const isSelected = selectedMethod === method.id;
              return (
                <button
                  key={method.id}
                  type="button"
                  onClick={() => setSelectedMethod(method.id)}
                  className={`relative rounded-xl border p-3 transition-colors ${
                    isSelected
                      ? "border-[#F7D250] bg-black/[0.08] ring-1 ring-[#F7D250]/50"
                      : "border-black/15 bg-black/[0.05] hover:bg-black/[0.08]"
                  }`}
                >
                  <div className="flex flex-col items-center gap-1.5">
                    <div className="relative flex h-10 w-10 items-center justify-center">
                      {method.id === "nowpayments" ? (
                        <span className="text-[11px] font-black uppercase text-black">
                          NOW
                        </span>
                      ) : method.id === "anypay" ? (
                        <span className="text-[11px] font-black uppercase text-teal-700">
                          AP
                        </span>
                      ) : method.id === "cryptobot" ? (
                        <img
                          src={method.logo}
                          alt=""
                          className="w-9 h-9 object-contain rounded-md"
                        />
                      ) : method.id === "stars" ? (
                        <span className="text-lg" aria-hidden>
                          ⭐
                        </span>
                      ) : (
                        <img
                          src={method.logo}
                          alt=""
                          className="w-full h-full object-contain"
                        />
                      )}
                    </div>
                    <span className="text-center text-sm font-black leading-snug text-black">
                      {t(method.nameKey)}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="rounded-xl border border-black/15 bg-black/[0.06] px-3 py-2.5 mb-2 flex items-center gap-2">
            <div
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-black/[0.06]"
              aria-hidden
            >
              <DollarSign className="h-5 w-5 text-black" strokeWidth={2.5} />
            </div>
            <input
              type="number"
              inputMode="decimal"
              value={amount || ""}
              onChange={(e) => handleAmountChange(e.target.value)}
              placeholder={t("depositUi.amountPlaceholderUsd")}
              className="min-w-0 flex-1 bg-transparent font-black text-black outline-none placeholder:text-black/40"
              style={{ fontSize: "16px" }}
              min={MIN_DEPOSIT}
            />
            <span className="shrink-0 text-xs font-black whitespace-nowrap text-black/55">
              {t("depositUi.minLabel").replace("{amount}", String(MIN_DEPOSIT))}
            </span>
          </div>

          <div className="grid grid-cols-6 gap-1.5 mb-2.5">
            {amounts.map((amt) => {
              const isSelected = amount === amt;
              return (
                <button
                  key={amt}
                  type="button"
                  onClick={() => setAmount(amt)}
                  className={`rounded-lg py-2 text-[11px] font-black border transition-colors ${
                    isSelected
                      ? "border-[#F7D250] bg-[#F7D250]/25 text-black"
                      : "border-black/12 bg-black/[0.05] text-black/70"
                  }`}
                >
                  {amt}
                </button>
              );
            })}
          </div>

          {(createInvoiceMutation.isError || createAnyPayMutation.isError) && (
            <div className="mb-3 rounded-xl border border-red-500/30 bg-red-500/10 p-3">
              <p className="text-xs font-bold text-red-900">
                {t("depositUi.createPaymentError")}
              </p>
            </div>
          )}
        </div>

        <div className="mt-3 shrink-0 border-t border-black/10 pt-4">
          <button
            type="button"
            onClick={handleDeposit}
            disabled={amount < MIN_DEPOSIT || isPending}
            className="w-full rounded-xl border-2 border-black/15 bg-[#F7D250] py-3 text-sm font-black text-black transition-opacity disabled:cursor-not-allowed disabled:opacity-45"
          >
            {isPending ? (
              <Loader2 className="mx-auto h-5 w-5 animate-spin text-black" />
            ) : (
              t("depositUi.depositButton")
            )}
          </button>
        </div>
      </div>

      <MarketDialog
        open={balanceRulesOpen}
        onClose={() => setBalanceRulesOpen(false)}
        title="Правила баланса и операций MergeVerse"
        maxWidthClass="max-w-lg"
        contentAlign="start"
        closeLabel="Понятно"
        children={
          <div className="text-sm text-black/90 leading-relaxed space-y-4">
            <section className="space-y-2">
              <h3 className="font-black text-black">1. Общие положения</h3>
              <p>
                Настоящие правила регулируют порядок пополнения, использования и
                вывода внутреннего баланса платформы MergeVerse. Используя данные
                функции, пользователь подтверждает согласие с условиями.
              </p>
            </section>

            <section className="space-y-2">
              <h3 className="font-black text-black">2. Баланс пользователя</h3>
              <ul className="list-disc pl-5 space-y-1">
                <li>Баланс отображается во внутренней единице платформы — Credits.</li>
                <li>
                  Credits являются внутренней расчётной единицей платформы,
                  используемой для доступа к функционалу и расчётов между
                  пользователем и платформой.
                </li>
              </ul>
            </section>

            <section className="space-y-2">
              <h3 className="font-black text-black">3. Пополнение баланса</h3>
              <p className="font-bold text-black">Доступные способы:</p>
              <ul className="list-disc pl-5 space-y-1">
                <li>Telegram Stars</li>
                <li>TON Connect (TON / USDT)</li>
                <li>Сторонние платёжные провайдеры</li>
              </ul>
              <p className="font-bold text-black">Условия пополнения:</p>
              <ul className="list-disc pl-5 space-y-1">
                <li>Минимальная сумма — эквивалент 10 Credits</li>
                <li>Комиссия зависит от выбранного способа</li>
                <li>Итоговая сумма отображается перед подтверждением</li>
              </ul>
            </section>

            <section className="space-y-2">
              <h3 className="font-black text-black">4. Использование баланса</h3>
              <ul className="list-disc pl-5 space-y-1">
                <li>Покупка паков</li>
                <li>Участие в игровых механиках</li>
                <li>Использование других функций платформы</li>
              </ul>
            </section>

            <section className="space-y-2">
              <h3 className="font-black text-black">5. Вывод баланса</h3>
              <p className="font-bold text-black">Условия:</p>
              <ul className="list-disc pl-5 space-y-1">
                <li>Минимальная сумма — эквивалент 20 Credits</li>
                <li>Невыводимый остаток — 10 Credits</li>
              </ul>
              <p className="font-bold text-black">Ограничения:</p>
              <ul className="list-disc pl-5 space-y-1">
                <li>
                  Вывод доступен не ранее чем через 15 дней после последнего
                  пополнения
                </li>
              </ul>
              <p className="font-bold text-black">Комиссия:</p>
              <ul className="list-disc pl-5 space-y-1">
                <li>Применяется сервисная комиссия, отображаемая перед подтверждением</li>
              </ul>
            </section>

            <section className="space-y-2">
              <h3 className="font-black text-black">6. Особенности операций</h3>
              <ul className="list-disc pl-5 space-y-1">
                <li>
                  Пользователь обязан проверять корректность адреса и сети перед
                  подтверждением
                </li>
                <li>Операции в блокчейне являются необратимыми</li>
                <li>Платформа не несёт ответственности за ошибки пользователя</li>
              </ul>
            </section>

            <section className="space-y-2">
              <h3 className="font-black text-black">7. Риски</h3>
              <ul className="list-disc pl-5 space-y-1">
                <li>Изменение курсов цифровых активов</li>
                <li>Задержки транзакций</li>
                <li>Ограничения со стороны платёжных провайдеров</li>
              </ul>
            </section>

            <section className="space-y-2">
              <h3 className="font-black text-black">8. Ограничения и безопасность</h3>
              <ul className="list-disc pl-5 space-y-1">
                <li>Может применяться дополнительная комиссия на операции</li>
                <li>Возможна временная приостановка операций</li>
                <li>Возможна блокировка аккаунта при выявлении нарушений</li>
              </ul>
            </section>

            <section className="space-y-2">
              <h3 className="font-black text-black">9. Ответственность пользователя</h3>
              <ul className="list-disc pl-5 space-y-1">
                <li>Действия сторонних сервисов</li>
                <li>Сетевые задержки</li>
                <li>Ошибки пользователя</li>
                <li>Ограничения банков и провайдеров</li>
              </ul>
            </section>

            <section className="space-y-2">
              <h3 className="font-black text-black">10. Подтверждение согласия</h3>
              <p>
                Использование функций пополнения и вывода означает полное
                принятие данных правил.
              </p>
            </section>
          </div>
        }
      />
    </div>
  );
}
