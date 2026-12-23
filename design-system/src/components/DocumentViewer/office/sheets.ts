/*
 * Classeurs Excel (.xlsx) et OpenDocument (.ods) lus pour l'aperçu : texte affiché de chaque cellule (nombres, dates
 * et pourcentages mis en forme d'après le format de la cellule), gras, italique, couleurs, alignement, fusions,
 * largeur des colonnes. Ni formule recalculée, ni graphique, ni mise en forme conditionnelle.
 * Spec : DocumentViewer.spec.md (D-645).
 */
import type { SheetCell, SheetData } from "../office";
import { readCsv } from "./csv";
import { attr, relationId, child, children, descendants, numberAttr, openArchive, path, readXml, relations, type Archive } from "./xml";

/** Limites de l'aperçu : au-delà, la feuille est marquée tronquée. */
export const MAX_ROWS = 2000;
export const MAX_COLUMNS = 200;
const DEFAULT_COLUMN = 64;

export async function openSheets(bytes: Uint8Array, format: "xlsx" | "ods" | "csv"): Promise<SheetData[]> {
  if (format === "csv") return readCsv(bytes, { rows: MAX_ROWS, columns: MAX_COLUMNS });
  const archive = await openArchive(bytes);
  return format === "ods" ? readOds(archive) : readXlsx(archive);
}

// ---------------------------------------------------------------------------------------------------------------
// Excel (.xlsx)

interface CellFormat {
  code: string;
  bold?: boolean;
  italic?: boolean;
  color?: string;
  fill?: string;
  align?: "left" | "center" | "right";
}

/** Formats numériques intégrés d'Excel (ECMA-376, 18.8.30). */
const BUILT_IN_FORMATS: Record<number, string> = {
  0: "General",
  1: "0",
  2: "0.00",
  3: "#,##0",
  4: "#,##0.00",
  9: "0%",
  10: "0.00%",
  11: "0.00E+00",
  12: "# ?/?",
  13: "# ??/??",
  14: "dd/mm/yyyy",
  15: "d-mmm-yy",
  16: "d-mmm",
  17: "mmm-yy",
  18: "h:mm AM/PM",
  19: "h:mm:ss AM/PM",
  20: "h:mm",
  21: "h:mm:ss",
  22: "dd/mm/yyyy hh:mm",
  37: "#,##0 ;(#,##0)",
  38: "#,##0 ;[Red](#,##0)",
  39: "#,##0.00;(#,##0.00)",
  40: "#,##0.00;[Red](#,##0.00)",
  45: "mm:ss",
  46: "[h]:mm:ss",
  47: "mm:ss.0",
  48: "##0.0E+0",
  49: "@",
};

async function readXlsx(archive: Archive): Promise<SheetData[]> {
  const workbook = await readXml(archive, "xl/workbook.xml");
  if (!workbook) throw new Error("workbook");
  const links = await relations(archive, "xl/workbook.xml");
  const date1904 = ["1", "true"].includes(attr(descendants(workbook, "workbookPr")[0], "date1904") ?? "");
  const theme = await themeColors(archive, links);
  const formats = await cellFormats(archive, theme);
  const shared = await sharedStrings(archive);
  const sheets: SheetData[] = [];
  for (const sheet of descendants(workbook, "sheet")) {
    if (attr(sheet, "state") === "hidden" || attr(sheet, "state") === "veryHidden") continue;
    const name = attr(sheet, "name") ?? `Feuille ${sheets.length + 1}`;
    const target = links.get(relationId(sheet) ?? "")?.target;
    const document = target ? await readXml(archive, target) : undefined;
    sheets.push(document ? readXlsxSheet(name, document, { formats, shared, date1904, theme }) : { name, columns: [], rows: [], truncated: false });
  }
  return sheets;
}

/** Couleurs du thème, dans l'ordre des index de couleur d'Excel (lt1, dk1, lt2, dk2, accent1…6, liens). */
async function themeColors(archive: Archive, links: Map<string, { target: string; type: string }>): Promise<string[]> {
  const target = [...links.values()].find((link) => link.type.endsWith("/theme"))?.target ?? "xl/theme/theme1.xml";
  const document = await readXml(archive, target);
  const scheme = descendants(document, "clrScheme")[0];
  const color = (name: string) => {
    const node = child(scheme, name);
    const value = attr(child(node, "srgbClr"), "val") ?? attr(child(node, "sysClr"), "lastClr");
    return value ? `#${value.toLowerCase()}` : "#000000";
  };
  return ["lt1", "dk1", "lt2", "dk2", "accent1", "accent2", "accent3", "accent4", "accent5", "accent6", "hlink", "folHlink"].map(color);
}

/** Couleur d'un élément `<color rgb|theme|indexed tint>` d'Excel. */
function excelColor(element: Element | undefined, theme: string[]): string | undefined {
  if (!element) return undefined;
  const rgb = attr(element, "rgb");
  let color: string | undefined;
  if (rgb && /^[0-9a-f]{6,8}$/i.test(rgb)) color = `#${rgb.slice(-6).toLowerCase()}`;
  const themeIndex = numberAttr(element, "theme");
  if (!color && themeIndex !== undefined) color = theme[themeIndex];
  const indexed = numberAttr(element, "indexed");
  if (!color && indexed !== undefined) color = INDEXED[indexed];
  if (!color) return undefined;
  const tint = numberAttr(element, "tint");
  return tint ? applyTint(color, tint) : color;
}

/** Palette indexée historique (les plus courantes). 64 = couleur système : ignorée. */
const INDEXED: Record<number, string> = {
  0: "#000000",
  1: "#ffffff",
  2: "#ff0000",
  3: "#00ff00",
  4: "#0000ff",
  5: "#ffff00",
  6: "#ff00ff",
  7: "#00ffff",
  8: "#000000",
  9: "#ffffff",
  10: "#ff0000",
  11: "#00ff00",
  12: "#0000ff",
  13: "#ffff00",
  14: "#ff00ff",
  15: "#00ffff",
  16: "#800000",
  17: "#008000",
  18: "#000080",
  19: "#808000",
  20: "#800080",
  21: "#008080",
  22: "#c0c0c0",
  23: "#808080",
};

/** Éclaircit (tint > 0) ou assombrit (tint < 0) une couleur, comme Excel. */
export function applyTint(hex: string, tint: number): string {
  const channels = [1, 3, 5].map((index) => Number.parseInt(hex.slice(index, index + 2), 16));
  const next = channels.map((value) => Math.round(tint < 0 ? value * (1 + tint) : value + (255 - value) * tint));
  return `#${next.map((value) => Math.min(255, Math.max(0, value)).toString(16).padStart(2, "0")).join("")}`;
}

async function cellFormats(archive: Archive, theme: string[]): Promise<CellFormat[]> {
  const styles = await readXml(archive, "xl/styles.xml");
  if (!styles) return [];
  const custom = new Map<number, string>();
  for (const format of descendants(styles, "numFmt")) {
    const id = numberAttr(format, "numFmtId");
    const code = attr(format, "formatCode");
    if (id !== undefined && code !== undefined) custom.set(id, code);
  }
  const fonts = children(descendants(styles, "fonts")[0], "font").map((font) => ({
    bold: isOn(child(font, "b")),
    italic: isOn(child(font, "i")),
    color: excelColor(child(font, "color"), theme),
  }));
  const fills = children(descendants(styles, "fills")[0], "fill").map((fill) => {
    const pattern = child(fill, "patternFill");
    if (!pattern || attr(pattern, "patternType") !== "solid") return undefined;
    return excelColor(child(pattern, "fgColor"), theme);
  });
  return children(descendants(styles, "cellXfs")[0], "xf").map((xf) => {
    const formatId = numberAttr(xf, "numFmtId") ?? 0;
    const font = fonts[numberAttr(xf, "fontId") ?? 0];
    const fill = fills[numberAttr(xf, "fillId") ?? 0];
    const horizontal = attr(child(xf, "alignment"), "horizontal");
    const result: CellFormat = { code: custom.get(formatId) ?? BUILT_IN_FORMATS[formatId] ?? "General" };
    if (font?.bold) result.bold = true;
    if (font?.italic) result.italic = true;
    if (font?.color && font.color !== "#000000") result.color = font.color;
    if (fill) result.fill = fill;
    if (horizontal === "center" || horizontal === "centerContinuous") result.align = "center";
    else if (horizontal === "right") result.align = "right";
    else if (horizontal === "left") result.align = "left";
    return result;
  });
}

function isOn(element: Element | undefined): boolean {
  if (!element) return false;
  const value = attr(element, "val");
  return value === undefined || value === "1" || value === "true";
}

async function sharedStrings(archive: Archive): Promise<string[]> {
  const document = await readXml(archive, "xl/sharedStrings.xml");
  return descendants(document, "si").map(richText);
}

/** Texte d'un `<si>` ou d'un `<is>` : ses `<t>`, sans les guides phonétiques. */
function richText(element: Element): string {
  return descendants(element, "t")
    .filter((t) => t.parentElement?.localName !== "rPh")
    .map((t) => t.textContent ?? "")
    .join("");
}

/** « BC12 » → { column: 54, row: 11 } (à partir de 0). */
export function cellAddress(reference: string): { column: number; row: number } | undefined {
  const match = reference.match(/^\$?([A-Z]+)\$?(\d+)$/i);
  if (!match) return undefined;
  let column = 0;
  for (const letter of match[1]!.toUpperCase()) column = column * 26 + (letter.charCodeAt(0) - 64);
  return { column: column - 1, row: Number(match[2]) - 1 };
}

function readXlsxSheet(
  name: string,
  document: Document,
  context: { formats: CellFormat[]; shared: string[]; date1904: boolean; theme: string[] },
): SheetData {
  const rows: Array<Array<SheetCell | undefined>> = [];
  let truncated = false;
  let nextRow = 0;
  for (const row of descendants(document, "row")) {
    const rowIndex = (numberAttr(row, "r") ?? nextRow + 1) - 1;
    nextRow = rowIndex + 1;
    if (rowIndex >= MAX_ROWS) {
      truncated = true;
      break;
    }
    let nextColumn = 0;
    for (const cell of children(row, "c")) {
      const address = cellAddress(attr(cell, "r") ?? "") ?? { column: nextColumn, row: rowIndex };
      nextColumn = address.column + 1;
      if (address.column >= MAX_COLUMNS) {
        truncated = true;
        continue;
      }
      const format = context.formats[numberAttr(cell, "s") ?? 0];
      const value = xlsxCell(cell, format, context);
      if (!value) continue;
      (rows[rowIndex] ??= [])[address.column] = value;
    }
  }
  const declared = new Map<number, number>();
  const defaultWidth = numberAttr(descendants(document, "sheetFormatPr")[0], "defaultColWidth");
  for (const column of descendants(document, "col")) {
    const min = numberAttr(column, "min") ?? 1;
    const max = Math.min(numberAttr(column, "max") ?? min, MAX_COLUMNS);
    const width = numberAttr(column, "width");
    const hidden = ["1", "true"].includes(attr(column, "hidden") ?? "");
    for (let index = min - 1; index < max; index += 1) declared.set(index, hidden ? 0 : width !== undefined ? characterWidth(width) : DEFAULT_COLUMN);
  }
  for (const merge of descendants(document, "mergeCell")) {
    const [from, to] = (attr(merge, "ref") ?? "").split(":").map(cellAddress);
    if (from && to) mergeCells(rows, from, to);
  }
  const fallback = defaultWidth !== undefined ? characterWidth(defaultWidth) : DEFAULT_COLUMN;
  return finish(name, rows, (index) => declared.get(index) ?? fallback, truncated);
}

/** Largeur Excel (en caractères de la police par défaut) en pixels. */
function characterWidth(width: number): number {
  return Math.round(width * 7 + 5);
}

function xlsxCell(cell: Element, format: CellFormat | undefined, context: { shared: string[]; date1904: boolean }): SheetCell | undefined {
  const type = attr(cell, "t") ?? "n";
  const raw = child(cell, "v")?.textContent ?? undefined;
  let text: string;
  let numeric = false;
  if (type === "s") text = context.shared[Number(raw)] ?? "";
  else if (type === "inlineStr") text = richText(child(cell, "is") ?? cell);
  else if (type === "b") text = raw === "1" ? "TRUE" : "FALSE";
  else if (type === "str" || type === "e") text = raw ?? "";
  else if (type === "d") text = raw ? formatIsoDate(raw) : "";
  else if (raw === undefined || raw === "") text = "";
  else {
    const number = Number(raw);
    numeric = Number.isFinite(number);
    text = numeric ? formatNumber(number, format?.code ?? "General", context.date1904) : raw;
  }
  if (!text && !format?.fill) return undefined;
  const result: SheetCell = { text };
  if (numeric) result.numeric = true;
  if (format?.bold) result.bold = true;
  if (format?.italic) result.italic = true;
  if (format?.color) result.color = format.color;
  if (format?.fill) result.fill = format.fill;
  if (format?.align) result.align = format.align;
  return result;
}

function formatIsoDate(value: string): string {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : new Intl.DateTimeFormat(undefined, { dateStyle: "short", timeZone: "UTC" }).format(date);
}

// ---------------------------------------------------------------------------------------------------------------
// Formats numériques

/** Partie d'un format sans ses textes entre guillemets, ses caractères échappés ni ses crochets. */
function bare(section: string): string {
  return section.replace(/"[^"]*"/g, "").replace(/\\./g, "").replace(/\[[^\]]*\]/g, "").replace(/[_*]./g, "");
}

function isDateFormat(section: string): boolean {
  const code = bare(section);
  return /[ymdhs]/i.test(code) && !/[0#?]/.test(code.replace(/[hms]{1,2}[.:]?0+/gi, ""));
}

/** Texte d'un nombre selon un format d'Excel (sections, décimales, milliers, %, dates). */
export function formatNumber(value: number, code: string, date1904 = false): string {
  if (/^general$/i.test(code.trim()) || code === "") return generalNumber(value);
  if (code.trim() === "@") return generalNumber(value);
  const sections = splitSections(code);
  let section = sections[0] ?? "General";
  let number = value;
  if (value < 0 && sections.length > 1 && sections[1]) {
    section = sections[1];
    number = -value;
  } else if (value === 0 && sections.length > 2 && sections[2] !== undefined) section = sections[2];
  if (/^general$/i.test(bare(section).trim())) return generalNumber(number);
  if (isDateFormat(section)) return formatDate(number, section, date1904);
  return formatPlainNumber(number, section);
}

function splitSections(code: string): string[] {
  const sections: string[] = [];
  let current = "";
  let quoted = false;
  for (let index = 0; index < code.length; index += 1) {
    const char = code[index]!;
    if (char === '"') quoted = !quoted;
    if (char === "\\" && !quoted) {
      current += char + (code[index + 1] ?? "");
      index += 1;
      continue;
    }
    if (char === ";" && !quoted) {
      sections.push(current);
      current = "";
    } else current += char;
  }
  sections.push(current);
  return sections;
}

function generalNumber(value: number): string {
  if (Number.isInteger(value) && Math.abs(value) < 1e15) return String(value);
  const abs = Math.abs(value);
  if (abs !== 0 && (abs >= 1e11 || abs < 1e-9)) return value.toExponential(5).replace(/\.?0+e/, "E").replace("e", "E");
  return new Intl.NumberFormat(undefined, { maximumSignificantDigits: 11, useGrouping: false }).format(value);
}

/** Textes autour des chiffres : « # ##0,00 "€" » → préfixe « », suffixe « €». */
function literals(section: string): { prefix: string; suffix: string; body: string } {
  const tokens: Array<{ literal: boolean; text: string }> = [];
  for (let index = 0; index < section.length; index += 1) {
    const char = section[index]!;
    if (char === '"') {
      const end = section.indexOf('"', index + 1);
      tokens.push({ literal: true, text: section.slice(index + 1, end < 0 ? undefined : end) });
      index = end < 0 ? section.length : end;
    } else if (char === "\\") {
      tokens.push({ literal: true, text: section[index + 1] ?? "" });
      index += 1;
    } else if (char === "[") {
      const end = section.indexOf("]", index);
      const inner = section.slice(index + 1, end < 0 ? undefined : end);
      // [$€-40C] : symbole monétaire ; [Red], [>100] : ignorés.
      if (inner.startsWith("$")) tokens.push({ literal: true, text: inner.slice(1).split("-")[0] ?? "" });
      index = end < 0 ? section.length : end;
    } else if (char === "_") {
      tokens.push({ literal: true, text: " " });
      index += 1;
    } else if (char === "*") index += 1;
    else if ("0#?.,%".includes(char)) tokens.push({ literal: false, text: char });
    else if ((char === "E" || char === "e") && "+-".includes(section[index + 1] ?? "")) {
      tokens.push({ literal: false, text: `E${section[index + 1]}` });
      index += 1;
    }
    else tokens.push({ literal: true, text: char });
  }
  const first = tokens.findIndex((token) => !token.literal);
  let last = -1;
  for (let index = tokens.length - 1; index >= 0; index -= 1)
    if (!tokens[index]!.literal) {
      last = index;
      break;
    }
  if (first < 0) return { prefix: tokens.map((token) => token.text).join(""), suffix: "", body: "" };
  return {
    prefix: tokens.slice(0, first).map((token) => token.text).join(""),
    suffix: tokens.slice(last + 1).map((token) => token.text).join(""),
    body: tokens.slice(first, last + 1).map((token) => token.text).join(""),
  };
}

function formatPlainNumber(value: number, section: string): string {
  const { prefix, suffix, body } = literals(section);
  if (!body) return `${prefix}${suffix}`.trim() || generalNumber(value);
  const percent = (section.replace(/"[^"]*"/g, "").replace(/\\./g, "").match(/%/g) ?? []).length;
  let number = value * 100 ** percent;
  if (/E[+-]/i.test(body)) {
    const decimals = (body.split(".")[1]?.split(/E/i)[0] ?? "").replace(/[^0#?]/g, "").length;
    return `${prefix}${number.toExponential(decimals).toUpperCase().replace(/E\+?(-?)(\d)$/, "E+$10$2").replace("E+-", "E-")}${suffix}`;
  }
  const [integerPart = "", decimalPart = ""] = body.replace(/%/g, "").split(".");
  // Virgules finales : divisent par mille (« #,##0, » en milliers).
  const scale = integerPart.match(/,+$/)?.[0].length ?? 0;
  number /= 1000 ** scale;
  const decimals = decimalPart.replace(/[^0#?]/g, "").length;
  const minimumDecimals = decimalPart.replace(/[^0]/g, "").length;
  const grouping = /[0#?],[0#?]/.test(integerPart);
  const formatted = new Intl.NumberFormat(undefined, {
    minimumFractionDigits: Math.min(minimumDecimals, decimals),
    maximumFractionDigits: decimals,
    useGrouping: grouping,
    minimumIntegerDigits: Math.max(1, Math.min(21, integerPart.replace(/[^0]/g, "").length || 1)),
  }).format(number);
  return `${prefix}${formatted}${"%".repeat((body.match(/%/g) ?? []).length)}${suffix}`;
}

/** Date d'un numéro de série d'Excel, en UTC. */
export function serialDate(serial: number, date1904 = false): Date {
  const epoch = date1904 ? Date.UTC(1904, 0, 1) : Date.UTC(1899, 11, 30);
  return new Date(epoch + Math.round(serial * 86_400_000));
}

function formatDate(serial: number, section: string, date1904: boolean): string {
  const date = serialDate(serial, date1904);
  const tokens = section.match(/"[^"]*"|\\.|\[[^\]]*\]|AM\/PM|A\/P|y+|m+|d+|h+|s+(?:\.0+)?|./gi) ?? [];
  const hasAmPm = tokens.some((token) => /^(AM\/PM|A\/P)$/i.test(token));
  const month = (style: "short" | "long" | "narrow") => new Intl.DateTimeFormat(undefined, { month: style, timeZone: "UTC" }).format(date);
  const weekday = (style: "short" | "long") => new Intl.DateTimeFormat(undefined, { weekday: style, timeZone: "UTC" }).format(date);
  const pad = (value: number, size = 2) => String(value).padStart(size, "0");
  let output = "";
  for (let index = 0; index < tokens.length; index += 1) {
    const token = tokens[index]!;
    const lower = token.toLowerCase();
    // « m » après une heure, ou avant des secondes : des minutes.
    const previous = tokens.slice(0, index).reverse().find((item) => /^[a-z]/i.test(item) && !/^(AM\/PM|A\/P)$/i.test(item))?.toLowerCase() ?? "";
    const next = tokens.slice(index + 1).find((item) => /^[a-z]/i.test(item))?.toLowerCase() ?? "";
    if (token.startsWith('"')) output += token.slice(1, -1);
    else if (token.startsWith("\\")) output += token.slice(1);
    else if (token.startsWith("[")) {
      const elapsed = lower.match(/^\[(h+|m+|s+)\]$/);
      if (elapsed) {
        const total = serial * 24;
        const value = elapsed[1]![0] === "h" ? Math.floor(total) : elapsed[1]![0] === "m" ? Math.floor(total * 60) : Math.floor(total * 3600);
        output += pad(value, elapsed[1]!.length);
      }
    } else if (/^y+$/.test(lower)) output += lower.length <= 2 ? pad(date.getUTCFullYear() % 100) : String(date.getUTCFullYear());
    else if (/^m+$/.test(lower) && (previous.startsWith("h") || next.startsWith("s")) && lower.length <= 2)
      output += lower.length === 2 ? pad(date.getUTCMinutes()) : String(date.getUTCMinutes());
    else if (/^m+$/.test(lower))
      output += lower.length === 1 ? String(date.getUTCMonth() + 1) : lower.length === 2 ? pad(date.getUTCMonth() + 1) : lower.length === 3 ? month("short") : lower.length === 5 ? month("narrow") : month("long");
    else if (/^d+$/.test(lower))
      output += lower.length === 1 ? String(date.getUTCDate()) : lower.length === 2 ? pad(date.getUTCDate()) : lower.length === 3 ? weekday("short") : weekday("long");
    else if (/^h+$/.test(lower)) {
      const hours = hasAmPm ? date.getUTCHours() % 12 || 12 : date.getUTCHours();
      output += lower.length >= 2 ? pad(hours) : String(hours);
    } else if (/^s+/.test(lower)) {
      output += pad(date.getUTCSeconds());
      const fraction = lower.match(/\.(0+)$/)?.[1];
      if (fraction) output += `.${pad(Math.floor((date.getUTCMilliseconds() / 1000) * 10 ** fraction.length), fraction.length)}`;
    } else if (/^AM\/PM$/i.test(token)) output += date.getUTCHours() < 12 ? "AM" : "PM";
    else if (/^A\/P$/i.test(token)) output += date.getUTCHours() < 12 ? "A" : "P";
    else if (token === "_" || token === "*") index += 1;
    else output += token;
  }
  return output;
}

// ---------------------------------------------------------------------------------------------------------------
// Fusions, colonnes et lignes vides

function mergeCells(rows: Array<Array<SheetCell | undefined>>, from: { column: number; row: number }, to: { column: number; row: number }) {
  if (from.row >= MAX_ROWS || from.column >= MAX_COLUMNS) return;
  const lastRow = Math.min(to.row, MAX_ROWS - 1);
  const lastColumn = Math.min(to.column, MAX_COLUMNS - 1);
  const origin = ((rows[from.row] ??= [])[from.column] ??= { text: "" });
  if (lastColumn > from.column) origin.colSpan = lastColumn - from.column + 1;
  if (lastRow > from.row) origin.rowSpan = lastRow - from.row + 1;
  for (let row = from.row; row <= lastRow; row += 1)
    for (let column = from.column; column <= lastColumn; column += 1) {
      if (row === from.row && column === from.column) continue;
      (rows[row] ??= [])[column] = { text: "", covered: true };
    }
}

/** Retire les lignes et colonnes vides de la fin, et remplit les trous. */
function finish(name: string, rows: Array<Array<SheetCell | undefined>>, width: (column: number) => number, truncated: boolean): SheetData {
  let columnCount = 0;
  let rowCount = 0;
  for (let index = 0; index < rows.length; index += 1) {
    const row = rows[index];
    if (!row) continue;
    let last = -1;
    for (let column = 0; column < row.length; column += 1) {
      const cell = row[column];
      if (cell && (cell.text || cell.fill || cell.colSpan || cell.rowSpan)) last = column + (cell.colSpan ?? 1) - 1;
    }
    if (last >= 0) {
      columnCount = Math.max(columnCount, last + 1);
      rowCount = index + 1 + Math.max(0, (row.find((cell) => cell?.rowSpan)?.rowSpan ?? 1) - 1);
    }
  }
  rowCount = Math.min(rowCount, rows.length);
  const filled: Array<Array<SheetCell | undefined>> = [];
  for (let index = 0; index < rowCount; index += 1) filled.push((rows[index] ?? []).slice(0, columnCount));
  return { name, columns: Array.from({ length: columnCount }, (_, index) => width(index)), rows: filled, truncated };
}

// ---------------------------------------------------------------------------------------------------------------
// OpenDocument (.ods)

interface OdsStyle {
  bold?: boolean;
  italic?: boolean;
  color?: string;
  fill?: string;
  align?: "left" | "center" | "right";
  width?: number;
}

function odsStyles(document: Document | undefined): Map<string, OdsStyle> {
  const map = new Map<string, OdsStyle>();
  for (const style of descendants(document, "style")) {
    const name = attr(style, "name");
    if (!name) continue;
    const text = child(style, "text-properties");
    const cell = child(style, "table-cell-properties");
    const paragraph = child(style, "paragraph-properties");
    const column = child(style, "table-column-properties");
    const result: OdsStyle = {};
    if (attr(text, "font-weight") === "bold") result.bold = true;
    if (attr(text, "font-style") === "italic") result.italic = true;
    const color = attr(text, "color");
    if (color && /^#[0-9a-f]{6}$/i.test(color) && color.toLowerCase() !== "#000000") result.color = color.toLowerCase();
    const fill = attr(cell, "background-color");
    if (fill && /^#[0-9a-f]{6}$/i.test(fill)) result.fill = fill.toLowerCase();
    const align = attr(paragraph, "text-align");
    if (align === "center") result.align = "center";
    else if (align === "end" || align === "right") result.align = "right";
    else if (align === "start" || align === "left") result.align = "left";
    const width = attr(column, "column-width");
    if (width) {
      const match = width.match(/^([\d.]+)(cm|mm|in|pt)$/);
      if (match) result.width = Math.round(Number(match[1]) * ({ cm: 96 / 2.54, mm: 96 / 25.4, in: 96, pt: 4 / 3 }[match[2]!] ?? 1));
    }
    map.set(name, result);
  }
  return map;
}

/** Texte d'une cellule ODF : ses paragraphes, espaces (`text:s`) et tabulations compris. */
function odsText(cell: Element): string {
  const paragraph = (element: Element): string => {
    let text = "";
    for (const node of element.childNodes) {
      if (node.nodeType === 3) text += node.textContent ?? "";
      else if (node.nodeType === 1) {
        const item = node as Element;
        if (item.localName === "s") text += " ".repeat(numberAttr(item, "c") ?? 1);
        else if (item.localName === "tab") text += "\t";
        else if (item.localName === "line-break") text += "\n";
        else if (item.localName !== "annotation") text += paragraph(item);
      }
    }
    return text;
  };
  return children(cell, "p").map(paragraph).join("\n");
}

async function readOds(archive: Archive): Promise<SheetData[]> {
  const content = await readXml(archive, "content.xml");
  if (!content) throw new Error("content");
  const styles = new Map([...odsStyles(await readXml(archive, "styles.xml")), ...odsStyles(content)]);
  const spreadsheet = path(content.documentElement, "body", "spreadsheet");
  return children(spreadsheet, "table").map((table, index) => readOdsTable(table, styles, index));
}

function readOdsTable(table: Element, styles: Map<string, OdsStyle>, index: number): SheetData {
  const name = attr(table, "name") ?? `Feuille ${index + 1}`;
  const widths: number[] = [];
  const columnStyles: Array<string | undefined> = [];
  const columns = [...children(table, "table-column"), ...children(table, "table-columns").flatMap((group) => children(group, "table-column"))];
  const headerColumns = children(table, "table-header-columns").flatMap((group) => children(group, "table-column"));
  for (const column of [...headerColumns, ...columns]) {
    const repeat = Math.min(numberAttr(column, "number-columns-repeated") ?? 1, MAX_COLUMNS - widths.length);
    const style = styles.get(attr(column, "style-name") ?? "");
    for (let count = 0; count < repeat; count += 1) {
      widths.push(style?.width ?? DEFAULT_COLUMN);
      columnStyles.push(attr(column, "default-cell-style-name"));
    }
  }
  const rowElements = [
    ...children(table, "table-header-rows").flatMap((group) => children(group, "table-row")),
    ...children(table, "table-row"),
    ...children(table, "table-rows").flatMap((group) => children(group, "table-row")),
  ];
  const rows: Array<Array<SheetCell | undefined>> = [];
  const merges: Array<{ from: { row: number; column: number }; to: { row: number; column: number } }> = [];
  let truncated = false;
  let rowIndex = 0;
  for (const row of rowElements) {
    const repeat = numberAttr(row, "number-rows-repeated") ?? 1;
    const cells = children(row).filter((cell) => cell.localName === "table-cell" || cell.localName === "covered-table-cell");
    const empty = cells.every((cell) => !odsText(cell) && !attr(cell, "style-name"));
    // Lignes vides répétées (souvent jusqu'à la millionième) : elles ne comptent que si une ligne suit.
    const count = empty ? Math.min(repeat, MAX_ROWS) : Math.min(repeat, 50);
    for (let copy = 0; copy < count; copy += 1) {
      if (rowIndex >= MAX_ROWS) {
        truncated = !empty || truncated;
        break;
      }
      if (!empty) rows[rowIndex] = readOdsRow(cells, styles, columnStyles, rowIndex, merges, () => (truncated = true));
      rowIndex += 1;
    }
    if (rowIndex >= MAX_ROWS) break;
  }
  for (const merge of merges) mergeCells(rows, merge.from, merge.to);
  return finish(name, rows, (column) => widths[column] ?? DEFAULT_COLUMN, truncated);
}

function readOdsRow(
  cells: Element[],
  styles: Map<string, OdsStyle>,
  columnStyles: Array<string | undefined>,
  rowIndex: number,
  merges: Array<{ from: { row: number; column: number }; to: { row: number; column: number } }>,
  onTruncate: () => void,
): Array<SheetCell | undefined> {
  const row: Array<SheetCell | undefined> = [];
  let column = 0;
  for (const cell of cells) {
    const repeat = numberAttr(cell, "number-columns-repeated") ?? 1;
    const text = cell.localName === "covered-table-cell" ? "" : odsText(cell);
    const styleName = attr(cell, "style-name");
    for (let copy = 0; copy < repeat; copy += 1) {
      if (column >= MAX_COLUMNS) {
        if (text) onTruncate();
        break;
      }
      const style = styles.get(styleName ?? columnStyles[column] ?? "");
      if (text || style?.fill) {
        const value: SheetCell = { text };
        const type = attr(cell, "value-type");
        if (type === "float" || type === "percentage" || type === "currency") value.numeric = true;
        if (style?.bold) value.bold = true;
        if (style?.italic) value.italic = true;
        if (style?.color) value.color = style.color;
        if (style?.fill) value.fill = style.fill;
        if (style?.align) value.align = style.align;
        row[column] = value;
      }
      const spanColumns = numberAttr(cell, "number-columns-spanned") ?? 1;
      const spanRows = numberAttr(cell, "number-rows-spanned") ?? 1;
      if (spanColumns > 1 || spanRows > 1)
        merges.push({ from: { row: rowIndex, column }, to: { row: rowIndex + spanRows - 1, column: column + spanColumns - 1 } });
      column += 1;
      // Une cellule vide répétée des milliers de fois : inutile d'aller plus loin.
      if (!text && !style?.fill && repeat > MAX_COLUMNS) break;
    }
  }
  return row;
}
