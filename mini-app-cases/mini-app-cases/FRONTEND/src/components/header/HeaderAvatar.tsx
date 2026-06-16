"use client";

import { useI18n } from "@/i18n/I18nContext";

interface HeaderAvatarProps {
  photoUrl?: string;
  username: string;
  isDark?: boolean;
}

export function HeaderAvatar({
  photoUrl,
  username,
  isDark = true,
}: HeaderAvatarProps) {
  const { t } = useI18n();
  return (
    <div className="relative font-['Montserrat']">
      <div
        className="w-11 h-11 rounded-full overflow-hidden flex items-center justify-center shrink-0 relative"
        style={{
          background: photoUrl ? "transparent" : "#F7D250",
          boxShadow: "0 0 20px rgba(255, 215, 0, 0.3)",
        }}
      >
        {photoUrl ? (
          <img
            src={photoUrl}
            alt={t("headerAvatarUi.alt")}
            className="w-full h-full object-cover"
          />
        ) : (
          <span className="text-black text-base font-black">
            {(username?.charAt(0) || t("common.player").charAt(0)).toUpperCase()}
          </span>
        )}
      </div>
      {/* Golden ring border */}
      <div
        className="absolute inset-0 rounded-full pointer-events-none"
        style={{
          border: "2px solid #FFD700",
          opacity: 0.6,
        }}
      />
    </div>
  );
}
