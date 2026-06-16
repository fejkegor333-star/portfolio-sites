"use client";

import Link from "next/link";
import {
  Users,
  Target,
  DollarSign,
  Package,
  Gift,
  CreditCard,
  Loader2,
} from "lucide-react";
import { useAdminOverview } from "../../hooks/useAdmin";

export default function DashboardPage() {
  const { data, isLoading, error } = useAdminOverview();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[40vh] p-6">
        <Loader2 className="w-10 h-10 animate-spin text-purple-600" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="p-6">
        <p className="text-red-600">
          Не удалось загрузить сводку:{" "}
          {error instanceof Error ? error.message : "ошибка"}
        </p>
      </div>
    );
  }

  const paid = parseFloat(data.completedPaymentsTotal || "0");

  const cards = [
    {
      title: "Пользователи",
      value: data.userCount,
      sub: `забанено: ${data.bannedCount}`,
      href: "/dashboard/users",
      icon: Users,
      color: "bg-purple-600",
    },
    {
      title: "Подарки в БД",
      value: data.giftCount,
      sub: `предметов в инвентарях: ${data.itemCount}`,
      href: "/dashboard/items",
      icon: Package,
      color: "bg-blue-600",
    },
    {
      title: "Активных розыгрышей",
      value: data.activeGiveaways,
      sub: "статус ACTIVE",
      href: "/dashboard/raffles",
      icon: Gift,
      color: "bg-amber-500",
    },
    {
      title: "Выводы в ожидании",
      value: data.pendingPayouts,
      sub: "PENDING / PROCESSING",
      href: "/dashboard/withdrawals",
      icon: CreditCard,
      color: "bg-emerald-600",
    },
    {
      title: "Сумма успешных платежей",
      value: paid.toLocaleString("ru-RU", { maximumFractionDigits: 2 }),
      sub: `транзакций: ${data.completedPaymentsCount}`,
      href: "/dashboard/analytics",
      icon: DollarSign,
      color: "bg-green-600",
    },
  ];

  return (
    <div className="p-4 sm:p-6 max-w-7xl mx-auto pb-[max(1rem,env(safe-area-inset-bottom))]">
      <div className="mb-8">
        <h1
          className="text-3xl sm:text-4xl font-black mb-2"
          style={{ color: "var(--text)" }}
        >
          Панель MergeVerse
        </h1>
        <p
          className="text-base font-medium"
          style={{ color: "var(--text-secondary)" }}
        >
          Агрегаты из базы (admin overview)
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <Link
              key={c.title}
              href={c.href}
              className="rounded-xl border-2 p-5 flex gap-4 items-start hover:opacity-95 transition-opacity"
              style={{
                backgroundColor: "var(--surface)",
                borderColor: "var(--border)",
              }}
            >
              <div className={`p-3 rounded-lg ${c.color}`}>
                <Icon className="w-6 h-6 text-white" />
              </div>
              <div>
                <p
                  className="text-sm font-medium mb-1"
                  style={{ color: "var(--text-secondary)" }}
                >
                  {c.title}
                </p>
                <p
                  className="text-2xl font-black tabular-nums"
                  style={{ color: "var(--text)" }}
                >
                  {c.value}
                </p>
                <p className="text-xs mt-1" style={{ color: "var(--text-secondary)" }}>
                  {c.sub}
                </p>
              </div>
            </Link>
          );
        })}
      </div>

      <div
        className="rounded-xl border-2 p-6"
        style={{
          backgroundColor: "var(--surface)",
          borderColor: "var(--border)",
        }}
      >
        <h2 className="text-xl font-bold mb-4" style={{ color: "var(--text)" }}>
          Быстрые ссылки
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Link
            href="/dashboard/users"
            className="flex items-center gap-3 p-4 rounded-lg border-2 font-semibold"
            style={{ borderColor: "var(--border)" }}
          >
            <Users className="w-5 h-5 text-purple-600" />
            Пользователи
          </Link>
          <Link
            href="/dashboard/collection"
            className="flex items-center gap-3 p-4 rounded-lg border-2 font-semibold"
            style={{ borderColor: "var(--border)" }}
          >
            <Target className="w-5 h-5 text-blue-600" />
            Коллекция (видимость)
          </Link>
          <Link
            href="/dashboard/gift-steps"
            className="flex items-center gap-3 p-4 rounded-lg border-2 font-semibold"
            style={{ borderColor: "var(--border)" }}
          >
            <Gift className="w-5 h-5 text-amber-600" />
            Шаги розыгрыша
          </Link>
          <Link
            href="/dashboard/settings"
            className="flex items-center gap-3 p-4 rounded-lg border-2 font-semibold"
            style={{ borderColor: "var(--border)" }}
          >
            <Package className="w-5 h-5 text-gray-600" />
            Опасные операции
          </Link>
        </div>
      </div>
    </div>
  );
}
