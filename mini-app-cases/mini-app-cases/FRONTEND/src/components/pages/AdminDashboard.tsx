"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import {
  Users,
  ShoppingBag,
  Package,
  Gift,
  DollarSign,
  FileText,
  LayoutDashboard,
  ChevronRight,
  RefreshCw,
  Loader2,
  Settings2,
} from "lucide-react";
import { api, adminApi } from "@/lib/api";
import { useI18n } from "@/i18n/I18nContext";

type AdminSection =
  | "dashboard"
  | "users"
  | "market"
  | "packs"
  | "giveaways"
  | "payments"
  | "integrations"
  | "audit";

interface AdminMenuItem {
  id: AdminSection;
  labelKey: string;
  icon: React.ReactNode;
  descriptionKey: string;
}

const ADMIN_MENU: AdminMenuItem[] = [
  {
    id: "dashboard",
    labelKey: "adminUi.menu.dashboard.label",
    icon: <LayoutDashboard className="w-5 h-5" />,
    descriptionKey: "adminUi.menu.dashboard.description",
  },
  {
    id: "users",
    labelKey: "adminUi.menu.users.label",
    icon: <Users className="w-5 h-5" />,
    descriptionKey: "adminUi.menu.users.description",
  },
  {
    id: "market",
    labelKey: "adminUi.menu.market.label",
    icon: <ShoppingBag className="w-5 h-5" />,
    descriptionKey: "adminUi.menu.market.description",
  },
  {
    id: "packs",
    labelKey: "adminUi.menu.packs.label",
    icon: <Package className="w-5 h-5" />,
    descriptionKey: "adminUi.menu.packs.description",
  },
  {
    id: "giveaways",
    labelKey: "adminUi.menu.giveaways.label",
    icon: <Gift className="w-5 h-5" />,
    descriptionKey: "adminUi.menu.giveaways.description",
  },
  {
    id: "payments",
    labelKey: "adminUi.menu.payments.label",
    icon: <DollarSign className="w-5 h-5" />,
    descriptionKey: "adminUi.menu.payments.description",
  },
  {
    id: "integrations",
    labelKey: "adminUi.menu.integrations.label",
    icon: <Settings2 className="w-5 h-5" />,
    descriptionKey: "adminUi.menu.integrations.description",
  },
  {
    id: "audit",
    labelKey: "adminUi.menu.audit.label",
    icon: <FileText className="w-5 h-5" />,
    descriptionKey: "adminUi.menu.audit.description",
  },
];

function downloadCsv(
  filename: string,
  rows: Record<string, unknown>[],
  noRowsMessage: string
) {
  if (rows.length === 0) {
    alert(noRowsMessage);
    return;
  }
  const keys = Object.keys(rows[0]);
  const esc = (v: unknown) => {
    const s = String(v ?? "");
    if (/[",\n\r]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
    return s;
  };
  const lines = [
    keys.join(","),
    ...rows.map((r) => keys.map((k) => esc(r[k])).join(",")),
  ];
  const blob = new Blob(["\uFEFF" + lines.join("\n")], {
    type: "text/csv;charset=utf-8;",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function AdminDashboard() {
  const { t } = useI18n();
  const [activeSection, setActiveSection] = useState<AdminSection>("dashboard");

  return (
    <div className="min-h-screen bg-(--bg)">
      <div className="flex flex-col lg:flex-row">
        <div className="w-full lg:w-64 lg:min-h-screen bg-(--surface) border-b lg:border-b-0 lg:border-r border-(--border)">
          <div className="p-4 border-b border-(--border) flex items-start justify-between gap-2">
            <div>
              <h1 className="text-xl font-bold text-(--text)">
                {t("adminUi.title")}
              </h1>
              <p className="text-xs text-(--text-secondary) mt-1">
                {t("adminUi.subtitle")}
              </p>
            </div>
            <Link
              href="/"
              className="text-xs font-bold text-(--color-gold) shrink-0 pt-1"
            >
              {t("adminUi.backToApp")}
            </Link>
          </div>

          <nav className="p-2 flex flex-row flex-wrap lg:flex-col gap-1">
            {ADMIN_MENU.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveSection(item.id)}
                className={`
                  w-full flex items-center gap-3 p-3 rounded-lg text-left transition-all
                  ${
                    activeSection === item.id
                      ? "bg-(--bg) text-(--text)"
                      : "text-(--text-secondary) hover:bg-(--bg) hover:text-(--text)"
                  }
                `}
              >
                {item.icon}
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium truncate">
                    {t(item.labelKey)}
                  </div>
                  <div className="text-xs opacity-70 truncate hidden sm:block">
                    {t(item.descriptionKey)}
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 shrink-0 hidden lg:block" />
              </button>
            ))}
          </nav>
        </div>

        <div className="flex-1 p-4 lg:p-6 overflow-x-auto">
          {activeSection === "dashboard" && <DashboardView />}
          {activeSection === "users" && <UsersView />}
          {activeSection === "market" && <MarketView />}
          {activeSection === "packs" && <PacksView />}
          {activeSection === "giveaways" && <GiveawaysView />}
          {activeSection === "payments" && <PaymentsView />}
          {activeSection === "integrations" && <IntegrationsView />}
          {activeSection === "audit" && <AuditView />}
        </div>
      </div>
    </div>
  );
}

function DashboardView() {
  const { t } = useI18n();
  const qc = useQueryClient();
  const { data, isLoading, error, refetch, isFetching } = useQuery({
    queryKey: ["admin", "overview"],
    queryFn: () => adminApi.getOverview(),
  });

  if (isLoading) {
    return (
      <div className="flex items-center gap-2 text-(--text-secondary)">
        <Loader2 className="w-5 h-5 animate-spin" /> {t("common.loading")}
      </div>
    );
  }
  if (error) {
    return (
      <p className="text-red-600">
        {t("adminUi.dashboard.error")}
      </p>
    );
  }

  const cards = [
    {
      label: t("adminUi.dashboard.cards.users"),
      value: String(data?.userCount ?? t("common.na")),
    },
    {
      label: t("adminUi.dashboard.cards.banned"),
      value: String(data?.bannedCount ?? t("common.na")),
    },
    {
      label: t("adminUi.dashboard.cards.giftTypes"),
      value: String(data?.giftCount ?? t("common.na")),
    },
    {
      label: t("adminUi.dashboard.cards.inventoryRows"),
      value: String(data?.itemCount ?? t("common.na")),
    },
    {
      label: t("adminUi.dashboard.cards.activeGiveaways"),
      value: String(data?.activeGiveaways ?? t("common.na")),
    },
    {
      label: t("adminUi.dashboard.cards.pendingPayouts"),
      value: String(data?.pendingPayouts ?? t("common.na")),
    },
    {
      label: t("adminUi.dashboard.cards.depositsCompletedUsd"),
      value: t("adminUi.dashboard.cards.depositsCompletedUsdValue")
        .replace("{sum}", String(data?.completedPaymentsTotal ?? "0"))
        .replace("{count}", String(data?.completedPaymentsCount ?? 0)),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold text-(--text)">
            {t("adminUi.dashboard.title")}
          </h2>
          <p className="text-(--text-secondary) text-sm mt-1">
            {t("adminUi.dashboard.sourcePrefix")}{" "}
            <code className="text-xs">GET /admin/overview</code>
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            void refetch();
            void qc.invalidateQueries({ queryKey: ["admin"] });
          }}
          disabled={isFetching}
          className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-(--border) text-(--text) text-sm font-medium hover:bg-(--surface)"
        >
          <RefreshCw className={`w-4 h-4 ${isFetching ? "animate-spin" : ""}`} />
          {t("adminUi.refresh")}
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
        {cards.map((c) => (
          <div
            key={c.label}
            className="bg-(--surface) rounded-xl border border-(--border) p-4"
          >
            <p className="text-xs text-(--text-secondary) mb-1">{c.label}</p>
            <p className="text-lg font-bold text-(--text) break-words">{c.value}</p>
          </div>
        ))}
      </div>

      <div className="bg-(--surface) rounded-xl border border-(--border) p-4 text-sm text-(--text-secondary)">
        <p>
          {t("adminUi.dashboard.footerNote")}
        </p>
      </div>
    </div>
  );
}

type ListUser = Awaited<ReturnType<typeof adminApi.listUsers>>["users"][number];

function UsersView() {
  const { t, language } = useI18n();
  const qc = useQueryClient();
  const [q, setQ] = useState("");
  const [submittedQ, setSubmittedQ] = useState("");
  const [skip, setSkip] = useState(0);
  const take = 50;
  const [sortKey, setSortKey] = useState<keyof ListUser | "inventory">("createdAt");
  const [sortAsc, setSortAsc] = useState(false);
  const [detailId, setDetailId] = useState<string | null>(null);

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ["admin", "users", submittedQ, skip, take],
    queryFn: () =>
      adminApi.listUsers({
        q: submittedQ || undefined,
        take,
        skip,
      }),
  });

  const sorted = useMemo(() => {
    const rows = [...(data?.users ?? [])];
    const dir = sortAsc ? 1 : -1;
    rows.sort((a, b) => {
      let va: string | number = "";
      let vb: string | number = "";
      if (sortKey === "inventory") {
        va = a._count.inventory;
        vb = b._count.inventory;
      } else if (sortKey === "balance") {
        va = parseFloat(a.balance);
        vb = parseFloat(b.balance);
      } else {
        va = String(a[sortKey] ?? "");
        vb = String(b[sortKey] ?? "");
      }
      if (typeof va === "number" && typeof vb === "number") {
        return (va - vb) * dir;
      }
      return String(va).localeCompare(String(vb)) * dir;
    });
    return rows;
  }, [data?.users, sortKey, sortAsc]);

  const banMut = useMutation({
    mutationFn: ({ id, banned }: { id: string; banned: boolean }) =>
      adminApi.toggleUserBan(id, banned),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["admin", "users"] });
      void qc.invalidateQueries({ queryKey: ["admin", "user", detailId] });
    },
  });

  const balMut = useMutation({
    mutationFn: ({ id, balance }: { id: string; balance: number }) =>
      adminApi.updateUserBalance(id, balance),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["admin", "users"] });
      void qc.invalidateQueries({ queryKey: ["admin", "user", detailId] });
    },
  });

  const delMut = useMutation({
    mutationFn: (id: string) => adminApi.deleteUser(id),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["admin", "users"] });
      setDetailId(null);
    },
  });

  const resetAllMut = useMutation({
    mutationFn: () => adminApi.resetAllBalances(),
    onSuccess: () => void qc.invalidateQueries({ queryKey: ["admin"] }),
  });

  const toggleSort = (k: keyof ListUser | "inventory") => {
    if (sortKey === k) setSortAsc(!sortAsc);
    else {
      setSortKey(k);
      setSortAsc(false);
    }
  };

  const exportUsers = () => {
    const rows =
      data?.users.map((u) => ({
        id: u.id,
        telegramId: u.telegramId,
        username: u.username ?? "",
        role: u.role,
        balance: u.balance,
        isBanned: u.isBanned,
        inventoryRows: u._count.inventory,
        createdAt: u.createdAt,
      })) ?? [];
    downloadCsv(`users_${Date.now()}.csv`, rows, t("adminUi.csvNoRows"));
  };

  if (error) {
    return <p className="text-red-600">{t("adminUi.users.loadFailed")}</p>;
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold text-(--text)">
            {t("adminUi.users.title")}
          </h2>
          <p className="text-sm text-(--text-secondary)">
            {t("adminUi.users.totalLine")
              .replace("{total}", String(data?.total ?? t("common.na")))
              .replace("{take}", String(take))
              .replace("{skip}", String(skip))}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={exportUsers}
            className="px-3 py-2 rounded-lg bg-emerald-600 text-white text-sm font-medium"
          >
            CSV
          </button>
          <button
            type="button"
            onClick={() => {
              if (
                !window.confirm(
                  t("adminUi.users.resetAllConfirm1")
                )
              )
                return;
              if (!window.confirm(t("adminUi.users.resetAllConfirm2"))) return;
              resetAllMut.mutate();
            }}
            disabled={resetAllMut.isPending}
            className="px-3 py-2 rounded-lg bg-red-700 text-white text-sm font-medium disabled:opacity-50"
          >
            {resetAllMut.isPending ? "…" : t("adminUi.users.resetAll")}
          </button>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 items-center">
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder={t("adminUi.users.searchPlaceholder")}
          className="flex-1 min-w-[200px] px-3 py-2 rounded-lg border border-(--border) bg-(--surface) text-(--text) text-sm"
        />
        <button
          type="button"
          onClick={() => {
            setSubmittedQ(q.trim());
            setSkip(0);
          }}
          className="px-4 py-2 rounded-lg bg-(--color-gold) text-black font-bold text-sm"
        >
          {t("adminUi.users.search")}
        </button>
        <button
          type="button"
          onClick={() => void refetch()}
          className="px-3 py-2 rounded-lg border border-(--border) text-sm"
        >
          {t("adminUi.refresh")}
        </button>
      </div>

      <div className="flex gap-2">
        <button
          type="button"
          disabled={skip === 0}
          onClick={() => setSkip(Math.max(0, skip - take))}
          className="px-3 py-1 rounded border text-sm disabled:opacity-40"
        >
          {t("common.back")}
        </button>
        <button
          type="button"
          disabled={!data || skip + take >= (data.total ?? 0)}
          onClick={() => setSkip(skip + take)}
          className="px-3 py-1 rounded border text-sm disabled:opacity-40"
        >
          {t("adminUi.next")}
        </button>
      </div>

      <div className="overflow-x-auto rounded-xl border border-(--border) bg-(--surface)">
        {isLoading ? (
          <div className="p-8 flex justify-center">
            <Loader2 className="w-8 h-8 animate-spin text-(--text-secondary)" />
          </div>
        ) : (
          <table className="w-full text-sm text-left">
            <thead>
              <tr className="border-b border-(--border) text-(--text-secondary)">
                <th className="p-2">
                  <button type="button" onClick={() => toggleSort("telegramId")}>
                    {t("adminUi.users.table.telegram")} ↕
                  </button>
                </th>
                <th className="p-2">
                  <button type="button" onClick={() => toggleSort("username")}>
                    {t("adminUi.users.table.username")} ↕
                  </button>
                </th>
                <th className="p-2">
                  <button type="button" onClick={() => toggleSort("balance")}>
                    {t("adminUi.users.table.balance")} ↕
                  </button>
                </th>
                <th className="p-2">
                  <button type="button" onClick={() => toggleSort("inventory")}>
                    {t("adminUi.users.table.inventory")} ↕
                  </button>
                </th>
                <th className="p-2">
                  <button type="button" onClick={() => toggleSort("createdAt")}>
                    {t("adminUi.users.table.createdAt")} ↕
                  </button>
                </th>
                <th className="p-2">{t("adminUi.users.table.actions")}</th>
              </tr>
            </thead>
            <tbody>
              {sorted.map((u) => (
                <tr key={u.id} className="border-b border-(--border) text-(--text)">
                  <td className="p-2 font-mono text-xs">{u.telegramId}</td>
                  <td className="p-2">{u.username ?? "—"}</td>
                  <td className="p-2">{u.balance}</td>
                  <td className="p-2">{u._count.inventory}</td>
                  <td className="p-2 text-xs whitespace-nowrap">
                    {new Date(u.createdAt).toLocaleString(language)}
                  </td>
                  <td className="p-2">
                    <div className="flex flex-wrap gap-1">
                      <button
                        type="button"
                        onClick={() => setDetailId(u.id)}
                        className="px-2 py-1 rounded bg-blue-600 text-white text-xs"
                      >
                        {t("adminUi.users.actions.card")}
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          banMut.mutate({ id: u.id, banned: !u.isBanned })
                        }
                        className="px-2 py-1 rounded bg-amber-600 text-white text-xs"
                      >
                        {u.isBanned
                          ? t("adminUi.users.actions.unban")
                          : t("adminUi.users.actions.ban")}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const v = window.prompt(
                            t("adminUi.prompt.newBalanceUsd"),
                            u.balance
                          );
                          if (v === null) return;
                          const n = parseFloat(v);
                          if (!Number.isFinite(n) || n < 0) {
                            alert(t("adminUi.prompt.invalidNumber"));
                            return;
                          }
                          balMut.mutate({ id: u.id, balance: n });
                        }}
                        className="px-2 py-1 rounded bg-emerald-700 text-white text-xs"
                      >
                        {t("adminUi.users.actions.balance")}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {detailId ? (
        <UserDetailModal
          userId={detailId}
          onClose={() => setDetailId(null)}
          onDeleted={() => setDetailId(null)}
        />
      ) : null}
    </div>
  );
}

function UserDetailModal({
  userId,
  onClose,
  onDeleted,
}: {
  userId: string;
  onClose: () => void;
  onDeleted: () => void;
}) {
  const { t, language } = useI18n();
  const qc = useQueryClient();
  const { data, isLoading, error } = useQuery({
    queryKey: ["admin", "user", userId],
    queryFn: () => adminApi.getUserDetail(userId),
  });

  const walletMut = useMutation({
    mutationFn: () => {
      const ton = window.prompt(t("adminUi.prompt.tonWallet"), "");
      if (ton === null) return Promise.reject(new Error("cancel"));
      const cry = window.prompt(t("adminUi.prompt.cryptoWallet"), "");
      if (cry === null) return Promise.reject(new Error("cancel"));
      const body: {
        userId: string;
        tonWalletAddress?: string | null;
        cryptoWallet?: string | null;
      } = { userId };
      if (ton !== "") body.tonWalletAddress = ton || null;
      if (cry !== "") body.cryptoWallet = cry || null;
      if (ton === "" && cry === "") {
        alert(t("adminUi.prompt.nothingToChange"));
        return Promise.reject(new Error("noop"));
      }
      return adminApi.updateUserWallets(body);
    },
    onSuccess: () => void qc.invalidateQueries({ queryKey: ["admin", "user", userId] }),
  });

  const delMut = useMutation({
    mutationFn: () => adminApi.deleteUser(userId),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["admin", "users"] });
      onDeleted();
    },
  });

  return (
    <div
      className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/50"
      onClick={onClose}
      role="presentation"
    >
      <div
        className="bg-(--surface) border border-(--border) rounded-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto p-5 shadow-xl"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
      >
        <div className="flex justify-between items-start gap-2 mb-4">
          <h3 className="text-lg font-bold text-(--text)">
            {t("adminUi.userDetail.title")}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="text-(--text-secondary) hover:text-(--text)"
          >
            ✕
          </button>
        </div>

        {isLoading ? (
          <Loader2 className="w-8 h-8 animate-spin mx-auto" />
        ) : error ? (
          <p className="text-red-600">{t("adminUi.userDetail.loadError")}</p>
        ) : data ? (
          <div className="space-y-4 text-sm text-(--text)">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <p>
                <span className="text-(--text-secondary)">
                  {t("adminUi.userDetail.fields.id")}:
                </span>{" "}
                <span className="font-mono text-xs break-all">{String(data.user.id)}</span>
              </p>
              <p>
                <span className="text-(--text-secondary)">
                  {t("adminUi.userDetail.fields.telegram")}:
                </span>{" "}
                {String(data.user.telegramId)}
              </p>
              <p>
                <span className="text-(--text-secondary)">
                  {t("adminUi.userDetail.fields.balance")}:
                </span>{" "}
                {String(data.user.balance)}
              </p>
              <p>
                <span className="text-(--text-secondary)">
                  {t("adminUi.userDetail.fields.createdAt")}:
                </span>{" "}
                {new Date(String(data.user.createdAt)).toLocaleString(language)}
              </p>
              <p>
                <span className="text-(--text-secondary)">
                  {t("adminUi.userDetail.fields.referrer")}:
                </span>{" "}
                {data.referrer
                  ? `${data.referrer.telegramId} (${
                      data.referrer.username ?? t("common.na")
                    })`
                  : t("common.na")}
              </p>
              <p>
                <span className="text-(--text-secondary)">
                  {t("adminUi.userDetail.fields.referrals")}:
                </span>{" "}
                {t("adminUi.userDetail.referralsValue")
                  .replace(
                    "{direct}",
                    String(data.referralMetrics.directCount)
                  )
                  .replace(
                    "{lvl2}",
                    String(data.referralMetrics.level2ReferralsCount)
                  )}
              </p>
              <p>
                <span className="text-(--text-secondary)">
                  {t("adminUi.userDetail.fields.inventoryCards")}:
                </span>{" "}
                {data.inventoryTotalCards}
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => walletMut.mutate()}
                disabled={walletMut.isPending}
                className="px-3 py-2 rounded-lg bg-blue-600 text-white text-xs font-bold"
              >
                {t("adminUi.userDetail.actions.editWallets")}
              </button>
              <button
                type="button"
                onClick={() => {
                  if (!window.confirm(t("adminUi.userDetail.deleteConfirm")))
                    return;
                  delMut.mutate();
                }}
                disabled={delMut.isPending}
                className="px-3 py-2 rounded-lg bg-red-700 text-white text-xs font-bold"
              >
                {t("common.delete")}
              </button>
            </div>

            <div>
              <h4 className="font-bold mb-1">
                {t("adminUi.userDetail.refLinksTitle")}
              </h4>
              <ul className="text-xs space-y-1 font-mono">
                {data.referralLinks.length === 0 ? (
                  <li>{t("common.na")}</li>
                ) : (
                  data.referralLinks.map((l) => (
                    <li key={l.id}>
                      {l.label}: {l.slug}
                    </li>
                  ))
                )}
              </ul>
            </div>

            <div>
              <h4 className="font-bold mb-1">
                {t("adminUi.userDetail.depositsTitle")}
              </h4>
              <div className="max-h-40 overflow-y-auto text-xs font-mono space-y-1">
                {data.deposits.map((d) => (
                  <div key={String(d.id)}>
                    {String(d.createdAt)} · {String(d.provider)} ·{" "}
                    {String(d.amount)} · {String(d.status)}
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h4 className="font-bold mb-1">
                {t("adminUi.userDetail.withdrawalsTitle")}
              </h4>
              <div className="max-h-40 overflow-y-auto text-xs font-mono space-y-1">
                {data.withdrawals.map((w) => (
                  <div key={String(w.id)}>
                    {String(w.createdAt)} · {String(w.amount)} · {String(w.status)}
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}

function MarketView() {
  const { t } = useI18n();
  const { data, isLoading, error } = useQuery({
    queryKey: ["admin", "market-listings"],
    queryFn: () => api.getMarketListings(),
  });

  if (isLoading) {
    return (
      <div className="flex items-center gap-2">
        <Loader2 className="w-5 h-5 animate-spin" />{" "}
        {t("adminUi.market.loading")}
      </div>
    );
  }
  if (error) {
    return <p className="text-red-600">{t("adminUi.market.loadError")}</p>;
  }

  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-bold text-(--text)">
        {t("adminUi.market.title")}
      </h2>
      <p className="text-sm text-(--text-secondary)">
        {t("adminUi.market.notePrefix")}{" "}
        <code>GET /market/listings</code>. {t("adminUi.market.noteSuffix")}
      </p>
      <div className="overflow-x-auto rounded-xl border border-(--border)">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b text-(--text-secondary)">
              <th className="p-2 text-left">{t("adminUi.market.table.card")}</th>
              <th className="p-2 text-left">{t("adminUi.market.table.level")}</th>
              <th className="p-2 text-left">{t("adminUi.market.table.price")}</th>
              <th className="p-2 text-left">{t("adminUi.market.table.status")}</th>
              <th className="p-2 text-left">{t("adminUi.market.table.seller")}</th>
            </tr>
          </thead>
          <tbody>
            {(data ?? []).map((l) => (
              <tr key={l.id} className="border-b border-(--border) text-(--text)">
                <td className="p-2">{l.gift.name}</td>
                <td className="p-2">{l.level}</td>
                <td className="p-2">{l.listPrice}</td>
                <td className="p-2">{l.status}</td>
                <td className="p-2 text-xs">
                  {l.seller?.username ?? l.sellerId.slice(0, 8)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function PacksView() {
  const { t } = useI18n();
  const { data: vertical, isLoading: lv } = useQuery({
    queryKey: ["admin", "vertical-prices"],
    queryFn: () => adminApi.listVerticalPrices(),
  });
  const { data: holiday, isLoading: lh } = useQuery({
    queryKey: ["admin", "holiday-promos"],
    queryFn: () => adminApi.listHolidayPackPromotions(),
  });

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-(--text)">
        {t("adminUi.packs.title")}
      </h2>
      <p className="text-sm text-(--text-secondary)">
        {t("adminUi.packs.notePrefix")} <code>pack.const</code>
        {t("adminUi.packs.noteSuffix")}
      </p>

      <div>
        <h3 className="font-bold text-(--text) mb-2">
          {t("adminUi.packs.verticalTitle")}
        </h3>
        {lv ? (
          <Loader2 className="w-6 h-6 animate-spin" />
        ) : (
          <table className="w-full text-sm border border-(--border) rounded-lg overflow-hidden">
            <thead className="bg-(--bg)">
              <tr className="text-(--text-secondary)">
                <th className="p-2 text-left">{t("adminUi.packs.table.level")}</th>
                <th className="p-2 text-left">{t("adminUi.packs.table.price")}</th>
              </tr>
            </thead>
            <tbody>
              {(vertical ?? []).map((r) => (
                <tr key={r.id} className="border-t border-(--border) text-(--text)">
                  <td className="p-2">{r.level}</td>
                  <td className="p-2">{r.price}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <div>
        <h3 className="font-bold text-(--text) mb-2">
          {t("adminUi.packs.holidayTitle")}
        </h3>
        {lh ? (
          <Loader2 className="w-6 h-6 animate-spin" />
        ) : (
          <pre className="text-xs p-3 rounded-lg bg-(--bg) border border-(--border) overflow-x-auto text-(--text)">
            {JSON.stringify(holiday, null, 2)}
          </pre>
        )}
      </div>
    </div>
  );
}

function GiveawaysView() {
  const { t } = useI18n();
  const { data, isLoading, error } = useQuery({
    queryKey: ["admin", "giveaways"],
    queryFn: () => adminApi.getGiveawaysAdmin(),
  });

  if (isLoading) {
    return <Loader2 className="w-8 h-8 animate-spin" />;
  }
  if (error) {
    return <p className="text-red-600">{t("common.error")}</p>;
  }

  const list = Array.isArray(data) ? data : [];

  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-bold text-(--text)">
        {t("adminUi.giveaways.title")}
      </h2>
      <p className="text-sm text-(--text-secondary)">
        {t("adminUi.giveaways.notePrefix")}{" "}
        <code>/admin/giveaways</code>, <code>/admin/giveaway-steps</code>
        {t("adminUi.giveaways.noteSuffix")}
      </p>
      <pre className="text-xs p-3 rounded-lg bg-(--bg) border border-(--border) overflow-x-auto max-h-[70vh] text-(--text)">
        {JSON.stringify(list, null, 2)}
      </pre>
    </div>
  );
}

function PaymentsView() {
  const { t } = useI18n();
  const [tab, setTab] = useState<"deposits" | "payouts">("payouts");
  const [periodFrom, setPeriodFrom] = useState("");
  const [periodTo, setPeriodTo] = useState("");

  const finance = useQuery({
    queryKey: ["admin", "finance-load", periodFrom, periodTo],
    queryFn: () =>
      adminApi.getWithdrawalsFinanceLoad(
        periodFrom || undefined,
        periodTo || undefined
      ),
  });

  const payouts = useQuery({
    queryKey: ["admin", "payouts"],
    queryFn: () => adminApi.listPayouts({ take: 200, skip: 0 }),
  });

  const deposits = useQuery({
    queryKey: ["admin", "deposits"],
    queryFn: () => adminApi.listDeposits({ take: 200, skip: 0 }),
  });

  const exportPayouts = () => {
    const rows = (payouts.data?.payouts ?? []).map((p) => ({
      ...p,
    })) as Record<string, unknown>[];
    downloadCsv(`payouts_${Date.now()}.csv`, rows, t("adminUi.csvNoRows"));
  };

  const exportDeposits = () => {
    const rows = (deposits.data?.deposits ?? []).map((p) => ({
      ...p,
    })) as Record<string, unknown>[];
    downloadCsv(`deposits_${Date.now()}.csv`, rows, t("adminUi.csvNoRows"));
  };

  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-bold text-(--text)">
        {t("adminUi.payments.title")}
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div className="p-4 rounded-xl border border-(--border) bg-(--surface)">
          <h3 className="font-bold text-(--text) mb-2">
            {t("adminUi.payments.financeLoadTitle")}
          </h3>
          {finance.isLoading ? (
            <Loader2 className="w-5 h-5 animate-spin" />
          ) : finance.data ? (
            <ul className="text-sm text-(--text) space-y-2">
              <li>
                <span className="text-(--text-secondary)">
                  {t("adminUi.payments.todayUtc")}:
                </span>{" "}
                ${finance.data.todayUtc.totalAmount} ·{" "}
                {t("adminUi.payments.requestsCount").replace(
                  "{count}",
                  String(finance.data.todayUtc.requestCount)
                )}
              </li>
              <li>
                <span className="text-(--text-secondary)">
                  {t("adminUi.payments.period")}:
                </span>{" "}
                ${finance.data.period.totalAmount} ·{" "}
                {t("adminUi.payments.requestsCount").replace(
                  "{count}",
                  String(finance.data.period.requestCount)
                )}
              </li>
            </ul>
          ) : null}
          <div className="flex flex-wrap gap-2 mt-3">
            <input
              type="date"
              value={periodFrom}
              onChange={(e) => setPeriodFrom(e.target.value)}
              className="text-xs px-2 py-1 rounded border border-(--border) bg-(--bg) text-(--text)"
            />
            <input
              type="date"
              value={periodTo}
              onChange={(e) => setPeriodTo(e.target.value)}
              className="text-xs px-2 py-1 rounded border border-(--border) bg-(--bg) text-(--text)"
            />
            <button
              type="button"
              onClick={() => void finance.refetch()}
              className="text-xs px-2 py-1 rounded bg-(--color-gold) text-black font-bold"
            >
              {t("adminUi.payments.applyPeriod")}
            </button>
          </div>
          <p className="text-xs text-(--text-secondary) mt-2">
            {t("adminUi.payments.periodHint")}
          </p>
        </div>
      </div>

      <div className="flex gap-2 border-b border-(--border)">
        <button
          type="button"
          onClick={() => setTab("payouts")}
          className={`px-4 py-2 text-sm font-medium border-b-2 ${
            tab === "payouts"
              ? "border-(--color-gold) text-(--text)"
              : "border-transparent text-(--text-secondary)"
          }`}
        >
          {t("adminUi.payments.tabs.payouts")}
        </button>
        <button
          type="button"
          onClick={() => setTab("deposits")}
          className={`px-4 py-2 text-sm font-medium border-b-2 ${
            tab === "deposits"
              ? "border-(--color-gold) text-(--text)"
              : "border-transparent text-(--text-secondary)"
          }`}
        >
          {t("adminUi.payments.tabs.deposits")}
        </button>
      </div>

      {tab === "payouts" ? (
        <div>
          <button
            type="button"
            onClick={exportPayouts}
            className="mb-2 px-3 py-2 rounded-lg bg-emerald-600 text-white text-sm"
          >
            {t("adminUi.payments.exportPayouts")}
          </button>
          {payouts.isLoading ? (
            <Loader2 className="w-6 h-6 animate-spin" />
          ) : (
            <div className="overflow-x-auto rounded-xl border border-(--border) max-h-[60vh] overflow-y-auto">
              <table className="w-full text-xs">
                <thead className="sticky top-0 bg-(--surface)">
                  <tr className="text-(--text-secondary)">
                    <th className="p-2 text-left">{t("adminUi.payments.table.date")}</th>
                    <th className="p-2 text-left">{t("adminUi.payments.table.amount")}</th>
                    <th className="p-2 text-left">{t("adminUi.payments.table.status")}</th>
                    <th className="p-2 text-left">{t("adminUi.payments.table.userTg")}</th>
                  </tr>
                </thead>
                <tbody>
                  {(payouts.data?.payouts ?? []).map((p) => (
                    <tr key={String(p.id)} className="border-t border-(--border) text-(--text)">
                      <td className="p-2 whitespace-nowrap">
                        {String(p.createdAt)}
                      </td>
                      <td className="p-2">{String(p.amount)}</td>
                      <td className="p-2">{String(p.status)}</td>
                      <td className="p-2">
                        {p.user && typeof p.user === "object" && "telegramId" in p.user
                          ? String((p.user as { telegramId: string }).telegramId)
                          : "—"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      ) : (
        <div>
          <button
            type="button"
            onClick={exportDeposits}
            className="mb-2 px-3 py-2 rounded-lg bg-emerald-600 text-white text-sm"
          >
            {t("adminUi.payments.exportDeposits")}
          </button>
          {deposits.isLoading ? (
            <Loader2 className="w-6 h-6 animate-spin" />
          ) : (
            <div className="overflow-x-auto rounded-xl border border-(--border) max-h-[60vh] overflow-y-auto">
              <table className="w-full text-xs">
                <thead className="sticky top-0 bg-(--surface)">
                  <tr className="text-(--text-secondary)">
                    <th className="p-2 text-left">{t("adminUi.payments.table.date")}</th>
                    <th className="p-2 text-left">{t("adminUi.payments.table.amount")}</th>
                    <th className="p-2 text-left">{t("adminUi.payments.table.provider")}</th>
                    <th className="p-2 text-left">{t("adminUi.payments.table.status")}</th>
                    <th className="p-2 text-left">{t("adminUi.payments.table.userTg")}</th>
                  </tr>
                </thead>
                <tbody>
                  {(deposits.data?.deposits ?? []).map((p) => (
                    <tr key={String(p.id)} className="border-t border-(--border) text-(--text)">
                      <td className="p-2 whitespace-nowrap">
                        {String(p.createdAt)}
                      </td>
                      <td className="p-2">{String(p.amount)}</td>
                      <td className="p-2">{String(p.provider)}</td>
                      <td className="p-2">{String(p.status)}</td>
                      <td className="p-2">
                        {p.user && typeof p.user === "object" && "telegramId" in p.user
                          ? String((p.user as { telegramId: string }).telegramId)
                          : "—"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function IntegrationsView() {
  const { t } = useI18n();
  const qc = useQueryClient();
  const ref = useQuery({
    queryKey: ["admin", "referral-settings"],
    queryFn: () => adminApi.getReferralSettings(),
  });
  const col = useQuery({
    queryKey: ["admin", "collection-visible"],
    queryFn: () => adminApi.getCollectionVisible(),
  });
  const pay = useQuery({
    queryKey: ["admin", "payment-providers"],
    queryFn: () => adminApi.getPaymentProviders(),
  });

  const toggleCol = useMutation({
    mutationFn: (v: boolean) => adminApi.setCollectionVisible(v),
    onSuccess: () => void qc.invalidateQueries({ queryKey: ["admin", "collection-visible"] }),
  });

  const seedRef = useMutation({
    mutationFn: () => adminApi.seedReferralDefaults(),
    onSuccess: () => void qc.invalidateQueries({ queryKey: ["admin", "referral-settings"] }),
  });

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-(--text)">
        {t("adminUi.integrations.title")}
      </h2>

      <div>
        <h3 className="font-bold text-(--text) mb-2">
          {t("adminUi.integrations.refSettingsTitle")}
        </h3>
        <button
          type="button"
          onClick={() => seedRef.mutate()}
          disabled={seedRef.isPending}
          className="mb-2 px-3 py-2 rounded-lg bg-blue-600 text-white text-sm"
        >
          {t("adminUi.integrations.seedDefaults")}
        </button>
        <pre className="text-xs p-3 rounded-lg bg-(--bg) border border-(--border) overflow-x-auto text-(--text)">
          {JSON.stringify(ref.data, null, 2)}
        </pre>
      </div>

      <div>
        <h3 className="font-bold text-(--text) mb-2">
          {t("adminUi.integrations.collectionVisibleTitle")}
        </h3>
        {col.data ? (
          <div className="flex items-center gap-3">
            <span className="text-(--text)">
              {t("adminUi.integrations.collectionVisibleNow").replace(
                "{value}",
                col.data.isVisible
                  ? t("adminUi.boolean.yes")
                  : t("adminUi.boolean.no")
              )}
            </span>
            <button
              type="button"
              onClick={() => toggleCol.mutate(!col.data!.isVisible)}
              disabled={toggleCol.isPending}
              className="px-3 py-2 rounded-lg bg-(--color-gold) text-black text-sm font-bold"
            >
              {t("adminUi.toggle")}
            </button>
          </div>
        ) : (
          <Loader2 className="w-5 h-5 animate-spin" />
        )}
      </div>

      <div>
        <h3 className="font-bold text-(--text) mb-2">
          {t("adminUi.integrations.paymentProvidersTitle")}
        </h3>
        <pre className="text-xs p-3 rounded-lg bg-(--bg) border border-(--border) overflow-x-auto text-(--text)">
          {JSON.stringify(pay.data, null, 2)}
        </pre>
        <p className="text-xs text-(--text-secondary) mt-2">
          {t("adminUi.integrations.paymentProvidersHint")}
        </p>
      </div>
    </div>
  );
}

function AuditView() {
  const { t } = useI18n();
  return (
    <div className="space-y-4 text-sm text-(--text) max-w-3xl">
      <h2 className="text-2xl font-bold">{t("adminUi.audit.title")}</h2>
      <ul className="list-disc pl-5 space-y-2 text-(--text-secondary)">
        <li>
          <strong className="text-(--text)">CSV</strong>{" "}
          {t("adminUi.audit.li1")}
        </li>
        <li>
          <strong className="text-(--text)">Excel / PDF</strong>{" "}
          {t("adminUi.audit.li2Prefix")} <code>sheetjs</code>, <code>pdfkit</code>
          {t("adminUi.audit.li2Suffix")}
        </li>
        <li>
          <strong className="text-(--text)">
            {t("adminUi.audit.li3Strong")}
          </strong>{" "}
          {t("adminUi.audit.li3")}
        </li>
        <li>
          <strong className="text-(--text)">
            {t("adminUi.audit.li4Strong")}
          </strong>{" "}
          {t("adminUi.audit.li4Prefix")} <code>isBanned</code>
          {t("adminUi.audit.li4Mid")} <code>bannedUntil</code>
          {t("adminUi.audit.li4Suffix")}
        </li>
        <li>
          <strong className="text-(--text)">
            {t("adminUi.audit.li5Strong")}
          </strong>{" "}
          {t("adminUi.audit.li5")}
        </li>
        <li>
          <strong className="text-(--text)">
            {t("adminUi.audit.li6Strong")}
          </strong>{" "}
          {t("adminUi.audit.li6")}
        </li>
        <li>
          <strong className="text-(--text)">
            {t("adminUi.audit.li7Strong")}
          </strong>{" "}
          {t("adminUi.audit.li7Prefix")}{" "}
          <code>POST /admin/mass/grant-pack</code>.
        </li>
        <li>
          <strong className="text-(--text)">
            {t("adminUi.audit.li8Strong")}
          </strong>{" "}
          {t("adminUi.audit.li8Prefix")} <code>pg_dump</code>
          {t("adminUi.audit.li8Suffix")}
        </li>
        <li>
          <strong className="text-(--text)">
            {t("adminUi.audit.li9Strong")}
          </strong>{" "}
          {t("adminUi.audit.li9Prefix")} <code>Statistics</code>
          {t("adminUi.audit.li9Suffix")}
        </li>
      </ul>
    </div>
  );
}
