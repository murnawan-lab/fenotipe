/**
 * Safe CSV parsing, RFC-4180 serialization, and CSV formula-injection neutralization.
 * Prevents spreadsheet formula execution (=, +, -, @, leading tab/CR) on exported files
 * and guards against malformed or oversized local CSV imports.
 */

const FORMULA_TRIGGERS = new Set(["=", "+", "-", "@", "\t", "\r"]);

/**
 * Neutralizes potential CSV formula injection (OWASP CSV Injection mitigation).
 * Numeric values (including valid negative numbers like -0.42 or -1.25e-3) remain unprefixed;
 * non-numeric strings starting with =, +, -, @, tab, or CR are prefixed with a single quote.
 */
export function sanitizeCsvCell(value: unknown): string {
  if (value === null || value === undefined) return "";
  if (typeof value === "number") {
    return Number.isFinite(value) ? String(value) : "";
  }
  if (typeof value === "boolean") {
    return value ? "true" : "false";
  }
  const raw = String(value).replace(/\r\n/g, " ").replace(/[\r\n]/g, " ");
  if (raw.length === 0) return "";

  const trimmed = raw.trimStart();
  const isStrictNumeric = /^-?\d+(\.\d+)?([eE][+-]?\d+)?$/.test(trimmed);
  const safe =
    !isStrictNumeric && (FORMULA_TRIGGERS.has(raw[0]) || (trimmed.length > 0 && FORMULA_TRIGGERS.has(trimmed[0])))
      ? `'${raw}`
      : raw;

  if (/[",\n\r]/.test(safe)) {
    return `"${safe.replace(/"/g, '""')}"`;
  }
  return safe;
}

export function serializeCsv(headers: readonly string[], rows: ReadonlyArray<ReadonlyArray<unknown>>): string {
  const lines: string[] = [headers.map((h) => sanitizeCsvCell(h)).join(",")];
  for (const row of rows) {
    lines.push(row.map((cell) => sanitizeCsvCell(cell)).join(","));
  }
  return `${lines.join("\n")}\n`;
}

export interface ParsedCsvResult {
  headers: string[];
  rows: Array<Record<string, string>>;
  errors: string[];
}

export const MAX_LOCAL_CSV_BYTES = 10 * 1024 * 1024; // 10 MB safety ceiling
export const MAX_LOCAL_CSV_ROWS = 25000;

/**
 * RFC-4180 compliant local CSV parser supporting quoted fields, escaped quotes,
 * UTF-8 BOM stripping, and CRLF/LF newlines.
 */
export function parseCsvText(csvText: string): ParsedCsvResult {
  const errors: string[] = [];
  if (!csvText || csvText.trim().length === 0) {
    return { headers: [], rows: [], errors: ["CSV content is empty."] };
  }
  if (csvText.length > MAX_LOCAL_CSV_BYTES) {
    return { headers: [], rows: [], errors: [`CSV exceeds maximum safe size (${MAX_LOCAL_CSV_BYTES} bytes).`] };
  }

  const clean = csvText.replace(/^\uFEFF/, "");
  const matrix: string[][] = [];
  let row: string[] = [];
  let field = "";
  let inQuotes = false;

  for (let i = 0; i < clean.length; i++) {
    const ch = clean[i];
    if (inQuotes) {
      if (ch === '"') {
        if (clean[i + 1] === '"') {
          field += '"';
          i += 1;
        } else {
          inQuotes = false;
        }
      } else {
        field += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ",") {
      row.push(field);
      field = "";
    } else if (ch === "\r") {
      if (clean[i + 1] === "\n") i += 1;
      row.push(field);
      field = "";
      if (row.some((c) => c.trim().length > 0)) matrix.push(row);
      row = [];
    } else if (ch === "\n") {
      row.push(field);
      field = "";
      if (row.some((c) => c.trim().length > 0)) matrix.push(row);
      row = [];
    } else {
      field += ch;
    }
  }
  if (inQuotes) {
    errors.push("Unclosed quoted string detected in CSV input.");
  }
  row.push(field);
  if (row.some((c) => c.trim().length > 0)) matrix.push(row);

  if (matrix.length === 0) {
    return { headers: [], rows: [], errors: ["No header row found in CSV."] };
  }

  const headers = matrix[0].map((h) => h.trim());
  const dataRows: Array<Record<string, string>> = [];
  const limit = Math.min(matrix.length - 1, MAX_LOCAL_CSV_ROWS);
  if (matrix.length - 1 > MAX_LOCAL_CSV_ROWS) {
    errors.push(`Row count exceeded maximum safe limit (${MAX_LOCAL_CSV_ROWS}); truncated.`);
  }

  for (let r = 1; r <= limit; r++) {
    const cols = matrix[r];
    const rec: Record<string, string> = {};
    for (let c = 0; c < headers.length; c++) {
      rec[headers[c]] = (cols[c] ?? "").trim();
    }
    dataRows.push(rec);
  }

  return { headers, rows: dataRows, errors };
}
