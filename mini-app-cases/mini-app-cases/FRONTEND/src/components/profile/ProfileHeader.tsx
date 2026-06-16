"use client";

import { User } from "lucide-react";
import { useEffect, useState } from "react";
import { parseTelegramUserFromInitData } from "@/lib/utils/telegram";
import { useI18n } from "@/i18n/I18nContext";

interface ProfileHeaderProps {
  stats: {
    totalCards: number;
    completedLines: number;
    totalEarnings: number;
  };
}

interface TelegramUser {
  id: number;
  first_name: string;
  last_name?: string;
  username?: string;
  photo_url?: string;
}

export function ProfileHeader({ stats }: ProfileHeaderProps) {
  const { t } = useI18n();
  const [telegramUser, setTelegramUser] = useState<TelegramUser | null>(null);
  const [level, setLevel] = useState(1);

  useEffect(() => {
    if (typeof window === "undefined" || !window.Telegram?.WebApp) return;
    const tg = window.Telegram.WebApp;
    const unsafe = tg.initDataUnsafe?.user;
    const parsed = tg.initData
      ? parseTelegramUserFromInitData(tg.initData)
      : null;
    const user = unsafe
      ? {
          id: unsafe.id,
          first_name: unsafe.first_name,
          last_name: unsafe.last_name,
          username: unsafe.username,
          photo_url: unsafe.photo_url,
        }
      : parsed
        ? {
            id: parsed.id,
            first_name: parsed.first_name ?? "",
            last_name: parsed.last_name,
            username: parsed.username,
            photo_url: parsed.photo_url,
          }
        : null;

    if (user) {
      setTelegramUser(user);
    }

    // TODO: Загрузить уровень пользователя с сервера
    // fetch(`/api/user/${telegramUser?.id}/level`)
    //   .then(res => res.json())
    //   .then(data => setLevel(data.level));
  }, []);

  const displayName = telegramUser
    ? (() => {
        const base =
          telegramUser.first_name?.trim() ||
          telegramUser.username ||
          `User ${telegramUser.id}`;
        const rest = telegramUser.last_name?.trim()
          ? ` ${telegramUser.last_name.trim()}`
          : "";
        return `${base}${rest}`;
      })()
    : t("common.loading");

  const displayUsername = telegramUser?.username
    ? `@${telegramUser.username}`
    : "";

  return (
    <div
      className="p-6 rounded-2xl mb-6 shadow-lg"
      style={{
        backgroundColor: "#9390A5",
      }}
    >
      <div className="flex items-center gap-4 mb-4">
        <div className="w-20 h-20 rounded-full bg-black/20 backdrop-blur-sm flex items-center justify-center overflow-hidden">
          {telegramUser?.photo_url ? (
            <img
              src={telegramUser.photo_url}
              alt={displayName}
              className="w-full h-full object-cover"
            />
          ) : (
            <User className="w-10 h-10 text-black" />
          )}
        </div>
        <div>
          <h1 className="text-2xl font-black text-black mb-1">{displayName}</h1>
          <p className="text-black/70 text-sm font-semibold">
            {displayUsername && <span className="mr-2">{displayUsername}</span>}
            {t("profileHeaderUi.level").replace("{level}", String(level))}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div className="text-center">
          <p className="text-3xl font-black text-black">{stats.totalCards}</p>
          <p className="text-black/70 text-xs font-semibold">
            {t("profileHeaderUi.cards")}
          </p>
        </div>
        <div className="text-center">
          <p className="text-3xl font-black text-black">
            {stats.completedLines}
          </p>
          <p className="text-black/70 text-xs font-semibold">
            {t("profileHeaderUi.lines")}
          </p>
        </div>
        <div className="text-center">
          <p className="text-3xl font-black text-black">
            ${stats.totalEarnings}
          </p>
          <p className="text-black/70 text-xs font-semibold">
            {t("profileHeaderUi.earned")}
          </p>
        </div>
      </div>
    </div>
  );
}
