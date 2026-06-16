"use client";

import { OptimizedLottie } from "@/components/shared/OptimizedLottie";
import { Gift } from "lucide-react";

interface LottieIconProps {
  size: number;
  fallbackIcon?: React.ReactNode;
  animationUrl?: string;
  loop?: boolean;
  autoplay?: boolean;
}

export function LottieIcon({
  size,
  fallbackIcon,
  animationUrl,
  loop = true,
  autoplay = true,
}: LottieIconProps) {
  const defaultUrl =
    "https://cdn.changes.tg/gifts/models/Jack-in-the-Box/lottie/Shy%20Pepe.json";

  return (
    <OptimizedLottie
      lottieUrl={animationUrl || defaultUrl}
      loop={loop}
      autoplay={autoplay}
      style={{ width: size, height: size }}
      quality="medium"
      lazy={false}
      fallback={
        fallbackIcon || (
          <Gift className="w-12 h-12 text-white" strokeWidth={2} />
        )
      }
    />
  );
}
