import { PHONE_COLUMN, type Row } from "./rows.ts";

// The wide versions of the four signs are here because some spreadsheets treat them the same.
const FORMULA = /^[=+\-@\t\r\n＝＋－＠]/;

/** Every cell is quoted. An apostrophe in front stops a spreadsheet from running the cell as a formula. */
export function csvCell(value: string | number) {
  const text = String(value);
  return `"${(FORMULA.test(text) ? `'${text}` : text).replaceAll('"', '""')}"`;
}

/** A CSV can't say "this is text", so 98765 43210 is written with a space. Without it Excel shows 9.88E+09. */
export function csvPhone(phone: string) {
  return phone.replace(/^(\d{5})(\d{5})$/, "$1 $2");
}

export function csvFile(rows: Row[], headings: string[]) {
  const lines = rows.map((row) => row.map((cell, i) => csvCell(i === PHONE_COLUMN ? csvPhone(String(cell)) : cell)));
  // The mark at the start tells Excel the file is UTF-8, so names in any script open correctly.
  return `\ufeff${[headings.map(csvCell), ...lines].map((line) => line.join(",")).join("\r\n")}\r\n`;
}
