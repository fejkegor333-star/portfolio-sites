"use client";

import { useMemo, useState } from "react";
import {
  useMyRecipesQuery,
  useUseRecipe,
  useUserInventory,
} from "@/hooks/useAuthQuery";
import {
  GiftLottieTile,
  giftBorderColorFromRarity,
} from "@/components/shared/OptimizedLottie";
import { Loader2, ScrollText } from "lucide-react";
import { MarketDialog } from "@/components/market/MarketDialog";
import { useI18n } from "@/i18n/I18nContext";

const VALUE_BY_LEVEL: Record<string, number> = {
  L5: 1,
  L6: 2,
  L7: 4,
  L8: 8,
  L9: 16,
};

export function RecipePanel(props: { selectedGiftId: string }) {
  const { t } = useI18n();
  const { selectedGiftId } = props;
  const recipesQuery = useMyRecipesQuery();
  const invQuery = useUserInventory();
  const useRecipeMutation = useUseRecipe();

  const [qtyByItemId, setQtyByItemId] = useState<Record<string, number>>({});
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [successOpen, setSuccessOpen] = useState(false);

  const matchingRecipes = useMemo(() => {
    const list = recipesQuery.data?.recipes ?? [];
    return list.filter((r) => r.gift.id === selectedGiftId);
  }, [recipesQuery.data?.recipes, selectedGiftId]);

  const selectedRecipeId = matchingRecipes[0]?.id ?? null;

  const eligibleStacks = useMemo(() => {
    const rows = invQuery.data?.collection ?? [];
    return rows
      .filter((it) => it.gift.id === selectedGiftId)
      .filter((it) => it.isTradeable)
      .filter((it) => it.quantity > 0)
      .filter((it) => Object.prototype.hasOwnProperty.call(VALUE_BY_LEVEL, it.level))
      .sort((a, b) => {
        const va = VALUE_BY_LEVEL[a.level] ?? 0;
        const vb = VALUE_BY_LEVEL[b.level] ?? 0;
        return vb - va;
      });
  }, [invQuery.data?.collection, selectedGiftId]);

  const totalValue = useMemo(() => {
    let sum = 0;
    for (const it of eligibleStacks) {
      const v = VALUE_BY_LEVEL[it.level] ?? 0;
      const q = qtyByItemId[it.id] ?? 0;
      sum += v * q;
    }
    return sum;
  }, [eligibleStacks, qtyByItemId]);

  const contributions = useMemo(() => {
    return eligibleStacks
      .map((it) => ({
        itemId: it.id,
        quantity: qtyByItemId[it.id] ?? 0,
        level: it.level,
      }))
      .filter((x) => x.quantity > 0)
      .map(({ itemId, quantity }) => ({ itemId, quantity }));
  }, [eligibleStacks, qtyByItemId]);

  const canSubmit =
    selectedRecipeId != null &&
    contributions.length > 0 &&
    totalValue === 16 &&
    !useRecipeMutation.isPending;

  const setQty = (itemId: string, next: number, max: number) => {
    const v = Math.max(0, Math.min(max, Math.floor(next)));
    setQtyByItemId((prev) => ({ ...prev, [itemId]: v }));
  };

  const reset = () => setQtyByItemId({});

  const loading = recipesQuery.isLoading || invQuery.isLoading;
  const noRecipe = !loading && matchingRecipes.length === 0;

  return (
    <>
      <div className="rounded-xl bg-white px-2 py-2.5 sm:px-3 sm:py-3 border border-black/10">
      <div className="mb-2.5 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <ScrollText className="w-4 h-4 text-black/70" />
          <p className="text-xs font-black text-black">{t("craftUi.recipes")}</p>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-8">
          <Loader2 className="w-6 h-6 animate-spin text-black" />
        </div>
      ) : noRecipe ? (
        <div className="py-6 text-center">
          <p className="text-sm font-black text-black">
            {t("recipeUi.noRecipesForGift")}
          </p>
          <p className="mt-1 text-xs font-semibold text-black/60">
            {t("recipeUi.dropHint")}
          </p>
        </div>
      ) : (
        <>
          <div className="mb-3 flex items-center justify-between gap-2 rounded-xl border border-black/10 bg-white/70 px-3 py-2">
            <p className="text-xs font-black text-black">
              {t("recipeUi.availableRecipes")}: {matchingRecipes.length}
            </p>
          </div>

          <div className="flex w-full min-w-0 flex-nowrap items-start justify-start overflow-x-auto overflow-y-visible py-1.5 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden gap-2">
            {eligibleStacks.length === 0 ? (
              <div className="py-4 text-center w-full">
                <p className="text-sm font-black text-black">
                  {t("recipeUi.noEligibleCards")}
                </p>
              </div>
            ) : (
              eligibleStacks.map((it) => {
                const max = it.quantity;
                const cur = qtyByItemId[it.id] ?? 0;
                const value = VALUE_BY_LEVEL[it.level] ?? 0;
                return (
                  <div key={it.id} className="shrink-0">
                    <GiftLottieTile
                      gift={{
                        color: giftBorderColorFromRarity(it.gift.rarity),
                        lottieUrl: it.gift.url,
                        emoji: "🎁",
                      }}
                      levelBadge={it.level}
                      quantityBadge={it.quantity}
                      showQuantityWhenOne
                      subtleHover={false}
                      className="!w-[5rem] !h-[5rem] sm:!w-[5.75rem] sm:!h-[5.75rem] !rounded-xl !border-[3px]"
                    />
                    <div className="mt-1 flex items-center justify-between gap-1 rounded-lg bg-white/70 border border-black/10 px-2 py-1">
                      <button
                        type="button"
                        className="w-7 h-7 rounded-md bg-black/10 font-black text-black active:scale-95 disabled:opacity-40"
                        disabled={cur <= 0}
                        onClick={() => setQty(it.id, cur - 1, max)}
                      >
                        -
                      </button>
                      <div className="min-w-[2.5rem] text-center">
                        <div className="text-xs font-black text-black tabular-nums">
                          {cur}/{max}
                        </div>
                        <div className="text-[10px] font-black text-black/60 tabular-nums">
                          +{cur * value}
                        </div>
                      </div>
                      <button
                        type="button"
                        className="w-7 h-7 rounded-md bg-black/10 font-black text-black active:scale-95 disabled:opacity-40"
                        disabled={cur >= max}
                        onClick={() => setQty(it.id, cur + 1, max)}
                      >
                        +
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          <div className="mt-3 flex flex-col gap-2">
            <button
              type="button"
              disabled={!canSubmit}
              onClick={() => {
                if (!selectedRecipeId) return;
                setConfirmOpen(true);
              }}
              className="w-full rounded-xl px-4 py-3 font-black text-sm border border-black/20 shadow-sm disabled:opacity-50 disabled:cursor-not-allowed active:scale-[0.99]"
              style={{
                background:
                  totalValue === 16
                    ? "linear-gradient(135deg, #7b5dfb 0%, #a78bfa 100%)"
                    : "rgba(0,0,0,0.08)",
                color: totalValue === 16 ? "#fff" : "#000",
              }}
            >
              {useRecipeMutation.isPending
                ? t("recipeUi.usingRecipe")
                : t("recipeUi.useRecipe")}
            </button>
          </div>

          {useRecipeMutation.isError ? (
            <p className="mt-2 text-xs font-black text-red-600">
              {(useRecipeMutation.error as any)?.response?.data?.message ||
                t("recipeUi.useFailed")}
            </p>
          ) : null}
        </>
      )}
      </div>

      <MarketDialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        title={t("recipeUi.confirmTitle")}
        message={
          t("recipeUi.confirmMessage")
            .replace(
              "{cardsCount}",
              String(contributions.reduce((s, c) => s + c.quantity, 0))
            )
            .replace("{valueNow}", String(totalValue))
        }
        tone="info"
        confirmLabel={t("common.confirm")}
        cancelLabel={t("common.cancel")}
        onConfirm={() => {
          if (!selectedRecipeId) return;
          setConfirmOpen(false);
          useRecipeMutation.mutate(
            { recipeId: selectedRecipeId, contributions },
            {
              onSuccess: () => {
                reset();
                setSuccessOpen(true);
              },
            }
          );
        }}
        maxWidthClass="max-w-md"
        contentAlign="start"
      />

      <MarketDialog
        open={successOpen}
        onClose={() => setSuccessOpen(false)}
        title={t("recipeUi.successTitle")}
        message={
          useRecipeMutation.data
            ? `Комиссия списана: $${useRecipeMutation.data.commissionUsd.toFixed(2)}\n` +
              `Получено: ${useRecipeMutation.data.received.name} · ${useRecipeMutation.data.received.level} · NT`
            : t("common.success")
        }
        tone="success"
        closeLabel={t("common.ok")}
        maxWidthClass="max-w-md"
        contentAlign="start"
      />
    </>
  );
}

