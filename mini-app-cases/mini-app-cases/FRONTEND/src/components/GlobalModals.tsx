"use client";

import React, { useState } from "react";
import { useModalStore } from "@/store/modalStore";
import { DepositCardModal } from "@/components/giveaways/DepositCardModal";
import { GiveawayRulesModal } from "@/components/giveaways/GiveawayRulesModal";
import { DailyRewardsModal } from "@/components/daily/DailyRewardsModal";
import { useEnterGiveaway } from "@/hooks/useAuthQuery";
import { AxiosError } from "axios";
import { useI18n } from "@/i18n/I18nContext";

function normalizeApiMessage(raw: unknown): string {
  if (raw == null) return "";
  if (typeof raw === "string") return raw.trim();
  if (Array.isArray(raw)) {
    return raw.map((x) => String(x)).join(" ").trim();
  }
  return String(raw).trim();
}

/** Сообщения Nest/axios часто на английском — показываем по-русски */
function mapGiveawayEnterError(
  raw: string,
  tt: (key: string) => string
): string {
  const msg = raw.trim();
  if (!msg) return tt("globalModalsUi.enterFailedFallback");
  if (msg.includes("Пауза внесения L10")) return msg;
  if (/giveaway is not active/i.test(msg))
    return tt("globalModalsUi.giveawayNotActive");
  if (/not found/i.test(msg) && /giveaway/i.test(msg))
    return tt("globalModalsUi.giveawayNotFound");
  if (
    /does not own|required item|do not own/i.test(msg) ||
    /user does not own/i.test(msg)
  )
    return tt("globalModalsUi.noMatchingL10");
  if (msg.includes("L10 должна соответствовать"))
    return tt("globalModalsUi.l10MustMatchGift");
  if (/failed to enter giveaway/i.test(msg))
    return tt("globalModalsUi.enterFailedFallback");
  if (/network/i.test(msg) || /timeout/i.test(msg) || /econn/i.test(msg))
    return tt("globalModalsUi.networkError");
  if (/401|unauthorized/i.test(msg))
    return tt("globalModalsUi.sessionExpired");
  return msg;
}

function extractAxiosMessage(e: unknown): string {
  const ax = e as AxiosError<{ message?: unknown }>;
  const fromBody = normalizeApiMessage(ax.response?.data?.message);
  if (fromBody) return fromBody;
  if (ax.message) return ax.message.trim();
  if (e instanceof Error && e.message) return e.message.trim();
  return "";
}

export function GlobalModals() {
  const { t } = useI18n();
  const {
    isDepositModalOpen,
    depositingGift,
    depositingGiveawayId,
    depositingEntriesCount,
    closeDepositModal,
    isRulesModalOpen,
    closeRulesModal,
  } = useModalStore();
  const enterMut = useEnterGiveaway();
  const [enterError, setEnterError] = useState<string | null>(null);

  const handleDeposit = async () => {
    setEnterError(null);
    if (!depositingGift || !depositingGiveawayId) return;
    try {
      await enterMut.mutateAsync({
        giveawayId: depositingGiveawayId,
        giftId: depositingGift.id,
      });
      closeDepositModal();
    } catch (e) {
      const raw = extractAxiosMessage(e);
      setEnterError(mapGiveawayEnterError(raw, t));
    }
  };

  return (
    <>
      <DepositCardModal
        isOpen={isDepositModalOpen}
        onClose={() => {
          setEnterError(null);
          closeDepositModal();
        }}
        giftName={depositingGift?.name || ""}
        onDeposit={handleDeposit}
        gift={depositingGift || undefined}
        isSubmitting={enterMut.isPending}
        errorMessage={enterError}
        entriesCount={depositingEntriesCount ?? undefined}
      />
      <GiveawayRulesModal isOpen={isRulesModalOpen} onClose={closeRulesModal} />
      <DailyRewardsModal />
    </>
  );
}
