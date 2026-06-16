import ExcelJS from "exceljs";
import { downloadCsv } from "./csvDownload";

export async function downloadXlsx(
  filename: string,
  rows: (string | number)[][]
) {
  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet("Data");
  for (const row of rows) {
    sheet.addRow(row);
  }
  const name = filename.endsWith(".xlsx") ? filename : `${filename}.xlsx`;
  const buffer = await workbook.xlsx.writeBuffer();
  const blob = new Blob([buffer], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.rel = "noopener";
  a.click();
  URL.revokeObjectURL(url);
}

export async function downloadPdfTable(
  filename: string,
  title: string,
  rows: (string | number)[][]
) {
  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF({
    orientation: "landscape",
    unit: "pt",
    format: "a4",
  });
  doc.setFontSize(11);
  doc.text(title, 40, 32);
  let y = 52;
  const lineH = 13;
  const maxW = 760;
  const maxRows = 250;
  for (const row of rows.slice(0, maxRows)) {
    const line = row.map((c) => String(c).slice(0, 80)).join(" | ");
    const chunks = doc.splitTextToSize(line, maxW);
    for (const ln of chunks) {
      if (y > 560) {
        doc.addPage();
        y = 40;
      }
      doc.text(ln, 40, y);
      y += lineH;
    }
  }
  if (rows.length > maxRows) {
    doc.text(`… и ещё ${rows.length - maxRows} строк (обрезано)`, 40, y);
  }
  const name = filename.endsWith(".pdf") ? filename : `${filename}.pdf`;
  doc.save(name);
}

export type ExportFormat = "csv" | "xlsx" | "pdf";

export async function exportRows(
  format: ExportFormat,
  baseName: string,
  title: string,
  rows: (string | number)[][]
) {
  if (format === "csv") {
    downloadCsv(baseName, rows);
    return;
  }
  if (format === "xlsx") {
    await downloadXlsx(baseName, rows);
    return;
  }
  await downloadPdfTable(`${baseName}.pdf`, title, rows);
}
