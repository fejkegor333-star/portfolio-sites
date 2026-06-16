"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { authKeys, useSessionReady } from "@/hooks/useAuthQuery";
import { Loader2, Package } from "lucide-react";
import { SURFACE_PANEL } from "@/lib/uiSurfaceTokens";
import { useI18n } from "@/i18n/I18nContext";

export function CompensationClaim() {
  const { t } = useI18n();
  const queryClient = useQueryClient();
  const sessionReady = useSessionReady();

  const { data, isLoading } = useQuery({
    queryKey: ["pack", "compensations"],
    queryFn: () => api.getPendingCompensations(),
    enabled: sessionReady,
  });

  const claim = useMutation({
    mutationFn: () => api.claimCompensationPacks(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["pack", "compensations"] });
      queryClient.invalidateQueries({ queryKey: authKeys.profile() });
      queryClient.invalidateQueries({ queryKey: ["inventory"] });
    },
  });

  if (!sessionReady) return null;

  const totalPacks = (data ?? []).reduce((s, c) => s + (c.amount ?? 0), 0);
  if (!isLoading && totalPacks === 0) return null;

  return (
    <div
      className="rounded-2xl p-4 space-y-3 border border-black/10 shadow-sm"
      style={{ backgroundColor: SURFACE_PANEL }}
    >
      <div className="flex items-center gap-2">
        <Package className="w-5 h-5 text-[#F7D250]" strokeWidth={2.5} />
        <h3 className="text-sm font-black text-black">
          {t("compensationUi.title")}
        </h3>
      </div>
      {isLoading ? (
        <div className="flex items-center gap-2 text-black/70 text-sm">
          <Loader2 className="w-4 h-4 animate-spin" />
          {t("common.loading")}
        </div>
      ) : (
        <>
          <p className="text-xs text-black/80 leading-snug">
            {t("compensationUi.body")}
          </p>
          <ul className="text-xs font-mono text-black space-y-1">
            {(data ?? []).map((c) => (
              <li key={c.id}>
                {c.type} × {c.amount}
              </li>
            ))}
          </ul>
          <button
            type="button"
            disabled={claim.isPending || totalPacks === 0}
            onClick={() => claim.mutate()}
            className="w-full py-2.5 rounded-xl font-black text-sm text-black transition-all active:scale-[0.98] disabled:opacity-50"
            style={{
              backgroundColor: "#F7D250",
              border: "1.5px solid #E5B840",
            }}
          >
            {claim.isPending
              ? t("compensationUi.claiming")
              : t("compensationUi.claimAll")}
          </button>
        </>
      )}
    </div>
  );
}
