"use client";

import { useEffect } from "react";

export function TelegramInit() {
  useEffect(() => {
    if (typeof window !== "undefined" && window.Telegram?.WebApp) {
      const tg = window.Telegram.WebApp;

      // Раскрыть приложение на весь экран
      tg.expand();

      // Запросить полноэкранный режим (для новых версий Telegram)
      // Проверяем, что метод существует и является функцией
      /* На ПК полноэкранный режим WebApp иногда ломает прокрутку во встроенном окне. */
      if (
        typeof tg.requestFullscreen === "function" &&
        window.matchMedia("(pointer: coarse)").matches
      ) {
        try {
          tg.requestFullscreen();
        } catch (error) {
          console.log("requestFullscreen not supported in this version");
        }
      }

      // Установить цвет заголовка
      tg.headerColor = "#1a1a2e";

      // Включить закрывающую кнопку
      tg.enableClosingConfirmation();

      // Готовность приложения
      tg.ready();
    }

    /** Pinch-zoom в WKWebView (в основном тач); на десктопе не вешаем — меньше риска помешать трекпаду. */
    const coarse = window.matchMedia("(pointer: coarse)").matches;
    const blockPinch = (e: Event) => {
      e.preventDefault();
    };
    if (coarse) {
      document.addEventListener("gesturestart", blockPinch, { passive: false });
      document.addEventListener("gesturechange", blockPinch, { passive: false });
      document.addEventListener("gestureend", blockPinch, { passive: false });
    }

    return () => {
      if (coarse) {
        document.removeEventListener("gesturestart", blockPinch);
        document.removeEventListener("gesturechange", blockPinch);
        document.removeEventListener("gestureend", blockPinch);
      }
    };
  }, []);

  return null;
}
