"use client";
import React, { useState, useEffect } from "react";
import {
  Wallet,
  Mail,
  Plus,
  Edit2,
  Check,
  X,
  Loader2,
  AlertCircle,
  CheckCircle,
} from "lucide-react";
import Lottie from "lottie-react";
import {
  useProfileQuery,
  useCreateEmail,
  useVerifyEmail,
  useCreateCryptoWallet,
  useResendEmailCode,
} from "@/hooks/useAuthQuery";
import { EmailVerificationModal } from "./EmailVerificationModal";
import { useI18n } from "@/i18n/I18nContext";

interface PaymentMethod {
  id: string;
  type: "crypto" | "email";
  value: string;
  label: string;
}

interface PaymentMethodsProps {
  methods?: PaymentMethod[];
}

export function PaymentMethods({ methods = [] }: PaymentMethodsProps) {
  const { t } = useI18n();
  const { data: profileData } = useProfileQuery();

  const createEmailMutation = useCreateEmail();
  const verifyEmailMutation = useVerifyEmail();
  const createWalletMutation = useCreateCryptoWallet();
  const resendEmailMutation = useResendEmailCode();

  const [showVerificationModal, setShowVerificationModal] = useState(false);
  const [pendingEmail, setPendingEmail] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editValue, setEditValue] = useState("");
  const [addingType, setAddingType] = useState<"crypto" | "email" | null>(null);
  const [newValue, setNewValue] = useState("");
  const [cryptoAnimation, setCryptoAnimation] = useState<any>(null);

  const [emailImage] = useState(
    "https://cdn.changes.tg/gifts/models/Desk%20Calendar/png/Telegram.png"
  );

  useEffect(() => {
    fetch(
      "https://cdn.changes.tg/gifts/models/Stellar%20Rocket/lottie/Bitcoin.json"
    )
      .then((res) => res.json())
      .then((data) => setCryptoAnimation(data))
      .catch((err) => console.error("Failed to load Lottie animation:", err));
  }, []);

  const getIcon = (type: string) => {
    switch (type) {
      case "crypto":
        return <Wallet className="w-5 h-5 text-[#F7D250]" />;
      case "email":
        return <Mail className="w-5 h-5 text-[#F7D250]" />;
      default:
        return null;
    }
  };

  const getTypeLabel = (type: string) => {
    switch (type) {
      case "crypto":
        return t("paymentMethodsUi.type.crypto");

      case "email":
        return t("paymentMethodsUi.type.email");
      default:
        return type;
    }
  };

  const handleEdit = (id: string, currentValue: string) => {
    setEditingId(id);
    setEditValue(currentValue);
  };

  const handleSaveEdit = async (id: string, type: string) => {
    try {
      if (type === "crypto") {
        await createWalletMutation.mutateAsync(editValue);
      }
      setEditingId(null);
      setEditValue("");
    } catch (error) {
      console.error("Failed to save edit:", error);
    }
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setEditValue("");
  };

  const handleAdd = (type: "crypto" | "email") => {
    setAddingType(type);
    setNewValue("");
  };

  const handleSaveNew = async () => {
    if (!newValue.trim() || !addingType) return;

    try {
      if (addingType === "email") {
        await createEmailMutation.mutateAsync(newValue.trim());
        setPendingEmail(newValue.trim());
        setShowVerificationModal(true);
      } else if (addingType === "crypto") {
        await createWalletMutation.mutateAsync(newValue.trim());
        setAddingType(null);
        setNewValue("");
      }
    } catch (error) {
      console.error("Failed to add new method:", error);
    }
  };

  const handleVerifyEmail = async (code: string) => {
    await verifyEmailMutation.mutateAsync(code);
    setShowVerificationModal(false);
    setPendingEmail("");
    setAddingType(null);
    setNewValue("");
  };

  const handleResendCode = async () => {
    await resendEmailMutation.mutateAsync();
  };

  const handleCancelAdd = () => {
    setAddingType(null);
    setNewValue("");
    setShowVerificationModal(false);
    setPendingEmail("");
  };

  const maskValue = (value: string, type: string) => {
    if (type === "crypto" && value.length > 10) {
      return `${value.slice(0, 6)}...${value.slice(-4)}`;
    }
    return value;
  };

  const methodTypes: Array<{
    type: "crypto" | "email";
    emoji: string;
  }> = [
    { type: "email", emoji: "📧" },
    { type: "crypto", emoji: "🪙" },
  ];

  // Создаем список методов оплаты из данных профиля
  const paymentMethods: PaymentMethod[] = [];

  if (profileData?.email?.email) {
    paymentMethods.push({
      id: "email-1",
      type: "email",
      value: profileData.email.email,
      label: t("paymentMethodsUi.type.email"),
    });
  }

  if (profileData?.cryptoWallet) {
    paymentMethods.push({
      id: "crypto-1",
      type: "crypto",
      value: profileData.cryptoWallet,
      label: t("paymentMethodsUi.type.crypto"),
    });
  }

  return (
    <div className="space-y-4 relative z-40 pb-3">
      {/* Existing Payment Methods */}
      {methodTypes.map((methodType) => {
        const methodsOfType = paymentMethods.filter(
          (m) => m.type === methodType.type
        );

        return (
          <div
            key={methodType.type}
            className="rounded-2xl px-4 py-2"
            style={{ backgroundColor: "#9390A5" }}
          >
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                {methodType.type === "crypto" ? (
                  <div className="w-8 h-8 flex items-center justify-center overflow-hidden">
                    {cryptoAnimation ? (
                      <Lottie
                        animationData={cryptoAnimation}
                        loop={true}
                        autoplay={true}
                        style={{ width: "100%", height: "100%" }}
                      />
                    ) : (
                      <span className="text-2xl">{methodType.emoji}</span>
                    )}
                  </div>
                ) : methodType.type === "email" ? (
                  <div className="w-8 h-8 flex items-center justify-center overflow-hidden">
                    <img
                      src={emailImage}
                      alt={t("paymentMethodsUi.emailAlt")}
                      className="w-full h-full object-contain"
                    />
                  </div>
                ) : (
                  <span className="text-2xl">{methodType.emoji}</span>
                )}
                <h3 className="xxs:text-lg xs:text-2xl font-black text-black">
                  {getTypeLabel(methodType.type)}
                </h3>
              </div>
              {(methodType.type === "crypto" ||
                (methodType.type === "email" &&
                  methodsOfType.length === 0)) && (
                <button
                  onClick={() => handleAdd(methodType.type)}
                  className="p-2 rounded-lg transition-all hover:scale-105"
                  style={{ backgroundColor: "#F7D250" }}
                >
                  <Plus className="w-5 h-5 text-black" />
                </button>
              )}
            </div>
            {addingType === methodType.type && (
              <div
                className="rounded-xl p-3 mb-3"
                style={{
                  background:
                    "linear-gradient(135deg, #ffffff 0%, #fef9e7 100%)",
                  border: "2px solid #F7D250",
                }}
              >
                <div className="flex flex-col gap-2">
                  <div className="flex items-center gap-2">
                    <input
                      type={methodType.type === "email" ? "email" : "text"}
                      value={newValue}
                      onChange={(e) => setNewValue(e.target.value)}
                      placeholder={
                        methodType.type === "crypto"
                          ? t("paymentMethodsUi.input.cryptoPlaceholder")
                          : t("paymentMethodsUi.input.emailPlaceholder")
                      }
                      disabled={
                        createEmailMutation.isPending ||
                        createWalletMutation.isPending
                      }
                      className="flex-1 px-3 py-2 rounded-lg text-sm font-semibold text-black focus:outline-none disabled:opacity-50"
                      style={{
                        backgroundColor: "rgba(255, 255, 255, 0.7)",
                        border: "1px solid #9390A5",
                      }}
                      autoFocus
                    />
                    <button
                      onClick={handleSaveNew}
                      disabled={
                        !newValue.trim() ||
                        createEmailMutation.isPending ||
                        createWalletMutation.isPending
                      }
                      className="p-2 rounded-lg transition-all hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
                      style={{ backgroundColor: "#F7D250" }}
                    >
                      {createEmailMutation.isPending ||
                      createWalletMutation.isPending ? (
                        <Loader2 className="w-4 h-4 text-black animate-spin" />
                      ) : (
                        <Check className="w-4 h-4 text-black" />
                      )}
                    </button>
                    <button
                      onClick={handleCancelAdd}
                      className="p-2 rounded-lg transition-all hover:scale-105"
                      style={{ backgroundColor: "#ef4444" }}
                    >
                      <X className="w-4 h-4 text-white" />
                    </button>
                  </div>

                  {/* Error Messages */}
                  {createEmailMutation.isError && (
                    <div className="flex items-center gap-2 text-red-600 text-xs font-semibold">
                      <AlertCircle className="w-4 h-4" />
                      <span>
                        {(createEmailMutation.error as any)?.response?.data
                          ?.message || t("paymentMethodsUi.errors.saveEmail")}
                      </span>
                    </div>
                  )}
                  {createWalletMutation.isError && (
                    <div className="flex items-center gap-2 text-red-600 text-xs font-semibold">
                      <AlertCircle className="w-4 h-4" />
                      <span>
                        {(createWalletMutation.error as any)?.response?.data
                          ?.message || t("paymentMethodsUi.errors.saveWallet")}
                      </span>
                    </div>
                  )}
                  {createEmailMutation.isSuccess &&
                    methodType.type === "email" && (
                      <div className="flex items-center gap-2 text-green-600 text-xs font-semibold">
                        <CheckCircle className="w-4 h-4" />
                        <span>{t("paymentMethodsUi.checkEmail")}</span>
                      </div>
                    )}
                </div>
              </div>
            )}

            {/* Existing Methods */}
            <div className="space-y-2">
              {methodsOfType.length === 0 && addingType !== methodType.type && (
                <div
                  className="rounded-xl p-3 text-center"
                  style={{
                    background:
                      "linear-gradient(135deg, #ffffff 0%, #fef9e7 100%)",
                    border: "2px solid #9390A5",
                  }}
                >
                  <p className="xxs:text-xs xs:text-sm text-black/60 font-semibold">
                    {t("paymentMethodsUi.notAdded")}
                  </p>
                </div>
              )}
              {methodsOfType.map((method) => (
                <div
                  key={method.id}
                  className="rounded-xl p-3"
                  style={{
                    background:
                      "linear-gradient(135deg, #ffffff 0%, #fef9e7 100%)",
                    border: "2px solid #9390A5",
                  }}
                >
                  {editingId === method.id ? (
                    <div className="flex items-center gap-2">
                      <div
                        className="p-2 rounded-lg"
                        style={{ backgroundColor: "#9390A5" }}
                      >
                        {getIcon(method.type)}
                      </div>
                      <input
                        type="text"
                        value={editValue}
                        onChange={(e) => setEditValue(e.target.value)}
                        className="flex-1 px-3 py-2 rounded-lg text-sm font-semibold text-black focus:outline-none"
                        style={{
                          backgroundColor: "rgba(255, 255, 255, 0.7)",
                          border: "1px solid #9390A5",
                        }}
                      />
                      <button
                        onClick={() => handleSaveEdit(method.id, method.type)}
                        className="p-2 rounded-lg transition-all hover:scale-105"
                        style={{ backgroundColor: "#F7D250" }}
                      >
                        <Check className="w-4 h-4 text-black" />
                      </button>
                      <button
                        onClick={handleCancelEdit}
                        className="p-2 rounded-lg transition-all hover:scale-105"
                        style={{ backgroundColor: "#ef4444" }}
                      >
                        <X className="w-4 h-4 text-white" />
                      </button>
                    </div>
                  ) : (
                    <div>
                      <div className="flex items-center gap-3">
                        <div
                          className="p-2 rounded-lg"
                          style={{ backgroundColor: "#9390A5" }}
                        >
                          {getIcon(method.type)}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="xxs:text-xs xs:text-sm font-black text-black truncate">
                            {maskValue(method.value, method.type)}
                          </p>
                          {method.type === "email" && profileData?.email && (
                            <div className="flex items-center gap-1.5 mt-1">
                              {profileData.email.isVerified ? (
                                <>
                                  <CheckCircle className="w-3.5 h-3.5 text-green-600" />
                                  <span className="text-xs font-semibold text-green-600">
                                    {t("paymentMethodsUi.verified")}
                                  </span>
                                </>
                              ) : (
                                <>
                                  <AlertCircle className="w-3.5 h-3.5 text-amber-500" />
                                  <span className="text-xs font-semibold text-amber-600">
                                    {t("paymentMethodsUi.notVerified")}
                                  </span>
                                </>
                              )}
                            </div>
                          )}
                        </div>
                        {method.type !== "email" && (
                          <button
                            onClick={() => handleEdit(method.id, method.value)}
                            className="p-2 rounded-lg transition-all hover:scale-105"
                            style={{ backgroundColor: "#F7D250" }}
                          >
                            <Edit2 className="w-4 h-4 text-black" />
                          </button>
                        )}
                      </div>
                      {method.type === "email" && (
                        <p className="text-xs text-black/60 font-semibold mt-2 px-2">
                          {t("paymentMethodsUi.emailChangeByAdmin")}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        );
      })}

      {/* Email Verification Modal */}
      <EmailVerificationModal
        isOpen={showVerificationModal}
        onClose={() => {
          setShowVerificationModal(false);
          setPendingEmail("");
        }}
        onVerify={handleVerifyEmail}
        onResend={handleResendCode}
        email={pendingEmail}
        isLoading={verifyEmailMutation.isPending}
      />
    </div>
  );
}
