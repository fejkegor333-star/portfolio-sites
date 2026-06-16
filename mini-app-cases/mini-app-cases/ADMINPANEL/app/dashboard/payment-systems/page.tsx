"use client";

import { useState } from "react";
import {
  usePaymentProviders,
  useUpdatePaymentProvider,
} from "../../../hooks/useAdmin";
import type { UpdatePaymentProviderPayload } from "../../../lib/api/admin";
import { Loader2, Save } from "lucide-react";

function ProviderCard({
  title,
  subtitle,
  providerKey,
  children,
  onSave,
  saving,
}: {
  title: string;
  subtitle: string;
  providerKey: string;
  children: React.ReactNode;
  onSave: () => void;
  saving: boolean;
}) {
  return (
    <div
      className="rounded-xl border-2 p-4 space-y-3"
      style={{
        backgroundColor: "var(--surface)",
        borderColor: "var(--border)",
      }}
    >
      <div>
        <h2 className="font-bold text-lg" style={{ color: "var(--text)" }}>
          {title}
        </h2>
        <p className="text-xs mt-1" style={{ color: "var(--text-secondary)" }}>
          {subtitle}
        </p>
        <code className="text-[10px] bg-black/5 px-1 rounded mt-1 inline-block">
          PATCH /admin/payment-providers/{providerKey}
        </code>
      </div>
      {children}
      <button
        type="button"
        onClick={onSave}
        disabled={saving}
        className="flex items-center justify-center gap-2 w-full sm:w-auto px-4 py-3 rounded-lg bg-emerald-600 text-white min-h-[44px] font-semibold"
      >
        {saving ? (
          <Loader2 className="w-4 h-4 animate-spin" />
        ) : (
          <Save className="w-4 h-4" />
        )}
        Сохранить и применить
      </button>
    </div>
  );
}

export default function PaymentSystemsPage() {
  const { data, isLoading, error, refetch } = usePaymentProviders();
  const updateMut = useUpdatePaymentProvider();
  const [msg, setMsg] = useState<string | null>(null);

  const row = (key: string) =>
    data?.providers?.find((p) => p.provider === key)?.display ?? {};

  const save = async (provider: string, body: UpdatePaymentProviderPayload) => {
    setMsg(null);
    try {
      const res = await updateMut.mutateAsync({ provider, body });
      setMsg(res.message);
      refetch();
    } catch (e: unknown) {
      setMsg(e instanceof Error ? e.message : "Ошибка сохранения");
    }
  };

  return (
    <div className="p-4 sm:p-6 max-w-3xl mx-auto space-y-6 pb-[max(1rem,env(safe-area-inset-bottom))]">
      <div>
        <h1
          className="text-2xl sm:text-3xl font-bold"
          style={{ color: "var(--text)" }}
        >
          Платёжные системы
        </h1>
        <p className="text-sm mt-1" style={{ color: "var(--text-secondary)" }}>
          Секреты хранятся в БД и перекрывают переменные .env. После сохранения
          сервер пересобирает клиенты NOWPayments, TON, Crypto Pay и при смене
          токена перезапускает Telegram-бота.
        </p>
      </div>

      {msg ? (
        <p
          className={`text-sm p-3 rounded-lg ${
            msg.includes("Ошибка") || msg.includes("error")
              ? "bg-red-50 text-red-800"
              : "bg-emerald-50 text-emerald-900"
          }`}
        >
          {msg}
        </p>
      ) : null}

      {error && (
        <p className="text-red-600 text-sm">{(error as Error).message}</p>
      )}

      {isLoading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="w-8 h-8 animate-spin text-emerald-600" />
        </div>
      ) : (
        <div className="space-y-8">
          <NowpaymentsSection
            display={row("NOWPAYMENTS")}
            onSave={(b) => save("NOWPAYMENTS", b)}
            saving={updateMut.isPending}
          />
          <TonSection
            display={row("TON")}
            onSave={(b) => save("TON", b)}
            saving={updateMut.isPending}
          />
          <CryptobotSection
            display={row("CRYPTOBOT")}
            onSave={(b) => save("CRYPTOBOT", b)}
            saving={updateMut.isPending}
          />
          <TelegramSection
            display={row("TELEGRAM")}
            onSave={(b) => save("TELEGRAM", b)}
            saving={updateMut.isPending}
          />
          <AnypaySection
            display={row("ANYPAY")}
            onSave={(b) => save("ANYPAY", b)}
            saving={updateMut.isPending}
          />
          <PublicUrlsSection
            display={row("PUBLIC_URLS")}
            onSave={(b) => save("PUBLIC_URLS", b)}
            saving={updateMut.isPending}
          />
        </div>
      )}
    </div>
  );
}

function ProviderEnableRow({
  display,
  onQuick,
  saving,
}: {
  display: Record<string, unknown>;
  onQuick: (b: UpdatePaymentProviderPayload) => void;
  saving: boolean;
}) {
  const on = display.enabled !== false;
  return (
    <div
      className="flex flex-wrap items-center gap-3 p-3 rounded-lg mb-2"
      style={{ backgroundColor: "var(--bg)" }}
    >
      <span className="text-sm font-medium">
        Приём платежей: {on ? "включён" : "выключен"}
      </span>
      <button
        type="button"
        disabled={saving}
        onClick={() => onQuick({ enabled: !on })}
        className="text-sm px-3 py-2 rounded-lg border-2 border-amber-600 text-amber-900"
      >
        {on ? "Отключить" : "Включить"}
      </button>
    </div>
  );
}

function NowpaymentsSection({
  display,
  onSave,
  saving,
}: {
  display: Record<string, unknown>;
  onSave: (b: UpdatePaymentProviderPayload) => void;
  saving: boolean;
}) {
  const [apiKey, setApiKey] = useState("");
  const [ipnSecret, setIpnSecret] = useState("");
  const [payoutEmail, setPayoutEmail] = useState("");
  const [payoutPassword, setPayoutPassword] = useState("");
  const [payoutCurrency, setPayoutCurrency] = useState("usdtton");
  const [payoutAutoVerifyCode, setPayoutAutoVerifyCode] = useState("");
  return (
    <ProviderCard
      title="NOWPayments"
      subtitle="Депозиты: x-api-key + IPN. Массовые выводы: JWT (email/пароль кабинета) + POST /v1/payout. IPN: .../nowpayment/notification и .../nowpayment/payout/notification"
      providerKey="NOWPAYMENTS"
      onSave={() =>
        onSave({
          ...(apiKey.trim() ? { apiKey: apiKey.trim() } : {}),
          ...(ipnSecret.trim() ? { ipnSecret: ipnSecret.trim() } : {}),
          ...(payoutEmail.trim() ? { payoutEmail: payoutEmail.trim() } : {}),
          ...(payoutPassword.trim()
            ? { payoutPassword: payoutPassword.trim() }
            : {}),
          ...(payoutCurrency.trim()
            ? { payoutCurrency: payoutCurrency.trim() }
            : {}),
          ...(payoutAutoVerifyCode.trim()
            ? { payoutAutoVerifyCode: payoutAutoVerifyCode.trim() }
            : {}),
        })
      }
      saving={saving}
    >
      <ProviderEnableRow display={display} onQuick={onSave} saving={saving} />
      <p className="text-xs" style={{ color: "var(--text-secondary)" }}>
        В БД: API key {String(display.apiKeySet)} · IPN{" "}
        {String(display.ipnSecretSet)} · payout JWT: email{" "}
        {String(display.payoutEmailSet)} · пароль{" "}
        {String(display.payoutPasswordSet)}
        {display.apiKeyPreview
          ? ` · превью ключа: ${display.apiKeyPreview}`
          : ""}
        {display.payoutCurrency
          ? ` · валюта выплаты: ${String(display.payoutCurrency)}`
          : ""}
      </p>
      <input
        placeholder="Новый API key (x-api-key)"
        value={apiKey}
        onChange={(e) => setApiKey(e.target.value)}
        className="w-full min-h-[44px] px-3 rounded-lg border-2 text-sm font-mono"
        style={{ borderColor: "var(--border)" }}
        autoComplete="off"
      />
      <input
        placeholder="IPN secret (HMAC)"
        value={ipnSecret}
        onChange={(e) => setIpnSecret(e.target.value)}
        className="w-full min-h-[44px] px-3 rounded-lg border-2 text-sm font-mono"
        style={{ borderColor: "var(--border)" }}
        autoComplete="off"
      />
      <p className="text-[11px] font-semibold mt-2" style={{ color: "var(--text-secondary)" }}>
        Выводы (массовые выплаты NOWPayments)
      </p>
      <input
        placeholder="Email кабинета nowpayments.io (как при входе на сайт)"
        value={payoutEmail}
        onChange={(e) => setPayoutEmail(e.target.value)}
        className="w-full min-h-[44px] px-3 rounded-lg border-2 text-sm"
        style={{ borderColor: "var(--border)" }}
        autoComplete="off"
      />
      <input
        type="password"
        placeholder="Пароль кабинета (для POST /v1/auth → JWT)"
        value={payoutPassword}
        onChange={(e) => setPayoutPassword(e.target.value)}
        className="w-full min-h-[44px] px-3 rounded-lg border-2 text-sm font-mono"
        style={{ borderColor: "var(--border)" }}
        autoComplete="new-password"
      />
      <input
        placeholder="Код валюты выплаты NOWPayments (USDT TON: usdtton)"
        value={payoutCurrency}
        onChange={(e) => setPayoutCurrency(e.target.value)}
        className="w-full min-h-[44px] px-3 rounded-lg border-2 text-sm font-mono"
        style={{ borderColor: "var(--border)" }}
        autoComplete="off"
      />
      <input
        placeholder="Опционально: код 2FA для авто-verify батча (редко нужен)"
        value={payoutAutoVerifyCode}
        onChange={(e) => setPayoutAutoVerifyCode(e.target.value)}
        className="w-full min-h-[44px] px-3 rounded-lg border-2 text-sm font-mono"
        style={{ borderColor: "var(--border)" }}
        autoComplete="off"
      />
    </ProviderCard>
  );
}

function TonSection({
  display,
  onSave,
  saving,
}: {
  display: Record<string, unknown>;
  onSave: (b: UpdatePaymentProviderPayload) => void;
  saving: boolean;
}) {
  const [apiKey, setApiKey] = useState("");
  const [walletAddress, setWalletAddress] = useState("");
  return (
    <ProviderCard
      title="TON (TonAPI)"
      subtitle="Ключ TonAPI и адрес кошелька для входящих TON (мониторинг каждые 30 с)"
      providerKey="TON"
      onSave={() =>
        onSave({
          ...(apiKey.trim() ? { apiKey: apiKey.trim() } : {}),
          ...(walletAddress.trim() ? { walletAddress: walletAddress.trim() } : {}),
        })
      }
      saving={saving}
    >
      <ProviderEnableRow display={display} onQuick={onSave} saving={saving} />
      <p className="text-xs" style={{ color: "var(--text-secondary)" }}>
        Настроено: API {String(display.apiKeySet)} · кошелёк{" "}
        {String(display.walletAddressSet)}
      </p>
      <input
        placeholder="TON_API_KEY (tonapi.io)"
        value={apiKey}
        onChange={(e) => setApiKey(e.target.value)}
        className="w-full min-h-[44px] px-3 rounded-lg border-2 text-sm font-mono"
        style={{ borderColor: "var(--border)" }}
      />
      <input
        placeholder="TON кошелёк (user-friendly address)"
        value={walletAddress}
        onChange={(e) => setWalletAddress(e.target.value)}
        className="w-full min-h-[44px] px-3 rounded-lg border-2 text-sm font-mono"
        style={{ borderColor: "var(--border)" }}
      />
    </ProviderCard>
  );
}

function CryptobotSection({
  display,
  onSave,
  saving,
}: {
  display: Record<string, unknown>;
  onSave: (b: UpdatePaymentProviderPayload) => void;
  saving: boolean;
}) {
  const [apiToken, setApiToken] = useState("");
  const [useTestnet, setUseTestnet] = useState(Boolean(display.useTestnet));
  return (
    <ProviderCard
      title="Crypto Bot (USDT)"
      subtitle="Токен из @CryptoBot → Crypto Pay → Create App"
      providerKey="CRYPTOBOT"
      onSave={() =>
        onSave({
          ...(apiToken.trim() ? { apiToken: apiToken.trim() } : {}),
          useTestnet,
        })
      }
      saving={saving}
    >
      <ProviderEnableRow display={display} onQuick={onSave} saving={saving} />
      <p className="text-xs" style={{ color: "var(--text-secondary)" }}>
        Токен в БД: {String(display.apiTokenSet)} · testnet:{" "}
        {String(display.useTestnet)}
      </p>
      <input
        placeholder="CRYPTOBOT_API_TOKEN"
        value={apiToken}
        onChange={(e) => setApiToken(e.target.value)}
        className="w-full min-h-[44px] px-3 rounded-lg border-2 text-sm font-mono"
        style={{ borderColor: "var(--border)" }}
      />
      <label className="flex items-center gap-2 text-sm font-medium cursor-pointer">
        <input
          type="checkbox"
          checked={useTestnet}
          onChange={(e) => setUseTestnet(e.target.checked)}
        />
        Testnet (testnet-pay.crypt.bot)
      </label>
    </ProviderCard>
  );
}

function TelegramSection({
  display,
  onSave,
  saving,
}: {
  display: Record<string, unknown>;
  onSave: (b: UpdatePaymentProviderPayload) => void;
  saving: boolean;
}) {
  const [botToken, setBotToken] = useState("");
  const [starsPerUsd, setStarsPerUsd] = useState(
    display.starsPerUsd != null ? String(display.starsPerUsd) : ""
  );
  return (
    <ProviderCard
      title="Telegram (бот + Stars)"
      subtitle="Токен бота: авторизация Mini App, Stars, уведомления. starsPerUsd — курс звёзд к USD"
      providerKey="TELEGRAM"
      onSave={() => {
        const body: UpdatePaymentProviderPayload = {};
        if (botToken.trim()) body.botToken = botToken.trim();
        const n = parseInt(starsPerUsd, 10);
        if (Number.isFinite(n) && n > 0) body.starsPerUsd = n;
        onSave(body);
      }}
      saving={saving}
    >
      <ProviderEnableRow display={display} onQuick={onSave} saving={saving} />
      <p className="text-xs" style={{ color: "var(--text-secondary)" }}>
        Токен: {String(display.botTokenSet)}
        {display.botTokenPreview
          ? ` (${display.botTokenPreview})`
          : ""}{" "}
        · stars/USD в БД: {String(display.starsPerUsd ?? "—")}
      </p>
      <input
        placeholder="Новый TELEGRAM_BOT_TOKEN"
        value={botToken}
        onChange={(e) => setBotToken(e.target.value)}
        className="w-full min-h-[44px] px-3 rounded-lg border-2 text-sm font-mono"
        style={{ borderColor: "var(--border)" }}
      />
      <input
        type="number"
        min={1}
        placeholder="Stars за $1 (например 50)"
        value={starsPerUsd}
        onChange={(e) => setStarsPerUsd(e.target.value)}
        className="w-full min-h-[44px] px-3 rounded-lg border-2 text-sm"
        style={{ borderColor: "var(--border)" }}
      />
    </ProviderCard>
  );
}

function AnypaySection({
  display,
  onSave,
  saving,
}: {
  display: Record<string, unknown>;
  onSave: (b: UpdatePaymentProviderPayload) => void;
  saving: boolean;
}) {
  const [merchantId, setMerchantId] = useState("");
  const [secretKey, setSecretKey] = useState("");
  const [currency, setCurrency] = useState(
    String(display.currency ?? "USD")
  );
  const [description, setDescription] = useState(
    String(display.description ?? "MergeVerse balance")
  );
  const [defaultMethod, setDefaultMethod] = useState(
    String(display.defaultMethod ?? "")
  );
  const [lang, setLang] = useState(String(display.lang ?? "ru"));
  return (
    <ProviderCard
      title="AnyPay"
      subtitle="Форма оплаты anypay.io/merchant. В кабинете AnyPay укажите URL оповещения: {paymentCallbackBaseUrl}/anypay/ipn (например …/api/payment/anypay/ipn). IP: 185.162.128.38–39, 88"
      providerKey="ANYPAY"
      onSave={() =>
        onSave({
          ...(merchantId.trim() ? { merchantId: merchantId.trim() } : {}),
          ...(secretKey.trim() ? { secretKey: secretKey.trim() } : {}),
          ...(currency.trim() ? { currency: currency.trim() } : {}),
          ...(description.trim() ? { description: description.trim() } : {}),
          ...(defaultMethod.trim()
            ? { defaultMethod: defaultMethod.trim() }
            : {}),
          ...(lang.trim() ? { lang: lang.trim().slice(0, 2) } : {}),
        })
      }
      saving={saving}
    >
      <ProviderEnableRow display={display} onQuick={onSave} saving={saving} />
      <p className="text-xs" style={{ color: "var(--text-secondary)" }}>
        merchant_id: {String(display.merchantIdSet)} · secret:{" "}
        {String(display.secretKeySet)} · валюта в БД:{" "}
        {String(display.currency ?? "USD")}
        {display.merchantIdPreview
          ? ` · превью ID: ${display.merchantIdPreview}`
          : ""}
      </p>
      <input
        placeholder="merchant_id (ID проекта AnyPay)"
        value={merchantId}
        onChange={(e) => setMerchantId(e.target.value)}
        className="w-full min-h-[44px] px-3 rounded-lg border-2 text-sm font-mono"
        style={{ borderColor: "var(--border)" }}
        autoComplete="off"
      />
      <input
        type="password"
        placeholder="Секретный ключ (для подписи формы и IPN)"
        value={secretKey}
        onChange={(e) => setSecretKey(e.target.value)}
        className="w-full min-h-[44px] px-3 rounded-lg border-2 text-sm font-mono"
        style={{ borderColor: "var(--border)" }}
        autoComplete="new-password"
      />
      <input
        placeholder="Валюта (USD, RUB, EUR, … — как в кабинете AnyPay)"
        value={currency}
        onChange={(e) => setCurrency(e.target.value)}
        className="w-full min-h-[44px] px-3 rounded-lg border-2 text-sm font-mono uppercase"
        style={{ borderColor: "var(--border)" }}
      />
      <input
        placeholder="Описание платежа (до 150 символов)"
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        className="w-full min-h-[44px] px-3 rounded-lg border-2 text-sm"
        style={{ borderColor: "var(--border)" }}
      />
      <input
        placeholder="Метод оплаты (card, sbp, usdt — пусто = выбор на стороне AnyPay)"
        value={defaultMethod}
        onChange={(e) => setDefaultMethod(e.target.value)}
        className="w-full min-h-[44px] px-3 rounded-lg border-2 text-sm font-mono"
        style={{ borderColor: "var(--border)" }}
      />
      <input
        placeholder="Язык: ru или en"
        value={lang}
        onChange={(e) => setLang(e.target.value)}
        className="w-full min-h-[44px] px-3 rounded-lg border-2 text-sm"
        style={{ borderColor: "var(--border)" }}
      />
      <p className="text-[11px]" style={{ color: "var(--text-secondary)" }}>
        Сумма в приложении — в тех же единицах, что и валюта AnyPay (при USD в
        настройках пользователь вводит сумму в USD для зачисления на баланс).
      </p>
      <div
        className="flex flex-wrap items-center gap-2 p-2 rounded-lg text-xs"
        style={{ backgroundColor: "var(--bg)" }}
      >
        <span>
          Проверка IP вебхука AnyPay:{" "}
          {display.skipIpCheck ? "выкл. (опасно)" : "вкл."}
        </span>
        <button
          type="button"
          disabled={saving}
          onClick={() => onSave({ skipIpCheck: !display.skipIpCheck })}
          className="px-2 py-1 rounded border border-amber-700 text-amber-900"
        >
          {display.skipIpCheck ? "Включить проверку IP" : "Отключить (debug)"}
        </button>
      </div>
    </ProviderCard>
  );
}

function PublicUrlsSection({
  display,
  onSave,
  saving,
}: {
  display: Record<string, unknown>;
  onSave: (b: UpdatePaymentProviderPayload) => void;
  saving: boolean;
}) {
  const [success, setSuccess] = useState(
    String(display.paymentSuccessUrl ?? "")
  );
  const [cancel, setCancel] = useState(String(display.paymentCancelUrl ?? ""));
  const [callback, setCallback] = useState(
    String(display.paymentCallbackBaseUrl ?? "")
  );
  return (
    <ProviderCard
      title="Публичные URL платежей"
      subtitle="Success/Cancel и база для вебхуков: NOWPayments, AnyPay (/anypay/ipn) и др."
      providerKey="PUBLIC_URLS"
      onSave={() =>
        onSave({
          ...(success.trim() ? { paymentSuccessUrl: success.trim() } : {}),
          ...(cancel.trim() ? { paymentCancelUrl: cancel.trim() } : {}),
          ...(callback.trim()
            ? { paymentCallbackBaseUrl: callback.trim() }
            : {}),
        })
      }
      saving={saving}
    >
      <p className="text-xs break-all" style={{ color: "var(--text-secondary)" }}>
        Текущие: success={String(display.paymentSuccessUrl || "—")} · callback
        base={String(display.paymentCallbackBaseUrl || "—")}
      </p>
      <input
        placeholder="PAYMENT_SUCCESS_URL"
        value={success}
        onChange={(e) => setSuccess(e.target.value)}
        className="w-full min-h-[44px] px-3 rounded-lg border-2 text-sm"
        style={{ borderColor: "var(--border)" }}
      />
      <input
        placeholder="PAYMENT_CANCEL_URL"
        value={cancel}
        onChange={(e) => setCancel(e.target.value)}
        className="w-full min-h-[44px] px-3 rounded-lg border-2 text-sm"
        style={{ borderColor: "var(--border)" }}
      />
      <input
        placeholder="База callback (…/api/payment)"
        value={callback}
        onChange={(e) => setCallback(e.target.value)}
        className="w-full min-h-[44px] px-3 rounded-lg border-2 text-sm font-mono"
        style={{ borderColor: "var(--border)" }}
      />
    </ProviderCard>
  );
}
