"use client";

import { useState } from "react";
import { DepositModal } from "./DepositModal";
import { useI18n } from "@/i18n/I18nContext";

interface BalanceCardProps {
  balance: number;
}

export function BalanceCard({ balance }: BalanceCardProps) {
  const { t } = useI18n();
  const [isModalOpen, setIsModalOpen] = useState(false);

  return (
    <>
      <div
        className="p-6 rounded-2xl mb-8 shadow-lg"
        style={{
          background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
        }}
      >
        <p className="text-white/80 text-sm mb-1">{t("shopUi.yourBalance")}</p>
        <p className="text-white text-4xl font-bold">${balance}</p>
        <button
          onClick={() => setIsModalOpen(true)}
          className="mt-4 px-6 py-2 bg-white/20 hover:bg-white/30 backdrop-blur-sm rounded-xl text-white font-semibold transition-all duration-300"
        >
          {t("shopUi.addFunds")}
        </button>
      </div>

      <DepositModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />
    </>
  );
}
