"use client";

import { useState, useEffect, useMemo } from "react";
import {
  useReferralSettings,
  useUpdateReferralSettings,
  useSeedReferralDefaults,
} from "../../../hooks/useAdmin";
import type { ReferralSettingRow, ReferralSettingsName, ValueType } from "../../../lib/api/admin";
import { Save, RotateCcw, Loader2, Percent } from "lucide-react";

const NAME_LABELS: Record<ReferralSettingsName, string> = {
  REFERRAL_FIRST_LEVEL: "Уровень 1 (награда с депозита приглашённого)",
  REFERRAL_SECOND_LEVEL: "Уровень 2",
  REFERRAL_FULL_COLLECTION: "Бонус за полную коллекцию реферала",
};

function num(v: string | number): number {
  const n = typeof v === "number" ? v : parseFloat(String(v).replace(",", "."));
  return Number.isFinite(n) ? n : 0;
}

type DraftRow = {
  name: ReferralSettingsName;
  type: ValueType;
  value: string;
};

function rowsFromApi(data: ReferralSettingRow[] | undefined): DraftRow[] {
  if (!data?.length) return [];
  const order: ReferralSettingsName[] = [
    "REFERRAL_FIRST_LEVEL",
    "REFERRAL_SECOND_LEVEL",
    "REFERRAL_FULL_COLLECTION",
  ];
  const byName = new Map(data.map((r) => [r.name, r] as const));
  return order
    .map((name) => {
      const r = byName.get(name);
      if (!r) return null;
      return {
        name: r.name,
        type: r.type,
        value: String(num(r.value)),
      };
    })
    .filter(Boolean) as DraftRow[];
}

export default function ReferralsPage() {
  const { data: rows, isLoading, error, refetch } = useReferralSettings();
  const updateMutation = useUpdateReferralSettings();
  const seedMutation = useSeedReferralDefaults();

  const [draft, setDraft] = useState<DraftRow[]>([]);
  const [lastSaved, setLastSaved] = useState<string | null>(null);

  useEffect(() => {
    if (rows?.length) setDraft(rowsFromApi(rows));
  }, [rows]);

  const baseline = useMemo(() => rowsFromApi(rows), [rows]);

  const updateRow = (name: ReferralSettingsName, patch: Partial<DraftRow>) => {
    setDraft((d) =>
      d.map((r) => (r.name === name ? { ...r, ...patch } : r))
    );
  };

  const handleSave = async () => {
    const updates: { name: ReferralSettingsName; type: ValueType; value: number }[] =
      [];
    for (const r of draft) {
      const value = num(r.value);
      if (value <= 0) {
        alert(`Укажите положительное значение для «${NAME_LABELS[r.name]}»`);
        return;
      }
      updates.push({ name: r.name, type: r.type, value });
    }
    try {
      await updateMutation.mutateAsync(updates);
      setLastSaved(new Date().toLocaleTimeString("ru-RU"));
      alert("Настройки сохранены");
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Неизвестная ошибка";
      alert("Ошибка при сохранении: " + msg);
    }
  };

  const handleReset = () => {
    setDraft(rowsFromApi(rows));
    setLastSaved(null);
  };

  const hasChanges =
    draft.length &&
    baseline.length &&
    JSON.stringify(draft) !== JSON.stringify(baseline);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh] px-4">
        <div className="text-center space-y-4">
          <Loader2 className="w-12 h-12 animate-spin mx-auto text-purple-600" />
          <p className="text-gray-600">Загрузка настроек...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-4 sm:p-8">
        <div className="bg-red-100 border-2 border-red-400 text-red-700 px-4 sm:px-6 py-4 rounded-xl max-w-2xl">
          <h3 className="font-bold text-lg mb-2">Ошибка загрузки</h3>
          <p>{error.message || "Не удалось загрузить настройки"}</p>
          <button
            type="button"
            onClick={() => refetch()}
            className="mt-4 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
          >
            Повторить
          </button>
        </div>
      </div>
    );
  }

  if (!draft.length) {
    return (
      <div className="p-4 sm:p-8 max-w-lg mx-auto text-center space-y-4">
        <p className="text-gray-600">
          В базе нет строк реферальных настроек. Создайте стандартные значения
          (4% / 2% / $22.50) одной кнопкой.
        </p>
        <button
          type="button"
          disabled={seedMutation.isPending}
          onClick={async () => {
            try {
              await seedMutation.mutateAsync();
              await refetch();
            } catch (e: unknown) {
              alert(e instanceof Error ? e.message : "Ошибка");
            }
          }}
          className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-purple-600 text-white font-medium min-h-[48px] disabled:opacity-50"
        >
          {seedMutation.isPending ? (
            <Loader2 className="w-5 h-5 animate-spin" />
          ) : null}
          Создать настройки по умолчанию
        </button>
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6 max-w-4xl mx-auto space-y-6 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">
            Реферальная система
          </h1>
          <p className="text-gray-600 mt-1 text-sm sm:text-base">
            Проценты или фиксированные суммы по уровням (как в бэкенде)
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          {lastSaved && (
            <span className="text-sm text-gray-500 w-full sm:w-auto">
              Сохранено в {lastSaved}
            </span>
          )}
          <button
            type="button"
            onClick={async () => {
              try {
                await seedMutation.mutateAsync();
                await refetch();
              } catch (e: unknown) {
                alert(e instanceof Error ? e.message : "Ошибка");
              }
            }}
            disabled={seedMutation.isPending}
            className="text-sm text-purple-700 underline px-2 py-2 disabled:opacity-50"
          >
            Добавить недостающие строки в БД
          </button>
          <button
            type="button"
            onClick={handleReset}
            disabled={updateMutation.isPending}
            className="flex items-center justify-center gap-2 px-4 py-2 border-2 border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 flex-1 sm:flex-none min-h-[44px]"
          >
            <RotateCcw className="w-4 h-4 shrink-0" />
            Сбросить
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={updateMutation.isPending || !hasChanges}
            className="flex items-center justify-center gap-2 px-6 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:opacity-50 min-h-[44px] flex-1 sm:flex-none"
          >
            {updateMutation.isPending ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin shrink-0" />
                Сохранение...
              </>
            ) : (
              <>
                <Save className="w-4 h-4 shrink-0" />
                Сохранить
              </>
            )}
          </button>
        </div>
      </div>

      <div className="space-y-4">
        {draft.map((row) => (
          <div
            key={row.name}
            className="bg-white border-2 border-gray-200 rounded-xl p-4 sm:p-6 shadow-sm"
          >
            <div className="flex items-start gap-3 mb-4">
              <div className="w-10 h-10 bg-purple-600 rounded-lg flex items-center justify-center shrink-0">
                <Percent className="w-5 h-5 text-white" />
              </div>
              <div className="min-w-0">
                <h3 className="font-bold text-gray-900">
                  {NAME_LABELS[row.name]}
                </h3>
                <p className="text-sm text-gray-500 mt-0.5">
                  {row.type === "PERCENTAGE"
                    ? "Доля в процентах (например 4 = 4%)"
                    : "Фиксированная сумма в валюте баланса"}
                </p>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="block">
                <span className="text-sm font-medium text-gray-700">
                  Тип начисления
                </span>
                <select
                  value={row.type}
                  onChange={(e) =>
                    updateRow(row.name, {
                      type: e.target.value as ValueType,
                    })
                  }
                  className="mt-1 w-full px-3 py-3 border-2 border-gray-300 rounded-lg focus:border-purple-500 focus:outline-none min-h-[44px]"
                >
                  <option value="PERCENTAGE">Процент</option>
                  <option value="FIXED">Фикс</option>
                </select>
              </label>
              <label className="block">
                <span className="text-sm font-medium text-gray-700">
                  Значение
                </span>
                <input
                  type="text"
                  inputMode="decimal"
                  value={row.value}
                  onChange={(e) =>
                    updateRow(row.name, { value: e.target.value })
                  }
                  className="mt-1 w-full px-3 py-3 border-2 border-gray-300 rounded-lg focus:border-purple-500 focus:outline-none font-mono min-h-[44px]"
                  placeholder="0"
                />
              </label>
            </div>
          </div>
        ))}
      </div>

      {hasChanges && (
        <div className="bg-amber-50 border-2 border-amber-200 rounded-xl p-4 text-sm text-amber-900">
          Есть несохранённые изменения. Нажмите «Сохранить», чтобы применить их
          на сервере.
        </div>
      )}
    </div>
  );
}
