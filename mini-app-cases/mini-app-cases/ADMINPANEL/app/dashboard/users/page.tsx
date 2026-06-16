"use client";

import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  useAdminUsers,
  useAdminUserDetail,
  useAdminUserActivity,
  useAdminUserInventory,
  useArchiveUserItems,
  useDeleteUser,
  useToggleUserBan,
  useUpdateUserBalance,
  useUpdateUserWallets,
  useUserBalanceLedger,
  useGrantUserItem,
  useRemoveUserItems,
  useCreateReferralLink,
  useDeleteReferralLink,
  useResetCollectionUser,
} from "../../../hooks/useAdmin";
import { PageExportButtons } from "../../../components/PageExportButtons";
import {
  useClientTableSort,
  applySort,
  SortTh,
} from "../../../lib/tableSort";
import { publicApi } from "../../../lib/api/publicApi";
import type { AdminUserRow } from "../../../lib/api/admin";
import {
  Search,
  Ban,
  Trash2,
  Package,
  Wallet,
  Loader2,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

const PAGE = 30;

type UserSortKey = "tg" | "user" | "bal" | "inv" | "st";

function bal(s: string) {
  const n = parseFloat(s);
  return Number.isFinite(n) ? n : 0;
}

export default function UsersPage() {
  const [qInput, setQInput] = useState("");
  const [q, setQ] = useState("");
  const [page, setPage] = useState(0);
  const [selected, setSelected] = useState<AdminUserRow | null>(null);
  const [balanceEdit, setBalanceEdit] = useState("");
  const [walletTon, setWalletTon] = useState("");
  const [walletCrypto, setWalletCrypto] = useState("");
  const [tempBan, setTempBan] = useState(false);
  const [banUntilLocal, setBanUntilLocal] = useState("");
  const [refSlug, setRefSlug] = useState("");
  const [refLabel, setRefLabel] = useState("");
  const [grantGiftId, setGrantGiftId] = useState("");
  const [grantLevel, setGrantLevel] = useState("L1");
  const [grantQty, setGrantQty] = useState("1");
  const [grantTrade, setGrantTrade] = useState(true);

  const skip = page * PAGE;
  const { data, isLoading, error, isFetching } = useAdminUsers(q, PAGE, skip);
  const detailQ = useAdminUserDetail(selected?.id ?? null);
  const ledgerQ = useUserBalanceLedger(selected?.id ?? null);
  const activityQ = useAdminUserActivity(selected?.id ?? null, 120, 0);
  const invQ = useAdminUserInventory(selected?.id ?? null, 300, 0);
  const giftsQ = useQuery({
    queryKey: ["public", "gifts"],
    queryFn: publicApi.getGifts,
    staleTime: 60_000,
  });

  const banMut = useToggleUserBan();
  const delMut = useDeleteUser();
  const balMut = useUpdateUserBalance();
  const archMut = useArchiveUserItems();
  const walletsMut = useUpdateUserWallets();
  const grantMut = useGrantUserItem();
  const removeMut = useRemoveUserItems();
  const createRefMut = useCreateReferralLink();
  const delRefMut = useDeleteReferralLink();
  const resetColMut = useResetCollectionUser();
  const { sortKey, dir, toggle } = useClientTableSort<UserSortKey>();

  useEffect(() => {
    const u = detailQ.data?.user;
    const sid = selected?.id;
    if (!sid || !u || u.id !== sid) return;
    setBalanceEdit(u.balance);
    setWalletTon(u.tonWalletAddress ?? "");
    setWalletCrypto(u.cryptoWallet ?? "");
  }, [selected?.id, detailQ.dataUpdatedAt, detailQ.data?.user?.id]);

  const users = data?.users ?? [];
  const sortedUsers = useMemo(
    () =>
      applySort(users, sortKey, dir, (u, k) => {
        if (k === "tg") return u.telegramId;
        if (k === "user") return u.username ?? "";
        if (k === "bal") return bal(u.balance);
        if (k === "inv") return u._count.inventory;
        if (k === "st") return u.role === "ADMIN" ? 2 : u.isBanned ? 1 : 0;
        return "";
      }),
    [users, sortKey, dir]
  );
  const total = data?.total ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / PAGE));

  const exportUsersRows = useMemo(() => {
    const rows: (string | number)[][] = [
      [
        "id",
        "telegramId",
        "username",
        "role",
        "balance",
        "isBanned",
        "bannedUntil",
        "createdAt",
      ],
    ];
    for (const u of users) {
      rows.push([
        u.id,
        u.telegramId,
        u.username ?? "",
        u.role,
        u.balance,
        String(u.isBanned),
        u.bannedUntil ?? "",
        u.createdAt,
      ]);
    }
    return rows;
  }, [users]);

  const applySearch = () => {
    setQ(qInput.trim());
    setPage(0);
  };

  const openUser = (u: AdminUserRow) => {
    setSelected(u);
    setBalanceEdit(u.balance);
    setWalletTon(u.tonWalletAddress ?? "");
    setWalletCrypto(u.cryptoWallet ?? "");
    setTempBan(false);
    setBanUntilLocal("");
    setRefSlug("");
    setRefLabel("");
  };

  const closeModal = () => {
    setSelected(null);
  };

  const handleSaveBalance = async () => {
    if (!selected) return;
    const v = parseFloat(balanceEdit.replace(",", "."));
    if (!Number.isFinite(v) || v < 0) {
      alert("Некорректный баланс");
      return;
    }
    try {
      await balMut.mutateAsync({ userId: selected.id, balance: v });
      closeModal();
    } catch (e: unknown) {
      alert(e instanceof Error ? e.message : "Ошибка");
    }
  };

  const handleSaveWallets = async () => {
    if (!selected) return;
    try {
      await walletsMut.mutateAsync({
        userId: selected.id,
        tonWalletAddress: walletTon.trim() || null,
        cryptoWallet: walletCrypto.trim() || null,
      });
      alert("Кошельки обновлены");
    } catch (e: unknown) {
      alert(e instanceof Error ? e.message : "Ошибка");
    }
  };

  const handleBanToggle = async (u: AdminUserRow, nextBanned: boolean) => {
    if (u.role === "ADMIN") {
      alert("Нельзя банить админа");
      return;
    }
    if (!nextBanned) {
      if (!confirm("Разбанить пользователя?")) return;
      try {
        await banMut.mutateAsync({ userId: u.id, isBanned: false });
      } catch (e: unknown) {
        alert(e instanceof Error ? e.message : "Ошибка");
      }
      return;
    }
    if (!confirm("Забанить пользователя?")) return;
    let bannedUntil: string | undefined;
    if (tempBan && banUntilLocal) {
      const d = new Date(banUntilLocal);
      if (Number.isNaN(d.getTime())) {
        alert("Некорректная дата окончания бана");
        return;
      }
      bannedUntil = d.toISOString();
    }
    try {
      await banMut.mutateAsync({
        userId: u.id,
        isBanned: true,
        bannedUntil,
      });
    } catch (e: unknown) {
      alert(e instanceof Error ? e.message : "Ошибка");
    }
  };

  const handleDelete = async (u: AdminUserRow) => {
    if (u.role === "ADMIN") {
      alert("Нельзя удалить админа");
      return;
    }
    if (
      !confirm(
        "Удалить пользователя и все связанные данные? Действие необратимо."
      )
    )
      return;
    try {
      await delMut.mutateAsync(u.id);
      closeModal();
    } catch (e: unknown) {
      alert(e instanceof Error ? e.message : "Ошибка");
    }
  };

  const handleArchive = async (u: AdminUserRow) => {
    if (!confirm("Архивировать все предметы пользователя в историю?")) return;
    try {
      const r = await archMut.mutateAsync(u.id);
      alert(r.message);
    } catch (e: unknown) {
      alert(e instanceof Error ? e.message : "Ошибка");
    }
  };

  const busy = useMemo(
    () =>
      banMut.isPending ||
      delMut.isPending ||
      balMut.isPending ||
      archMut.isPending ||
      walletsMut.isPending ||
      grantMut.isPending ||
      removeMut.isPending ||
      createRefMut.isPending ||
      delRefMut.isPending ||
      resetColMut.isPending,
    [
      banMut.isPending,
      delMut.isPending,
      balMut.isPending,
      archMut.isPending,
      walletsMut.isPending,
      grantMut.isPending,
      removeMut.isPending,
      createRefMut.isPending,
      delRefMut.isPending,
      resetColMut.isPending,
    ]
  );

  const cardUser = detailQ.data?.user;
  const bannedForActions = cardUser?.isBanned ?? selected?.isBanned;

  return (
    <div className="p-4 sm:p-6 max-w-6xl mx-auto space-y-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
        <div>
          <h1
            className="text-2xl sm:text-3xl font-bold"
            style={{ color: "var(--text)" }}
          >
            Пользователи
          </h1>
          <p className="text-sm mt-1" style={{ color: "var(--text-secondary)" }}>
            Данные из базы: Telegram ID, баланс, инвентарь, бан, удаление
          </p>
        </div>
        <PageExportButtons
          baseName={`users-${new Date().toISOString().slice(0, 10)}`}
          pdfTitle="Пользователи (страница)"
          rows={exportUsersRows}
          disabled={!users.length}
        />
      </div>

      <div className="flex flex-col sm:flex-row gap-2">
        <div className="flex-1 flex gap-2">
          <input
            value={qInput}
            onChange={(e) => setQInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && applySearch()}
            placeholder="Поиск: telegram id, @username, uuid"
            className="flex-1 min-h-[44px] px-3 rounded-lg border-2"
            style={{
              borderColor: "var(--border)",
              backgroundColor: "var(--surface)",
              color: "var(--text)",
            }}
          />
          <button
            type="button"
            onClick={applySearch}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-purple-600 text-white min-h-[44px]"
          >
            <Search className="w-4 h-4" />
            Найти
          </button>
        </div>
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
                  label="Telegram"
                  colKey="tg"
                  activeKey={sortKey}
                  dir={dir}
                  onToggle={toggle}
                />
                <SortTh
                  label="Username"
                  colKey="user"
                  activeKey={sortKey}
                  dir={dir}
                  onToggle={toggle}
                  className="hidden sm:table-cell"
                />
                <SortTh
                  label="Баланс"
                  colKey="bal"
                  activeKey={sortKey}
                  dir={dir}
                  onToggle={toggle}
                  align="right"
                />
                <SortTh
                  label="Предм."
                  colKey="inv"
                  activeKey={sortKey}
                  dir={dir}
                  onToggle={toggle}
                  align="center"
                />
                <SortTh
                  label="Статус"
                  colKey="st"
                  activeKey={sortKey}
                  dir={dir}
                  onToggle={toggle}
                  align="center"
                />
                <th className="text-right p-3 font-semibold">Действия</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center">
                    <Loader2 className="w-8 h-8 animate-spin mx-auto text-purple-600" />
                  </td>
                </tr>
              ) : sortedUsers.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="p-8 text-center"
                    style={{ color: "var(--text-secondary)" }}
                  >
                    Нет пользователей
                  </td>
                </tr>
              ) : (
                sortedUsers.map((u) => (
                  <tr
                    key={u.id}
                    className="border-t"
                    style={{ borderColor: "var(--border)" }}
                  >
                    <td className="p-3 font-mono text-xs sm:text-sm">
                      {u.telegramId}
                    </td>
                    <td
                      className="p-3 hidden sm:table-cell"
                      style={{ color: "var(--text-secondary)" }}
                    >
                      {u.username ? `@${u.username}` : "—"}
                    </td>
                    <td className="p-3 text-right font-mono">
                      {bal(u.balance).toFixed(2)}
                    </td>
                    <td className="p-3 text-center">{u._count.inventory}</td>
                    <td className="p-3 text-center">
                      {u.role === "ADMIN" ? (
                        <span className="text-xs font-bold text-amber-700">
                          ADMIN
                        </span>
                      ) : u.isBanned ? (
                        <span className="text-xs font-bold text-red-600">
                          БАН
                          {u.bannedUntil
                            ? ` до ${new Date(u.bannedUntil as string).toLocaleDateString("ru-RU")}`
                            : ""}
                        </span>
                      ) : (
                        <span className="text-xs text-green-700">OK</span>
                      )}
                    </td>
                    <td className="p-3 text-right">
                      <button
                        type="button"
                        onClick={() => openUser(u)}
                        className="text-purple-600 font-medium text-xs sm:text-sm"
                      >
                        Подробнее
                      </button>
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

      {selected && (
        <div className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/50">
          <div
            className="w-full sm:max-w-2xl rounded-t-2xl sm:rounded-xl border-2 max-h-[90dvh] overflow-y-auto shadow-xl"
            style={{
              backgroundColor: "var(--surface)",
              borderColor: "var(--border)",
            }}
          >
            <div className="p-4 border-b-2 flex justify-between items-start gap-2" style={{ borderColor: "var(--border)" }}>
              <div>
                <p className="font-mono text-sm">{selected.telegramId}</p>
                <p className="text-xs" style={{ color: "var(--text-secondary)" }}>
                  {selected.username ? `@${selected.username}` : "без username"}
                </p>
              </div>
              <button
                type="button"
                onClick={closeModal}
                className="text-lg leading-none px-2 py-1"
              >
                ×
              </button>
            </div>
            <div className="p-4 space-y-3 text-sm">
              {detailQ.isLoading && (
                <div className="flex items-center gap-2 text-purple-600">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Загрузка карточки…
                </div>
              )}
              {detailQ.isError && (
                <p className="text-red-600 text-xs">
                  Не удалось загрузить детали:{" "}
                  {(detailQ.error as Error)?.message ?? "ошибка"}
                </p>
              )}
              <p>
                <span style={{ color: "var(--text-secondary)" }}>Роль:</span>{" "}
                {cardUser?.role ?? selected.role}
              </p>
              {cardUser?.createdAt && (
                <p>
                  <span style={{ color: "var(--text-secondary)" }}>
                    Регистрация:
                  </span>{" "}
                  {new Date(cardUser.createdAt).toLocaleString("ru-RU")}
                </p>
              )}
              <p>
                <span style={{ color: "var(--text-secondary)" }}>Реферер:</span>{" "}
                {detailQ.data?.referrer ? (
                  <span className="font-mono">
                    {detailQ.data.referrer.telegramId}
                    {detailQ.data.referrer.username
                      ? ` @${detailQ.data.referrer.username}`
                      : ""}
                  </span>
                ) : (
                  "—"
                )}
              </p>
              {detailQ.data?.referralMetrics && (
                <p>
                  <span style={{ color: "var(--text-secondary)" }}>
                    Рефералы:
                  </span>{" "}
                  L1 {detailQ.data.referralMetrics.directCount}, L2{" "}
                  {detailQ.data.referralMetrics.level2ReferralsCount}
                </p>
              )}
              {detailQ.data && (
                <p>
                  <span style={{ color: "var(--text-secondary)" }}>
                    Карт в инвентаре (шт.):
                  </span>{" "}
                  {detailQ.data.inventoryTotalCards}
                </p>
              )}
              {detailQ.data?.referralLinks &&
                detailQ.data.referralLinks.length > 0 && (
                  <div className="rounded-lg border overflow-hidden" style={{ borderColor: "var(--border)" }}>
                    <p className="px-2 py-1 text-xs font-medium bg-[var(--bg)]">
                      Реф. ссылки
                    </p>
                    <div className="max-h-28 overflow-y-auto text-xs">
                      <table className="w-full">
                        <tbody>
                          {detailQ.data.referralLinks.map((l) => (
                            <tr key={l.id} className="border-t" style={{ borderColor: "var(--border)" }}>
                              <td className="p-1.5 font-mono">{l.slug}</td>
                              <td className="p-1.5">{l.label}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              {detailQ.data?.deposits && detailQ.data.deposits.length > 0 && (
                <div className="rounded-lg border overflow-hidden" style={{ borderColor: "var(--border)" }}>
                  <p className="px-2 py-1 text-xs font-medium bg-[var(--bg)]">
                    Депозиты (до 100)
                  </p>
                  <div className="max-h-40 overflow-y-auto text-xs font-mono">
                    <table className="w-full">
                      <thead>
                        <tr className="text-left border-b" style={{ borderColor: "var(--border)" }}>
                          <th className="p-1.5">Дата</th>
                          <th className="p-1.5">Сумма</th>
                          <th className="p-1.5">Метод</th>
                          <th className="p-1.5">Статус</th>
                        </tr>
                      </thead>
                      <tbody>
                        {detailQ.data.deposits.map((d) => (
                          <tr key={d.id} className="border-t" style={{ borderColor: "var(--border)" }}>
                            <td className="p-1.5 whitespace-nowrap">
                              {new Date(d.createdAt).toLocaleString("ru-RU", {
                                dateStyle: "short",
                                timeStyle: "short",
                              })}
                            </td>
                            <td className="p-1.5">{d.amount}</td>
                            <td className="p-1.5">{d.provider}</td>
                            <td className="p-1.5">{d.status}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
              {detailQ.data?.withdrawals &&
                detailQ.data.withdrawals.length > 0 && (
                  <div className="rounded-lg border overflow-hidden" style={{ borderColor: "var(--border)" }}>
                    <p className="px-2 py-1 text-xs font-medium bg-[var(--bg)]">
                      Выводы (до 100)
                    </p>
                    <div className="max-h-40 overflow-y-auto text-xs font-mono">
                      <table className="w-full">
                        <thead>
                          <tr className="text-left border-b" style={{ borderColor: "var(--border)" }}>
                            <th className="p-1.5">Дата</th>
                            <th className="p-1.5">Сумма</th>
                            <th className="p-1.5">Статус</th>
                          </tr>
                        </thead>
                        <tbody>
                          {detailQ.data.withdrawals.map((w) => (
                            <tr key={w.id} className="border-t" style={{ borderColor: "var(--border)" }}>
                              <td className="p-1.5 whitespace-nowrap">
                                {new Date(w.createdAt).toLocaleString("ru-RU", {
                                  dateStyle: "short",
                                  timeStyle: "short",
                                })}
                              </td>
                              <td className="p-1.5">{w.amount}</td>
                              <td className="p-1.5">{w.status}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              {ledgerQ.data?.entries && ledgerQ.data.entries.length > 0 && (
                <div className="rounded-lg border overflow-hidden" style={{ borderColor: "var(--border)" }}>
                  <p className="px-2 py-1 text-xs font-medium bg-[var(--bg)]">
                    Лента баланса (депозиты / выводы / реф., до 200+200+200)
                  </p>
                  <div className="max-h-36 overflow-y-auto text-[10px] font-mono">
                    <table className="w-full">
                      <thead>
                        <tr className="border-b text-left" style={{ borderColor: "var(--border)" }}>
                          <th className="p-1">Время</th>
                          <th className="p-1">Тип</th>
                          <th className="p-1">Сумма</th>
                        </tr>
                      </thead>
                      <tbody>
                        {ledgerQ.data.entries.slice(0, 40).map((e) => (
                          <tr key={e.ref} className="border-t" style={{ borderColor: "var(--border)" }}>
                            <td className="p-1 whitespace-nowrap">
                              {new Date(e.at).toLocaleString("ru-RU", {
                                dateStyle: "short",
                                timeStyle: "short",
                              })}
                            </td>
                            <td className="p-1">{e.type}</td>
                            <td className="p-1">{e.amount}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
              {(invQ.isLoading || (invQ.data?.items?.length ?? 0) > 0) && (
                <div className="rounded-lg border overflow-hidden" style={{ borderColor: "var(--border)" }}>
                  <p className="px-2 py-1 text-xs font-medium bg-[var(--bg)]">
                    Инвентарь (агрегация по подаркам/уровням)
                  </p>
                  {invQ.isLoading ? (
                    <p className="p-2 text-xs" style={{ color: "var(--text-secondary)" }}>
                      Загрузка…
                    </p>
                  ) : (
                    <div className="max-h-40 overflow-y-auto text-[10px] font-mono">
                      <table className="w-full">
                        <thead>
                          <tr className="text-left border-b" style={{ borderColor: "var(--border)" }}>
                            <th className="p-1.5">Подарок</th>
                            <th className="p-1.5">Lvl</th>
                            <th className="p-1.5">Trade</th>
                            <th className="p-1.5 text-right">Qty</th>
                          </tr>
                        </thead>
                        <tbody>
                          {(invQ.data?.items ?? []).map((it) => (
                            <tr
                              key={`${it.giftId}-${it.level}-${it.isTradeable}`}
                              className="border-t"
                              style={{ borderColor: "var(--border)" }}
                            >
                              <td className="p-1.5">
                                {it.giftName}
                                {it.giftRarity ? ` (${it.giftRarity})` : ""}
                              </td>
                              <td className="p-1.5">{it.level}</td>
                              <td className="p-1.5">{it.isTradeable ? "yes" : "no"}</td>
                              <td className="p-1.5 text-right">{it.quantity}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}
              {(activityQ.isLoading || (activityQ.data?.logs?.length ?? 0) > 0) && (
                <div className="rounded-lg border overflow-hidden" style={{ borderColor: "var(--border)" }}>
                  <p className="px-2 py-1 text-xs font-medium bg-[var(--bg)]">
                    История действий (UserActivityLog)
                  </p>
                  {activityQ.isLoading ? (
                    <p className="p-2 text-xs" style={{ color: "var(--text-secondary)" }}>
                      Загрузка…
                    </p>
                  ) : (
                    <div className="max-h-40 overflow-y-auto text-[10px] font-mono">
                      <table className="w-full">
                        <thead>
                          <tr className="text-left border-b" style={{ borderColor: "var(--border)" }}>
                            <th className="p-1.5">Дата</th>
                            <th className="p-1.5">Событие</th>
                          </tr>
                        </thead>
                        <tbody>
                          {(activityQ.data?.logs ?? []).map((r) => (
                            <tr
                              key={r.id}
                              className="border-t"
                              style={{ borderColor: "var(--border)" }}
                            >
                              <td className="p-1.5 whitespace-nowrap">
                                {new Date(r.createdAt).toLocaleString("ru-RU", {
                                  dateStyle: "short",
                                  timeStyle: "short",
                                })}
                              </td>
                              <td className="p-1.5">
                                {r.kind}
                                {r.giftName ? ` · ${r.giftName}` : ""}
                                {r.rarity ? ` (${r.rarity})` : ""}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}
              {detailQ.data && (
                <div className="rounded-lg border p-2 space-y-2" style={{ borderColor: "var(--border)" }}>
                  <p className="text-xs font-medium">Реф. ссылки (до 10)</p>
                  <div className="flex flex-wrap gap-1">
                    <input
                      value={refSlug}
                      onChange={(e) => setRefSlug(e.target.value)}
                      placeholder="slug"
                      className="flex-1 min-w-[100px] min-h-[40px] px-2 rounded border text-xs font-mono"
                      style={{ borderColor: "var(--border)" }}
                    />
                    <input
                      value={refLabel}
                      onChange={(e) => setRefLabel(e.target.value)}
                      placeholder="подпись"
                      className="flex-1 min-w-[100px] min-h-[40px] px-2 rounded border text-xs"
                      style={{ borderColor: "var(--border)" }}
                    />
                    <button
                      type="button"
                      disabled={busy || !selected}
                      onClick={async () => {
                        if (!selected) return;
                        try {
                          await createRefMut.mutateAsync({
                            userId: selected.id,
                            body: { slug: refSlug, label: refLabel || refSlug },
                          });
                          setRefSlug("");
                          setRefLabel("");
                          detailQ.refetch();
                        } catch (e: unknown) {
                          alert(e instanceof Error ? e.message : "Ошибка");
                        }
                      }}
                      className="px-2 py-1 rounded bg-purple-600 text-white text-xs min-h-[40px]"
                    >
                      +
                    </button>
                  </div>
                  <ul className="text-xs space-y-1">
                    {(detailQ.data.referralLinks ?? []).map((l) => (
                      <li key={l.id} className="flex justify-between gap-2 items-center">
                        <span className="font-mono">{l.slug}</span>
                        <button
                          type="button"
                          className="text-red-600 underline shrink-0"
                          onClick={async () => {
                            if (!confirm("Удалить ссылку?")) return;
                            try {
                              await delRefMut.mutateAsync(l.id);
                              detailQ.refetch();
                            } catch (e: unknown) {
                              alert(e instanceof Error ? e.message : "Ошибка");
                            }
                          }}
                        >
                          Удалить
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              <div className="rounded-lg border p-2 space-y-2" style={{ borderColor: "var(--border)" }}>
                <p className="text-xs font-medium">Выдать / снять карточки</p>
                <select
                  value={grantGiftId}
                  onChange={(e) => setGrantGiftId(e.target.value)}
                  className="w-full min-h-[40px] px-2 rounded border text-xs"
                  style={{ borderColor: "var(--border)" }}
                >
                  <option value="">— подарок —</option>
                  {(giftsQ.data ?? []).map((g) => (
                    <option key={g.id} value={g.id}>
                      {g.name}
                    </option>
                  ))}
                </select>
                <div className="flex flex-wrap gap-2">
                  <select
                    value={grantLevel}
                    onChange={(e) => setGrantLevel(e.target.value)}
                    className="min-h-[40px] px-2 rounded border text-xs"
                    style={{ borderColor: "var(--border)" }}
                  >
                    {["L0","L1","L2","L3","L4","L5","L6","L7","L8","L9","L10"].map((lv) => (
                      <option key={lv} value={lv}>{lv}</option>
                    ))}
                  </select>
                  <input
                    type="number"
                    min={1}
                    value={grantQty}
                    onChange={(e) => setGrantQty(e.target.value)}
                    className="w-20 min-h-[40px] px-2 rounded border text-xs"
                    style={{ borderColor: "var(--border)" }}
                  />
                  <label className="flex items-center gap-1 text-xs">
                    <input
                      type="checkbox"
                      checked={grantTrade}
                      onChange={(e) => setGrantTrade(e.target.checked)}
                    />
                    trade
                  </label>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    disabled={busy || !selected || !grantGiftId}
                    onClick={async () => {
                      if (!selected || !grantGiftId) return;
                      const q = parseInt(grantQty, 10);
                      if (!Number.isFinite(q) || q < 1) return;
                      try {
                        await grantMut.mutateAsync({
                          userId: selected.id,
                          giftId: grantGiftId,
                          level: grantLevel,
                          quantity: q,
                          isTradeable: grantTrade,
                        });
                        detailQ.refetch();
                        alert("Выдано");
                      } catch (e: unknown) {
                        alert(e instanceof Error ? e.message : "Ошибка");
                      }
                    }}
                    className="px-3 py-2 rounded bg-emerald-700 text-white text-xs"
                  >
                    Выдать
                  </button>
                  <button
                    type="button"
                    disabled={busy || !selected || !grantGiftId}
                    onClick={async () => {
                      if (!selected || !grantGiftId) return;
                      if (!confirm("Удалить предметы с этим gift/level/trade из инвентаря?")) return;
                      try {
                        const r = await removeMut.mutateAsync({
                          userId: selected.id,
                          giftId: grantGiftId,
                          level: grantLevel,
                          isTradeable: grantTrade,
                        });
                        alert(`Удалено строк: ${r.deletedCount}`);
                        detailQ.refetch();
                      } catch (e: unknown) {
                        alert(e instanceof Error ? e.message : "Ошибка");
                      }
                    }}
                    className="px-3 py-2 rounded border border-red-500 text-red-700 text-xs"
                  >
                    Снять по фильтру
                  </button>
                </div>
              </div>
              <div
                className="rounded-lg border p-2 space-y-1"
                style={{ borderColor: "var(--border)" }}
              >
                <p className="text-xs font-medium">Коллекция (крафт + клеймы)</p>
                <p className="text-[11px]" style={{ color: "var(--text-secondary)" }}>
                  Удаляет ячейки крафта и записи клеймов наград коллекции для этого
                  пользователя.
                </p>
                <button
                  type="button"
                  disabled={busy || !selected}
                  onClick={async () => {
                    if (!selected) return;
                    if (
                      !confirm(
                        "Сбросить прогресс коллекции (крафт + клеймы) для этого пользователя?"
                      )
                    )
                      return;
                    try {
                      const r = await resetColMut.mutateAsync(selected.id);
                      alert(
                        `Удалено: крафт ${r.deletedCraftItems}, клеймы ${r.deletedPrizeClaims}`
                      );
                    } catch (e: unknown) {
                      alert(e instanceof Error ? e.message : "Ошибка");
                    }
                  }}
                  className="px-3 py-2 rounded border border-amber-600 text-amber-900 text-xs min-h-[40px]"
                >
                  Сбросить коллекцию
                </button>
              </div>
              {cardUser?.bannedUntil && (
                <p className="text-xs text-red-700">
                  Временный бан до:{" "}
                  {new Date(cardUser.bannedUntil).toLocaleString("ru-RU")}
                </p>
              )}
              <p>
                <span style={{ color: "var(--text-secondary)" }}>Email:</span>{" "}
                {(cardUser?.email ?? selected.email)
                  ? `${(cardUser?.email ?? selected.email)!.email}${
                      (cardUser?.email ?? selected.email)!.isVerified ? " ✓" : ""
                    }`
                  : "—"}
              </p>
              <label className="block">
                <span className="font-medium">TON кошелёк</span>
                <input
                  value={walletTon}
                  onChange={(e) => setWalletTon(e.target.value)}
                  className="mt-1 w-full min-h-[44px] px-3 rounded-lg border-2 font-mono text-xs"
                  style={{
                    borderColor: "var(--border)",
                    backgroundColor: "var(--bg)",
                    color: "var(--text)",
                  }}
                />
              </label>
              <label className="block">
                <span className="font-medium">Крипто кошелёк</span>
                <input
                  value={walletCrypto}
                  onChange={(e) => setWalletCrypto(e.target.value)}
                  className="mt-1 w-full min-h-[44px] px-3 rounded-lg border-2 font-mono text-xs"
                  style={{
                    borderColor: "var(--border)",
                    backgroundColor: "var(--bg)",
                    color: "var(--text)",
                  }}
                />
              </label>
              <button
                type="button"
                disabled={busy}
                onClick={handleSaveWallets}
                className="w-full py-2 rounded-lg border-2 font-medium min-h-[44px] flex items-center justify-center gap-2"
                style={{ borderColor: "var(--border)" }}
              >
                {walletsMut.isPending ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  "Сохранить кошельки"
                )}
              </button>
              <label className="block">
                <span className="font-medium">Баланс</span>
                <input
                  value={balanceEdit}
                  onChange={(e) => setBalanceEdit(e.target.value)}
                  className="mt-1 w-full min-h-[44px] px-3 rounded-lg border-2 font-mono"
                  style={{
                    borderColor: "var(--border)",
                    backgroundColor: "var(--bg)",
                    color: "var(--text)",
                  }}
                />
              </label>
              <button
                type="button"
                disabled={busy}
                onClick={handleSaveBalance}
                className="w-full py-3 rounded-lg bg-purple-600 text-white font-medium min-h-[44px] flex items-center justify-center gap-2"
              >
                {balMut.isPending ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Wallet className="w-4 h-4" />
                )}
                Сохранить баланс
              </button>
              <div className="grid grid-cols-1 gap-2 pt-2">
                {selected.role !== "ADMIN" && (
                  <>
                    {!bannedForActions && (
                      <div
                        className="rounded-lg border p-2 space-y-2 text-xs"
                        style={{ borderColor: "var(--border)" }}
                      >
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={tempBan}
                            onChange={(e) => setTempBan(e.target.checked)}
                          />
                          Временный бан до даты
                        </label>
                        {tempBan && (
                          <input
                            type="datetime-local"
                            value={banUntilLocal}
                            onChange={(e) => setBanUntilLocal(e.target.value)}
                            className="w-full min-h-[40px] px-2 rounded border-2"
                            style={{ borderColor: "var(--border)" }}
                          />
                        )}
                      </div>
                    )}
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() =>
                        handleBanToggle(selected, !bannedForActions)
                      }
                      className="flex items-center justify-center gap-2 py-3 rounded-lg border-2 min-h-[44px]"
                      style={{ borderColor: "var(--border)" }}
                    >
                      <Ban className="w-4 h-4" />
                      {bannedForActions ? "Разбанить" : "Забанить"}
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => handleArchive(selected)}
                      className="flex items-center justify-center gap-2 py-3 rounded-lg border-2 border-amber-600 text-amber-800 min-h-[44px]"
                    >
                      <Package className="w-4 h-4" />
                      Архивировать предметы
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => handleDelete(selected)}
                      className="flex items-center justify-center gap-2 py-3 rounded-lg bg-red-600 text-white min-h-[44px]"
                    >
                      <Trash2 className="w-4 h-4" />
                      Удалить пользователя
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
