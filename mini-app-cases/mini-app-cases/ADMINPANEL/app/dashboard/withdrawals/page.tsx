"use client";

import { useMemo, useState } from "react";
import {
  useAdminPayoutInitiatorWallets,
  useAdminPayouts,
  useWithdrawalsFinanceLoad,
} from "../../../hooks/useAdmin";
import type { AdminPayoutRow } from "../../../lib/api/admin";
import { PageExportButtons } from "../../../components/PageExportButtons";
import {
  useClientTableSort,
  applySort,
  SortTh,
} from "../../../lib/tableSort";
import { Loader2, ChevronLeft, ChevronRight } from "lucide-react";

const PAGE = 50;

function mapUiStatus(s: AdminPayoutRow["status"]) {
  if (s === "COMPLETED") return { label: "Выполнен", cls: "bg-green-100 text-green-800" };
  if (s === "FAILED") return { label: "Ошибка", cls: "bg-red-100 text-red-800" };
  if (s === "PROCESSING") return { label: "В обработке", cls: "bg-blue-100 text-blue-800" };
  return { label: "Ожидает", cls: "bg-amber-100 text-amber-800" };
}

type PayKey = "createdAt" | "user" | "amount" | "status" | "external";

export default function WithdrawalsPage() {
  const [page, setPage] = useState(0);
  const skip = page * PAGE;
  const { data, isLoading, error, isFetching } = useAdminPayouts(PAGE, skip);
  const payoutWalletsQ = useAdminPayoutInitiatorWallets();
  const finQ = useWithdrawalsFinanceLoad();
  const { sortKey, dir, toggle } = useClientTableSort<PayKey>();

  const list = data?.payouts ?? [];
  const total = data?.total ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / PAGE));

  const sorted = useMemo(
    () =>
      applySort(list, sortKey, dir, (p, k) => {
        if (k === "createdAt") return new Date(p.createdAt).getTime();
        if (k === "user")
          return p.user?.telegramId ?? p.userId;
        if (k === "amount") {
          const n = parseFloat(p.amount);
          return Number.isFinite(n) ? n : 0;
        }
        if (k === "status") return p.status;
        if (k === "external") return p.externalId ?? "";
        return "";
      }),
    [list, sortKey, dir]
  );

  const hint = useMemo(
    () =>
      "Список заявок на вывод из таблицы Payout. Статус обновляется провайдером (NOWPayments) и вебхуками; ручного «одобрить» в API нет.",
    []
  );

  const exportRows = useMemo(() => {
    const rows: (string | number)[][] = [
      [
        "id",
        "userId",
        "telegramId",
        "amount",
        "status",
        "createdAt",
        "externalId",
      ],
    ];
    for (const p of list) {
      rows.push([
        p.id,
        p.userId,
        p.user?.telegramId ?? "",
        p.amount,
        p.status,
        p.createdAt,
        p.externalId ?? "",
      ]);
    }
    return rows;
  }, [list]);

  const massWalletList = useMemo(() => {
    const wallets = payoutWalletsQ.data?.wallets ?? [];
    return wallets.map((w) => w.walletAddress).join("\n");
  }, [payoutWalletsQ.data?.wallets]);

  return (
    <div className="p-4 sm:p-6 max-w-6xl mx-auto space-y-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
        <div>
          <h1
            className="text-2xl sm:text-3xl font-bold"
            style={{ color: "var(--text)" }}
          >
            Выводы (payouts)
          </h1>
          <p className="text-sm mt-1" style={{ color: "var(--text-secondary)" }}>
            {hint}
          </p>
        </div>
        <PageExportButtons
          baseName={`payouts-${new Date().toISOString().slice(0, 10)}`}
          pdfTitle="Выводы (страница)"
          rows={exportRows}
          disabled={!list.length}
        />
      </div>

      {finQ.data && (
        <div
          className="grid grid-cols-1 sm:grid-cols-2 gap-3 rounded-xl border-2 p-4 text-sm"
          style={{ borderColor: "var(--border)", backgroundColor: "var(--surface)" }}
        >
          <div>
            <p className="font-semibold">Финансовая нагрузка (сегодня UTC)</p>
            <p className="mt-1 font-mono tabular-nums">
              Сумма: {parseFloat(finQ.data.todayUtc.totalAmount || "0").toFixed(2)} USD
            </p>
            <p className="text-xs" style={{ color: "var(--text-secondary)" }}>
              Заявок: {finQ.data.todayUtc.requestCount}
            </p>
          </div>
          <div>
            <p className="font-semibold">За период (посл. 30 дн. по умолчанию)</p>
            <p className="mt-1 font-mono tabular-nums">
              Сумма: {parseFloat(finQ.data.period.totalAmount || "0").toFixed(2)} USD
            </p>
            <p className="text-xs" style={{ color: "var(--text-secondary)" }}>
              Заявок: {finQ.data.period.requestCount}
            </p>
          </div>
        </div>
      )}

      <div
        className="rounded-xl border-2 p-4 text-sm space-y-3"
        style={{ borderColor: "var(--border)", backgroundColor: "var(--surface)" }}
      >
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div>
            <p className="font-semibold">Кошельки для массового вывода</p>
            <p className="text-xs" style={{ color: "var(--text-secondary)" }}>
              Формируется по активным заявкам (PENDING/PROCESSING) на основе адреса, указанного при инициации вывода.
            </p>
          </div>
          <button
            type="button"
            disabled={!massWalletList}
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(massWalletList);
              } catch {
                // no-op: браузер может запретить clipboard в небезопасном контексте
              }
            }}
            className="px-3 py-2 rounded border-2 text-xs disabled:opacity-50"
            style={{ borderColor: "var(--border)" }}
          >
            Скопировать список
          </button>
        </div>
        {payoutWalletsQ.isLoading ? (
          <p style={{ color: "var(--text-secondary)" }}>Загрузка списка кошельков…</p>
        ) : (
          <>
            <textarea
              readOnly
              value={massWalletList}
              placeholder="Нет активных заявок на вывод"
              className="w-full min-h-[140px] rounded border-2 p-2 font-mono text-xs"
              style={{ borderColor: "var(--border)", backgroundColor: "var(--bg)" }}
            />
            <p className="text-xs" style={{ color: "var(--text-secondary)" }}>
              Кошельков: {payoutWalletsQ.data?.totalWallets ?? 0} · активных заявок: {payoutWalletsQ.data?.totalRequests ?? 0}
            </p>
          </>
        )}
      </div>

      {error && (
        <div className="p-4 rounded-lg border-2 border-red-300 bg-red-50 text-red-800 text-sm">
          {(error as Error).message || "Ошибка загрузки"}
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
                  label="Статус"
                  colKey="status"
                  activeKey={sortKey}
                  dir={dir}
                  onToggle={toggle}
                  align="center"
                />
                <SortTh
                  label="External ID"
                  colKey="external"
                  activeKey={sortKey}
                  dir={dir}
                  onToggle={toggle}
                  className="hidden md:table-cell"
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
                    Нет заявок
                  </td>
                </tr>
              ) : (
                sorted.map((p) => {
                  const st = mapUiStatus(p.status);
                  return (
                    <tr
                      key={p.id}
                      className="border-t align-top"
                      style={{ borderColor: "var(--border)" }}
                    >
                      <td className="p-3 whitespace-nowrap text-xs">
                        {new Date(p.createdAt).toLocaleString("ru-RU")}
                      </td>
                      <td className="p-3">
                        <div className="font-mono text-xs">
                          {p.user?.telegramId ?? p.userId}
                        </div>
                        <div
                          className="text-xs mt-0.5"
                          style={{ color: "var(--text-secondary)" }}
                        >
                          {p.user?.email || p.user?.username || "—"}
                        </div>
                        <div
                          className="text-[11px] mt-1 break-all max-w-[200px]"
                          style={{ color: "var(--text-secondary)" }}
                        >
                          Адрес вывода: {p.payoutWalletAddress || p.user?.tonWalletAddress || "—"}
                        </div>
                      </td>
                      <td className="p-3 text-right font-mono">
                        {parseFloat(p.amount).toFixed(2)}
                      </td>
                      <td className="p-3 text-center">
                        <span
                          className={`inline-block px-2 py-0.5 rounded text-xs font-semibold ${st.cls}`}
                        >
                          {st.label}
                        </span>
                      </td>
                      <td className="p-3 hidden md:table-cell font-mono text-xs break-all max-w-[180px]">
                        {p.externalId ?? "—"}
                      </td>
                    </tr>
                  );
                })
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
