"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { axiosInstance } from "@/lib/api";
import { getAdminOtpToken, setAdminOtpToken } from "@/lib/adminOtp";

export default function AdminVerifyOtpPage() {
  const router = useRouter();
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);

  useEffect(() => {
    const otp = getAdminOtpToken();
    if (otp) router.replace("/admin/dashboard");
  }, [router]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const clean = code.replace(/\D/g, "").slice(0, 6);
      const { data } = await axiosInstance.post<{ adminOtpToken: string }>(
        "/admin/auth/email/verify",
        { code: clean }
      );
      if (!data?.adminOtpToken) {
        setError("Сервер не вернул токен сессии.");
        return;
      }
      setAdminOtpToken(data.adminOtpToken);
      router.replace("/admin/dashboard");
    } catch (e: any) {
      const m = e?.response?.data?.message;
      const msg = Array.isArray(m) ? m.join(", ") : m;
      setError(String(msg || e?.message || "Неверный код"));
    } finally {
      setLoading(false);
    }
  };

  const resend = async () => {
    setError("");
    setResending(true);
    try {
      await axiosInstance.post("/admin/auth/email/request-code", {});
    } catch (e: any) {
      const msg =
        e?.response?.data?.message ||
        (e?.response?.status === 429
          ? "Слишком часто. Подождите минуту перед повторной отправкой."
          : e?.message) ||
        "Не удалось отправить код.";
      setError(String(msg));
    } finally {
      setResending(false);
    }
  };

  return (
    <main
      className="min-h-screen flex flex-col items-center justify-center p-4"
      style={{ backgroundColor: "var(--bg)" }}
    >
      <div className="w-full max-w-md p-6 rounded-2xl border border-black/10 shadow-sm bg-white">
        <h1 className="text-xl font-black text-gray-900 text-center">
          Код из письма
        </h1>
        <p className="mt-2 text-sm text-gray-600 text-center">
          Введите 6-значный код, который пришёл на почту администратора.
        </p>

        <form onSubmit={submit} className="mt-5 space-y-3">
          <input
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={6}
            placeholder="000000"
            className="w-full px-4 py-3 rounded-xl border-2 border-gray-300 text-center text-2xl tracking-[0.35em] font-mono font-black focus:outline-none focus:border-purple-500"
          />

          {error ? (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
              {error}
            </div>
          ) : null}

          <button
            type="submit"
            disabled={loading || code.length !== 6}
            className="w-full py-3 rounded-xl font-black text-black bg-[#F7D250] border-2 border-black/10 disabled:opacity-60"
          >
            {loading ? "Проверка…" : "Подтвердить"}
          </button>
        </form>

        <div className="mt-4 flex flex-col gap-2 text-center">
          <button
            type="button"
            disabled={resending}
            onClick={resend}
            className="text-sm font-bold text-purple-700 disabled:opacity-50"
          >
            {resending ? "Отправка…" : "Отправить код ещё раз"}
          </button>
          <Link href="/admin" className="text-sm text-gray-600 underline">
            Назад
          </Link>
        </div>
      </div>
    </main>
  );
}

