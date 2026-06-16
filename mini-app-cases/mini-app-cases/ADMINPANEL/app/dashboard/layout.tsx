"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useAuthStore } from "../../store/authStore";
import {
  LayoutDashboard,
  Users,
  Gamepad2,
  Target,
  BarChart3,
  Settings,
  LogOut,
  Image,
  TrendingUp,
  Gift,
  Zap,
  CreditCard,
  Calendar,
  Menu,
  X,
  Wallet,
  Store,
  Gavel,
} from "lucide-react";
import { Trophy } from "lucide-react";

const navigationItems = [
  {
    href: "/dashboard",
    label: "Главная",
    icon: LayoutDashboard,
    exact: true,
  },
  {
    href: "/dashboard/users",
    label: "Пользователи",
    icon: Users,
    exact: false,
  },
  {
    href: "/dashboard/items",
    label: "Предметы",
    icon: Gamepad2,
    exact: false,
  },
  {
    href: "/dashboard/levels",
    label: "Уровни",
    icon: Target,
    exact: false,
  },
  {
    href: "/dashboard/analytics",
    label: "Аналитика",
    icon: BarChart3,
    exact: false,
  },
  {
    href: "/dashboard/banners",
    label: "Баннеры",
    icon: Image,
    exact: false,
  },
  {
    href: "/dashboard/referrals",
    label: "Рефералы",
    icon: TrendingUp,
    exact: false,
  },
  {
    href: "/dashboard/raffles",
    label: "Розыгрыши",
    icon: Gift,
    exact: false,
  },
  {
    href: "/dashboard/hall-of-fame",
    label: "Зал славы",
    icon: Trophy,
    exact: false,
  },
  {
    href: "/dashboard/gift-steps",
    label: "Шаги подарков",
    icon: Zap,
    exact: false,
  },
  {
    href: "/dashboard/collection",
    label: "Коллекции",
    icon: Target,
    exact: false,
  },
  {
    href: "/dashboard/withdrawals",
    label: "Выводы",
    icon: CreditCard,
    exact: false,
  },
  {
    href: "/dashboard/deposits",
    label: "Депозиты",
    icon: Wallet,
    exact: false,
  },
  {
    href: "/dashboard/market",
    label: "Рынок",
    icon: Store,
    exact: false,
  },
  {
    href: "/dashboard/auctions",
    label: "Аукционы",
    icon: Gavel,
    exact: false,
  },
  {
    href: "/dashboard/holiday-packs",
    label: "Праздничные Паки",
    icon: Calendar,
    exact: false,
  },
  {
    href: "/dashboard/payment-systems",
    label: "Платёжные системы",
    icon: Wallet,
    exact: false,
  },
  {
    href: "/dashboard/settings",
    label: "Настройки",
    icon: Settings,
    exact: false,
  },
];

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [navOpen, setNavOpen] = useState(false);
  const [authReady, setAuthReady] = useState(false);

  useEffect(() => {
    const timeout = setTimeout(() => setAuthReady(true), 800);
    const finish = () => {
      clearTimeout(timeout);
      setAuthReady(true);
    };
    const persistApi = useAuthStore.persist as typeof useAuthStore.persist & {
      hasHydrated?: () => boolean;
    };
    if (persistApi.hasHydrated?.()) finish();
    else persistApi.onFinishHydration?.(finish);
    return () => clearTimeout(timeout);
  }, []);

  useEffect(() => {
    if (!authReady) return;
    const { adminOtpToken } = useAuthStore.getState();
    if (!adminOtpToken) {
      router.replace("/");
    }
  }, [authReady, router]);

  useEffect(() => {
    setNavOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!navOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [navOpen]);

  const isActiveLink = (href: string, exact: boolean) => {
    if (exact) {
      return pathname === href;
    }
    return pathname.startsWith(href);
  };

  if (!authReady) {
    return (
      <div
        className="flex min-h-dvh items-center justify-center"
        style={{ backgroundColor: "var(--bg)" }}
      >
        <p className="text-gray-600 font-medium">Загрузка…</p>
      </div>
    );
  }

  const NavLinks = ({ onNavigate }: { onNavigate?: () => void }) => (
    <>
      {navigationItems.map((item) => {
        const Icon = item.icon;
        const isActive = isActiveLink(item.href, item.exact);

        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            className={`flex items-center gap-3 px-4 py-3 rounded font-medium min-h-[44px] ${
              isActive ? "bg-white/20 text-white" : "text-white/80"
            }`}
          >
            <Icon className="w-5 h-5 shrink-0" />
            <span className="truncate">{item.label}</span>
          </Link>
        );
      })}
    </>
  );

  return (
    <div
      className="flex min-h-dvh md:h-screen md:min-h-0"
      style={{ backgroundColor: "var(--bg)" }}
    >
      {navOpen && (
        <button
          type="button"
          aria-label="Закрыть меню"
          className="fixed inset-0 z-40 bg-black/45 md:hidden"
          onClick={() => setNavOpen(false)}
        />
      )}

      <aside
        className={[
          "fixed z-50 inset-y-0 left-0 flex w-[min(18rem,88vw)] max-w-[100vw] flex-col border-r-2 transition-transform duration-200 ease-out md:static md:z-auto md:w-64 md:max-w-none md:translate-x-0",
          navOpen ? "translate-x-0" : "-translate-x-full",
        ].join(" ")}
        style={{
          backgroundColor: "#9390A5",
          borderColor: "#7a7591",
          paddingBottom: "max(1rem, env(safe-area-inset-bottom))",
          paddingTop: "max(0px, env(safe-area-inset-top))",
        }}
      >
        <div className="flex items-center justify-between gap-2 p-4 border-b border-white/10 md:block md:p-6">
          <div className="min-w-0">
            <h2 className="text-xl md:text-2xl font-black text-white truncate">
              MergeVerse
            </h2>
            <p className="text-xs md:text-sm text-white/70 font-medium">
              Админ панель
            </p>
          </div>
          <button
            type="button"
            aria-label="Закрыть"
            className="md:hidden p-2 rounded text-white/90 hover:bg-white/10 min-h-[44px] min-w-[44px] flex items-center justify-center"
            onClick={() => setNavOpen(false)}
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto p-3 md:p-4 space-y-1">
          <NavLinks onNavigate={() => setNavOpen(false)} />
        </nav>

        <div className="p-3 md:p-4 border-t border-white/10 shrink-0">
          <Link
            href="/"
            onClick={() => {
              setNavOpen(false);
              useAuthStore.getState().clearAllAuth();
            }}
            className="flex items-center gap-3 w-full px-4 py-3 rounded text-white/80 font-medium min-h-[44px]"
          >
            <LogOut className="w-5 h-5 shrink-0" />
            Выход
          </Link>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col md:min-h-0">
        <header
          className="sticky top-0 z-30 flex items-center gap-3 border-b-2 px-3 py-2 md:hidden shrink-0"
          style={{
            backgroundColor: "#9390A5",
            borderColor: "#7a7591",
            paddingTop: "max(0.5rem, env(safe-area-inset-top))",
          }}
        >
          <button
            type="button"
            aria-label="Открыть меню"
            className="flex h-11 w-11 items-center justify-center rounded text-white hover:bg-white/10"
            onClick={() => setNavOpen(true)}
          >
            <Menu className="w-6 h-6" />
          </button>
          <span className="font-bold text-white truncate">MergeVerse Admin</span>
        </header>

        <main
          className="flex-1 min-h-0 overflow-y-auto overscroll-y-contain [touch-action:pan-y]"
          style={{ backgroundColor: "var(--bg)" }}
        >
          {children}
        </main>
      </div>
    </div>
  );
}
