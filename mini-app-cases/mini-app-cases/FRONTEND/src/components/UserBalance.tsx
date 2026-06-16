"use client";

import { useAuthStore } from "@/store/authStore";
import { DollarSign } from "lucide-react";

export function UserBalance() {
  const { user, isAuthenticated } = useAuthStore();

  if (!isAuthenticated || !user) {
    return null;
  }

  return (
    <div
      className="flex items-center gap-2 px-4 py-2 rounded-xl font-bold"
      style={{
        background: "linear-gradient(135deg, #FFD700 0%, #FFA500 100%)",
        color: "#1a1a1a",
      }}
    >
      <DollarSign className="w-5 h-5" />
      <span>{user.balance.toFixed(2)}</span>
    </div>
  );
}
