"use client";

import { useState } from "react";
import {
  useHolidayPromotions,
  useCreateHolidayPromotion,
  useUpdateHolidayPromotion,
  useDeleteHolidayPromotion,
} from "../../../hooks/useAdmin";
import type { HolidayPackPromotionRow } from "../../../lib/api/admin";
import { Loader2, Plus, Trash2, Gift } from "lucide-react";

const PAID_PACKS = [
  { value: "COMMON_PACK", label: "Common ($0.7)" },
  { value: "RARE_PACK", label: "Rare ($1.4)" },
  { value: "EPIC_PACK", label: "Epic ($4)" },
  { value: "LEGENDARY_PACK", label: "Legendary ($13)" },
] as const;

export default function HolidayPacksPage() {
  const { data, isLoading, error, refetch } = useHolidayPromotions();
  const createMut = useCreateHolidayPromotion();
  const updateMut = useUpdateHolidayPromotion();
  const deleteMut = useDeleteHolidayPromotion();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [packType, setPackType] = useState<string>("COMMON_PACK");
  const [discount, setDiscount] = useState(10);
  const [startsAt, setStartsAt] = useState("");
  const [endsAt, setEndsAt] = useState("");

  const rows = data ?? [];

  const create = async () => {
    if (!title.trim()) {
      alert("Заголовок обязателен");
      return;
    }
    try {
      await createMut.mutateAsync({
        title: title.trim(),
        description: description.trim() || undefined,
        packType,
        discountPercent: discount,
        startsAt: startsAt ? new Date(startsAt).toISOString() : undefined,
        endsAt: endsAt ? new Date(endsAt).toISOString() : undefined,
        isActive: true,
      });
      setTitle("");
      setDescription("");
      setDiscount(10);
      setStartsAt("");
      setEndsAt("");
      refetch();
    } catch (e: unknown) {
      alert(e instanceof Error ? e.message : "Ошибка");
    }
  };

  const toggle = async (r: HolidayPackPromotionRow) => {
    try {
      await updateMut.mutateAsync({
        id: r.id,
        body: { isActive: !r.isActive },
      });
    } catch (e: unknown) {
      alert(e instanceof Error ? e.message : "Ошибка");
    }
  };

  const remove = async (r: HolidayPackPromotionRow) => {
    if (!confirm(`Удалить акцию «${r.title}»?`)) return;
    try {
      await deleteMut.mutateAsync(r.id);
    } catch (e: unknown) {
      alert(e instanceof Error ? e.message : "Ошибка");
    }
  };

  return (
    <div className="p-4 sm:p-6 max-w-3xl mx-auto space-y-6 pb-[max(1rem,env(safe-area-inset-bottom))]">
      <div>
        <h1
          className="text-2xl sm:text-3xl font-bold flex items-center gap-2"
          style={{ color: "var(--text)" }}
        >
          <Gift className="w-8 h-8 text-purple-600" />
          Праздничные скидки на паки
        </h1>
        <p className="text-sm mt-1" style={{ color: "var(--text-secondary)" }}>
          Скидка в процентах от базовой цены пака (как в бэкенде{" "}
          <code className="text-xs bg-black/5 px-1 rounded">Pack</code>
          ). Применяется при покупке за баланс; в каталоге паков показываются{" "}
          <code className="text-xs bg-black/5 px-1 rounded">basePrice</code> и{" "}
          <code className="text-xs bg-black/5 px-1 rounded">price</code>.
        </p>
      </div>

      {error && (
        <p className="text-red-600 text-sm">{(error as Error).message}</p>
      )}

      <div
        className="rounded-xl border-2 p-4 space-y-3"
        style={{
          backgroundColor: "var(--surface)",
          borderColor: "var(--border)",
        }}
      >
        <h2 className="font-semibold">Новая акция</h2>
        <input
          placeholder="Заголовок (виден в админке / можно вывести в UI)"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="w-full min-h-[44px] px-3 rounded-lg border-2"
          style={{ borderColor: "var(--border)" }}
        />
        <textarea
          placeholder="Описание (опционально)"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={2}
          className="w-full px-3 py-2 rounded-lg border-2 text-sm"
          style={{ borderColor: "var(--border)" }}
        />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <label className="text-sm block">
            Тип пака
            <select
              value={packType}
              onChange={(e) => setPackType(e.target.value)}
              className="mt-1 w-full min-h-[44px] px-2 rounded-lg border-2"
              style={{ borderColor: "var(--border)" }}
            >
              {PAID_PACKS.map((p) => (
                <option key={p.value} value={p.value}>
                  {p.label}
                </option>
              ))}
            </select>
          </label>
          <label className="text-sm block">
            Скидка, %
            <input
              type="number"
              min={0}
              max={100}
              value={discount}
              onChange={(e) =>
                setDiscount(parseInt(e.target.value, 10) || 0)
              }
              className="mt-1 w-full min-h-[44px] px-2 rounded-lg border-2 font-mono"
              style={{ borderColor: "var(--border)" }}
            />
          </label>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
          <label>
            Начало (опц.)
            <input
              type="datetime-local"
              value={startsAt}
              onChange={(e) => setStartsAt(e.target.value)}
              className="mt-1 w-full min-h-[44px] px-2 rounded-lg border-2"
              style={{ borderColor: "var(--border)" }}
            />
          </label>
          <label>
            Конец (опц.)
            <input
              type="datetime-local"
              value={endsAt}
              onChange={(e) => setEndsAt(e.target.value)}
              className="mt-1 w-full min-h-[44px] px-2 rounded-lg border-2"
              style={{ borderColor: "var(--border)" }}
            />
          </label>
        </div>
        <button
          type="button"
          onClick={create}
          disabled={createMut.isPending}
          className="flex items-center justify-center gap-2 px-4 py-3 rounded-lg bg-purple-600 text-white w-full sm:w-auto min-h-[44px]"
        >
          {createMut.isPending ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Plus className="w-4 h-4" />
          )}
          Создать
        </button>
      </div>

      {isLoading ? (
        <Loader2 className="w-8 h-8 animate-spin mx-auto text-purple-600" />
      ) : rows.length === 0 ? (
        <p style={{ color: "var(--text-secondary)" }}>Акций пока нет</p>
      ) : (
        <ul className="space-y-3">
          {rows.map((r) => (
            <li
              key={r.id}
              className="rounded-xl border-2 p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
              style={{
                backgroundColor: "var(--surface)",
                borderColor: "var(--border)",
              }}
            >
              <div>
                <p className="font-semibold">{r.title}</p>
                {r.description && (
                  <p className="text-sm mt-1" style={{ color: "var(--text-secondary)" }}>
                    {r.description}
                  </p>
                )}
                <p className="text-sm font-mono mt-2">
                  {r.packType} · −{r.discountPercent}%
                </p>
                <p className="text-xs mt-1" style={{ color: "var(--text-secondary)" }}>
                  {r.startsAt
                    ? new Date(r.startsAt).toLocaleString("ru-RU")
                    : "без даты начала"}{" "}
                  —{" "}
                  {r.endsAt
                    ? new Date(r.endsAt).toLocaleString("ru-RU")
                    : "без даты конца"}
                </p>
                <p className="text-xs mt-1">
                  {r.isActive ? (
                    <span className="text-green-700 font-medium">Активна</span>
                  ) : (
                    <span className="text-gray-500">Выключена</span>
                  )}
                </p>
              </div>
              <div className="flex gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => toggle(r)}
                  className="px-3 py-2 rounded-lg border-2 text-sm min-h-[44px]"
                  style={{ borderColor: "var(--border)" }}
                >
                  {r.isActive ? "Выкл" : "Вкл"}
                </button>
                <button
                  type="button"
                  onClick={() => remove(r)}
                  className="px-3 py-2 rounded-lg border-2 border-red-200 text-red-700 text-sm min-h-[44px] flex items-center gap-1"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
