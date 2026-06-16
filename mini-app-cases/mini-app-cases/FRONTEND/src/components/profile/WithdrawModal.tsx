"use client";

import { X, Loader2 } from "lucide-react";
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

interface WithdrawModalProps {
  isOpen: boolean;
  onClose: () => void;
  balance: number;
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

export function WithdrawModal({
  isOpen,
  onClose,
  balance,
}: WithdrawModalProps) {
  const { t, language } = useI18n();
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const { data: profileData, refetch: refetchProfile } = useProfileQuery();
  const initiatePayout = useInitiatePayout();
  const { showToast } = useToast();
  const [tonConnectUI] = useTonConnectUI();
  const wallet = useTonWallet();

  const [amount, setAmount] = useState(0);

  const rules = profileData?.paymentRules;
  const minWithdraw = rules?.minWithdrawNetUsd ?? 20;
  const reserve = rules?.balanceReserveUsd ?? 10;
  const platformFeePct = rules?.platformWithdrawFeePercent ?? 6;
  const canWithdrawNow = rules?.canWithdrawNow !== false;
  const withdrawalAvailableAt = rules?.withdrawalAvailableAt;

  const withdrawableUsd = useMemo(
    () => Math.max(0, balance - reserve),
    [balance, reserve]
  );

  const amountOk = useMemo(() => {
    if (!canWithdrawNow) return false;
    if (amount < minWithdraw) return false;
    if (amount > balance - reserve) return false;
    return true;
  }, [amount, minWithdraw, balance, reserve, canWithdrawNow]);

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
    if (amount > balance - reserve) {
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

  const textColor = isDark ? COLORS.gold : COLORS.textDark;
  const secondaryTextColor = isDark ? COLORS.grayDark : COLORS.gray;
  const busy = initiatePayout.isPending;
  const tonAddr = wallet?.account?.address?.trim();

  return (
    <div
      className="fixed inset-0 flex items-center justify-center p-4 font-['Montserrat']"
      style={{ backgroundColor: appModalOverlayRgb, zIndex: 150 }}
      onClick={resetAndClose}
      role="presentation"
    >
      <div
        className="relative max-h-[90vh] w-full max-w-sm overflow-y-auto rounded-2xl border border-black/15 p-5 shadow-2xl"
        style={{
          ...appModalPanelStyle,
          boxShadow: isDark
            ? "0 20px 50px rgba(0,0,0,0.45), inset 0 1px 0 rgba(251, 191, 36, 0.25)"
            : "0 20px 50px rgba(0,0,0,0.2), 0 0 0 1px rgba(0,0,0,0.06), inset 0 1px 0 rgba(251, 191, 36, 0.35)",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-2 flex items-center justify-between pr-2">
          <h2
            className="pr-10 text-xl font-black"
            style={{ color: textColor }}
          >
            💸 {t("withdrawUi.title")}
          </h2>
          <button
            type="button"
            onClick={resetAndClose}
            className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-full border border-black/10 bg-black/10 transition-colors hover:bg-black/15"
            aria-label={t("common.close")}
          >
            <X className="h-4 w-4 text-black" />
          </button>
        </div>

        <div
          className="mb-4 h-0.5 w-full rounded-full"
          style={{
            backgroundColor: "#F7D250",
            boxShadow: "0 0 8px rgba(247, 210, 80, 0.45)",
          }}
        />

        <div className="mb-3 space-y-2 rounded-xl border border-black/15 bg-black/[0.06] p-3 text-[10px] font-black text-black/80">
          <p>
            {t("withdrawUi.rulesLine")
              .replace("{min}", String(minWithdraw))
              .replace("{reserve}", String(reserve))
              .replace("{fee}", String(platformFeePct))}
          </p>
          {!canWithdrawNow && withdrawalAvailableAt && (
            <p className="text-amber-900">
              {t("withdrawUi.afterDepositAvailableFrom").replace(
                "{date}",
                new Date(withdrawalAvailableAt).toLocaleString(language)
              )}
            </p>
          )}
        </div>

        {tonAddr ? (
          <div className="mb-3 rounded-xl border border-black/15 bg-black/[0.06] px-3 py-2">
            <p
              className="text-[10px] font-bold text-black/55"
              style={{ color: secondaryTextColor }}
            >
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
          <p
            className="mb-3 text-[10px] font-semibold text-black/60"
            style={{ color: secondaryTextColor }}
          >
            {t("withdrawUi.walletNotConnectedHint")}
          </p>
        )}

        <div className="mb-4 rounded-xl border border-black/15 bg-black/[0.06] p-3">
          <div className="mb-0.5 text-[10px] font-bold text-black/55">
            {t("withdrawUi.availableToWithdraw")}
          </div>
          <div className="text-2xl font-black tabular-nums text-black">
            ${withdrawableUsd.toFixed(2)}
          </div>
          <p className="mt-1 text-[10px] font-bold leading-snug text-black/50">
            {t("withdrawUi.balanceAndReserve")
              .replace("{balance}", balance.toFixed(2))
              .replace("{reserve}", reserve.toFixed(0))}
          </p>
        </div>

        <div className="mb-3">
          <label
            className="mb-1 block text-[10px] font-bold"
            style={{ color: secondaryTextColor }}
          >
            {t("withdrawUi.amountLabel")}
          </label>
          <div className="flex items-center gap-2 rounded-xl border border-black/15 bg-black/[0.06] p-3">
            <input
              type="number"
              inputMode="decimal"
              value={amount || ""}
              onChange={(e) => setAmount(Number(e.target.value) || 0)}
              placeholder={t("withdrawUi.amountPlaceholder")}
              className="min-w-0 flex-1 bg-transparent font-black text-black outline-none placeholder:text-black/40"
              style={{ fontSize: "16px" }}
              min={minWithdraw}
            />
          </div>
        </div>
        <button
          type="button"
          disabled={busy || !amountOk}
          onClick={handleWithdraw}
          className="flex w-full items-center justify-center gap-2 rounded-xl border-2 border-black/15 bg-[#F7D250] py-3 text-sm font-black text-black transition-opacity disabled:opacity-50"
        >
          {busy ? (
            <Loader2 className="h-5 w-5 animate-spin" />
          ) : (
            t("withdrawUi.withdrawButton")
          )}
        </button>
      </div>
    </div>
  );
}
