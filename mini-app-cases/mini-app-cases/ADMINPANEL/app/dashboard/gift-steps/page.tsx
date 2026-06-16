"use client";

import { useEffect, useState } from "react";
import { Save, Loader2 } from "lucide-react";
import {
  useGiveawaySteps,
  useUpdateGiveawaySteps,
} from "../../../hooks/useAdmin";

export default function GiftStepsPage() {
  const { data, isLoading, error } = useGiveawaySteps();
  const update = useUpdateGiveawaySteps();
  const [steps, setSteps] = useState(30);
  const [savedAt, setSavedAt] = useState<string | null>(null);

  useEffect(() => {
    if (data && typeof data.steps === "number") setSteps(data.steps);
  }, [data]);

  const handleSave = async () => {
    if (steps < 1 || steps > 500) {
      alert("Укажите число от 1 до 500");
      return;
    }
    try {
      await update.mutateAsync(steps);
      setSavedAt(new Date().toLocaleTimeString("ru-RU"));
    } catch (e: unknown) {
      alert(e instanceof Error ? e.message : "Ошибка сохранения");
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
    <div className="p-4 sm:p-6 max-w-lg mx-auto space-y-6 pb-[max(1rem,env(safe-area-inset-bottom))]">
      <div>
        <h1
          className="text-2xl sm:text-3xl font-bold"
          style={{ color: "var(--text)" }}
        >
          Шаги розыгрыша
        </h1>
        <p className="text-sm mt-1" style={{ color: "var(--text-secondary)" }}>
          В бэкенде хранится одно число{" "}
          <code className="text-xs bg-black/5 px-1 rounded">steps</code> в
          SystemSettings (GIVEAWAY_STEPS) — сколько заданий в цикле розыгрыша.
        </p>
      </div>

      {error && (
        <div className="p-4 rounded-lg border-2 border-red-300 bg-red-50 text-red-800 text-sm">
          {(error as Error).message}
        </div>
      )}

      <label className="block">
        <span className="font-medium text-sm">Количество шагов</span>
        <input
          type="number"
          min={1}
          max={500}
          value={steps}
          onChange={(e) => setSteps(parseInt(e.target.value, 10) || 1)}
          className="mt-2 w-full min-h-[48px] px-4 rounded-xl border-2 text-lg font-mono"
          style={{
            borderColor: "var(--border)",
            backgroundColor: "var(--surface)",
            color: "var(--text)",
          }}
        />
      </label>

      <button
        type="button"
        onClick={handleSave}
        disabled={update.isPending}
        className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-purple-600 text-white font-semibold min-h-[48px]"
      >
        {update.isPending ? (
          <Loader2 className="w-5 h-5 animate-spin" />
        ) : (
          <Save className="w-5 h-5" />
        )}
        Сохранить на сервер
      </button>

      {savedAt && (
        <p className="text-sm text-center" style={{ color: "var(--text-secondary)" }}>
          Последнее сохранение: {savedAt}
        </p>
      )}
    </div>
  );
}
