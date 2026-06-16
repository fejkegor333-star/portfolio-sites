// Утилиты для работы с Telegram WebApp

export interface TelegramUserData {
  id: number;
  firstName: string;
  lastName?: string;
  username?: string;
  photoUrl?: string;
  languageCode?: string;
  isPremium?: boolean;
}

/** Пользователь из подписанной строки initData (в WebView initDataUnsafe часто пустой). */
export function parseTelegramUserFromInitData(
  initData: string
): {
  id: number;
  first_name?: string;
  last_name?: string;
  username?: string;
  photo_url?: string;
  language_code?: string;
  is_premium?: boolean;
} | null {
  const raw = typeof initData === "string" ? initData.trim() : "";
  if (!raw) return null;

  let decoded = raw;
  if (raw.includes("%")) {
    try {
      decoded = decodeURIComponent(raw);
    } catch {
      return null;
    }
  }

  let userValue: string | null = null;
  for (const pair of decoded.split("&")) {
    const eq = pair.indexOf("=");
    if (eq < 0) continue;
    const key = pair.slice(0, eq);
    const value = pair.slice(eq + 1);
    if (key === "user") {
      userValue = value.includes("%") ? decodeURIComponent(value) : value;
      break;
    }
  }
  if (!userValue) return null;

  try {
    const o = JSON.parse(userValue) as Record<string, unknown>;
    const id = o.id;
    if (typeof id !== "number") return null;
    return {
      id,
      first_name: typeof o.first_name === "string" ? o.first_name : undefined,
      last_name: typeof o.last_name === "string" ? o.last_name : undefined,
      username: typeof o.username === "string" ? o.username : undefined,
      photo_url: typeof o.photo_url === "string" ? o.photo_url : undefined,
      language_code:
        typeof o.language_code === "string" ? o.language_code : undefined,
      is_premium: typeof o.is_premium === "boolean" ? o.is_premium : undefined,
    };
  } catch {
    return null;
  }
}

/**
 * Имя для шапки / приветствия: сначала имя из Telegram, потом @username из API, потом id.
 */
export function getMiniAppGreetingName(
  profile?: { username?: string | null; telegramId?: string } | null,
  fallbackName: string = "Player"
): string {
  const u = getTelegramUser();
  const apiUser = profile?.username?.trim();
  if (u?.firstName?.trim()) return u.firstName.trim();
  if (u?.username?.trim()) return u.username.trim();
  if (apiUser) return apiUser.startsWith("@") ? apiUser : `@${apiUser}`;
  if (profile?.telegramId?.trim()) return `TG ${profile.telegramId}`;
  if (u?.id != null) return `User ${u.id}`;
  return fallbackName;
}

/**
 * Получить данные пользователя Telegram
 */
export function getTelegramUser(): TelegramUserData | null {
  if (typeof window === "undefined" || !window.Telegram?.WebApp) {
    return null;
  }

  const tg = window.Telegram.WebApp;
  const unsafe = tg.initDataUnsafe?.user;
  const fromInit = tg.initData
    ? parseTelegramUserFromInitData(tg.initData)
    : null;

  if (!unsafe && !fromInit) {
    return null;
  }

  const id = unsafe?.id ?? fromInit!.id;
  const firstName =
    (unsafe?.first_name?.trim() && unsafe.first_name) ||
    (fromInit?.first_name?.trim() && fromInit.first_name) ||
    "";
  const lastName = unsafe?.last_name ?? fromInit?.last_name;
  const username = unsafe?.username ?? fromInit?.username;
  const photoUrl = unsafe?.photo_url ?? fromInit?.photo_url;
  const languageCode = unsafe?.language_code ?? fromInit?.language_code;
  const isPremium = unsafe?.is_premium ?? fromInit?.is_premium;

  return {
    id,
    firstName,
    lastName,
    username,
    photoUrl,
    languageCode,
    isPremium,
  };
}

/**
 * Проверить, запущено ли приложение в Telegram
 */
export function isTelegramWebApp(): boolean {
  return typeof window !== "undefined" && !!window.Telegram?.WebApp;
}

/**
 * Получить цветовую тему Telegram
 */
export function getTelegramTheme(): "light" | "dark" {
  if (!isTelegramWebApp()) {
    return "dark";
  }
  return window.Telegram!.WebApp.colorScheme;
}

/**
 * Показать главную кнопку Telegram
 */
export function showMainButton(
  text: string,
  onClick: () => void,
  color?: string
) {
  if (!isTelegramWebApp()) return;

  const mainButton = window.Telegram!.WebApp.MainButton;
  mainButton.setText(text);
  if (color) mainButton.color = color;
  mainButton.onClick(onClick);
  mainButton.show();
}

/**
 * Скрыть главную кнопку Telegram
 */
export function hideMainButton() {
  if (!isTelegramWebApp()) return;
  window.Telegram!.WebApp.MainButton.hide();
}

/**
 * Показать кнопку "Назад" Telegram
 */
export function showBackButton(onClick: () => void) {
  if (!isTelegramWebApp()) return;

  const backButton = window.Telegram!.WebApp.BackButton;
  backButton.onClick(onClick);
  backButton.show();
}

/**
 * Скрыть кнопку "Назад" Telegram
 */
export function hideBackButton() {
  if (!isTelegramWebApp()) return;
  window.Telegram!.WebApp.BackButton.hide();
}

/**
 * Тактильная обратная связь
 */
export function hapticFeedback(
  type: "impact" | "notification" | "selection",
  style?:
    | "light"
    | "medium"
    | "heavy"
    | "rigid"
    | "soft"
    | "error"
    | "success"
    | "warning"
) {
  if (!isTelegramWebApp()) return;

  const haptic = window.Telegram!.WebApp.HapticFeedback;

  if (type === "impact" && style) {
    haptic.impactOccurred(
      style as "light" | "medium" | "heavy" | "rigid" | "soft"
    );
  } else if (type === "notification" && style) {
    haptic.notificationOccurred(style as "error" | "success" | "warning");
  } else if (type === "selection") {
    haptic.selectionChanged();
  }
}

/**
 * Развернуть приложение на весь экран
 */
export function expandApp() {
  if (!isTelegramWebApp()) return;
  window.Telegram!.WebApp.expand();
}

/**
 * Закрыть приложение
 */
export function closeApp() {
  if (!isTelegramWebApp()) return;
  window.Telegram!.WebApp.close();
}

/**
 * Показать алерт
 */
export function showAlert(message: string, callback?: () => void) {
  if (!isTelegramWebApp()) {
    alert(message);
    callback?.();
    return;
  }
  window.Telegram!.WebApp.showAlert(message, callback);
}

/**
 * Показать подтверждение
 */
export function showConfirm(
  message: string,
  callback?: (confirmed: boolean) => void
) {
  if (!isTelegramWebApp()) {
    const confirmed = confirm(message);
    callback?.(confirmed);
    return;
  }
  window.Telegram!.WebApp.showConfirm(message, callback);
}

/**
 * Открыть ссылку
 */
export function openLink(url: string, external: boolean = false) {
  if (!isTelegramWebApp()) {
    window.open(url, external ? "_blank" : "_self");
    return;
  }

  if (external) {
    window.Telegram!.WebApp.openLink(url);
  } else {
    window.Telegram!.WebApp.openTelegramLink(url);
  }
}

/**
 * Инициализировать Telegram WebApp
 */
export function initTelegramWebApp() {
  if (!isTelegramWebApp()) {
    console.warn("Telegram WebApp not available");
    return;
  }

  const tg = window.Telegram!.WebApp;

  // Готов к работе
  tg.ready();

  // Развернуть приложение
  tg.expand();

  return tg;
}
