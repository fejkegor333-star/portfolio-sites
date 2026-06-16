"use client";

import { useState } from "react";
import { X, Mail, Lock } from "lucide-react";
import {
  appModalOverlayRgb,
  appModalPanelStyle,
} from "@/components/ui/appModalTheme";
import { useI18n } from "@/i18n/I18nContext";

interface EmailVerificationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onVerified: (email: string) => void;
}

export function EmailVerificationModal({
  isOpen,
  onClose,
  onVerified,
}: EmailVerificationModalProps) {
  const { t } = useI18n();
  const [step, setStep] = useState<"email" | "code">("email");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  if (!isOpen) return null;

  const handleSendCode = async () => {
    if (!email || !email.includes("@")) {
      setError(t("emailVerifyUi.invalidEmail"));
      return;
    }

    setLoading(true);
    setError("");

    try {
      // TODO: Implement API call to send verification code
      await new Promise((resolve) => setTimeout(resolve, 1000));
      setStep("code");
    } catch (err) {
      setError(t("emailVerifyUi.sendFailedTryAgain"));
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyCode = async () => {
    if (code.length !== 6) {
      setError(t("emailVerifyUi.codeMustBe6Digits"));
      return;
    }

    setLoading(true);
    setError("");

    try {
      // TODO: Implement API call to verify code
      await new Promise((resolve) => setTimeout(resolve, 1000));
      onVerified(email);
      handleClose();
    } catch (err) {
      setError(t("emailVerifyUi.invalidCodeTryAgain"));
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setStep("email");
    setEmail("");
    setCode("");
    setError("");
    onClose();
  };

  const handleResendCode = async () => {
    setLoading(true);
    setError("");
    try {
      // TODO: Implement API call to resend code
      await new Promise((resolve) => setTimeout(resolve, 1000));
      setError("");
    } catch (err) {
      setError(t("emailVerifyUi.resendFailed"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 font-['Montserrat']"
      style={{ backgroundColor: appModalOverlayRgb }}
      onClick={handleClose}
    >
      <div
        className="relative w-full max-w-md rounded-2xl border border-black/15 p-6 pr-5 shadow-2xl"
        style={{
          ...appModalPanelStyle,
          boxShadow:
            "0 20px 50px rgba(0,0,0,0.2), 0 0 0 1px rgba(0,0,0,0.06), inset 0 1px 0 rgba(251, 191, 36, 0.35)",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          type="button"
          onClick={handleClose}
          className="absolute top-3 right-3 w-8 h-8 rounded-full flex items-center justify-center bg-black/10 hover:bg-black/15 transition-colors border border-black/10"
          aria-label={t("common.close")}
        >
          <X className="w-4 h-4 text-black" />
        </button>

        {/* Title */}
        <h2 className="text-xl font-black text-black mb-1 pr-10">
          {t("emailVerifyUi.title")}
        </h2>
        <div
          className="h-0.5 w-full rounded-full mb-4"
          style={{
            backgroundColor: "#F7D250",
            boxShadow: "0 0 8px rgba(247, 210, 80, 0.45)",
          }}
        />
        <p className="text-sm text-black/75 font-semibold mb-6">
          {step === "email"
            ? t("emailVerifyUi.enterEmailHint")
            : t("emailVerifyUi.enterCodeHint")}
        </p>

        {step === "email" ? (
          // Email Step
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-black mb-2">
                {t("emailVerifyUi.emailLabel")}
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-black/40" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setError("");
                  }}
                  placeholder={t("emailVerifyUi.emailPlaceholder")}
                  className="w-full pl-11 pr-4 py-3 rounded-xl border-2 border-black/15 focus:border-[#F7D250] outline-none transition-all text-black placeholder:text-black/40"
                  style={{
                    backgroundColor: "rgba(0, 0, 0, 0.06)",
                  }}
                />
              </div>
            </div>

            {error && (
              <div className="text-sm text-red-800 bg-red-500/15 border border-red-500/25 p-3 rounded-lg">
                {error}
              </div>
            )}

            <button
              type="button"
              onClick={handleSendCode}
              disabled={loading}
              className="w-full py-3 rounded-xl font-black text-sm text-black border-2 border-black/15 shadow-sm transition-all disabled:opacity-50 disabled:cursor-not-allowed bg-[#F7D250]"
            >
              {loading ? t("emailVerifyUi.sending") : t("emailVerifyUi.sendCode")}
            </button>
          </div>
        ) : (
          // Code Step
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-black mb-2">
                {t("emailVerifyUi.codeLabel")}
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-black/40" />
                <input
                  type="text"
                  value={code}
                  onChange={(e) => {
                    const value = e.target.value.replace(/\D/g, "").slice(0, 6);
                    setCode(value);
                    setError("");
                  }}
                  placeholder={t("emailVerifyUi.codePlaceholder")}
                  maxLength={6}
                  className="w-full pl-11 pr-4 py-3 rounded-xl border-2 border-black/15 focus:border-[#F7D250] outline-none transition-all text-center text-2xl font-bold tracking-widest text-black"
                  style={{
                    backgroundColor: "rgba(0, 0, 0, 0.06)",
                  }}
                />
              </div>
              <p className="text-xs text-black/55 mt-2 text-center font-semibold">
                {t("emailVerifyUi.codeSentInline").replace("{email}", email)}
              </p>
            </div>

            {error && (
              <div className="text-sm text-red-800 bg-red-500/15 border border-red-500/25 p-3 rounded-lg">
                {error}
              </div>
            )}

            <button
              type="button"
              onClick={handleVerifyCode}
              disabled={loading || code.length !== 6}
              className="w-full py-3 rounded-xl font-black text-sm text-black border-2 border-black/15 shadow-sm transition-all disabled:opacity-50 disabled:cursor-not-allowed bg-[#F7D250]"
            >
              {loading ? t("emailVerifyUi.verifying") : t("common.confirm")}
            </button>

            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={() => setStep("email")}
                className="text-sm text-black/70 font-bold underline hover:text-black"
              >
                {t("emailVerifyUi.changeEmail")}
              </button>
              <button
                type="button"
                onClick={handleResendCode}
                disabled={loading}
                className="text-sm text-black/70 font-bold underline hover:text-black disabled:opacity-50"
              >
                {t("emailVerifyUi.resendShort")}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
