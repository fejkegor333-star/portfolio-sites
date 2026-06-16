"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  useArchiveAllUsersItems,
  useResetAllBalances,
  useGiveawaySteps,
  useUpdateGiveawaySteps,
  useCollectionVisible,
  useToggleCollectionVisible,
  useTriggerDatabaseBackup,
  useCreateManualUser,
  useAddToAllBalances,
  useMassGrantPack,
} from "../../../hooks/useAdmin";
import { Loader2, AlertTriangle } from "lucide-react";

export default function SettingsPage() {
  const arch = useArchiveAllUsersItems();
  const resetBal = useResetAllBalances();
  const stepsQ = useGiveawaySteps();
  const updSteps = useUpdateGiveawaySteps();
  const visQ = useCollectionVisible();
  const toggleVis = useToggleCollectionVisible();
  const backupMut = useTriggerDatabaseBackup();
  const manualUser = useCreateManualUser();
  const addAllBal = useAddToAllBalances();
  const massPack = useMassGrantPack();

  const [steps, setSteps] = useState(30);
  const [muTg, setMuTg] = useState("");
  const [muUser, setMuUser] = useState("");
  const [muRef, setMuRef] = useState("");
  const [deltaAll, setDeltaAll] = useState("");
  const [packType, setPackType] = useState("COMMON_PACK");
  const [packCount, setPackCount] = useState("1");

  useEffect(() => {
    if (stepsQ.data?.steps != null) setSteps(stepsQ.data.steps);
  }, [stepsQ.data]);

  const runArchiveAll = async () => {
    if (
      !confirm(
        "Архивировать предметы ВСЕХ пользователей в историю и очистить инвентари?"
      )
    )
      return;
    try {
      const r = await arch.mutateAsync();
      alert(r.message);
    } catch (e: unknown) {
      alert(e instanceof Error ? e.message : "Ошибка");
    }
  };

  const runResetBalances = async () => {
    if (
      !confirm(
        "ОБНУЛИТЬ баланс у всех пользователей? Это нельзя отменить автоматически."
      )
    )
      return;
    try {
      const r = await resetBal.mutateAsync();
      alert(r.message);
    } catch (e: unknown) {
      alert(e instanceof Error ? e.message : "Ошибка");
    }
  };

  const saveSteps = async () => {
    try {
      await updSteps.mutateAsync(steps);
    } catch (e: unknown) {
      alert(e instanceof Error ? e.message : "Ошибка");
    }
  };

  const flipVis = async () => {
    const v = !(visQ.data?.isVisible ?? true);
    try {
      await toggleVis.mutateAsync(v);
    } catch (e: unknown) {
      alert(e instanceof Error ? e.message : "Ошибка");
    }
  };

  const runBackup = async () => {
    if (
      !confirm(
        "Создать дамп БД (pg_dump) и отправить .sql в Telegram админам? На сервере должны быть pg_dump и запущен бот."
      )
    )
      return;
    try {
      const r = await backupMut.mutateAsync();
      alert(
        `Готово: ${r.fileName} (${(r.bytes / 1024 / 1024).toFixed(2)} МБ). Отправлено: ${r.recipients.sent}, ошибок: ${r.recipients.failed}`
      );
    } catch (e: unknown) {
      alert(e instanceof Error ? e.message : "Ошибка бэкапа");
    }
  };

  return (
    <div className="p-4 sm:p-6 max-w-2xl mx-auto space-y-8 pb-[max(1rem,env(safe-area-inset-bottom))]">
      <div>
        <h1
          className="text-2xl sm:text-3xl font-bold"
          style={{ color: "var(--text)" }}
        >
          Настройки и рискованные действия
        </h1>
        <p className="text-sm mt-1" style={{ color: "var(--text-secondary)" }}>
          Всё ниже — реальные вызовы admin API.
        </p>
      </div>

      <section
        className="rounded-xl border-2 p-5 space-y-3"
        style={{ borderColor: "var(--border)", backgroundColor: "var(--surface)" }}
      >
        <h2 className="font-semibold">Быстрые ссылки</h2>
        <div className="flex flex-col gap-2 text-sm">
          <Link href="/dashboard/referrals" className="text-purple-600 underline">
            Реферальные проценты
          </Link>
          <Link href="/dashboard/gift-steps" className="text-purple-600 underline">
            Шаги розыгрыша (отдельная страница)
          </Link>
          <Link href="/dashboard/levels" className="text-purple-600 underline">
            Цены уровней коллекции (вертикаль)
          </Link>
        </div>
      </section>

      <section
        className="rounded-xl border-2 p-5 space-y-4"
        style={{ borderColor: "var(--border)", backgroundColor: "var(--surface)" }}
      >
        <h2 className="font-semibold">Коллекция и розыгрыш</h2>
        <div className="flex flex-wrap gap-3 items-end">
          <label className="flex flex-col gap-1 text-sm">
            <span>Шаги розыгрыша</span>
            <input
              type="number"
              min={1}
              max={500}
              value={steps}
              onChange={(e) => setSteps(parseInt(e.target.value, 10) || 1)}
              className="min-h-[44px] px-3 rounded-lg border-2 font-mono w-32"
              style={{ borderColor: "var(--border)" }}
            />
          </label>
          <button
            type="button"
            onClick={saveSteps}
            disabled={updSteps.isPending || stepsQ.isLoading}
            className="min-h-[44px] px-4 rounded-lg bg-purple-600 text-white"
          >
            {updSteps.isPending ? (
              <Loader2 className="w-4 h-4 animate-spin inline" />
            ) : (
              "Сохранить"
            )}
          </button>
          <button
            type="button"
            onClick={flipVis}
            disabled={toggleVis.isPending || visQ.isLoading}
            className="min-h-[44px] px-4 rounded-lg border-2"
            style={{ borderColor: "var(--border)" }}
          >
            Коллекция: {visQ.data?.isVisible ? "видна" : "скрыта"} — переключить
          </button>
        </div>
      </section>

      <section
        className="rounded-xl border-2 p-5 space-y-4"
        style={{ borderColor: "var(--border)", backgroundColor: "var(--surface)" }}
      >
        <h2 className="font-semibold">Пользователи и паки (массово)</h2>
        <div className="space-y-2 text-sm">
          <p className="font-medium">Создать пользователя вручную</p>
          <input
            value={muTg}
            onChange={(e) => setMuTg(e.target.value)}
            placeholder="Telegram ID (цифры)"
            className="w-full min-h-[44px] px-3 rounded-lg border-2 font-mono"
            style={{ borderColor: "var(--border)" }}
          />
          <input
            value={muUser}
            onChange={(e) => setMuUser(e.target.value)}
            placeholder="username без @ (необяз.)"
            className="w-full min-h-[44px] px-3 rounded-lg border-2"
            style={{ borderColor: "var(--border)" }}
          />
          <input
            value={muRef}
            onChange={(e) => setMuRef(e.target.value)}
            placeholder="UUID реферера (необяз.)"
            className="w-full min-h-[44px] px-3 rounded-lg border-2 font-mono text-xs"
            style={{ borderColor: "var(--border)" }}
          />
          <button
            type="button"
            disabled={manualUser.isPending}
            onClick={async () => {
              try {
                const r = await manualUser.mutateAsync({
                  telegramId: muTg.trim(),
                  username: muUser.trim() || null,
                  referredBy: muRef.trim() || null,
                });
                alert(`Создан: ${r.user.telegramId}`);
                setMuTg("");
                setMuUser("");
                setMuRef("");
              } catch (e: unknown) {
                alert(e instanceof Error ? e.message : "Ошибка");
              }
            }}
            className="w-full py-2 rounded-lg bg-slate-700 text-white min-h-[44px]"
          >
            {manualUser.isPending ? <Loader2 className="w-4 h-4 animate-spin mx-auto" /> : "Создать"}
          </button>
        </div>
        <div className="space-y-2 text-sm border-t pt-4" style={{ borderColor: "var(--border)" }}>
          <p className="font-medium">Добавить сумму всем балансам</p>
          <input
            value={deltaAll}
            onChange={(e) => setDeltaAll(e.target.value)}
            placeholder="число USD (можно отрицательное)"
            className="w-full min-h-[44px] px-3 rounded-lg border-2 font-mono"
            style={{ borderColor: "var(--border)" }}
          />
          <button
            type="button"
            disabled={addAllBal.isPending}
            onClick={async () => {
              const v = parseFloat(deltaAll.replace(",", "."));
              if (!Number.isFinite(v) || v === 0) {
                alert("Введите число ≠ 0");
                return;
              }
              if (!confirm(`Изменить баланс каждого пользователя на ${v}?`)) return;
              try {
                const r = await addAllBal.mutateAsync(v);
                alert(`Обновлено пользователей: ${r.affectedUsers}`);
                setDeltaAll("");
              } catch (e: unknown) {
                alert(e instanceof Error ? e.message : "Ошибка");
              }
            }}
            className="w-full py-2 rounded-lg border-2 min-h-[44px]"
            style={{ borderColor: "var(--border)" }}
          >
            {addAllBal.isPending ? <Loader2 className="w-4 h-4 animate-spin mx-auto" /> : "Применить ко всем"}
          </button>
        </div>
        <div className="space-y-2 text-sm border-t pt-4" style={{ borderColor: "var(--border)" }}>
          <p className="font-medium">Выдать всем «открытия» платного пака</p>
          <select
            value={packType}
            onChange={(e) => setPackType(e.target.value)}
            className="w-full min-h-[44px] px-2 rounded-lg border-2"
            style={{ borderColor: "var(--border)" }}
          >
            <option value="COMMON_PACK">COMMON_PACK</option>
            <option value="RARE_PACK">RARE_PACK</option>
            <option value="EPIC_PACK">EPIC_PACK</option>
            <option value="LEGENDARY_PACK">LEGENDARY_PACK</option>
          </select>
          <input
            value={packCount}
            onChange={(e) => setPackCount(e.target.value)}
            type="number"
            min={1}
            className="w-full min-h-[44px] px-3 rounded-lg border-2"
            style={{ borderColor: "var(--border)" }}
          />
          <button
            type="button"
            disabled={massPack.isPending}
            onClick={async () => {
              const c = parseInt(packCount, 10);
              if (!Number.isFinite(c) || c < 1) {
                alert("Количество ≥ 1");
                return;
              }
              if (!confirm(`Выдать всем ${c}× ${packType}?`)) return;
              try {
                const r = await massPack.mutateAsync({
                  packType,
                  count: c,
                });
                alert(`Пользователей: ${r.affectedUsers}`);
              } catch (e: unknown) {
                alert(e instanceof Error ? e.message : "Ошибка");
              }
            }}
            className="w-full py-2 rounded-lg bg-indigo-700 text-white min-h-[44px]"
          >
            {massPack.isPending ? <Loader2 className="w-4 h-4 animate-spin mx-auto" /> : "Выдать всем"}
          </button>
        </div>
      </section>

      <section
        className="rounded-xl border-2 p-5 space-y-3"
        style={{ borderColor: "var(--border)", backgroundColor: "var(--surface)" }}
      >
        <h2 className="font-semibold">Бэкап базы</h2>
        <p className="text-sm" style={{ color: "var(--text-secondary)" }}>
          Ручной дамп через <code className="text-xs">pg_dump</code>: файл приходит в Telegram
          (ADMIN_IDS или BACKUP_TELEGRAM_CHAT_IDS). Ежедневно в 04:00 UTC — переменная{" "}
          <code className="text-xs">ENABLE_DAILY_DB_BACKUP=true</code> на бэкенде.
        </p>
        <button
          type="button"
          onClick={runBackup}
          disabled={backupMut.isPending}
          className="w-full py-3 rounded-lg bg-slate-800 text-white font-medium min-h-[48px] flex items-center justify-center gap-2"
        >
          {backupMut.isPending ? (
            <Loader2 className="w-5 h-5 animate-spin" />
          ) : (
            "Сделать бэкап и отправить в Telegram"
          )}
        </button>
      </section>

      <section className="rounded-xl border-2 border-red-300 bg-red-50 p-5 space-y-4">
        <div className="flex items-start gap-2 text-red-900">
          <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
          <div>
            <h2 className="font-bold">Опасная зона</h2>
            <p className="text-sm mt-1">
              Действия затрагивают всех пользователей. Используйте только осознанно.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={runArchiveAll}
          disabled={arch.isPending}
          className="w-full py-3 rounded-lg bg-amber-600 text-white font-semibold min-h-[48px]"
        >
          {arch.isPending ? (
            <Loader2 className="w-5 h-5 animate-spin mx-auto" />
          ) : (
            "Архивировать предметы всех пользователей"
          )}
        </button>
        <button
          type="button"
          onClick={runResetBalances}
          disabled={resetBal.isPending}
          className="w-full py-3 rounded-lg bg-red-700 text-white font-semibold min-h-[48px]"
        >
          {resetBal.isPending ? (
            <Loader2 className="w-5 h-5 animate-spin mx-auto" />
          ) : (
            "Обнулить балансы всех пользователей"
          )}
        </button>
      </section>
    </div>
  );
}
