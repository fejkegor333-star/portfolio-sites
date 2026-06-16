"use client";

import { HelpCircle, X, Loader2 } from "lucide-react";
import { useState, useEffect, useMemo } from "react";
import { useTheme } from "@/contexts/ThemeContext";
import { useProfileQuery, useInitiatePayout } from "@/hooks/useAuthQuery";
import { useToast } from "@/contexts/ToastContext";
import { AxiosError } from "axios";
import { useTonConnectUI, useTonWallet } from "@tonconnect/ui-react";
import {
  appModalOverlayRgb,
  appModalPanelStyle,
} from "@/components/ui/appModalTheme";
import { PAYOUT_NETWORK_USDT_TON } from "@/lib/payoutNetworks";
import { useI18n } from "@/i18n/I18nContext";
import { MarketDialog } from "@/components/market/MarketDialog";

interface WithdrawalModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentBalance: number;
}

function apiMessage(e: unknown): string {
  const ax = e as AxiosError<{ message?: string | string[] }>;
  const m = ax.response?.data?.message;
  if (Array.isArray(m)) return m.map(String).join(", ");
  if (typeof m === "string") return m;
  return "Ошибка запроса";
}

function shortenTonAddress(addr: string, head = 8, tail = 6): string {
  const t = addr.trim();
  if (t.length <= head + tail + 1) return t;
  return `${t.slice(0, head)}…${t.slice(-tail)}`;
}

export function WithdrawalModal({
  isOpen,
  onClose,
  currentBalance,
}: WithdrawalModalProps) {
  const { t, language } = useI18n();
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const { data: profileData, refetch: refetchProfile } = useProfileQuery();
  const initiatePayout = useInitiatePayout();
  const { showToast } = useToast();
  const [tonConnectUI] = useTonConnectUI();
  const wallet = useTonWallet();
  const [amount, setAmount] = useState(0);
  const [balanceRulesOpen, setBalanceRulesOpen] = useState(false);

  const rules = profileData?.paymentRules;
  const minWithdraw = rules?.minWithdrawNetUsd ?? 20;
  const reserve = rules?.balanceReserveUsd ?? 10;
  const platformFeePct = rules?.platformWithdrawFeePercent ?? 6;
  const canWithdrawNow = rules?.canWithdrawNow !== false;
  const withdrawalAvailableAt = rules?.withdrawalAvailableAt;

  const withdrawableUsd = useMemo(
    () => Math.max(0, currentBalance - reserve),
    [currentBalance, reserve]
  );

  const amountOk = useMemo(() => {
    if (!canWithdrawNow) return false;
    if (amount < minWithdraw) return false;
    if (amount > currentBalance - reserve) return false;
    return true;
  }, [
    amount,
    minWithdraw,
    currentBalance,
    reserve,
    canWithdrawNow,
  ]);

  useEffect(() => {
    if (!isOpen) return;
    setAmount(0);
  }, [isOpen]);

  const resetAndClose = () => {
    setAmount(0);
    onClose();
  };

  const handleWithdraw = async () => {
    if (!canWithdrawNow && withdrawalAvailableAt) {
      showToast(
        t("withdrawUi.withdrawAvailableFrom").replace(
          "{date}",
          new Date(withdrawalAvailableAt).toLocaleString(language)
        ),
        "error"
      );
      return;
    }
    if (amount < minWithdraw) {
      showToast(
        t("withdrawUi.minimum").replace("{amount}", String(minWithdraw)),
        "error"
      );
      return;
    }
    if (amount > currentBalance - reserve) {
      showToast(
        t("withdrawUi.tooLargeWithReserve").replace(
          "{reserve}",
          String(reserve)
        ),
        "error"
      );
      return;
    }

    if (!wallet) {
      try {
        await tonConnectUI.openModal();
        showToast(
          t("withdrawUi.connectWalletAndRetry"),
          "info"
        );
      } catch {
        showToast(t("withdrawUi.openWalletConnectFailed"), "error");
      }
      return;
    }

    const addr = wallet.account?.address?.trim();
    if (!addr) {
      showToast(t("withdrawUi.walletAddressUnavailable"), "error");
      return;
    }

    try {
      await initiatePayout.mutateAsync({
        amount,
        address: addr,
        payoutCurrency: PAYOUT_NETWORK_USDT_TON,
      });
      await refetchProfile();
      showToast(t("withdrawUi.requestCreated"), "success");
      resetAndClose();
    } catch (e) {
      showToast(apiMessage(e), "error");
    }
  };

  if (!isOpen) return null;

  const panelShadow = isDark
    ? "0 20px 50px rgba(0,0,0,0.45), inset 0 1px 0 rgba(251, 191, 36, 0.25)"
    : "0 20px 50px rgba(0,0,0,0.2), 0 0 0 1px rgba(0,0,0,0.06), inset 0 1px 0 rgba(251, 191, 36, 0.35)";

  const busy = initiatePayout.isPending;
  const tonAddr = wallet?.account?.address?.trim();

  return (
    <div
      className="fixed inset-0 z-[300] flex items-center justify-center p-4 font-['Montserrat']"
      style={{ backgroundColor: appModalOverlayRgb }}
      onClick={resetAndClose}
      role="presentation"
    >
      <div
        className="relative flex w-full max-w-sm max-h-[min(90vh,640px)] flex-col rounded-2xl border border-black/15 p-5 pt-4 shadow-2xl"
        style={{ ...appModalPanelStyle, boxShadow: panelShadow }}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-labelledby="withdraw-modal-title"
      >
        <button
          type="button"
          onClick={resetAndClose}
          className="absolute top-3 right-3 z-10 flex h-7 w-7 items-center justify-center rounded-full border border-black/10 bg-black/10 transition-colors hover:bg-black/15"
          aria-label={t("common.close")}
        >
          <X className="h-3.5 w-3.5 text-black" />
        </button>

        <div className="flex items-center justify-start pr-10 mb-1 shrink-0">
          <h2 id="withdraw-modal-title" className="text-lg font-black text-black flex items-center">
            <span>{t("withdrawUi.title")}</span>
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
          className="mb-3 h-0.5 w-full shrink-0 rounded-full"
          style={{
            backgroundColor: "#F7D250",
            boxShadow: "0 0 8px rgba(247, 210, 80, 0.45)",
          }}
        />

        <div className="min-h-0 flex-1 space-y-3 overflow-y-auto overflow-x-hidden overscroll-contain pr-1 -mr-0.5">
          <p className="text-[10px] font-black leading-snug text-black/80">
            {t("withdrawUi.rulesLine")
              .replace("{min}", String(minWithdraw))
              .replace("{reserve}", String(reserve))
              .replace("{fee}", String(platformFeePct))}
          </p>
          {!canWithdrawNow && withdrawalAvailableAt && (
            <p className="text-[10px] font-bold text-amber-900">
              {t("withdrawUi.afterDepositAvailableFrom").replace(
                "{date}",
                new Date(withdrawalAvailableAt).toLocaleString(language)
              )}
            </p>
          )}

          <div className="rounded-xl border border-black/15 bg-black/[0.06] p-3">
            <p className="mb-0.5 text-xs font-black text-black/70">
              {t("withdrawUi.availableToWithdraw")}
            </p>
            <p className="text-2xl font-black tabular-nums text-black">
              ${withdrawableUsd.toFixed(2)}
            </p>
          </div>

          {tonAddr ? (
            <div className="rounded-xl border border-black/15 bg-black/[0.06] px-3 py-2">
              <p className="text-[10px] font-bold text-black/55">
                {t("withdrawUi.tonConnectAddress")}
              </p>
              <p
                className="break-all font-mono text-xs font-bold text-black"
                title={tonAddr}
              >
                {shortenTonAddress(tonAddr)}
              </p>
            </div>
          ) : (
            <span />
          )}

          <div className="flex items-center gap-2 rounded-xl border border-black/15 bg-black/[0.06] p-3">
            <input
              type="number"
              inputMode="decimal"
              value={amount || ""}
              onChange={(e) => setAmount(Number(e.target.value) || 0)}
              placeholder={t("withdrawUi.amountLabel")}
              className="min-w-0 flex-1 bg-transparent font-black text-black outline-none placeholder:text-black/40"
              style={{ fontSize: "16px" }}
              min={minWithdraw}
            />
          </div>
        </div>

        <div className="mt-2 shrink-0 border-t border-black/10 pt-4">
          <button
            type="button"
            disabled={busy || !amountOk}
            onClick={handleWithdraw}
            className="flex w-full items-center justify-center gap-2 rounded-xl border-2 border-black/15 bg-[#F7D250] py-3 text-sm font-black text-black transition-opacity disabled:cursor-not-allowed disabled:opacity-45"
          >
            {busy ? (
              <Loader2 className="h-5 w-5 animate-spin" />
            ) : (
              t("withdrawUi.withdrawButton")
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
          <div className="text-sm text-black/90 leading-relaxed space-y-3">
            <p className="font-black text-black">1. Общие положения</p>
            <p>
              Настоящие правила регулируют порядок пополнения, использования и
              вывода внутреннего баланса платформы MergeVerse. Используя данные
              функции, пользователь подтверждает согласие с условиями.
            </p>

            <p className="font-black text-black">2. Баланс пользователя</p>
            <ul className="list-disc pl-5 space-y-1">
              <li>Баланс отображается во внутренней единице платформы — Credits.</li>
              <li>
                Credits являются внутренней расчётной единицей платформы,
                используемой для доступа к функционалу и расчётов между
                пользователем и платформой.
              </li>
            </ul>

            <p className="font-black text-black">3. Пополнение баланса</p>
            <ul className="list-disc pl-5 space-y-1">
              <li>Telegram Stars</li>
              <li>TON Connect (TON / USDT)</li>
              <li>Сторонние платёжные провайдеры</li>
              <li>Минимальная сумма — эквивалент 10 Credits</li>
              <li>Комиссия зависит от выбранного способа</li>
              <li>Итоговая сумма отображается перед подтверждением</li>
            </ul>

            <p className="font-black text-black">4. Использование баланса</p>
            <ul className="list-disc pl-5 space-y-1">
              <li>Покупка паков</li>
              <li>Участие в игровых механиках</li>
              <li>Использование других функций платформы</li>
            </ul>

            <p className="font-black text-black">5. Вывод баланса</p>
            <ul className="list-disc pl-5 space-y-1">
              <li>Минимальная сумма — эквивалент 20 Credits</li>
              <li>Невыводимый остаток — 10 Credits</li>
              <li>
                Вывод доступен не ранее чем через 15 дней после последнего
                пополнения
              </li>
              <li>Применяется сервисная комиссия, отображаемая перед подтверждением</li>
            </ul>

            <p className="font-black text-black">6–10. Прочие условия</p>
            <ul className="list-disc pl-5 space-y-1">
              <li>
                Пользователь обязан проверять корректность адреса и сети перед
                подтверждением
              </li>
              <li>Операции в блокчейне являются необратимыми</li>
              <li>Платформа не несёт ответственности за ошибки пользователя</li>
              <li>Возможны задержки транзакций и ограничения провайдеров</li>
              <li>
                Использование функций пополнения и вывода означает полное принятие
                данных правил
              </li>
            </ul>
          </div>
        }
      />
    </div>
  );
}
