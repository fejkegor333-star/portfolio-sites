"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useAuthStore } from "../store/authStore";
import axios from "axios";

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL || "https://testappdgsg.sbs/api";

async function requestEmailCodeAndGoToOtp(router: {
  push: (href: string) => void;
}): Promise<void> {
  await axios.post(
    `${API_BASE}/admin/auth/email/request-code`,
    {},
    {
      timeout: 30000,
    },
  );
  router.push("/verify-otp");
}

export default function Home() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const clearAdminOtp = useAuthStore((s) => s.clearAdminOtp);
  const adminOtpToken = useAuthStore((s) => s.adminOtpToken);

  useEffect(() => {
    if (adminOtpToken) {
      router.replace("/dashboard");
    }
  }, [adminOtpToken, router]);

  const handleSendCode = async () => {
    setError("");
    setLoading(true);
    try {
      clearAdminOtp();
      await requestEmailCodeAndGoToOtp(router);
    } catch (err: unknown) {
      const ax = err as { response?: { data?: { message?: string } }; message?: string };
      setError(
        ax.response?.data?.message ||
          ax.message ||
          "Не удалось отправить код на почту. Проверьте ADMIN_PANEL_OTP_EMAIL и SMTP в .env бэкенда.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen flex flex-col items-center justify-center p-4 bg-gray-50">
      <h1 className="absolute top-12 left-1/2 -translate-x-1/2 text-3xl font-black text-purple-600">
        MergeVerse
      </h1>

      <div className="w-full max-w-md p-8 space-y-6 rounded-xl border-2 bg-white shadow-lg">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900">Админ-панель</h2>
          <p className="mt-2 text-gray-600">
            Нажмите кнопку ниже — на почту из ADMIN_PANEL_OTP_EMAIL придёт 6-значный код.
          </p>
        </div>

        {error && (
          <div className="p-3 rounded-lg bg-red-100 text-red-600 text-sm">
            {error}
          </div>
        )}

        <button
          type="button"
          disabled={loading}
          onClick={handleSendCode}
          className="w-full py-3 px-4 rounded-lg font-bold text-white bg-purple-600 hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {loading ? "Отправка…" : "Отправить код на почту"}
        </button>

        <div className="text-center">
          <div className="inline-flex items-center px-4 py-2 rounded-lg bg-purple-100 text-purple-900">
            <span className="text-sm font-medium">🔒 Доступ только по коду</span>
          </div>
        </div>
      </div>

      <p className="mt-8 text-center text-sm text-gray-600">
        © MergeVerse. Вход по коду из письма (заголовок X-Admin-Otp-Token).
      </p>
    </main>
  );
}
