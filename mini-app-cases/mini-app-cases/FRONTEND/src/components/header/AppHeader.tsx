"use client";

import { useState, useEffect, useLayoutEffect } from "react";
import { createPortal } from "react-dom";
import { getTelegramUser } from "@/lib/utils/telegram";
import { DepositModal } from "@/components/shop/DepositModal";
import { WithdrawalModal } from "@/components/header/WithdrawalModal";
import { SettingsModal } from "@/components/header/SettingsModal";
import { HeaderAvatar } from "@/components/header/HeaderAvatar";
import { UserInfo } from "@/components/header/UserInfo";
import { BalanceDisplay } from "@/components/header/BalanceDisplay";
import { ActionButtons } from "@/components/header/ActionButtons";
import { MarketDialog } from "@/components/market/MarketDialog";
import { SURFACE_PANEL } from "@/lib/uiSurfaceTokens";
import { useTheme } from "@/contexts/ThemeContext";
import { useProfileQuery } from "@/hooks/useAuthQuery";
import { Settings } from "lucide-react";
import { useI18n } from "@/i18n/I18nContext";

interface AppHeaderProps {
  balance?: number;
  onBalanceUpdate?: (newBalance: number) => void;
}

// Функция для форматирования больших чисел
function formatBalance(balance: number): string {
  if (balance >= 1000000) {
    return `${(balance / 1000000).toFixed(1)}M`;
  }
  if (balance >= 100000) {
    return `${(balance / 1000).toFixed(1)}K`;
  }
  if (balance >= 10000) {
    return `${(balance / 1000).toFixed(1)}K`;
  }
  if (balance >= 1000) {
    return `${(balance / 1000).toFixed(2)}K`;
  }
  return balance.toFixed(2);
}

export function AppHeader({
  balance = 0,
  onBalanceUpdate,
}: AppHeaderProps) {
  const { t } = useI18n();
  const [isDepositOpen, setIsDepositOpen] = useState(false);
  const [isWithdrawalOpen, setIsWithdrawalOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [userData, setUserData] = useState<{
    username: string;
    photoUrl?: string;
  } | null>(null);
  const { theme } = useTheme();
  const isDark = false;

  // Загружаем профиль пользователя с API
  const { data: profileData } = useProfileQuery();

  // Используем баланс из API, если доступен
  const displayBalance = profileData?.balance != null
    ? parseFloat(profileData.balance.toString())
    : balance;

  useEffect(() => {
    const user = getTelegramUser();
    const apiUser = profileData?.username?.trim();
    const label =
      apiUser?.replace(/^@+/, "") ||
      user?.username ||
      user?.firstName ||
      (user?.id != null ? `User ${user.id}` : t("common.player"));
    setUserData({
      username: label,
      photoUrl: user?.photoUrl,
    });
  }, [profileData?.username, profileData?.telegramId]);

  const [useBodyModals, setUseBodyModals] = useState(false);
  useLayoutEffect(() => {
    setUseBodyModals(true);
  }, []);

  const headerModals = (
    <>
      <DepositModal
        isOpen={isDepositOpen}
        onClose={() => setIsDepositOpen(false)}
      />
      <WithdrawalModal
        isOpen={isWithdrawalOpen}
        onClose={() => setIsWithdrawalOpen(false)}
        currentBalance={displayBalance}
      />
      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
      />
    </>
  );

  return (
    <>
      {/* Обычный поток: не fixed/sticky — шапка уезжает вверх при скролле, как остальной контент. */}
      <div className="shrink-0 w-full px-4 pt-2 font-['Montserrat']">
        <div
          className="rounded-2xl p-4 relative"
          style={{
            backgroundColor: SURFACE_PANEL,
          }}
        >
          <div className="flex items-center justify-between mb-3.5">
            <div className="flex items-center gap-3">
              <HeaderAvatar
                photoUrl={userData?.photoUrl}
                username={userData?.username || "player"}
                isDark={isDark}
              />
              <UserInfo
                username={userData?.username || "player"}
                level={1}
                isDark={isDark}
              />
            </div>
            <div className="flex items-center xxs:gap-1  xs:gap-3">
              <BalanceDisplay balance={displayBalance} isDark={isDark} />
              <button
                onClick={() => setIsSettingsOpen(true)}
                className="relative flex items-center justify-center xxs:w-[34px] xxs:h-[34px] w-10 h-10 rounded-xl transition-all duration-300 active:scale-95 overflow-hidden group"
                style={{
                  backgroundColor: "rgba(255, 255, 255, 0.1)",
                  border: "1.5px solid rgba(255, 255, 255, 0.15)",
                }}
                aria-label={t("header.settings")}
              >
                <Settings
                  className=" w-4 h-4 relative z-10"
                  style={{
                    color: "black",
                  }}
                />
              </button>
            </div>
          </div>
          <ActionButtons
            onDepositClick={() => setIsDepositOpen(true)}
            onWithdrawalClick={() => setIsWithdrawalOpen(true)}
            isDark={isDark}
          />
        </div>
      </div>
      {useBodyModals
        ? createPortal(headerModals, document.body)
        : headerModals}
    </>
  );
}
