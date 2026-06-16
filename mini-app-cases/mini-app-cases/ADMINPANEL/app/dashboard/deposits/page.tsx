"use client";

import { useMemo, useState } from "react";
import { useAdminDeposits } from "../../../hooks/useAdmin";
import { PageExportButtons } from "../../../components/PageExportButtons";
import {
  useClientTableSort,
  applySort,
  SortTh,
} from "../../../lib/tableSort";
import { Loader2, ChevronLeft, ChevronRight } from "lucide-react";

const PAGE = 50;

type DepKey = "createdAt" | "user" | "amount" | "provider" | "status";

export default function DepositsPage() {
  const [page, setPage] = useState(0);
  const [status, setStatus] = useState("");
  const [userId, setUserId] = useState("");
  const skip = page * PAGE;
  const { data, isLoading, error, isFetching } = useAdminDeposits(
    PAGE,
    skip,
    status || undefined,
    userId.trim() || undefined
  );
  const { sortKey, dir, toggle } = useClientTableSort<DepKey>();

  const list = data?.deposits ?? [];
  const total = data?.total ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / PAGE));

  const sorted = useMemo(
    () =>
      applySort(list, sortKey, dir, (d, k) => {
        if (k === "createdAt") return new Date(d.createdAt).getTime();
        if (k === "user") return d.user?.telegramId ?? "";
        if (k === "amount") {
          const n = parseFloat(d.amount);
          return Number.isFinite(n) ? n : 0;
        }
        if (k === "provider") return d.provider;
        if (k === "status") return d.status;
        return "";
      }),
    [list, sortKey, dir]
  );

  const exportRows = useMemo(() => {
    const rows: (string | number)[][] = [
      [
        "id",
        "userId",
        "telegramId",
        "username",
        "amount",
        "provider",
        "status",
        "createdAt",
      ],
    ];
    for (const d of list) {
      rows.push([
        d.id,
        d.userId,
        d.user?.telegramId ?? "",
        d.user?.username ?? "",
        d.amount,
        d.provider,
        d.status,
        d.createdAt,
      ]);
    }
    return rows;
  }, [list]);

  return (
    <div className="p-4 sm:p-6 max-w-6xl mx-auto space-y-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1
            className="text-2xl sm:text-3xl font-bold"
            style={{ color: "var(--text)" }}
          >
            Депозиты
          </h1>
          <p className="text-sm mt-1" style={{ color: "var(--text-secondary)" }}>
            Платежи из таблицы Payment · фильтры, сортировка по колонкам (страница),
            экспорт CSV / Excel / PDF (текущая страница)
          </p>
        </div>
        <PageExportButtons
          baseName={`deposits-${new Date().toISOString().slice(0, 10)}`}
          pdfTitle="Депозиты (страница)"
          rows={exportRows}
          disabled={!list.length}
        />
      </div>

      <div className="flex flex-wrap gap-2 items-end">
        <label className="text-sm flex flex-col gap-1">
          Статус
          <select
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(0);
            }}
            className="min-h-[44px] px-2 rounded-lg border-2"
            style={{ borderColor: "var(--border)" }}
          >
            <option value="">Все</option>
            <option value="PENDING">PENDING</option>
            <option value="COMPLETED">COMPLETED</option>
            <option value="FAILED">FAILED</option>
          </select>
        </label>
        <label className="text-sm flex flex-col gap-1 flex-1 min-w-[200px]">
          userId (UUID)
          <input
            value={userId}
            onChange={(e) => setUserId(e.target.value)}
            placeholder="фильтр по пользователю"
            className="min-h-[44px] px-3 rounded-lg border-2 font-mono text-xs"
            style={{ borderColor: "var(--border)" }}
          />
        </label>
      </div>

      {error && (
        <div className="p-4 rounded-lg border-2 border-red-300 bg-red-50 text-red-800 text-sm">
          {(error as Error).message}
        </div>
      )}

      <div
        className="rounded-lg border-2 overflow-hidden"
        style={{
          backgroundColor: "var(--surface)",
          borderColor: "var(--border)",
        }}
      >
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr style={{ backgroundColor: "var(--bg)" }}>
                <SortTh
                  label="Дата"
                  colKey="createdAt"
                  activeKey={sortKey}
                  dir={dir}
                  onToggle={toggle}
                />
                <SortTh
                  label="Пользователь"
                  colKey="user"
                  activeKey={sortKey}
                  dir={dir}
                  onToggle={toggle}
                />
                <SortTh
                  label="Сумма"
                  colKey="amount"
                  activeKey={sortKey}
                  dir={dir}
                  onToggle={toggle}
                  align="right"
                />
                <SortTh
                  label="Провайдер"
                  colKey="provider"
                  activeKey={sortKey}
                  dir={dir}
                  onToggle={toggle}
                />
                <SortTh
                  label="Статус"
                  colKey="status"
                  activeKey={sortKey}
                  dir={dir}
                  onToggle={toggle}
                  align="center"
                />
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr>
                  <td colSpan={5} className="p-8 text-center">
                    <Loader2 className="w-8 h-8 animate-spin mx-auto text-purple-600" />
                  </td>
                </tr>
              ) : sorted.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="p-8 text-center"
                    style={{ color: "var(--text-secondary)" }}
                  >
                    Нет записей
                  </td>
                </tr>
              ) : (
                sorted.map((d) => (
                  <tr
                    key={d.id}
                    className="border-t"
                    style={{ borderColor: "var(--border)" }}
                  >
                    <td className="p-3 whitespace-nowrap text-xs">
                      {new Date(d.createdAt).toLocaleString("ru-RU")}
                    </td>
                    <td className="p-3 font-mono text-xs">
                      {d.user?.telegramId ?? "—"}
                      {d.user?.username ? ` @${d.user.username}` : ""}
                    </td>
                    <td className="p-3 text-right font-mono">{d.amount}</td>
                    <td className="p-3">{d.provider}</td>
                    <td className="p-3 text-center text-xs">{d.status}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="flex items-center justify-between gap-2 flex-wrap">
        <span className="text-sm" style={{ color: "var(--text-secondary)" }}>
          Всего: {total}
          {isFetching && !isLoading ? " · обновление…" : ""}
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={page <= 0}
            onClick={() => setPage((p) => Math.max(0, p - 1))}
            className="p-2 rounded border-2 disabled:opacity-40 min-h-[44px] min-w-[44px] flex items-center justify-center"
            style={{ borderColor: "var(--border)" }}
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <span className="text-sm tabular-nums">
            {page + 1} / {totalPages}
          </span>
          <button
            type="button"
            disabled={page + 1 >= totalPages}
            onClick={() => setPage((p) => p + 1)}
            className="p-2 rounded border-2 disabled:opacity-40 min-h-[44px] min-w-[44px] flex items-center justify-center"
            style={{ borderColor: "var(--border)" }}
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
}
