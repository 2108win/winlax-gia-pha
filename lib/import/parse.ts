import Papa from "papaparse";
import { readSheet } from "read-excel-file/browser";

export async function parseImportFile(file: File) {
  if (file.name.toLowerCase().endsWith(".csv")) {
    const text = await file.text();
    const result = Papa.parse<Record<string, unknown>>(text, {
      header: true,
      skipEmptyLines: true,
    });

    return result.data;
  }

  const rows = await readSheet(file);
  const [headerRow, ...dataRows] = rows;

  if (!headerRow) {
    return [];
  }

  const headers = headerRow.map((header) => String(header ?? "").trim());
  return dataRows.map((row) => {
    return Object.fromEntries(
      headers.map((header, index) => [header, row[index] ?? ""]),
    );
  });
}
