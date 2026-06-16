"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useProfileQuery } from "@/hooks/useAuthQuery";
import { AdminDashboard } from "@/components/pages/AdminDashboard";
import { axiosInstance } from "@/lib/api";
import { clearAdminOtpToken, getAdminOtpToken } from "@/lib/adminOtp";

export default function AdminPage() {
  const router = useRouter();
  const { data: profile, isLoading, isError } = useProfileQuery();
  const [loadingOtp, setLoadingOtp] = useState(false);
  const [otpError, setOtpError] = useState<string>("");

  // If we already have OTP token, go to dashboard view directly.
  useEffect(() => {
    const otp = getAdminOtpToken();
    if (otp) router.replace("/admin/dashboard");
  }, [router]);

  if (isLoading) {
    return (
      <div
        className="min-h-screen flex flex-col items-center justify-center gap-3 p-8"
        style={{ backgroundColor: "var(--bg)" }}
      >
        <p className="text-(--text) font-medium">Загрузка…</p>
      </div>
    );
  }

  if (isError || !profile) {
    return (
      <div
        className="min-h-screen flex flex-col items-center justify-center gap-4 p-8 text-center"
        style={{ backgroundColor: "var(--bg)" }}
      >
        <p className="text-(--text)">Войдите в приложение, чтобы открыть админку.</p>
        <Link
          href="/"
          className="text-(--color-gold) font-bold underline underline-offset-2"
        >
          На главную
        </Link>
      </div>
    );
  }

  if (profile.role !== "ADMIN") {
    return (
      <div
        className="min-h-screen flex flex-col items-center justify-center gap-4 p-8 text-center"
        style={{ backgroundColor: "var(--bg)" }}
      >
        <p className="text-(--text) font-semibold">
          Доступ только для администраторов.
        </p>
        <Link
          href="/"
          className="text-(--color-gold) font-bold underline underline-offset-2"
        >
          На главную
        </Link>
      </div>
    );
  }

  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center gap-4 p-8 text-center"
      style={{ backgroundColor: "var(--bg)" }}
    >
      <h1 className="text-(--text) text-2xl font-black">Админ-панель</h1>
      <p className="text-(--text-secondary) max-w-md">
        Чтобы открыть админ-панель, запросите 6-значный код на почту администратора и
        введите его.
      </p>

      {otpError ? (
        <div className="max-w-md w-full rounded-xl border border-red-300 bg-red-50 p-3 text-sm text-red-700">
          {otpError}
        </div>
      ) : null}

      <button
        type="button"
        disabled={loadingOtp}
        onClick={async () => {
          setOtpError("");
          setLoadingOtp(true);
          try {
            clearAdminOtpToken();
            await axiosInstance.post("/admin/auth/email/request-code", {});
            router.push("/admin/verify-otp");
          } catch (e: any) {
            const msg =
              e?.response?.data?.message ||
              e?.message ||
              "Не удалось отправить код. Проверьте ADMIN_PANEL_OTP_EMAIL и SMTP на бэкенде.";
            setOtpError(String(msg));
          } finally {
            setLoadingOtp(false);
          }
        }}
        className="px-5 py-3 rounded-xl font-black bg-[#F7D250] text-black border-2 border-black/10 shadow-md disabled:opacity-60"
      >
        {loadingOtp ? "Отправка…" : "Отправить код на почту"}
      </button>

      <Link
        href="/"
        className="text-(--color-gold) font-bold underline underline-offset-2"
      >
        Назад в приложение
      </Link>
    </div>
  );
}
