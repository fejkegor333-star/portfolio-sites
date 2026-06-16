"use client";

import { useEffect, useState } from "react";
import {
  useAdminOverview,
  useWinners,
  useStatsDisplay,
  useUpdateStatsDisplay,
} from "../../../hooks/useAdmin";
import { Loader2 } from "lucide-react";

function applyDelta(base: number, deltas: Record<string, number> | undefined, key: string) {
  const d = deltas?.[key] ?? 0;
  return base + d;
}

export default function AnalyticsPage() {
  const ov = useAdminOverview();
  const win = useWinners();
  const statsQ = useStatsDisplay();
  const updStats = useUpdateStatsDisplay();
  const [jsonInput, setJsonInput] = useState("{}");

  useEffect(() => {
    if (statsQ.data?.value) {
      try {
        const o: Record<string, unknown> = {};
        for (const [k, v] of Object.entries(statsQ.data.value)) {
          const n = typeof v === "number" ? v : Number(v);
          if (Number.isFinite(n)) o[k] = n;
        }
        setJsonInput(JSON.stringify(o, null, 2));
      } catch {
        setJsonInput("{}");
      }
    }
  }, [statsQ.data]);

  if (ov.isLoading) {
    return (
      <div className="flex justify-center py-20">
        <Loader2 className="w-10 h-10 animate-spin text-purple-600" />
      </div>
    );
  }

  const o = ov.data;
  const deltas = o?.displayDeltas ?? {};

  const saveDeltas = async () => {
    try {
      const parsed = JSON.parse(jsonInput) as Record<string, unknown>;
      const out: Record<string, number> = {};
      for (const [k, v] of Object.entries(parsed)) {
        const n = typeof v === "number" ? v : Number(v);
        if (Number.isFinite(n)) out[k] = n;
      }
      await updStats.mutateAsync(out);
      ov.refetch();
      alert("Сохранено");
    } catch (e: unknown) {
      alert(e instanceof Error ? e.message : "Некорректный JSON");
    }
  };

  const metricRows: [string, string, string][] = o
    ? [
        [
          "Пользователи",
          String(o.userCount),
          String(applyDelta(o.userCount, deltas, "userCount")),
        ],
        [
          "Забанено",
          String(o.bannedCount),
          String(applyDelta(o.bannedCount, deltas, "bannedCount")),
        ],
        [
          "Подарков (типы)",
          String(o.giftCount),
          String(applyDelta(o.giftCount, deltas, "giftCount")),
        ],
        [
          "Предметов в инвентарях",
          String(o.itemCount),
          String(applyDelta(o.itemCount, deltas, "itemCount")),
        ],
        [
          "Активных розыгрышей",
          String(o.activeGiveaways),
          String(applyDelta(o.activeGiveaways, deltas, "activeGiveaways")),
        ],
        [
          "Выводов в работе",
          String(o.pendingPayouts),
          String(applyDelta(o.pendingPayouts, deltas, "pendingPayouts")),
        ],
        [
          "Успешных платежей (сумма)",
          parseFloat(o.completedPaymentsTotal || "0").toFixed(2),
          parseFloat(
            String(
              applyDelta(
                parseFloat(o.completedPaymentsTotal || "0"),
                deltas,
                "completedPaymentsTotal"
              )
            )
          ).toFixed(2),
        ],
        [
          "Успешных платежей (шт.)",
          String(o.completedPaymentsCount),
          String(
            applyDelta(o.completedPaymentsCount, deltas, "completedPaymentsCount")
          ),
        ],
      ]
    : [];

  return (
    <div className="p-4 sm:p-6 max-w-5xl mx-auto space-y-8 pb-[max(1rem,env(safe-area-inset-bottom))]">
      <div>
        <h1
          className="text-2xl sm:text-3xl font-bold"
          style={{ color: "var(--text)" }}
        >
          Аналитика
        </h1>
        <p className="text-sm mt-1" style={{ color: "var(--text-secondary)" }}>
          Сводка, динамика по дням (14 дн.), дельты для отображения и победители.
        </p>
      </div>

      {ov.error && (
        <p className="text-red-600 text-sm">{(ov.error as Error).message}</p>
      )}

      {o && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {metricRows.map(([k, raw, adj]) => (
            <div
              key={k}
              className="rounded-xl border-2 p-4"
              style={{
                backgroundColor: "var(--surface)",
                borderColor: "var(--border)",
              }}
            >
              <p className="text-xs" style={{ color: "var(--text-secondary)" }}>
                {k}
              </p>
              <p className="text-2xl font-black tabular-nums mt-1">{adj}</p>
              {raw !== adj && (
                <p className="text-[10px] mt-1" style={{ color: "var(--text-secondary)" }}>
                  факт: {raw}
                </p>
              )}
            </div>
          ))}
        </div>
      )}

      {o?.daily && o.daily.length > 0 && (
        <section>
          <h2 className="text-lg font-semibold mb-3" style={{ color: "var(--text)" }}>
            Динамика по дням (UTC, 14 дн.)
          </h2>
          <div
            className="rounded-xl border-2 overflow-x-auto"
            style={{
              backgroundColor: "var(--surface)",
              borderColor: "var(--border)",
            }}
          >
            <table className="w-full text-xs sm:text-sm">
              <thead style={{ backgroundColor: "var(--bg)" }}>
                <tr>
                  <th className="text-left p-2">Дата</th>
                  <th className="text-right p-2">Новые юзеры</th>
                  <th className="text-right p-2">Депозиты USD</th>
                  <th className="text-right p-2">Выводы USD</th>
                </tr>
              </thead>
              <tbody>
                {o.daily.map((row) => (
                  <tr
                    key={row.date}
                    className="border-t"
                    style={{ borderColor: "var(--border)" }}
                  >
                    <td className="p-2 font-mono">{row.date}</td>
                    <td className="p-2 text-right tabular-nums">{row.newUsers}</td>
                    <td className="p-2 text-right font-mono tabular-nums">
                      {parseFloat(row.depositsUsd || "0").toFixed(2)}
                    </td>
                    <td className="p-2 text-right font-mono tabular-nums">
                      {parseFloat(row.withdrawalsUsd || "0").toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      <section
        className="rounded-xl border-2 p-4 space-y-2"
        style={{ borderColor: "var(--border)", backgroundColor: "var(--surface)" }}
      >
        <h2 className="text-lg font-semibold" style={{ color: "var(--text)" }}>
          Дельты отображения (накрутка карточек)
        </h2>
        <p className="text-xs" style={{ color: "var(--text-secondary)" }}>
          JSON: ключи вроде userCount, completedPaymentsTotal — числа прибавляются к факту на этой
          странице. Пример:{" "}
          <code className="bg-black/5 px-1">{`{"userCount":100}`}</code>
        </p>
        {statsQ.isLoading ? (
          <Loader2 className="w-6 h-6 animate-spin text-purple-600" />
        ) : (
          <textarea
            value={jsonInput}
            onChange={(e) => setJsonInput(e.target.value)}
            rows={8}
            className="w-full font-mono text-xs p-3 rounded-lg border-2"
            style={{ borderColor: "var(--border)" }}
          />
        )}
        <button
          type="button"
          onClick={saveDeltas}
          disabled={updStats.isPending}
          className="px-4 py-2 rounded-lg bg-purple-600 text-white text-sm min-h-[44px]"
        >
          {updStats.isPending ? "Сохранение…" : "Сохранить дельты"}
        </button>
      </section>

      <section>
        <h2 className="text-lg font-semibold mb-3" style={{ color: "var(--text)" }}>
          Победители (isFinished = false)
        </h2>
        {win.isLoading ? (
          <Loader2 className="w-6 h-6 animate-spin text-purple-600" />
        ) : win.error ? (
          <p className="text-red-600 text-sm">{(win.error as Error).message}</p>
        ) : (
          <div
            className="rounded-xl border-2 overflow-hidden"
            style={{
              backgroundColor: "var(--surface)",
              borderColor: "var(--border)",
            }}
          >
            <div className="overflow-x-auto max-h-[420px] overflow-y-auto">
              <table className="w-full text-sm">
                <thead
                  className="sticky top-0 z-10"
                  style={{ backgroundColor: "var(--bg)" }}
                >
                  <tr>
                    <th className="text-left p-2">Telegram</th>
                    <th className="text-left p-2">Выбор</th>
                    <th className="text-left p-2">Подарок</th>
                    <th className="text-left p-2">Создан</th>
                  </tr>
                </thead>
                <tbody>
                  {(win.data ?? []).length === 0 ? (
                    <tr>
                      <td colSpan={4} className="p-4 text-center text-gray-500">
                        Нет записей
                      </td>
                    </tr>
                  ) : (
                    (win.data ?? []).map((w) => (
                      <tr
                        key={w.id}
                        className="border-t"
                        style={{ borderColor: "var(--border)" }}
                      >
                        <td className="p-2 font-mono text-xs">
                          {w.user?.telegramId}
                        </td>
                        <td className="p-2">{w.choice}</td>
                        <td className="p-2">
                          {w.giveaway?.gift?.name ?? w.giveawayId}
                        </td>
                        <td className="p-2 whitespace-nowrap text-xs">
                          {new Date(w.createdAt).toLocaleString("ru-RU")}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
