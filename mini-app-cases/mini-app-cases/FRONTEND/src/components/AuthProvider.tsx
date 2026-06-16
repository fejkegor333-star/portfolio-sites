"use client";

import { useEffect, useLayoutEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useAuthStore } from "@/store/authStore";
import { authKeys, useAuthMutation, useProfileQuery } from "@/hooks/useAuthQuery";
import { registerGlobalStatsParticipantOnce } from "@/lib/globalStatsAddon";
import { BannedScreen } from "./BannedScreen";
import { api } from "@/lib/api";
import { registerUnauthorizedCleanup } from "@/lib/authUnauthorized";

/**
 * Читает initData из URL-хэша синхронно.
 * Telegram Mini App всегда передаёт данные через #tgWebAppData=... ДО загрузки JS,
 * поэтому это работает мгновенно без ожидания window.Telegram.WebApp.
 */
function getInitDataFromHash(): string {
  if (typeof window === "undefined") return "";
  try {
    const hash = window.location.hash.slice(1);
    if (!hash) return "";
    const params = new URLSearchParams(hash);
    return params.get("tgWebAppData") ?? "";
  } catch {
    return "";
  }
}

/** Запасной вариант — window.Telegram.WebApp.initData (после загрузки SDK). */
function getInitDataFromWebApp(): string {
  if (typeof window === "undefined") return "";
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return (window as any).Telegram?.WebApp?.initData?.trim() ?? "";
}

/** Возвращает лучший доступный initData. */
function getBestInitData(): string {
  return getInitDataFromHash() || getInitDataFromWebApp();
}

/**
 * true если открыто внутри Telegram Mini App:
 * URL содержит tgWebAppData/tgWebAppVersion ИЛИ window.Telegram.WebApp присутствует.
 */
function isTelegramMiniApp(): boolean {
  if (typeof window === "undefined") return false;
  const hash = window.location.hash.slice(1);
  if (hash.includes("tgWebAppData") || hash.includes("tgWebAppVersion")) return true;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return Boolean((window as any).Telegram?.WebApp);
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [isInitialized, setIsInitialized] = useState(false);
  const { setUser, user, setAuthenticated, setToken, setAuthBootstrapComplete } =
    useAuthStore();
  const queryClient = useQueryClient();
  const authMutation = useAuthMutation();
  const { data: profileData, isSuccess: isProfileSuccess } = useProfileQuery();

  useLayoutEffect(() => {
    registerUnauthorizedCleanup(() => {
      useAuthStore.getState().logout();
    });
    return () => registerUnauthorizedCleanup(() => {});
  }, []);

  useEffect(() => {
    if (isProfileSuccess && profileData) {
      setUser(profileData);
    }
  }, [isProfileSuccess, profileData, setUser]);

  useEffect(() => {
    if (profileData?.id) {
      registerGlobalStatsParticipantOnce(profileData.id);
    }
  }, [profileData?.id]);

  useEffect(() => {
    let cancelled = false;

    const doAuth = async () => {
      if (!isTelegramMiniApp()) {
        /* Обычный браузер — восстанавливаем сессию по cookie */
        try {
          const profile = await api.getProfile();
          if (!cancelled) {
            setUser(profile);
            setAuthenticated(true);
            queryClient.setQueryData(authKeys.profile(), profile);
          }
        } catch {
          /* гость */
        }
        if (!cancelled) {
          setAuthBootstrapComplete(true);
          setIsInitialized(true);
        }
        return;
      }

      /* ── Telegram Mini App ─────────────────────────────────────── */
      setAuthBootstrapComplete(false);
      /* Сбрасываем JWT до нового логина — иначе параллельные запросы шлют старый Bearer. */
      setToken(null);
      setUser(null);
      setAuthenticated(false);
      queryClient.removeQueries({ queryKey: authKeys.profile() });

      /* Шаг 1: читаем initData синхронно из URL-хэша */
      let initData = getBestInitData();
      console.log(`[AuthProvider] isTelegram=true, initData из хэша: "${initData ? initData.slice(0, 40) + "…" : "(пусто)"}"`);

      /* Шаг 2: если хэш пуст — ждём до 5 сек пока Telegram SDK заполнит WebApp.initData */
      if (!initData) {
        const deadline = Date.now() + 5_000;
        while (Date.now() < deadline && !cancelled) {
          await new Promise((r) => setTimeout(r, 150));
          initData = getBestInitData();
          if (initData) {
            console.log("[AuthProvider] initData получен после ожидания SDK");
            break;
          }
        }
      }

      if (cancelled) return;

      if (initData) {
        try {
          await authMutation.mutateAsync(initData);
          console.log("[AuthProvider] Telegram-авторизация успешна");
        } catch (err) {
          console.error("[AuthProvider] Telegram-авторизация упала:", err);
          /* Telegram-авторизация не прошла — пробуем существующую cookie-сессию */
          try {
            const profile = await api.getProfile();
            if (!cancelled) {
              setUser(profile);
              setAuthenticated(true);
              queryClient.setQueryData(authKeys.profile(), profile);
            }
          } catch {
            /* нет сессии */
          }
        }
      } else {
        /* initData так и не появился — cookie как запасной вариант */
        console.warn("[AuthProvider] initData отсутствует 5 сек — пробуем cookie-сессию");
        try {
          const profile = await api.getProfile();
          if (!cancelled) {
            setUser(profile);
            setAuthenticated(true);
            queryClient.setQueryData(authKeys.profile(), profile);
          }
        } catch {
          /* гость */
        }
      }

      if (!cancelled) {
        setAuthBootstrapComplete(true);
        setIsInitialized(true);
      }
    };

    doAuth();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (isInitialized && user?.isBanned) {
    return <BannedScreen />;
  }

  if (!isInitialized) {
    return (
      <div
        className="fixed inset-0 flex items-center justify-center"
        style={{ backgroundColor: "var(--bg)" }}
      >
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-yellow-400 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-lg font-semibold" style={{ color: "var(--text)" }}>
            Загрузка...
          </p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
