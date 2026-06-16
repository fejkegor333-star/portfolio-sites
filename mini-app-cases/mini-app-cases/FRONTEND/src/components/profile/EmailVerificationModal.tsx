"use client";

import { useState } from "react";
import { X, Loader2, Mail } from "lucide-react";
import {
  appModalOverlayRgb,
  appModalPanelStyle,
} from "@/components/ui/appModalTheme";
import { useI18n } from "@/i18n/I18nContext";

interface EmailVerificationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onVerify: (code: string) => Promise<void>;
  onResend?: () => Promise<void>;
  email: string;
  isLoading?: boolean;
}

export function EmailVerificationModal({
  isOpen,
  onClose,
  onVerify,
  onResend,
  email,
  isLoading = false,
}: EmailVerificationModalProps) {
  const { t } = useI18n();
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [isResending, setIsResending] = useState(false);
  const [resendSuccess, setResendSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (code.trim().length === 0) {
      setError(t("emailVerifyUi.enterCodeError"));
      return;
    }

    try {
      setError("");
      await onVerify(code);
    } catch (err: any) {
      setError(
        err.response?.data?.message || t("emailVerifyUi.invalidCodeTryAgain")
      );
    }
  };

  const handleResend = async () => {
    if (!onResend) return;

    try {
      setIsResending(true);
      setError("");
      setResendSuccess(false);
      await onResend();
      setResendSuccess(true);
      setTimeout(() => setResendSuccess(false), 3000);
    } catch (err: any) {
      setError(err.response?.data?.message || t("emailVerifyUi.sendCodeError"));
    } finally {
      setIsResending(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-60 flex items-center justify-center p-4 font-['Montserrat']"
      style={{ backgroundColor: appModalOverlayRgb }}
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-md rounded-2xl p-6 border border-black/15 shadow-2xl"
        style={{
          ...appModalPanelStyle,
          boxShadow:
            "0 20px 50px rgba(0,0,0,0.2), 0 0 0 1px rgba(0,0,0,0.06), inset 0 1px 0 rgba(251, 191, 36, 0.35)",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header with Close Button */}
        <div className="flex items-center justify-between mb-2 pr-2">
          <h2 className="text-xl font-black text-black pr-10 leading-tight">
            📧 {t("emailVerifyUi.title")}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="absolute top-4 right-4 w-8 h-8 rounded-full flex items-center justify-center bg-black/10 hover:bg-black/15 transition-colors border border-black/10"
            aria-label={t("common.close")}
          >
            <X className="w-4 h-4 text-black" />
          </button>
        </div>

        {/* Golden underline */}
        <div
          className="h-0.5 w-full rounded-full mb-6"
          style={{
            backgroundColor: "#F7D250",
            boxShadow: "0 0 8px rgba(247, 210, 80, 0.45)",
          }}
        />

        {/* Info */}
        <div className="mb-6 text-center">
          <Mail
            className="w-12 h-12 mx-auto mb-3"
            style={{ color: "#F7D250" }}
          />
          <p className="text-sm font-bold mb-2" style={{ color: "#1a1a1a" }}>
            {t("emailVerifyUi.codeSentTo")}
          </p>
          <p className="text-base font-black" style={{ color: "#F7D250" }}>
            {email}
          </p>
          <p className="text-xs mt-2" style={{ color: "#6b7280" }}>
            {t("emailVerifyUi.checkSpamHint")}
          </p>
        </div>

        {/* Verification Code Input */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              className="block text-sm font-bold mb-2"
              style={{ color: "#1a1a1a" }}
            >
              {t("emailVerifyUi.codeLabel")}
            </label>
            <input
              type="text"
              value={code}
              onChange={(e) => {
                setCode(e.target.value);
                setError("");
              }}
              placeholder={t("emailVerifyUi.codePlaceholder")}
              maxLength={6}
              className="w-full px-4 py-3 rounded-xl text-center text-2xl font-black tracking-widest border-2 outline-none transition-all duration-200"
              style={{
                backgroundColor: "rgba(0, 0, 0, 0.06)",
                borderColor: error ? "#ef4444" : "rgba(0, 0, 0, 0.15)",
                color: "#1a1a1a",
              }}
              disabled={isLoading}
            />
            {error && (
              <p
                className="text-xs mt-2 font-medium"
                style={{ color: "#ef4444" }}
              >
                {error}
              </p>
            )}
          </div>

          {/* Verify Button */}
          <button
            type="submit"
            disabled={isLoading || code.length === 0}
            className="w-full py-3 rounded-xl font-black text-sm transition-all border-2 border-black/15 shadow-sm flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed bg-[#F7D250] text-black"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                {t("emailVerifyUi.verifying")}
              </>
            ) : (
              t("common.confirm")
            )}
          </button>

          {/* Resend Link */}
          <button
            type="button"
            disabled={isResending}
            className="w-full text-sm font-bold transition-colors disabled:opacity-50"
            style={{
              color: resendSuccess ? "#10b981" : "#6b7280",
            }}
            onClick={handleResend}
          >
            {isResending ? (
              <span className="flex items-center justify-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin" />
                {t("emailVerifyUi.sending")}
              </span>
            ) : resendSuccess ? (
              t("emailVerifyUi.resentSuccess")
            ) : (
              t("emailVerifyUi.resendCode")
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
