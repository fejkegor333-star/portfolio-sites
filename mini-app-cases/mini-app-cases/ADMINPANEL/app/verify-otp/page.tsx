"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";
import { useAuthStore } from "../../store/authStore";

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL || "https://testappdgsg.sbs/api";

export default function VerifyOtpPage() {
  const router = useRouter();
  const adminOtpToken = useAuthStore((s) => s.adminOtpToken);
  const setAdminOtpToken = useAuthStore((s) => s.setAdminOtpToken);
  const clearAllAuth = useAuthStore((s) => s.clearAllAuth);

  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const timeout = setTimeout(() => setHydrated(true), 800);
    const finish = () => {
      clearTimeout(timeout);
      setHydrated(true);
    };
    const persistApi = useAuthStore.persist as typeof useAuthStore.persist & {
      hasHydrated?: () => boolean;
    };
    if (persistApi.hasHydrated?.()) finish();
    else {
      const unsub = persistApi.onFinishHydration?.(finish);
      return () => {
        clearTimeout(timeout);
        if (typeof unsub === "function") unsub();
      };
    }
    return () => clearTimeout(timeout);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    if (adminOtpToken) {
      router.replace("/dashboard");
    }
  }, [hydrated, adminOtpToken, router]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const { data } = await axios.post<{ adminOtpToken: string }>(
        `${API_BASE}/admin/auth/email/verify`,
        { code: code.replace(/\D/g, "").slice(0, 6) },
        {
          headers: {
            "Content-Type": "application/json",
          },
          timeout: 30000,
        },
      );
      if (!data.adminOtpToken) {
        setError("Сервер не вернул токен сессии.");
        return;
      }
      setAdminOtpToken(data.adminOtpToken);
      router.push("/dashboard");
    } catch (err: unknown) {
      const ax = err as {
        response?: { data?: { message?: string | string[] } };
        message?: string;
      };
      const m = ax.response?.data?.message;
      const msg = Array.isArray(m) ? m.join(", ") : m;
      setError(
        msg ||
          ax.message ||
          (err instanceof Error ? err.message : "Неверный код"),
      );
    } finally {
      setLoading(false);
    }
  };

  const resend = async () => {
    setError("");
    setResending(true);
    try {
      await axios.post(
        `${API_BASE}/admin/auth/email/request-code`,
        {},
        {
          timeout: 30000,
        },
      );
    } catch (err: unknown) {
      const ax = err as { response?: { data?: { message?: string } } };
      const status = (err as { response?: { status?: number } }).response
        ?.status;
      setError(
        ax.response?.data?.message ||
          (status === 429
            ? "Слишком часто. Подождите минуту перед повторной отправкой."
            : "Не удалось отправить код."),
      );
    } finally {
      setResending(false);
    }
  };

  if (!hydrated) {
    return (
      <main className="min-h-screen flex items-center justify-center bg-gray-50">
        <p className="text-gray-600">Загрузка…</p>
      </main>
    );
  }

  return (
    <main className="min-h-screen flex flex-col items-center justify-center p-4 bg-gray-50">
      <h1 className="absolute top-12 left-1/2 -translate-x-1/2 text-3xl font-black text-purple-600">
        MergeVerse
      </h1>

      <div className="w-full max-w-md p-8 space-y-6 rounded-xl border-2 bg-white shadow-lg">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900">Код из письма</h2>
          <p className="mt-2 text-gray-600">
            На почту администратора отправлен 6-значный код. Введите его, чтобы
            открыть панель.
          </p>
        </div>

        <form onSubmit={submit} className="space-y-4">
          <div>
            <label
              htmlFor="otp"
              className="block text-sm font-medium mb-2 text-gray-900"
            >
              Код
            </label>
            <input
              id="otp"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              value={code}
              onChange={(e) =>
                setCode(e.target.value.replace(/\D/g, "").slice(0, 6))
              }
              className="w-full px-4 py-3 rounded-lg border-2 border-gray-300 text-center text-2xl tracking-[0.4em] font-mono font-bold focus:outline-none focus:border-purple-500"
              placeholder="000000"
            />
          </div>

          {error && (
            <div className="p-3 rounded-lg bg-red-100 text-red-600 text-sm">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading || code.length !== 6}
            className="w-full py-3 px-4 rounded-lg font-bold text-white bg-purple-600 hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {loading ? "Проверка…" : "Подтвердить"}
          </button>
        </form>

        <div className="flex flex-col gap-2 text-center">
          <button
            type="button"
            disabled={resending}
            onClick={resend}
            className="text-sm font-semibold text-purple-700 hover:underline disabled:opacity-50"
          >
            {resending ? "Отправка…" : "Отправить код ещё раз"}
          </button>
          <button
            type="button"
            onClick={() => {
              clearAllAuth();
              router.replace("/");
            }}
            className="text-sm text-gray-500 hover:underline"
          >
            Назад
          </button>
        </div>
      </div>
    </main>
  );
}
