"use client";

import { useState } from "react";
import { Mail, Wallet, CheckCircle, Loader2, AlertCircle } from "lucide-react";
import { OptimizedLottie } from "@/components/shared/OptimizedLottie";
import {
  useCreateEmail,
  useVerifyEmail,
  useCreateCryptoWallet,
} from "@/hooks/useAuthQuery";

interface AccountSettingsProps {
  userEmail?: string;
  userWallet?: string;
  isEmailVerified?: boolean;
}

export function AccountSettings({
  userEmail,
  userWallet,
  isEmailVerified = false,
}: AccountSettingsProps) {
  // Export these functions so they can be used by PaymentMethods
  return null; // This component no longer renders anything
}

// Export hooks and handlers for PaymentMethods to use
export function useAccountSettings(
  userEmail?: string,
  userWallet?: string,
  isEmailVerified?: boolean
) {
  const [email, setEmail] = useState(userEmail || "");
  const [verificationCode, setVerificationCode] = useState("");
  const [walletAddress, setWalletAddress] = useState(userWallet || "");
  const [showVerificationInput, setShowVerificationInput] = useState(false);

  const createEmailMutation = useCreateEmail();
  const verifyEmailMutation = useVerifyEmail();
  const createWalletMutation = useCreateCryptoWallet();

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createEmailMutation.mutateAsync(email);
      setShowVerificationInput(true);
    } catch (error: any) {
      console.error("Email creation failed:", error);
    }
  };

  const handleVerifyEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await verifyEmailMutation.mutateAsync(verificationCode);
      setShowVerificationInput(false);
      setVerificationCode("");
    } catch (error: any) {
      console.error("Email verification failed:", error);
    }
  };

  const handleWalletSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createWalletMutation.mutateAsync(walletAddress);
    } catch (error: any) {
      console.error("Wallet creation failed:", error);
    }
  };

  return {
    email,
    setEmail,
    verificationCode,
    setVerificationCode,
    walletAddress,
    setWalletAddress,
    showVerificationInput,
    isEmailVerified,
    createEmailMutation,
    verifyEmailMutation,
    createWalletMutation,
    handleEmailSubmit,
    handleVerifyEmail,
    handleWalletSubmit,
  };
}
