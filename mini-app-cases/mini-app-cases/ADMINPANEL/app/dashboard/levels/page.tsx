"use client";

import { useMemo, useState } from "react";
import { useVerticalPrices, useUpdateVerticalPrice } from "../../../hooks/useAdmin";
import { Loader2, Save } from "lucide-react";

export default function LevelsPage() {
  const { data, isLoading, error } = useVerticalPrices();
  const update = useUpdateVerticalPrice();
  const [draft, setDraft] = useState<Record<string, string>>({});

  const rows = data ?? [];

  const merged = useMemo(() => {
    return rows.map((r) => ({
      ...r,
      edit:
        draft[r.level] !== undefined ? draft[r.level] : r.price,
    }));
  }, [rows, draft]);

  const setLevel = (level: string, v: string) => {
    setDraft((d) => ({ ...d, [level]: v }));
  };

  const save = async (level: string, priceStr: string) => {
    const price = parseFloat(priceStr.replace(",", "."));
    if (!Number.isFinite(price) || price < 0) {
      alert("Некорректная цена");
      return;
    }
    try {
      await update.mutateAsync({ level, price });
      setDraft((d) => {
        const n = { ...d };
        delete n[level];
        return n;
      });
    } catch (e: unknown) {
      alert(e instanceof Error ? e.message : "Ошибка");
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center py-20">
        <Loader2 className="w-10 h-10 animate-spin text-purple-600" />
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6 max-w-2xl mx-auto space-y-6 pb-[max(1rem,env(safe-area-inset-bottom))]">
      <div>
        <h1
          className="text-2xl sm:text-3xl font-bold"
          style={{ color: "var(--text)" }}
        >
          Цены по уровню (вертикаль)
        </h1>
        <p className="text-sm mt-1" style={{ color: "var(--text-secondary)" }}>
          Таблица{" "}
          <code className="text-xs bg-black/5 px-1 rounded">VerticalPrice</code> в
          БД. После сохранения кэш цен в CollectionService обновляется.
        </p>
      </div>

      {error && (
        <p className="text-red-600 text-sm">{(error as Error).message}</p>
      )}

      <div className="space-y-3">
        {merged.map((r) => (
          <div
            key={r.id}
            className="flex flex-wrap items-center gap-3 rounded-xl border-2 p-4"
            style={{
              backgroundColor: "var(--surface)",
              borderColor: "var(--border)",
            }}
          >
            <span className="font-mono font-bold w-14">{r.level}</span>
            <input
              value={r.edit}
              onChange={(e) => setLevel(r.level, e.target.value)}
              className="flex-1 min-w-[120px] min-h-[44px] px-3 rounded-lg border-2 font-mono"
              style={{ borderColor: "var(--border)" }}
            />
            <button
              type="button"
              onClick={() => save(r.level, r.edit)}
              disabled={update.isPending}
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-purple-600 text-white min-h-[44px]"
            >
              {update.isPending ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Save className="w-4 h-4" />
              )}
              Сохранить
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
