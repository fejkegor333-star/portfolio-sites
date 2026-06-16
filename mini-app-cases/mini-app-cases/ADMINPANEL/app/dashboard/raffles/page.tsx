"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  useGiveaways,
  useUpdateGiveaway,
  useToggleGiveaway,
  useCreateGiveaway,
  useDeleteGiveaway,
  useManualGiveawayWinner,
} from "../../../hooks/useAdmin";
import type { AdminGiveaway, GiveawayStatus } from "../../../lib/api/admin";
import { publicApi } from "../../../lib/api/publicApi";
import { Loader2, Save, Play, Square, Plus, Trash2 } from "lucide-react";

function toLocalInput(iso: string) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function fromLocalInput(s: string) {
  const d = new Date(s);
  return Number.isNaN(d.getTime()) ? null : d.toISOString();
}

export default function RafflesPage() {
  const { data, isLoading, error, refetch } = useGiveaways();
  const updateMut = useUpdateGiveaway();
  const toggleMut = useToggleGiveaway();
  const createMut = useCreateGiveaway();
  const deleteMut = useDeleteGiveaway();
  const manualWinMut = useManualGiveawayWinner();

  const giftsQ = useQuery({
    queryKey: ["public", "gifts"],
    queryFn: publicApi.getGifts,
  });

  const [editing, setEditing] = useState<Record<string, Partial<AdminGiveaway>>>({});
  const [newGiftId, setNewGiftId] = useState("");
  const [newStart, setNewStart] = useState("");
  const [newEnd, setNewEnd] = useState("");
  const [manualWinnerUserId, setManualWinnerUserId] = useState<
    Record<string, string>
  >({});

  const list = data ?? [];
  const gifts = giftsQ.data ?? [];

  const createNew = async () => {
    if (!newGiftId) {
      alert("Выберите подарок");
      return;
    }
    try {
      await createMut.mutateAsync({
        giftId: newGiftId,
        ...(newStart
          ? { startAt: new Date(newStart).toISOString() }
          : {}),
        ...(newEnd ? { endsAt: new Date(newEnd).toISOString() } : {}),
      });
      setNewGiftId("");
      setNewStart("");
      setNewEnd("");
      refetch();
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : "Ошибка");
    }
  };

  const removeGiveaway = async (g: AdminGiveaway) => {
    if (
      !confirm(
        "Удалить розыгрыш? Разрешено только для PENDING/CANCELLED или ACTIVE без участников (см. правила бэкенда)."
      )
    )
      return;
    try {
      await deleteMut.mutateAsync(g.id);
      refetch();
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : "Ошибка");
    }
  };

  const patchEdit = (id: string, p: Partial<AdminGiveaway>) => {
    setEditing((e) => ({ ...e, [id]: { ...e[id], ...p } }));
  };

  const saveOne = async (g: AdminGiveaway) => {
    const e = editing[g.id];
    const startAt =
      e?.startAt != null
        ? fromLocalInput(String(e.startAt))
        : undefined;
    const endsAt =
      e?.endsAt != null ? fromLocalInput(String(e.endsAt)) : undefined;
    const status = e?.status;

    if (startAt === null || endsAt === null) {
      alert("Некорректные даты");
      return;
    }
    try {
      await updateMut.mutateAsync({
        id: g.id,
        data: {
          ...(startAt ? { startAt } : {}),
          ...(endsAt ? { endsAt } : {}),
          ...(status ? { status: status as GiveawayStatus } : {}),
        },
      });
      setEditing((prev) => {
        const n = { ...prev };
        delete n[g.id];
        return n;
      });
      refetch();
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : "Ошибка");
    }
  };

  const toggle = async (g: AdminGiveaway, active: boolean) => {
    try {
      await toggleMut.mutateAsync({ id: g.id, active });
      refetch();
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : "Ошибка");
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
    <div className="p-4 sm:p-6 max-w-5xl mx-auto space-y-6 pb-[max(1rem,env(safe-area-inset-bottom))]">
      <div>
        <h1
          className="text-2xl sm:text-3xl font-bold"
          style={{ color: "var(--text)" }}
        >
          Розыгрыши (Giveaway)
        </h1>
        <p className="text-sm mt-1" style={{ color: "var(--text-secondary)" }}>
          Данные из{" "}
          <code className="text-xs bg-black/5 px-1 rounded">GET /admin/giveaways</code>
          . Активность: PATCH toggle с полем{" "}
          <code className="text-xs bg-black/5 px-1 rounded">active</code> → статус
          ACTIVE / CANCELLED.
        </p>
      </div>

      {error && (
        <div className="p-4 rounded-lg border-2 border-red-300 bg-red-50 text-red-800">
          {(error as Error).message}
        </div>
      )}

      <div
        className="rounded-xl border-2 p-4 space-y-3"
        style={{
          backgroundColor: "var(--surface)",
          borderColor: "var(--border)",
        }}
      >
        <h2 className="font-semibold">Создать розыгрыш</h2>
        <p className="text-xs" style={{ color: "var(--text-secondary)" }}>
          Если даты не указаны: старт — сейчас, конец — +30 дней. Старт в
          будущем → статус PENDING.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <label className="text-sm block">
            Подарок-приз
            <select
              value={newGiftId}
              onChange={(e) => setNewGiftId(e.target.value)}
              className="mt-1 w-full min-h-[44px] px-2 rounded-lg border-2"
              style={{ borderColor: "var(--border)" }}
            >
              <option value="">— выберите —</option>
              {gifts.map((gift) => (
                <option key={gift.id} value={gift.id}>
                  {gift.name} ({gift.rarity})
                </option>
              ))}
            </select>
          </label>
          <div className="sm:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="text-xs block">
              Старт (опц.)
              <input
                type="datetime-local"
                value={newStart}
                onChange={(e) => setNewStart(e.target.value)}
                className="mt-1 w-full min-h-[44px] px-2 rounded-lg border-2"
                style={{ borderColor: "var(--border)" }}
              />
            </label>
            <label className="text-xs block">
              Конец (опц.)
              <input
                type="datetime-local"
                value={newEnd}
                onChange={(e) => setNewEnd(e.target.value)}
                className="mt-1 w-full min-h-[44px] px-2 rounded-lg border-2"
                style={{ borderColor: "var(--border)" }}
              />
            </label>
          </div>
        </div>
        <button
          type="button"
          onClick={createNew}
          disabled={createMut.isPending || giftsQ.isLoading}
          className="flex items-center justify-center gap-2 px-4 py-3 rounded-lg bg-purple-600 text-white min-h-[44px]"
        >
          {createMut.isPending ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Plus className="w-4 h-4" />
          )}
          Создать
        </button>
      </div>

      <div className="space-y-4">
        {list.length === 0 && (
          <p style={{ color: "var(--text-secondary)" }}>
            Нет розыгрышей — создайте первый формой выше.
          </p>
        )}
        {list.map((g) => {
          const e = editing[g.id] || {};
          const startVal =
            e.startAt != null
              ? String(e.startAt)
              : toLocalInput(g.startAt);
          const endVal =
            e.endsAt != null ? String(e.endsAt) : toLocalInput(g.endsAt);
          const statusVal = (e.status ?? g.status) as GiveawayStatus;
          const isActive = g.status === "ACTIVE";

          return (
            <div
              key={g.id}
              className="rounded-xl border-2 p-4 space-y-3"
              style={{
                backgroundColor: "var(--surface)",
                borderColor: "var(--border)",
              }}
            >
              <div className="flex flex-wrap justify-between gap-2">
                <div>
                  <p className="font-semibold">
                    {g.gift?.name ?? "Подарок"} ·{" "}
                    <span className="font-mono text-xs">{g.giftId}</span>
                  </p>
                  <p className="text-xs" style={{ color: "var(--text-secondary)" }}>
                    Участников: {g._count?.entries ?? "—"} · Победителей записей:{" "}
                    {g.winners?.length ?? 0}
                  </p>
                </div>
                <span
                  className={`px-2 py-1 rounded text-xs font-bold ${
                    isActive
                      ? "bg-green-100 text-green-800"
                      : g.status === "FINISHED"
                      ? "bg-gray-200 text-gray-700"
                      : "bg-amber-100 text-amber-900"
                  }`}
                >
                  {g.status}
                </span>
              </div>

              <div
                className="flex flex-wrap gap-2 items-end p-2 rounded-lg text-xs"
                style={{ backgroundColor: "var(--bg)" }}
              >
                <label className="flex flex-col gap-1 flex-1 min-w-[200px]">
                  Ручной победитель (UUID пользователя, нужен билет)
                  <input
                    value={manualWinnerUserId[g.id] ?? ""}
                    onChange={(e) =>
                      setManualWinnerUserId((m) => ({
                        ...m,
                        [g.id]: e.target.value,
                      }))
                    }
                    className="min-h-[40px] px-2 rounded border-2 font-mono text-[11px]"
                    style={{ borderColor: "var(--border)" }}
                  />
                </label>
                <button
                  type="button"
                  disabled={
                    manualWinMut.isPending || g.status === "CANCELLED"
                  }
                  onClick={async () => {
                    const uid = manualWinnerUserId[g.id]?.trim();
                    if (!uid) {
                      alert("Укажите UUID пользователя");
                      return;
                    }
                    try {
                      await manualWinMut.mutateAsync({
                        giveawayId: g.id,
                        userId: uid,
                      });
                      alert("Победитель добавлен, уведомление в бот при возможности");
                      refetch();
                    } catch (err: unknown) {
                      alert(err instanceof Error ? err.message : "Ошибка");
                    }
                  }}
                  className="px-3 py-2 rounded-lg bg-amber-600 text-white min-h-[40px] text-xs"
                >
                  Назначить
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="text-xs font-medium block">
                  Старт
                  <input
                    type="datetime-local"
                    value={startVal}
                    onChange={(ev) => patchEdit(g.id, { startAt: ev.target.value as unknown as string })}
                    className="mt-1 w-full min-h-[44px] px-2 rounded-lg border-2 text-sm"
                    style={{ borderColor: "var(--border)" }}
                  />
                </label>
                <label className="text-xs font-medium block">
                  Конец
                  <input
                    type="datetime-local"
                    value={endVal}
                    onChange={(ev) => patchEdit(g.id, { endsAt: ev.target.value as unknown as string })}
                    className="mt-1 w-full min-h-[44px] px-2 rounded-lg border-2 text-sm"
                    style={{ borderColor: "var(--border)" }}
                  />
                </label>
              </div>

              <div className="flex flex-wrap gap-2 items-center">
                <label className="text-xs font-medium flex items-center gap-2">
                  Статус
                  <select
                    value={statusVal}
                    onChange={(ev) =>
                      patchEdit(g.id, {
                        status: ev.target.value as GiveawayStatus,
                      })
                    }
                    className="min-h-[40px] px-2 rounded-lg border-2 text-sm"
                    style={{ borderColor: "var(--border)" }}
                  >
                    {(
                      ["PENDING", "ACTIVE", "FINISHED", "CANCELLED"] as const
                    ).map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </label>
                <button
                  type="button"
                  onClick={() => saveOne(g)}
                  disabled={updateMut.isPending}
                  className="flex items-center gap-2 px-4 py-2 rounded-lg bg-purple-600 text-white text-sm min-h-[40px]"
                >
                  {updateMut.isPending ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Save className="w-4 h-4" />
                  )}
                  Сохранить даты/статус
                </button>
                <button
                  type="button"
                  onClick={() => toggle(g, !isActive)}
                  disabled={toggleMut.isPending}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm min-h-[40px] ${
                    isActive
                      ? "bg-red-100 text-red-800 border-2 border-red-300"
                      : "bg-green-600 text-white"
                  }`}
                >
                  {toggleMut.isPending ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : isActive ? (
                    <>
                      <Square className="w-4 h-4" /> Деактивировать
                    </>
                  ) : (
                    <>
                      <Play className="w-4 h-4" /> Активировать
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => removeGiveaway(g)}
                  disabled={deleteMut.isPending}
                  className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm min-h-[40px] border-2 border-red-200 text-red-700"
                >
                  {deleteMut.isPending ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Trash2 className="w-4 h-4" />
                  )}
                  Удалить
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
