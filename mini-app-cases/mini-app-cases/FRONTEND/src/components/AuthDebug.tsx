"use client";

import { useAuth } from "@/hooks/useAuth";
import { useEffect } from "react";
import { useI18n } from "@/i18n/I18nContext";

/**
 * Debug компонент для проверки авторизации
 * Добавьте в layout.tsx для отладки
 */
export function AuthDebug() {
  const { t } = useI18n();
  const { user, isAuthenticated, error, isLoading } = useAuth();

  useEffect(() => {
    console.group("🔐 Auth Debug");
    console.log("Is Authenticated:", isAuthenticated);
    console.log("Is Loading:", isLoading);
    console.log("Session:", isAuthenticated ? "httpOnly cookie" : "none");
    console.log("User:", user);
    console.log("Error:", error);
    console.groupEnd();
  }, [isAuthenticated, user, error, isLoading]);

  // Показываем в UI только в development
  if (process.env.NODE_ENV !== "development") {
    return null;
  }

  return (
    <div className="fixed bottom-4 right-4 p-4 rounded-lg bg-black/80 text-white text-xs font-mono max-w-xs z-50">
      <div className="font-bold mb-2">{t("authDebugUi.title")}</div>
      <div className="space-y-1">
        <div>
          {t("authDebugUi.statusLabel")}:{" "}
          {isAuthenticated
            ? t("authDebugUi.authenticated")
            : t("authDebugUi.notAuthenticated")}
        </div>
        <div>
          {t("authDebugUi.loadingLabel")}:{" "}
          {isLoading ? t("authDebugUi.yes") : t("authDebugUi.no")}
        </div>
        {user && (
          <>
            <div>ID: {user.id.substring(0, 8)}...</div>
            <div>
              {t("authDebugUi.telegramLabel")}: {user.telegramId}
            </div>
            <div>
              {t("authDebugUi.balanceLabel")}: ${user.balance}
            </div>
            <div>
              {t("authDebugUi.roleLabel")}: {user.role}
            </div>
            <div>
              {t("authDebugUi.bannedLabel")}:{" "}
              {user.isBanned ? t("authDebugUi.yes") : t("authDebugUi.no")}
            </div>
          </>
        )}
        {error && (
          <div className="text-red-400">
            {t("authDebugUi.errorLabel")}: {String(error)}
          </div>
        )}
      </div>
    </div>
  );
}
