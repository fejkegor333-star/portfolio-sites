"use client";

import { useState } from "react";
import { Download, Loader2 } from "lucide-react";
import { downloadCsv } from "../lib/csvDownload";
import { downloadXlsx, downloadPdfTable } from "../lib/exportFormats";

type Props = {
  baseName: string;
  pdfTitle: string;
  rows: (string | number)[][];
  disabled?: boolean;
};

export function PageExportButtons({
  baseName,
  pdfTitle,
  rows,
  disabled,
}: Props) {
  const [busy, setBusy] = useState<null | "xlsx" | "pdf">(null);

  const run = async (kind: "csv" | "xlsx" | "pdf") => {
    if (!rows.length || disabled) return;
    if (kind === "csv") {
      downloadCsv(baseName, rows);
      return;
    }
    setBusy(kind);
    try {
      if (kind === "xlsx") await downloadXlsx(baseName, rows);
      else await downloadPdfTable(`${baseName}.pdf`, pdfTitle, rows);
    } finally {
      setBusy(null);
    }
  };

  const off = disabled || !rows.length;

  return (
    <div className="flex flex-wrap gap-2 items-center">
      <button
        type="button"
        disabled={off}
        onClick={() => run("csv")}
        className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border-2 min-h-[44px] text-sm"
        style={{ borderColor: "var(--border)" }}
      >
        <Download className="w-4 h-4" />
        CSV
      </button>
      <button
        type="button"
        disabled={off || busy !== null}
        onClick={() => run("xlsx")}
        className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border-2 min-h-[44px] text-sm"
        style={{ borderColor: "var(--border)" }}
      >
        {busy === "xlsx" ? (
          <Loader2 className="w-4 h-4 animate-spin" />
        ) : (
          <Download className="w-4 h-4" />
        )}
        Excel
      </button>
      <button
        type="button"
        disabled={off || busy !== null}
        onClick={() => run("pdf")}
        className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border-2 min-h-[44px] text-sm"
        style={{ borderColor: "var(--border)" }}
      >
        {busy === "pdf" ? (
          <Loader2 className="w-4 h-4 animate-spin" />
        ) : (
          <Download className="w-4 h-4" />
        )}
        PDF
      </button>
    </div>
  );
}
