/*
 * Fichier CSV ou TSV lu pour l'aperçu, comme une feuille de classeur (D-876). Le séparateur et l'encodage se devinent :
 * Excel écrit des points-virgules et du Windows-1252. Spec : DocumentViewer.spec.md.
 */
import type { SheetCell, SheetData } from "../office";

/** Séparateurs reconnus ; à égalité, le premier. */
const SEPARATORS = [";", ",", "\t", "|"] as const;
/** Largeur d'un caractère à 13 px, et celle d'une colonne, en pixels. */
const CHARACTER = 7;
const NARROW = 48;
const WIDE = 360;
/** « 1 234,50 € », « -12 », « 8 % » : aligné à droite. Un numéro de téléphone ou un code postal reste du texte. */
const NUMBER = /^[-+]?(?:\d{1,3}(?:[ \u00a0\u202f]\d{3})+|0|[1-9]\d*)(?:[.,]\d+)?[ \u00a0\u202f]?[€$£%]?$/;

/** Le texte du fichier : UTF-8 ou UTF-16 avec leur marque, sinon UTF-8, sinon Windows-1252. */
function textOf(bytes: Uint8Array): string {
  if (bytes[0] === 0xff && bytes[1] === 0xfe) return new TextDecoder("utf-16le").decode(bytes);
  if (bytes[0] === 0xfe && bytes[1] === 0xff) return new TextDecoder("utf-16be").decode(bytes);
  try {
    return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    return new TextDecoder("windows-1252").decode(bytes);
  }
}

/** Le séparateur le plus fréquent de la première ligne, hors des guillemets. */
function separatorOf(text: string): string {
  const [first = ""] = text.replace(/"(?:[^"]|"")*"/g, "").split(/\r?\n/, 1);
  let best: string = SEPARATORS[0];
  let most = 0;
  for (const separator of SEPARATORS) {
    const count = first.split(separator).length - 1;
    if (count > most) [best, most] = [separator, count];
  }
  return best;
}

/** Les lignes, une à une : un guillemet doublé est un guillemet, un retour à la ligne entre guillemets reste. */
function* rowsOf(text: string, separator: string): Generator<string[]> {
  let row: string[] = [];
  let cell = "";
  let quoted = false;
  for (let index = 0; index < text.length; index += 1) {
    const character = text[index];
    if (quoted) {
      if (character !== '"') cell += character;
      else if (text[index + 1] === '"') {
        cell += '"';
        index += 1;
      } else quoted = false;
    } else if (character === '"' && cell === "") quoted = true;
    else if (character === separator) {
      row.push(cell);
      cell = "";
    } else if (character === "\n") {
      row.push(cell.replace(/\r$/, ""));
      yield row;
      row = [];
      cell = "";
    } else cell += character;
  }
  if (cell || row.length > 0) yield [...row, cell];
}

export function readCsv(bytes: Uint8Array, limits: { rows: number; columns: number }): SheetData[] {
  const text = textOf(bytes).replace(/^\ufeff/, "");
  const rows: Array<Array<SheetCell | undefined>> = [];
  const widths: number[] = [];
  let truncated = false;
  for (const values of rowsOf(text, separatorOf(text))) {
    if (rows.length >= limits.rows) {
      truncated = true;
      break;
    }
    truncated ||= values.length > limits.columns;
    rows.push(
      values.slice(0, limits.columns).map((value, column) => {
        // Une cellule de l'aperçu tient sur une ligne.
        const shown = value.replace(/\s*\n\s*/g, " ").trim();
        widths[column] = Math.min(WIDE, Math.max(widths[column] ?? NARROW, shown.length * CHARACTER + 12));
        return shown ? { text: shown, ...(NUMBER.test(shown) ? { numeric: true } : {}) } : undefined;
      }),
    );
  }
  return [{ name: "CSV", columns: Array.from(widths, (width) => width ?? NARROW), rows, truncated }];
}
