/*
 * Accès au moteur Office, fourni par l'app (D-645) : `loadOffice={() => import("socle-ui/office")}`.
 * Le composant n'importe jamais l'entrée `socle-ui/office` : elle tire `docx-preview` et `jszip`, chargés à la demande.
 */
import { DocumentError } from "./pdf";

/** Document Word ou PowerPoint mis en pages. */
export interface OfficeDocument {
  /** Largeur et hauteur de la plus grande page, en pixels CSS à 100 %. */
  width: number;
  height: number;
  /** Nombre de pages (Word, d'après ses sauts de page enregistrés) ou de diapositives. */
  pageCount: number;
  /** Pose le document dans la racine fantôme ; rend les éléments des pages, dans l'ordre. */
  mount(root: ShadowRoot): HTMLElement[];
  /** Pose une seule page, à partir de 0 : une diapositive en grand, ou sa vignette (D-876). Sans elle, le document défile. */
  mountPage?(root: ShadowRoot, index: number): void;
  /** Libère les images du document. */
  release(): void;
}

/** Cellule d'un classeur, avec son texte affiché (valeur déjà mise en forme). */
export interface SheetCell {
  text: string;
  bold?: boolean;
  italic?: boolean;
  /** Couleur du texte et du fond, en `#rrggbb`. */
  color?: string;
  fill?: string;
  align?: "left" | "center" | "right";
  /** Nombre : aligné à droite par défaut. */
  numeric?: boolean;
  /** Cellule fusionnée : elle couvre `colSpan` colonnes et `rowSpan` lignes. */
  colSpan?: number;
  rowSpan?: number;
  /** Cellule couverte par une fusion : elle ne se dessine pas. */
  covered?: boolean;
}

/** Feuille d'un classeur. */
export interface SheetData {
  name: string;
  /** Largeur de chaque colonne, en pixels CSS. */
  columns: number[];
  rows: Array<Array<SheetCell | undefined>>;
  /** Lignes ou colonnes au-delà de la limite de l'aperçu, non lues. */
  truncated: boolean;
}

/** Ce que DocumentViewer utilise de l'entrée `socle-ui/office`. */
export interface OfficeEngine {
  openDocx(bytes: Uint8Array): Promise<OfficeDocument>;
  openSlides(bytes: Uint8Array): Promise<OfficeDocument>;
  openSheets(bytes: Uint8Array, format: "xlsx" | "ods" | "csv"): Promise<SheetData[]>;
}

/** Un document Office chiffré n'est plus une archive : c'est un ancien conteneur OLE, qui commence par ces octets. */
const ENCRYPTED = [0xd0, 0xcf, 0x11, 0xe0];

/** Ouvre un document Office avec le moteur de l'app ; erreurs traduites pour le composant. */
export async function openOffice(
  loadOffice: (() => Promise<OfficeEngine>) | undefined,
  format: "docx" | "pptx" | "xlsx" | "ods" | "csv",
  bytes: Uint8Array,
): Promise<{ document?: OfficeDocument; sheets?: SheetData[] }> {
  if (!loadOffice) throw new DocumentError("officeUnavailable");
  let engine: OfficeEngine;
  try {
    engine = await loadOffice();
  } catch {
    throw new DocumentError("officeUnavailable");
  }
  try {
    if (format === "docx") return { document: await engine.openDocx(bytes) };
    if (format === "pptx") return { document: await engine.openSlides(bytes) };
    return { sheets: await engine.openSheets(bytes, format) };
  } catch {
    throw new DocumentError(ENCRYPTED.every((byte, index) => bytes[index] === byte) ? "officePassword" : "officeInvalid");
  }
}
