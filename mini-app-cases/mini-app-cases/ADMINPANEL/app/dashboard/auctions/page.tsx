"use client";

import { useMemo, useState } from "react";
import { useAdminAuctions, useUpdateAuction } from "../../../hooks/useAdmin";
import { PageExportButtons } from "../../../components/PageExportButtons";
import {
  useClientTableSort,
  applySort,
  SortTh,
} from "../../../lib/tableSort";
import { Loader2, ChevronLeft, ChevronRight } from "lucide-react";

const PAGE = 40;

type AKey =
  | "createdAt"
  | "seller"
  | "gift"
  | "level"
  | "current"
  | "endsAt"
  | "bids"
  | "status";

export default function AuctionsAdminPage() {
  const [page, setPage] = useState(0);
  const [status, setStatus] = useState("");
  const skip = page * PAGE;
  const { data, isLoading, error, isFetching, refetch } = useAdminAuctions(
    PAGE,
    skip,
    status || undefined
  );
  const upd = useUpdateAuction();
  const { sortKey, dir, toggle } = useClientTableSort<AKey>();

  const list = data?.auctions ?? [];
  const total = data?.total ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / PAGE));

  const sorted = useMemo(
    () =>
      applySort(list, sortKey, dir, (a, k) => {
        if (k === "createdAt") return new Date(a.createdAt).getTime();
        if (k === "seller") return a.user.telegramId;
        if (k === "gift") return a.gift.name;
        if (k === "level") return a.level;
        if (k === "current") {
          const n = parseFloat(a.current);
          return Number.isFinite(n) ? n : 0;
        }
        if (k === "endsAt") return new Date(a.endsAt).getTime();
        if (k === "bids") return a._count.bids;
        if (k === "status") return a.status;
        return "";
      }),
    [list, sortKey, dir]
  );

  const exportRows = useMemo(() => {
    const rows: (string | number)[][] = [
      [
        "id",
        "status",
        "telegramId",
        "gift",
        "level",
        "start",
        "current",
        "bids",
        "endsAt",
        "createdAt",
      ],
    ];
    for (const a of list) {
      rows.push([
        a.id,
        a.status,
        a.user.telegramId,
        a.gift.name,
        a.level,
        a.start,
        a.current,
        a._count.bids,
        a.endsAt,
        a.createdAt,
      ]);
    }
    return rows;
  }, [list]);

  const patchAuction = async (
    id: string,
    body: { status?: string; current?: string }
  ) => {
    try {
      await upd.mutateAsync({ id, body });
      refetch();
    } catch (e: unknown) {
      alert(e instanceof Error ? e.message : "Ошибка");
    }
  };

  return (
    <div className="p-4 sm:p-6 max-w-6xl mx-auto space-y-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1
            className="text-2xl sm:text-3xl font-bold"
            style={{ color: "var(--text)" }}
          >
            Аукционы
          </h1>
          <p className="text-sm mt-1" style={{ color: "var(--text-secondary)" }}>
            Список аукционов · смена статуса (например отмена) и текущей ставки
          </p>
        </div>
        <PageExportButtons
          baseName={`auctions-${new Date().toISOString().slice(0, 10)}`}
          pdfTitle="Аукционы (страница)"
          rows={exportRows}
          disabled={!list.length}
        />
      </div>

      <label className="text-sm inline-flex flex-col gap-1">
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
          <option value="ACTIVE">ACTIVE</option>
          <option value="FINISHED">FINISHED</option>
          <option value="CANCELLED">CANCELLED</option>
        </select>
      </label>

      {error && (
        <p className="text-red-600 text-sm">{(error as Error).message}</p>
      )}

      <div
        className="rounded-lg border-2 overflow-hidden text-xs sm:text-sm"
        style={{
          backgroundColor: "var(--surface)",
          borderColor: "var(--border)",
        }}
      >
        <div className="overflow-x-auto">
          <table className="w-full">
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
                  label="Продавец"
                  colKey="seller"
                  activeKey={sortKey}
                  dir={dir}
                  onToggle={toggle}
                />
                <SortTh
                  label="Подарок"
                  colKey="gift"
                  activeKey={sortKey}
                  dir={dir}
                  onToggle={toggle}
                />
                <SortTh
                  label="Ур."
                  colKey="level"
                  activeKey={sortKey}
                  dir={dir}
                  onToggle={toggle}
                />
                <SortTh
                  label="Текущая"
                  colKey="current"
                  activeKey={sortKey}
                  dir={dir}
                  onToggle={toggle}
                  align="right"
                />
                <SortTh
                  label="Ставок"
                  colKey="bids"
                  activeKey={sortKey}
                  dir={dir}
                  onToggle={toggle}
                  align="center"
                />
                <SortTh
                  label="До"
                  colKey="endsAt"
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
                />
                <th className="text-left p-2 font-semibold">Действия</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr>
                  <td colSpan={9} className="p-8 text-center">
                    <Loader2 className="w-8 h-8 animate-spin mx-auto text-purple-600" />
                  </td>
                </tr>
              ) : sorted.length === 0 ? (
                <tr>
                  <td
                    colSpan={9}
                    className="p-8 text-center"
                    style={{ color: "var(--text-secondary)" }}
                  >
                    Нет аукционов
                  </td>
                </tr>
              ) : (
                sorted.map((a) => (
                  <tr
                    key={a.id}
                    className="border-t"
                    style={{ borderColor: "var(--border)" }}
                  >
                    <td className="p-2 whitespace-nowrap">
                      {new Date(a.createdAt).toLocaleString("ru-RU", {
                        dateStyle: "short",
                        timeStyle: "short",
                      })}
                    </td>
                    <td className="p-2 font-mono">{a.user.telegramId}</td>
                    <td className="p-2">{a.gift.name}</td>
                    <td className="p-2">{a.level}</td>
                    <td className="p-2 text-right font-mono">{a.current}</td>
                    <td className="p-2 text-center">{a._count.bids}</td>
                    <td className="p-2 whitespace-nowrap">
                      {new Date(a.endsAt).toLocaleString("ru-RU", {
                        dateStyle: "short",
                        timeStyle: "short",
                      })}
                    </td>
                    <td className="p-2">{a.status}</td>
                    <td className="p-2 space-y-1">
                      {a.status === "ACTIVE" && (
                        <>
                          <form
                            className="flex gap-1 flex-wrap"
                            onSubmit={(e) => {
                              e.preventDefault();
                              const fd = new FormData(e.currentTarget);
                              const v = String(fd.get("cur") ?? "").trim();
                              if (!/^\d+(\.\d+)?$/.test(v)) {
                                alert("Текущая ставка: положительное число");
                                return;
                              }
                              patchAuction(a.id, { current: v });
                            }}
                          >
                            <input
                              name="cur"
                              type="text"
                              inputMode="decimal"
                              placeholder="ставка"
                              className="w-20 min-h-[36px] px-1 rounded border font-mono"
                              style={{ borderColor: "var(--border)" }}
                            />
                            <button
                              type="submit"
                              disabled={upd.isPending}
                              className="px-2 py-1 rounded bg-purple-600 text-white text-xs"
                            >
                              OK
                            </button>
                          </form>
                          <button
                            type="button"
                            disabled={upd.isPending}
                            onClick={() => {
                              if (!confirm("Отменить аукцион (CANCELLED)?")) return;
                              patchAuction(a.id, { status: "CANCELLED" });
                            }}
                            className="text-xs text-red-600 underline"
                          >
                            Отменить
                          </button>
                        </>
                      )}
                    </td>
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
