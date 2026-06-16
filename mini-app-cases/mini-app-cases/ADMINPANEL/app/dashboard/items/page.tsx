"use client";

import { useQuery } from "@tanstack/react-query";
import { publicApi, type PublicGift } from "../../../lib/api/publicApi";
import { Loader2 } from "lucide-react";

export default function ItemsPage() {
  const { data, isLoading, error } = useQuery({
    queryKey: ["public", "gifts"],
    queryFn: publicApi.getGifts,
  });

  const gifts = data ?? [];

  return (
    <div className="p-4 sm:p-6 max-w-7xl mx-auto pb-[max(1rem,env(safe-area-inset-bottom))]">
      <div className="mb-6">
        <h1
          className="text-2xl sm:text-3xl font-bold"
          style={{ color: "var(--text)" }}
        >
          Подарки (каталог)
        </h1>
        <p className="text-sm mt-1" style={{ color: "var(--text-secondary)" }}>
          Данные из публичного API{" "}
          <code className="text-xs bg-black/5 px-1 rounded">GET /api/gift</code>
          . Редактирование — через БД / seed (отдельного admin CRUD нет).
        </p>
      </div>

      {error && (
        <div className="mb-4 p-4 rounded-lg border-2 border-red-300 bg-red-50 text-red-800 text-sm">
          {(error as Error).message || "Ошибка загрузки"}
        </div>
      )}

      {isLoading ? (
        <div className="flex justify-center py-16">
          <Loader2 className="w-10 h-10 animate-spin text-purple-600" />
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {gifts.map((g: PublicGift) => (
            <div
              key={g.id}
              className="rounded-xl border-2 overflow-hidden flex flex-col"
              style={{
                backgroundColor: "var(--surface)",
                borderColor: "var(--border)",
              }}
            >
              <div className="aspect-square bg-black/5 relative">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={g.url}
                  alt={g.name}
                  className="w-full h-full object-contain p-2"
                />
              </div>
              <div className="p-3 flex-1">
                <p className="font-semibold text-sm" style={{ color: "var(--text)" }}>
                  {g.name}
                </p>
                <p
                  className="text-xs mt-1"
                  style={{ color: "var(--text-secondary)" }}
                >
                  {g.rarity}
                </p>
                <p className="font-mono text-[10px] mt-2 break-all opacity-60">
                  {g.id}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}

      {!isLoading && gifts.length === 0 && (
        <p style={{ color: "var(--text-secondary)" }}>Каталог пуст</p>
      )}
    </div>
  );
}
