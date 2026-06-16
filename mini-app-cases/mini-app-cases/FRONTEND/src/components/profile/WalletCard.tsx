import { Wallet } from "lucide-react";
import { useI18n } from "@/i18n/I18nContext";

interface WalletCardProps {
  balance: number;
  onDeposit: () => void;
  onWithdraw: () => void;
}

export function WalletCard({
  balance,
  onDeposit,
  onWithdraw,
}: WalletCardProps) {
  const { t } = useI18n();
  return (
    <div
      className="p-6 rounded-2xl mb-6"
      style={{
        backgroundColor: "#9390A5",
      }}
    >
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Wallet className="w-6 h-6 text-[#F7D250]" />
          <h2 className="text-xl font-black text-black">{t("walletCardUi.title")}</h2>
        </div>
        <button
          onClick={onDeposit}
          className="px-4 py-2 rounded-xl font-black text-black transition-all duration-300 hover:scale-105"
          style={{
            backgroundColor: "#F7D250",
          }}
        >
          {t("walletCardUi.deposit")}
        </button>
      </div>

      <div className="space-y-3">
        <div className="flex justify-between items-center">
          <span className="text-sm text-black/70 font-semibold">
            {t("walletCardUi.balance")}
          </span>
          <span className="text-2xl font-black text-black">
            ${balance.toLocaleString()}
          </span>
        </div>
        <button
          onClick={onWithdraw}
          className="w-full py-3 rounded-xl font-black transition-all duration-300 hover:scale-[1.02]"
          style={{
            background: "linear-gradient(135deg, #ffffff 0%, #fef9e7 100%)",
            border: "2px solid #9390A5",
            color: "black",
          }}
        >
          {t("walletCardUi.withdraw")}
        </button>
      </div>
    </div>
  );
}
