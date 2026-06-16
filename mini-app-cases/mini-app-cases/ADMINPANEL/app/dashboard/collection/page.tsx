"use client";

import { useState } from "react";
import { Loader2, Eye, EyeOff } from "lucide-react";
import {
  useCollectionVisible,
  useToggleCollectionVisible,
  useCollectionSeason,
  useResetCollectionUser,
  useResetAllCollectionGrid,
} from "../../../hooks/useAdmin";

export default function CollectionPage() {
  const visQ = useCollectionVisible();
  const toggle = useToggleCollectionVisible();
  const seasonQ = useCollectionSeason();
  const resetUserMut = useResetCollectionUser();
  const resetAllMut = useResetAllCollectionGrid();
  const [resetUserId, setResetUserId] = useState("");

  const visible = visQ.data?.isVisible ?? true;

  const onToggle = async () => {
    try {
      await toggle.mutateAsync(!visible);
    } catch (e: unknown) {
      alert(e instanceof Error ? e.message : "Ошибка");
    }
  };

  return (
    <div className="p-4 sm:p-6 max-w-2xl mx-auto space-y-6 pb-[max(1rem,env(safe-area-inset-bottom))]">
      <div>
        <h1
          className="text-2xl sm:text-3xl font-bold"
          style={{ color: "var(--text)" }}
        >
          Коллекция
        </h1>
        <p className="text-sm mt-1" style={{ color: "var(--text-secondary)" }}>
          Видимость коллекции, сезон из БД, ручной сброс крафта и клеймов (по
          пользователю или глобально).
        </p>
      </div>

      <div
        className="rounded-xl border-2 p-5 space-y-4"
        style={{
          backgroundColor: "var(--surface)",
          borderColor: "var(--border)",
        }}
      >
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div>
            <p className="font-semibold">Коллекция видна пользователям</p>
            <p className="text-xs mt-1" style={{ color: "var(--text-secondary)" }}>
              PATCH /admin/collection-visible
            </p>
          </div>
          <button
            type="button"
            onClick={onToggle}
            disabled={visQ.isLoading || toggle.isPending}
            className={`flex items-center gap-2 px-4 py-3 rounded-xl font-medium min-h-[48px] ${
              visible ? "bg-emerald-600 text-white" : "bg-gray-500 text-white"
            }`}
          >
            {toggle.isPending || visQ.isLoading ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : visible ? (
              <>
                <Eye className="w-5 h-5" /> Включено
              </>
            ) : (
              <>
                <EyeOff className="w-5 h-5" /> Скрыто
              </>
            )}
          </button>
        </div>
        <p className="text-sm" style={{ color: "var(--text-secondary)" }}>
          При выключенной коллекции пользователи получают 403 на эндпоинты
          коллекции.
        </p>
      </div>

      <div
        className="rounded-xl border-2 p-5 space-y-4"
        style={{
          backgroundColor: "var(--surface)",
          borderColor: "var(--border)",
        }}
      >
        <h2 className="font-semibold">Сброс прогресса коллекции</h2>
        <p className="text-sm" style={{ color: "var(--text-secondary)" }}>
          Удаляются все записи{" "}
          <span className="font-mono text-xs">CraftItem</span> и{" "}
          <span className="font-mono text-xs">CollectionPrizeClaim</span>{" "}
          (крафт-сетка и клеймы наград по линиям).
        </p>
        <label className="block text-sm space-y-1">
          <span>UUID пользователя</span>
          <input
            value={resetUserId}
            onChange={(e) => setResetUserId(e.target.value.trim())}
            placeholder="xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"
            className="w-full min-h-[44px] px-3 rounded-lg border-2 font-mono text-xs"
            style={{ borderColor: "var(--border)" }}
          />
        </label>
        <button
          type="button"
          disabled={resetUserMut.isPending}
          onClick={async () => {
            if (!resetUserId) {
              alert("Введите UUID пользователя");
              return;
            }
            if (
              !confirm(
                "Сбросить крафт и клеймы коллекции для этого пользователя?"
              )
            )
              return;
            try {
              const r = await resetUserMut.mutateAsync(resetUserId);
              alert(
                `Готово. Удалено: крафт ${r.deletedCraftItems}, клеймы ${r.deletedPrizeClaims}`
              );
            } catch (e: unknown) {
              alert(e instanceof Error ? e.message : "Ошибка");
            }
          }}
          className="w-full sm:w-auto px-4 py-3 rounded-xl bg-amber-600 text-white font-medium min-h-[48px]"
        >
          {resetUserMut.isPending ? (
            <Loader2 className="w-5 h-5 animate-spin inline" />
          ) : (
            "Сбросить по пользователю"
          )}
        </button>
        <hr style={{ borderColor: "var(--border)" }} />
        <p className="text-xs font-semibold text-red-800">
          Глобальный сброс затрагивает всех пользователей. Используйте только
          осознанно.
        </p>
        <button
          type="button"
          disabled={resetAllMut.isPending}
          onClick={async () => {
            if (
              !confirm(
                "Удалить ВСЕ CraftItem и CollectionPrizeClaim у всех пользователей?"
              )
            )
              return;
            if (!confirm("Подтвердите ещё раз: действие необратимо.")) return;
            try {
              const r = await resetAllMut.mutateAsync();
              alert(
                `Готово. Удалено: крафт ${r.deletedCraftItems}, клеймы ${r.deletedPrizeClaims}`
              );
            } catch (e: unknown) {
              alert(e instanceof Error ? e.message : "Ошибка");
            }
          }}
          className="w-full sm:w-auto px-4 py-3 rounded-xl border-2 border-red-600 text-red-800 font-medium min-h-[48px]"
        >
          {resetAllMut.isPending ? (
            <Loader2 className="w-5 h-5 animate-spin inline" />
          ) : (
            "Глобальный сброс крафта и клеймов"
          )}
        </button>
      </div>

      <div
        className="rounded-xl border-2 p-5 space-y-3"
        style={{
          backgroundColor: "var(--surface)",
          borderColor: "var(--border)",
        }}
      >
        <h2 className="font-semibold">Сезон (read-only)</h2>
        {seasonQ.isLoading ? (
          <Loader2 className="w-6 h-6 animate-spin text-purple-600" />
        ) : seasonQ.error ? (
          <p className="text-red-600 text-sm">
            {(seasonQ.error as Error).message}
          </p>
        ) : (
          <dl className="text-sm space-y-2 font-mono">
            <div className="flex justify-between gap-2">
              <dt style={{ color: "var(--text-secondary)" }}>seasonId (UTC)</dt>
              <dd>{seasonQ.data?.seasonId}</dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt style={{ color: "var(--text-secondary)" }}>lastResetAt</dt>
              <dd className="text-right break-all">
                {seasonQ.data?.lastResetAt ?? "—"}
              </dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt style={{ color: "var(--text-secondary)" }}>
                nextCraftTableResetAt
              </dt>
              <dd className="text-right text-xs break-all">
                {seasonQ.data?.nextCraftTableResetAt}
              </dd>
            </div>
          </dl>
        )}
        <p className="text-xs" style={{ color: "var(--text-secondary)" }}>
          Плановый сброс крафта по расписанию выполняет cron; ручной сброс см.
          блок выше.
        </p>
      </div>
    </div>
  );
}
