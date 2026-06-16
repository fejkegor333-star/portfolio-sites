"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AdminDashboard } from "@/components/pages/AdminDashboard";
import { clearAdminOtpToken, getAdminOtpToken } from "@/lib/adminOtp";

export default function AdminDashboardPage() {
  const router = useRouter();

  useEffect(() => {
    const otp = getAdminOtpToken();
    if (!otp) router.replace("/admin");
  }, [router]);

  return (
    <div className="min-h-screen bg-(--bg)">
      <div className="p-3 flex justify-end gap-2">
        <button
          type="button"
          onClick={() => {
            clearAdminOtpToken();
            router.replace("/admin");
          }}
          className="px-3 py-2 rounded-lg border border-(--border) text-sm font-bold text-(--text)"
        >
          Сменить код
        </button>
        <Link
          href="/"
          className="px-3 py-2 rounded-lg bg-(--color-gold) text-black text-sm font-black"
        >
          В приложение
        </Link>
      </div>
      <AdminDashboard />
    </div>
  );
}

