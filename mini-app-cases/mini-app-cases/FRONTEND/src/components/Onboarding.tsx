"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { WelcomeScreen } from "./onboarding/WelcomeScreen";
import { AgreementScreen } from "./onboarding/AgreementScreen";

interface OnboardingProps {
  onComplete: () => void;
}

type OnboardingScreen = "welcome" | "agreement";

export function Onboarding({ onComplete }: OnboardingProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [currentScreen, setCurrentScreen] =
    useState<OnboardingScreen>("welcome");

  useEffect(() => {
    const s = searchParams.get("onboarding");
    if (s === "agreement") setCurrentScreen("agreement");
  }, [searchParams]);

  const handleContinue = () => {
    if (currentScreen === "welcome") {
      setCurrentScreen("agreement");
    }
  };

  const handleAgree = () => onComplete();

  const openTerms = () => {
    router.push("/terms?onboarding=agreement");
  };

  const openPrivacy = () => {
    router.push("/privacy?onboarding=agreement");
  };

  const openPayments = () => {
    router.push("/payments?onboarding=agreement");
  };

  const openFaq = () => {
    router.push("/faq?onboarding=agreement");
  };

  if (currentScreen === "welcome") {
    return (
      <WelcomeScreen
        onContinue={handleContinue}
        onOpenTerms={openTerms}
        onOpenPrivacy={openPrivacy}
      />
    );
  }

  if (currentScreen === "agreement") {
    return (
      <AgreementScreen
        onOpenTerms={openTerms}
        onOpenPrivacy={openPrivacy}
        onOpenPayments={openPayments}
        onOpenFaq={openFaq}
        onAgree={handleAgree}
        onBack={() => setCurrentScreen("welcome")}
      />
    );
  }

  return null;
}
