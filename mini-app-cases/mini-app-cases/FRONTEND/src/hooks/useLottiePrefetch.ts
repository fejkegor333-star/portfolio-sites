"use client";

import { useEffect } from "react";
import { prefetchLottieAnimation } from "@/components/shared/OptimizedLottie";

// Критичные анимации, которые должны быть предзагружены
const CRITICAL_ANIMATIONS = [
  "https://cdn.changes.tg/gifts/models/Jack-in-the-Box/lottie/Money%20Safe.json",
  "https://cdn.changes.tg/gifts/models/Jack-in-the-Box/lottie/Joker.json",
  "https://cdn.changes.tg/gifts/models/Jack-in-the-Box/lottie/Unicorn.json",
  "https://cdn.changes.tg/gifts/models/Desk%20Calendar/lottie/Pepe%20Plans.json",
];

/**
 * Хук для предзагрузки критичных Lottie анимаций
 * Запускается при инициализации приложения
 */
export function useLottiePrefetch() {
  useEffect(() => {
    // Запускаем предзагрузку с небольшой задержкой
    // чтобы не блокировать первоначальный рендер
    const timeout = setTimeout(() => {
      CRITICAL_ANIMATIONS.forEach((url) => {
        prefetchLottieAnimation(url).catch((err) => {
          console.warn(`Failed to prefetch Lottie animation: ${url}`, err);
        });
      });
    }, 1000); // Ждем 1 секунду после загрузки страницы

    return () => clearTimeout(timeout);
  }, []);
}

/**
 * Функция для предзагрузки специфичных анимаций
 * Используйте в компонентах перед их отображением
 */
export function prefetchAnimations(urls: string[]) {
  return Promise.all(
    urls.map((url) =>
      prefetchLottieAnimation(url).catch((err) => {
        console.warn(`Failed to prefetch: ${url}`, err);
        return null;
      })
    )
  );
}
