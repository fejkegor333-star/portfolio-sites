"use client";

import { useEffect, useState } from "react";
import { LottieIcon } from "@/components/onboarding/LottieIcon";

export default function SplashScreen({
  onComplete,
}: {
  onComplete: () => void;
}) {
  const [isVisible, setIsVisible] = useState(true);
  const [fadeOut, setFadeOut] = useState(false);

  useEffect(() => {
    const fadeTimer = setTimeout(() => {
      setFadeOut(true);
    }, 3200);

    const completeTimer = setTimeout(() => {
      setIsVisible(false);
      setTimeout(onComplete, 300);
    }, 3700);

    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(completeTimer);
    };
  }, [onComplete]);

  if (!isVisible) return null;

  const letters = "MERGEVERSE".split("");

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center bg-linear-to-br from-[#2a2419] via-[#3d3320] to-[#4a3f28] overflow-hidden transition-opacity duration-500 ${
        fadeOut ? "opacity-0" : "opacity-100"
      }`}
    >
      {/* Animated background particles */}
      <div className="absolute inset-0">
        {[...Array(80)].map((_, i) => (
          <div
            key={i}
            className="absolute rounded-full animate-twinkle"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              width: `${2 + Math.random() * 4}px`,
              height: `${2 + Math.random() * 4}px`,
              background: `radial-gradient(circle, ${
                i % 3 === 0
                  ? "rgba(247, 210, 80, 0.8)"
                  : i % 3 === 1
                  ? "rgba(245, 199, 52, 0.8)"
                  : "rgba(255, 165, 50, 0.8)"
              }, transparent)`,
              animationDelay: `${Math.random() * 3}s`,
              animationDuration: `${2 + Math.random() * 3}s`,
            }}
          />
        ))}
      </div>

      {/* Floating orbs */}
      <div className="absolute inset-0 overflow-hidden">
        {[...Array(5)].map((_, i) => (
          <div
            key={`orb-${i}`}
            className="absolute rounded-full blur-3xl animate-float"
            style={{
              left: `${20 + i * 15}%`,
              top: `${10 + i * 20}%`,
              width: `${100 + i * 50}px`,
              height: `${100 + i * 50}px`,
              background: `radial-gradient(circle, rgba(247, 210, 80, ${
                0.15 - i * 0.02
              }), transparent)`,
              animationDelay: `${i * 0.5}s`,
              animationDuration: `${4 + i * 0.5}s`,
            }}
          />
        ))}
      </div>

      {/* Main content */}
      <div className="relative z-10 flex flex-col items-center space-y-8">
        {/* Lottie Pepe Icon */}
        <div className="animate-fade-in">
          <LottieIcon
            size={135}
            animationUrl="https://cdn.changes.tg/gifts/models/Plush%20Pepe/lottie/Cozy%20Galaxy.json"
            fallbackIcon={<div className="w-[135px] h-[135px]" aria-hidden />}
          />
        </div>

        {/* Logo text */}
        <div className="flex flex-wrap justify-center px-4 gap-1">
          {letters.map((letter, index) => (
            <span
              key={index}
              className="text-4xl md:text-6xl font-black text-transparent bg-clip-text bg-linear-to-b from-[#F7D250] via-[#F5C734] to-[#FF8C00] animate-letter-bounce"
              style={{
                animationDelay: `${index * 0.08}s`,
                textShadow:
                  "0 0 30px rgba(247, 210, 80, 0.8), 0 0 60px rgba(245, 199, 52, 0.5), 0 5px 20px rgba(0, 0, 0, 0.5)",
                fontFamily: "system-ui, -apple-system, sans-serif",
                WebkitTextStroke: "2px rgba(247, 210, 80, 0.4)",
                filter: "drop-shadow(0 0 10px rgba(247, 210, 80, 0.6))",
              }}
            >
              {letter}
            </span>
          ))}
        </div>

        {/* Loading dots with enhanced animation */}
        <div
          className="flex space-x-3 animate-fade-in"
          style={{ animationDelay: "1.8s" }}
        >
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="w-4 h-4 bg-linear-to-br from-[#F7D250] to-[#F5C734] rounded-full animate-bounce"
              style={{
                animationDelay: `${i * 0.15}s`,
                boxShadow:
                  "0 0 20px rgba(247, 210, 80, 1), inset 0 0 10px rgba(255, 255, 255, 0.5)",
              }}
            />
          ))}
        </div>
      </div>
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-[#F7D250]/20 rounded-full blur-3xl animate-glow-pulse" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[300px] h-[300px] bg-[#F5C734]/10 rounded-full blur-2xl animate-pulse" />
    </div>
  );
}
