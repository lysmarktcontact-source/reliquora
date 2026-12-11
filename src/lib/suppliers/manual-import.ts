import { supplierProductSchema, type ImportFormat, type ImportResult, type SupplierProduct } from "./types";

/** Commas, CRLF and escaped quotes inside quoted fields are supported. */
function csvRecords(text: string): unknown[] {
  const rows: string[][] = [];
  let row: string[] = [], cell = "", quoted = false, closed = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quoted) {
      if (ch !== '"') cell += ch;
      else if (text[i + 1] === '"') { cell += '"'; i++; }
      else { quoted = false; closed = true; }
    } else if (ch === ",") {
      row.push(cell); cell = ""; closed = false;
    } else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && text[i + 1] === "\n") i++;
      row.push(cell); rows.push(row);
      row = []; cell = ""; closed = false;
    } else if (ch === '"' && !cell && !closed) {
      quoted = true;
    } else {
      if (closed || ch === '"') throw new Error("Invalid quoting in CSV.");
      cell += ch;
    }
  }
  if (quoted) throw new Error("Unclosed quoted CSV field.");
  if (cell || row.length || closed) rows.push([...row, cell]);
  const headers = rows.shift()?.map((h) => h.trim()) ?? [];
  if (headers.some((h) => !h) || new Set(headers).size !== headers.length) throw new Error("CSV headers must be non-empty and unique.");
  return rows.map((cells, i) => {
    if (cells.length !== headers.length) throw new Error(`Record ${i + 1}: column count differs from header.`);
    return Object.fromEntries(headers.map((h, j) => [h, cells[j]]));
  });
}

/** Parse and validate the entire batch. Never fetch, persist, or publish records. */
export function parseManualImport(source: string, format: ImportFormat): ImportResult {
  const text = source.replace(/^\uFEFF/, "");
  let records: unknown;
  try {
    records = format === "csv" ? csvRecords(text) : JSON.parse(text);
  } catch (error) {
    return { ok: false, errors: [format === "csv" && error instanceof Error ? error.message : "Invalid JSON."] };
  }
  if (!Array.isArray(records) || !records.length) return { ok: false, errors: ["Provide at least one product record."] };
  const products: SupplierProduct[] = [], errors: string[] = [];
  const seen = new Set<string>();
  records.forEach((record, i) => {
    const result = supplierProductSchema.safeParse(record);
    if (!result.success) {
      for (const issue of result.error.issues) errors.push(`Record ${i + 1}, ${issue.path.join(".") || "product"}: ${issue.message}`);
    } else if (seen.has(result.data.sku)) {
      errors.push(`Record ${i + 1}: duplicate SKU.`);
    } else {
      seen.add(result.data.sku);
      products.push(result.data);
    }
  });
  return errors.length ? { ok: false, errors } : { ok: true, products };
}
