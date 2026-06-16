"use client";

import { useCallback, useState } from "react";

export type SortDir = "asc" | "desc";

export function useClientTableSort<K extends string>() {
  const [sortKey, setSortKey] = useState<K | null>(null);
  const [dir, setDir] = useState<SortDir>("asc");
  const toggle = useCallback((key: K) => {
    setSortKey((prev) => {
      if (prev === key) {
        setDir((d) => (d === "asc" ? "desc" : "asc"));
        return prev;
      }
      setDir("asc");
      return key;
    });
  }, []);
  return { sortKey, dir, toggle };
}

export function applySort<T>(
  rows: T[],
  sortKey: string | null,
  dir: SortDir,
  getSortValue: (row: T, key: string) => string | number
): T[] {
  if (!sortKey) return rows;
  const m = dir === "asc" ? 1 : -1;
  return [...rows].sort((a, b) => {
    const va = getSortValue(a, sortKey);
    const vb = getSortValue(b, sortKey);
    if (typeof va === "number" && typeof vb === "number") {
      return (va - vb) * m;
    }
    return String(va).localeCompare(String(vb), "ru", { numeric: true }) * m;
  });
}

export function SortTh<K extends string>({
  label,
  colKey,
  activeKey,
  dir,
  onToggle,
  className = "",
  align = "left",
}: {
  label: string;
  colKey: K;
  activeKey: K | null;
  dir: SortDir;
  onToggle: (k: K) => void;
  className?: string;
  align?: "left" | "right" | "center";
}) {
  const active = activeKey === colKey;
  const arrow = !active ? "↕" : dir === "asc" ? "↑" : "↓";
  const ta =
    align === "right"
      ? "text-right"
      : align === "center"
        ? "text-center"
        : "text-left";
  return (
    <th
      scope="col"
      className={`${ta} p-3 font-semibold select-none cursor-pointer hover:opacity-80 ${className}`}
      onClick={() => onToggle(colKey)}
    >
      <span className="inline-flex items-center gap-1">
        {label}
        <span className="text-xs opacity-60 font-normal">{arrow}</span>
      </span>
    </th>
  );
}
