"use client";

import { useState } from "react";
import { Package, ShoppingBag, Flame, Gift as GiftIcon } from "lucide-react";
import { PREMIUM_PACKS, FREE_PACKS, RARITY_COLORS } from "../../data/packs";
import { DepositModal } from "../shop/DepositModal";
import { useI18n } from "@/i18n/I18nContext";

interface ShopPageProps {
  theme: "light" | "dark";
}

export function ShopPage({ theme }: ShopPageProps) {
  const { t } = useI18n();
  const [balance, setBalance] = useState(100); // User balance
  const [streakDays, setStreakDays] = useState(3); // Days 1-6, or 7 for weekly pack
  const [canClaimToday, setCanClaimToday] = useState(true);
  const [isDepositModalOpen, setIsDepositModalOpen] = useState(false);

  const handleClaimFreePack = () => {
    // Claim daily pack logic
    setCanClaimToday(false);
    if (streakDays < 7) {
      setStreakDays(streakDays + 1);
    } else {
      setStreakDays(1); // Reset after 7-day reward
    }
    // TODO: API call to claim pack
  };

  const handleBuyPack = (packId: string, price: number) => {
    if (balance >= price) {
      // TODO: API call to buy pack
      console.log(`Buying pack ${packId} for $${price}`);
    } else {
      alert(t("shopUi.insufficientBalance"));
    }
  };

  const currentFreePack =
    streakDays === 7 ? FREE_PACKS.weekly : FREE_PACKS.daily;

  return (
    <div className="min-h-screen bg-(--bg) p-4 pb-24">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="text-center space-y-2">
          <ShoppingBag className="w-12 h-12 mx-auto text-purple-500" />
          <h1 className="text-3xl font-bold text-(--text)">{t("shopUi.title")}</h1>
          <p className="text-(--text-secondary)">
            {t("shopUi.subtitle")}
          </p>
        </div>
        {/* Balance Card */}
        <div className="bg-(--surface) rounded-xl border border-(--border) p-4">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-xs text-(--text-secondary) mb-1">
                {t("shopUi.yourBalance")}
              </div>
              <div className="text-2xl font-bold text-green-500">
                ${balance.toFixed(2)}
              </div>
            </div>
            <button
              onClick={() => setIsDepositModalOpen(true)}
              className="px-4 py-2 bg-green-500 text-white rounded-lg font-medium hover:bg-green-600 transition-colors"
            >
              {t("shopUi.addFunds")}
            </button>
          </div>
        </div>
        {/* Deposit Modal */}
        <DepositModal
          isOpen={isDepositModalOpen}
          onClose={() => setIsDepositModalOpen(false)}
        />{" "}
        {/* Daily Free Pack */}
        <div>
          <div className="flex items-center gap-2 mb-3">
            <GiftIcon className="w-5 h-5 text-purple-500" />
            <h2 className="text-xl font-bold text-(--text)">{t("shopUi.dailyFreePack")}</h2>
          </div>

          <div className="bg-gradient-linear-to-r from-purple-500/10 to-pink-500/10 rounded-xl border border-purple-500/30 p-6">
            {/* Streak Progress */}
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Flame className="w-5 h-5 text-orange-500" />
                <span className="text-sm font-medium text-(--text)">
                  {t("shopUi.streakDay")
                    .replace("{day}", String(streakDays))
                    .replace("{total}", "7")}
                </span>
              </div>
              <div className="text-xs text-(--text-secondary)">
                {streakDays === 7
                  ? t("shopUi.bonusAvailable")
                  : t("shopUi.daysUntilBonus").replace(
                      "{days}",
                      String(7 - streakDays)
                    )}
              </div>
            </div>

            {/* Progress Bar */}
            <div className="h-2 bg-(--bg) rounded-full mb-4 overflow-hidden">
              <div
                className="h-full bg-gradient-linear-to-r from-purple-500 to-pink-500 transition-all duration-500"
                style={{ width: `${(streakDays / 7) * 100}%` }}
              />
            </div>

            {/* Pack Info */}
            <div className="bg-(--surface) rounded-lg p-4 mb-4">
              <div className="flex items-start justify-between mb-2">
                <div>
                  <h3 className="font-bold text-(--text) mb-1">
                    {t(currentFreePack.nameKey)}
                  </h3>
                  <p className="text-sm text-(--text-secondary)">
                    {t("shopUi.cardsL0Only").replace(
                      "{count}",
                      String(currentFreePack.totalCards)
                    )}
                  </p>
                </div>
                <div className="px-3 py-1 bg-green-500/20 rounded-full">
                  <span className="text-xs font-bold text-green-500">
                    {t("shopUi.free")}
                  </span>
                </div>
              </div>

              <div className="space-y-1">
                {currentFreePack.cards.map((card, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between text-sm"
                  >
                    <span className="text-(--text-secondary)">
                      {card.count}×{" "}
                      {card.rarity.charAt(0).toUpperCase() +
                        card.rarity.slice(1)}{" "}
                      {card.level}
                    </span>
                    <div
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: RARITY_COLORS[card.rarity] }}
                    />
                  </div>
                ))}
              </div>

              {/* Info Box */}
              <div className="mt-3 bg-yellow-500/10 rounded-lg p-2 border border-yellow-500/30">
                <p className="text-xs text-(--text-secondary)">
                  {t("shopUi.l0Info")}
                </p>
              </div>
            </div>

            {/* Claim Button */}
            <button
              onClick={handleClaimFreePack}
              disabled={!canClaimToday}
              className={`
                w-full py-3 rounded-xl font-bold text-white transition-all
                ${
                  canClaimToday
                    ? "bg-gradient-linear-to-r from-purple-500 to-pink-500 hover:scale-[1.02]"
                    : "bg-(--border) cursor-not-allowed opacity-50"
                }
              `}
            >
              {canClaimToday ? t("shopUi.claimToday") : t("shopUi.comeBackTomorrow")}
            </button>
          </div>
        </div>
        {/* Premium Packs */}
        <div>
          <div className="flex items-center gap-2 mb-3">
            <Package className="w-5 h-5 text-blue-500" />
            <h2 className="text-xl font-bold text-(--text)">{t("shopUi.premiumPacks")}</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {PREMIUM_PACKS.map((pack) => {
              // Get dominant rarity for color
              const dominantRarity = pack.cards[0].rarity;
              const packColor = RARITY_COLORS[dominantRarity];

              return (
                <div
                  key={pack.id}
                  className="bg-(--surface) rounded-xl border-2 overflow-hidden hover:shadow-lg transition-all"
                  style={{ borderColor: packColor }}
                >
                  {/* Header with gradient */}
                  <div
                    className="p-4 relative overflow-hidden"
                    style={{
                      background: `linear-gradient(135deg, ${packColor}20, ${packColor}10)`,
                    }}
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <h3 className="font-bold text-(--text) mb-1">
                          {t(pack.nameKey)}
                        </h3>
                        <div
                          className="text-2xl font-bold"
                          style={{ color: packColor }}
                        >
                          ${pack.price.toFixed(2)}
                        </div>
                      </div>
                      <Package
                        className="w-8 h-8"
                        style={{ color: packColor }}
                      />
                    </div>
                    <div className="text-xs text-(--text-secondary)">
                      {t("shopUi.l1Cards").replace("{count}", String(pack.totalCards))}
                    </div>
                  </div>

                  {/* Card composition */}
                  <div className="p-4 space-y-2">
                    {pack.cards.map((card, idx) => (
                      <div
                        key={idx}
                        className="flex items-center justify-between text-sm"
                      >
                        <span className="text-(--text)">
                          {card.count}× L1{" "}
                          {card.rarity.charAt(0).toUpperCase() +
                            card.rarity.slice(1)}
                        </span>
                        <div
                          className="w-3 h-3 rounded-full"
                          style={{
                            backgroundColor: RARITY_COLORS[card.rarity],
                          }}
                        />
                      </div>
                    ))}

                    {/* Buy Button */}
                    <button
                      onClick={() => handleBuyPack(pack.id, pack.price)}
                      disabled={balance < pack.price}
                      className={`
                        w-full mt-3 py-2 rounded-lg font-bold text-white transition-all
                        ${
                          balance >= pack.price
                            ? "hover:scale-[1.02]"
                            : "opacity-50 cursor-not-allowed"
                        }
                      `}
                      style={{
                        background:
                          balance >= pack.price
                            ? `linear-gradient(135deg, ${packColor}, ${packColor}cc)`
                            : "var(--border)",
                      }}
                    >
                      {balance >= pack.price
                        ? t("shopUi.buyPack")
                        : t("shopUi.insufficientFunds")}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
        {/* Info Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-(--surface) rounded-xl border border-(--border) p-4">
            <div className="text-2xl mb-2">🎁</div>
            <h3 className="font-bold text-(--text) mb-1">{t("shopUi.infoFreeTitle")}</h3>
            <p className="text-sm text-(--text-secondary)">
              {t("shopUi.infoFreeBody")}
            </p>
          </div>

          <div className="bg-(--surface) rounded-xl border border-(--border) p-4">
            <div className="text-2xl mb-2">🔄</div>
            <h3 className="font-bold text-(--text) mb-1">{t("shopUi.infoCraftTitle")}</h3>
            <p className="text-sm text-(--text-secondary)">
              {t("shopUi.infoCraftBody")}
            </p>
          </div>

          <div className="bg-(--surface) rounded-xl border border-(--border) p-4">
            <div className="text-2xl mb-2">💎</div>
            <h3 className="font-bold text-(--text) mb-1">{t("shopUi.infoPremiumTitle")}</h3>
            <p className="text-sm text-(--text-secondary)">
              {t("shopUi.infoPremiumBody")}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
