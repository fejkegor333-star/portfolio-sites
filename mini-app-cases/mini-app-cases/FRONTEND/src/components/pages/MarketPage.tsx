"use client";

import { useEffect, useMemo, useState } from "react";
import {
  MarketCardsTab,
  MarketCardsTopBar,
  MarketHeader,
  MarketPacks,
  estimateMarketListPriceUsd,
} from "@/components/market";
import { MarketDialog } from "@/components/market/MarketDialog";
import { ExchangePanel } from "@/components/market/ExchangePanel";
import { MarketRulesModal } from "@/components/market/MarketRulesModal";
import {
  useCreateMarketListing,
  useMyMarketListings,
  useUserInventory,
} from "@/hooks/useAuthQuery";
import type { UserGift } from "@/lib/api";
import { useI18n } from "@/i18n/I18nContext";

function listErrMsg(e: unknown, fallback: string): string {
  if (e && typeof e === "object" && "response" in e) {
    const m = (e as { response?: { data?: { message?: string } } }).response
      ?.data?.message;
    if (m) return m;
  }
  return fallback;
}

interface MarketPageProps {
  theme: "light" | "dark";
}

export function MarketPage({ theme: _theme }: MarketPageProps) {
  const { t } = useI18n();
  const [filter, setFilter] = useState<string>("packs");
  const [cardsMode, setCardsMode] = useState<"buy" | "sell">("buy");
  const [cardsGiftId, setCardsGiftId] = useState<string | null>(null);
  const [cardsLevelStr, setCardsLevelStr] = useState<string | null>(null);
  const [rulesOpen, setRulesOpen] = useState(false);
  const [listConfirm, setListConfirm] = useState<{
    itemId: string;
    listPriceUsd: number;
  } | null>(null);
  const [listError, setListError] = useState<string | null>(null);

  const { data: inv, isLoading: invLoading, refetch: refetchInv } =
    useUserInventory();
  const { refetch: refetchMine } = useMyMarketListings();
  const listMut = useCreateMarketListing();

  const sellableInventoryItems = useMemo(() => {
    if (!inv?.collection) return [];
    return inv.collection.filter((it: UserGift) => {
      if (!it.isTradeable) return false;
      const n = parseInt(it.level.replace("L", ""), 10);
      return n >= 5 && n <= 10;
    });
  }, [inv?.collection]);

  const handleFilterChange = (newFilter: string) => {
    setFilter(newFilter);
  };

  useEffect(() => {
    setCardsGiftId(null);
    setCardsLevelStr(null);
  }, [cardsMode, filter]);

  const handleSellInventoryClick = (item: UserGift) => {
    setListError(null);
    setListConfirm({
      itemId: item.id,
      listPriceUsd: estimateMarketListPriceUsd(item),
    });
  };

  const runCreateListing = async () => {
    if (!listConfirm) return;
    const { itemId } = listConfirm;
    setListConfirm(null);
    try {
      await listMut.mutateAsync(itemId);
      await refetchInv();
      await refetchMine();
    } catch (e: unknown) {
      setListError(listErrMsg(e, t("marketPageUi.listFailed")));
    }
  };

  return (
    <div
      className="p-4 transition-colors duration-300 pb-[max(7.5rem,calc(5.75rem+env(safe-area-inset-bottom,0px)))]"
      style={{ backgroundColor: "var(--bg)" }}
    >
      <div className="max-w-4xl mx-auto">
        <MarketHeader
          activeFilter={filter}
          onFilterChange={handleFilterChange}
          onRulesClick={() => setRulesOpen(true)}
          cardsToolbar={
            filter === "cards" ? (
              <MarketCardsTopBar
                mode={cardsMode}
                onModeChange={setCardsMode}
                onSelectGift={setCardsGiftId}
                selectedGiftId={cardsGiftId}
                sellableItems={sellableInventoryItems}
                invLoading={invLoading}
                onSellSelect={handleSellInventoryClick}
              />
            ) : undefined
          }
        >
          {filter === "packs" && <MarketPacks />}
          {filter === "exchange" && <ExchangePanel />}
        </MarketHeader>

        {filter === "cards" ? (
          <div
            className="flex min-w-0 flex-col"
            style={{
              gap: "var(--market-section-gap)",
              marginTop: "var(--market-section-gap)",
            }}
          >
            <MarketCardsTab
              mode={cardsMode}
              giftId={cardsGiftId}
              levelStr={cardsLevelStr}
              onGiftIdChange={setCardsGiftId}
              onLevelStrChange={setCardsLevelStr}
            />
          </div>
        ) : null}
      </div>

      <MarketRulesModal
        isOpen={rulesOpen}
        onClose={() => setRulesOpen(false)}
      />

      <MarketDialog
        open={listConfirm !== null}
        onClose={() => setListConfirm(null)}
        title={t("marketPageUi.listConfirmTitle")}
        message={
          listConfirm
            ? t("marketPageUi.listConfirmMessage").replace(
                "{price}",
                listConfirm.listPriceUsd.toFixed(2)
              )
            : ""
        }
        tone="info"
        confirmLabel={t("marketPageUi.listConfirm")}
        cancelLabel={t("common.cancel")}
        onConfirm={runCreateListing}
      />

      <MarketDialog
        open={listError !== null}
        onClose={() => setListError(null)}
        title={t("marketPageUi.listErrorTitle")}
        message={listError ?? ""}
        tone="error"
      />
    </div>
  );
}
