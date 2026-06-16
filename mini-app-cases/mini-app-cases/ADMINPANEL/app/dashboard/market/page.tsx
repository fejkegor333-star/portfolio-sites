"use client";

import { useMemo, useState } from "react";
import { useMarketListings, useUpdateMarketListing } from "../../../hooks/useAdmin";
import { PageExportButtons } from "../../../components/PageExportButtons";
import {
  useClientTableSort,
  applySort,
  SortTh,
} from "../../../lib/tableSort";
import { Loader2, ChevronLeft, ChevronRight } from "lucide-react";

const PAGE = 40;

type MKey = "seller" | "gift" | "level" | "price" | "status";

export default function MarketAdminPage() {
  const [page, setPage] = useState(0);
  const [status, setStatus] = useState("");
  const skip = page * PAGE;
  const { data, isLoading, error, isFetching, refetch } = useMarketListings(
    PAGE,
    skip,
    status || undefined
  );
  const upd = useUpdateMarketListing();
  const { sortKey, dir, toggle } = useClientTableSort<MKey>();

  const list = data?.listings ?? [];
  const total = data?.total ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / PAGE));

  const sorted = useMemo(
    () =>
      applySort(list, sortKey, dir, (l, k) => {
        if (k === "seller") return l.seller.telegramId;
        if (k === "gift") return l.gift.name;
        if (k === "level") return l.level;
        if (k === "price") {
          const n = parseFloat(l.listPrice);
          return Number.isFinite(n) ? n : 0;
        }
        if (k === "status") return l.status;
        return "";
      }),
    [list, sortKey, dir]
  );

  const exportRows = useMemo(() => {
    const rows: (string | number)[][] = [
      [
        "id",
        "sellerTelegram",
        "gift",
        "level",
        "listPrice",
        "status",
        "createdAt",
      ],
    ];
    for (const l of list) {
      rows.push([
        l.id,
        l.seller.telegramId,
        l.gift.name,
        l.level,
        l.listPrice,
        l.status,
        l.createdAt,
      ]);
    }
    return rows;
  }, [list]);

  const patchPrice = async (id: string, listPrice: number) => {
    try {
      await upd.mutateAsync({ id, body: { listPrice } });
      refetch();
    } catch (e: unknown) {
      alert(e instanceof Error ? e.message : "Ошибка");
    }
  };

  const patchStatus = async (id: string, st: string) => {
    try {
      await upd.mutateAsync({ id, body: { status: st } });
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
            Рынок
          </h1>
          <p className="text-sm mt-1" style={{ color: "var(--text-secondary)" }}>
            Лоты MarketListing · цена и статус · сортировка по колонкам (страница)
          </p>
        </div>
        <PageExportButtons
          baseName={`market-${new Date().toISOString().slice(0, 10)}`}
          pdfTitle="Рынок (страница)"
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
          <option value="SOLD">SOLD</option>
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
                  label="Уровень"
                  colKey="level"
                  activeKey={sortKey}
                  dir={dir}
                  onToggle={toggle}
                />
                <SortTh
                  label="Цена"
                  colKey="price"
                  activeKey={sortKey}
                  dir={dir}
                  onToggle={toggle}
                  align="right"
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
                  <td colSpan={6} className="p-8 text-center">
                    <Loader2 className="w-8 h-8 animate-spin mx-auto text-purple-600" />
                  </td>
                </tr>
              ) : sorted.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="p-8 text-center"
                    style={{ color: "var(--text-secondary)" }}
                  >
                    Нет лотов
                  </td>
                </tr>
              ) : (
                sorted.map((l) => (
                  <tr
                    key={l.id}
                    className="border-t"
                    style={{ borderColor: "var(--border)" }}
                  >
                    <td className="p-2 font-mono">{l.seller.telegramId}</td>
                    <td className="p-2">{l.gift.name}</td>
                    <td className="p-2">{l.level}</td>
                    <td className="p-2 text-right font-mono">{l.listPrice}</td>
                    <td className="p-2">{l.status}</td>
                    <td className="p-2 space-y-1">
                      <form
                        className="flex gap-1 flex-wrap"
                        onSubmit={(e) => {
                          e.preventDefault();
                          const fd = new FormData(e.currentTarget);
                          const v = parseFloat(String(fd.get("price")));
                          if (Number.isFinite(v) && v >= 0) patchPrice(l.id, v);
                        }}
                      >
                        <input
                          name="price"
                          type="number"
                          step="0.01"
                          min={0}
                          placeholder="новая цена"
                          className="w-24 min-h-[36px] px-1 rounded border"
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
                      {l.status === "ACTIVE" && (
                        <button
                          type="button"
                          disabled={upd.isPending}
                          onClick={() => patchStatus(l.id, "CANCELLED")}
                          className="text-xs text-red-600 underline"
                        >
                          Отменить лот
                        </button>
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
