"use client";

import { useEffect, useState } from "react";
import type { TelegramWebApp } from "@/types/telegram";
import { parseTelegramUserFromInitData } from "@/lib/utils/telegram";

function readTelegramWebApp(): TelegramWebApp | null {
  if (typeof window === "undefined") return null;
  return window.Telegram?.WebApp ?? null;
}

function mergeWebAppUser(
  tg: TelegramWebApp
): TelegramWebApp["initDataUnsafe"]["user"] | null {
  const unsafe = tg.initDataUnsafe?.user;
  if (unsafe) return unsafe;
  const parsed = tg.initData
    ? parseTelegramUserFromInitData(tg.initData)
    : null;
  if (!parsed) return null;
  return {
    id: parsed.id,
    first_name: parsed.first_name ?? "",
    last_name: parsed.last_name,
    username: parsed.username,
    language_code: parsed.language_code,
    is_premium: parsed.is_premium,
    photo_url: parsed.photo_url,
  };
}

export function useTelegram() {
  const [webApp, setWebApp] = useState<TelegramWebApp | null>(() =>
    readTelegramWebApp()
  );
  const [user, setUser] = useState<
    TelegramWebApp["initDataUnsafe"]["user"] | null
  >(() => {
    const tg = readTelegramWebApp();
    return tg ? mergeWebAppUser(tg) : null;
  });
  useEffect(() => {
    const tg = readTelegramWebApp();
    if (tg) {
      setWebApp(tg);
      setUser(mergeWebAppUser(tg));
      return;
    }
    let tries = 0;
    const maxTries = 100; // 5s @ 50ms
    const id = window.setInterval(() => {
      tries += 1;
      const t = readTelegramWebApp();
      if (t) {
        setWebApp(t);
        setUser(mergeWebAppUser(t));
        window.clearInterval(id);
      } else if (tries >= maxTries) {
        window.clearInterval(id);
      }
    }, 50);
    return () => window.clearInterval(id);
  }, []);

  const hapticFeedback = {
    light: () => webApp?.HapticFeedback.impactOccurred("light"),
    medium: () => webApp?.HapticFeedback.impactOccurred("medium"),
    heavy: () => webApp?.HapticFeedback.impactOccurred("heavy"),
    success: () => webApp?.HapticFeedback.notificationOccurred("success"),
    error: () => webApp?.HapticFeedback.notificationOccurred("error"),
    warning: () => webApp?.HapticFeedback.notificationOccurred("warning"),
    selection: () => webApp?.HapticFeedback.selectionChanged(),
  };

  return {
    webApp,
    user,
    hapticFeedback,
    isReady: !!webApp,
  };
}
