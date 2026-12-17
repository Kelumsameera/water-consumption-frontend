import { saveAs } from "file-saver";

// columns: [{ header, key, width?, format?(row) }]
const cell = (row, c) => (c.format ? c.format(row) : row[c.key]);

export async function exportExcel({ fileName, sheet, columns, rows }) {
  const { default: ExcelJS } = await import("exceljs");
  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet(sheet);
  ws.columns = columns.map(c => ({ header: c.header, key: c.key, width: c.width || 22 }));
  rows.forEach(r => ws.addRow(Object.fromEntries(columns.map(c => [c.key, cell(r, c)]))));
  ws.getRow(1).eachCell(c => {
    c.font = { bold: true, color: { argb: "FFFFFFFF" } };
    c.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF1E293B" } };
  });
  const buffer = await wb.xlsx.writeBuffer();
  saveAs(new Blob([buffer]), `${fileName}.xlsx`);
}

export async function exportPdf({ fileName, title, subtitle, columns, rows }) {
  const [{ default: jsPDF }, { default: autoTable }] = await Promise.all([
    import("jspdf"),
    import("jspdf-autotable"),
  ]);
  const doc = new jsPDF();
  doc.setFontSize(14);
  doc.text(title, 14, 16);
  doc.setFontSize(9);
  doc.setTextColor(100);
  doc.text(subtitle, 14, 22);
  autoTable(doc, {
    startY: 27,
    head: [columns.map(c => c.header)],
    body: rows.map(r => columns.map(c => cell(r, c))),
    styles: { fontSize: 8 },
    headStyles: { fillColor: [30, 41, 59] },
  });
  doc.save(`${fileName}.pdf`);
}

export function exportCsv({ fileName, columns, rows }) {
  const esc = v => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const lines = [columns.map(c => esc(c.header)).join(",")];
  rows.forEach(r => lines.push(columns.map(c => esc(cell(r, c))).join(",")));
  saveAs(new Blob([lines.join("\n")], { type: "text/csv" }), `${fileName}.csv`);
}
