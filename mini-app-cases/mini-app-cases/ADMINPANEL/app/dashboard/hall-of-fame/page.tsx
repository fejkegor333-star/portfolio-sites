"use client";

import { useMemo } from "react";
import { useHallOfFame } from "../../../hooks/useAdmin";
import { PageExportButtons } from "../../../components/PageExportButtons";
import { Loader2 } from "lucide-react";

export default function HallOfFamePage() {
  const q = useHallOfFame(30);
  const rows = q.data ?? [];

  const exportRows = useMemo(() => {
    const out: (string | number)[][] = [["username", "gift", "rarity", "photo", "giftUrl"]];
    for (const r of rows) {
      out.push([
        r.username ?? "",
        r.gift?.name ?? "",
        r.gift?.rarity ?? "",
        r.photo ?? "",
        r.gift?.url ?? "",
      ]);
    }
    return out;
  }, [rows]);

  return (
    <div className="p-4 sm:p-6 max-w-5xl mx-auto space-y-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold" style={{ color: "var(--text)" }}>
            Зал славы
          </h1>
          <p className="text-sm mt-1" style={{ color: "var(--text-secondary)" }}>
            Последние победители розыгрышей (read-only). Источник:{" "}
            <code className="text-xs bg-black/5 px-1 rounded">GET /admin/hall-of-fame</code>
          </p>
        </div>
        <PageExportButtons
          baseName={`hall-of-fame-${new Date().toISOString().slice(0, 10)}`}
          pdfTitle="Зал славы"
          rows={exportRows}
          disabled={!rows.length}
        />
      </div>

      {q.isLoading ? (
        <div className="flex justify-center py-16">
          <Loader2 className="w-10 h-10 animate-spin text-purple-600" />
        </div>
      ) : q.error ? (
        <div className="p-4 rounded-lg border-2 border-red-300 bg-red-50 text-red-800 text-sm">
          {(q.error as Error).message || "Ошибка загрузки"}
        </div>
      ) : rows.length === 0 ? (
        <p style={{ color: "var(--text-secondary)" }}>Пусто</p>
      ) : (
        <div
          className="rounded-xl border-2 overflow-hidden"
          style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)" }}
        >
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead style={{ backgroundColor: "var(--bg)" }}>
                <tr>
                  <th className="text-left p-2 font-semibold">Победитель</th>
                  <th className="text-left p-2 font-semibold">Подарок</th>
                  <th className="text-left p-2 font-semibold">Редкость</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r, idx) => (
                  <tr key={`${r.username ?? "u"}-${idx}`} className="border-t" style={{ borderColor: "var(--border)" }}>
                    <td className="p-2">{r.username ?? "—"}</td>
                    <td className="p-2">{r.gift?.name ?? "—"}</td>
                    <td className="p-2">{r.gift?.rarity ?? "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

