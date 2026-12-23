/*
 * Vues Office de DocumentViewer (D-645) : pages Word et diapositives dans une racine fantôme, grille d'une feuille
 * de classeur. Spec : DocumentViewer.spec.md.
 */
import { memo, useEffect, useLayoutEffect, useRef, useState, type RefObject } from "react";
import { cx } from "../../lib/cx";
import { useMessages } from "../../provider/SocleProvider";
import type { OfficeDocument, SheetCell, SheetData } from "./office";

/**
 * Document Word ou PowerPoint : posé une fois dans une racine fantôme (ses styles restent dedans), mis à l'échelle
 * par `zoom`. `onPages` reçoit les éléments des pages, pour la position et la navigation.
 */
export const OfficePages = memo(function OfficePages({
  document,
  scale,
  onPages,
}: {
  document: OfficeDocument;
  scale: number;
  onPages: (pages: HTMLElement[]) => void;
}) {
  const host = useRef<HTMLDivElement>(null);
  const onPagesRef = useRef(onPages);
  useLayoutEffect(() => {
    onPagesRef.current = onPages;
  });
  useLayoutEffect(() => {
    const element = host.current;
    if (!element) return;
    installFontFallbacks();
    const root = element.shadowRoot ?? element.attachShadow({ mode: "open" });
    onPagesRef.current(document.mount(root));
    return () => {
      root.replaceChildren();
      onPagesRef.current([]);
    };
  }, [document]);
  return <div ref={host} data-office="" className="shrink-0" style={{ zoom: scale, width: document.width }} />;
});

/**
 * Polices d'Office absentes de la machine (Calibri, Cambria, Aptos…) : remplacées par une police proche installée,
 * plutôt que par la police par défaut du navigateur (souvent un empattement). `local()` prend d'abord la vraie police.
 * Déclarées une fois dans le document : une racine fantôme ignore `@font-face`.
 */
const FONT_FALLBACKS: Array<[string, string[]]> = [
  ["Calibri", ["Calibri", "Carlito", "Segoe UI", "Helvetica Neue", "Arial"]],
  ["Calibri Light", ["Calibri Light", "Carlito", "Segoe UI Light", "Helvetica Neue", "Arial"]],
  ["Aptos", ["Aptos", "Segoe UI", "Helvetica Neue", "Arial"]],
  ["Aptos Display", ["Aptos Display", "Segoe UI", "Helvetica Neue", "Arial"]],
  ["Cambria", ["Cambria", "Caladea", "Georgia", "Times New Roman"]],
  ["Segoe UI", ["Segoe UI", "Helvetica Neue", "Arial"]],
];

export function installFontFallbacks() {
  if (document.head.querySelector("style[data-socle-office-fonts]")) return;
  const style = document.createElement("style");
  style.dataset.socleOfficeFonts = "";
  style.textContent = FONT_FALLBACKS.flatMap(([family, sources]) =>
    ["normal", "bold"].map(
      (weight) => `@font-face { font-family: "${family}"; font-weight: ${weight}; src: ${sources.map((source) => `local("${source}${weight === "bold" ? " Bold" : ""}")`).join(", ")}, ${sources.map((source) => `local("${source}")`).join(", ")}; }`,
    ),
  ).join("\n");
  document.head.append(style);
}

/** Hauteur d'une ligne de la grille et largeur de la colonne des numéros, à 100 %. */
export const ROW_HEIGHT = 21;
export const ROW_HEADER = 44;
/** Lignes dessinées au-delà de la zone visible, en haut et en bas. */
const OVERSCAN = 20;

/** Nom de colonne d'un tableur : 0 → A, 26 → AA. */
export function columnName(index: number): string {
  let value = index + 1;
  let name = "";
  while (value > 0) {
    const rest = (value - 1) % 26;
    name = String.fromCharCode(65 + rest) + name;
    value = Math.floor((value - 1) / 26);
  }
  return name;
}

/** Largeur d'une feuille à 100 %, numéros de ligne compris. */
export function sheetWidth(sheet: SheetData): number {
  return ROW_HEADER + sheet.columns.reduce((total, width) => total + width, 0);
}

/**
 * Grille d'une feuille : en-têtes de colonnes et numéros de lignes fixes, cellules sur papier blanc. Seules les
 * lignes proches de la zone visible sont dessinées : une feuille de 2 000 lignes reste fluide.
 */
export const SheetGrid = memo(function SheetGrid({ sheet, scale, root }: { sheet: SheetData; scale: number; root: RefObject<HTMLDivElement | null> }) {
  const m = useMessages();
  const table = useRef<HTMLTableElement>(null);
  const [range, setRange] = useState({ start: 0, end: Math.min(sheet.rows.length, 80) });

  useEffect(() => {
    const scroller = root.current;
    const element = table.current;
    if (!scroller || !element) return;
    const update = () => {
      const row = ROW_HEIGHT * scale;
      const offset = element.getBoundingClientRect().top - scroller.getBoundingClientRect().top;
      const first = Math.floor(-offset / row);
      const count = Math.ceil(scroller.clientHeight / row);
      const start = Math.max(0, first - OVERSCAN);
      const end = Math.min(sheet.rows.length, Math.max(first, 0) + count + OVERSCAN);
      setRange((current) => (current.start === start && current.end === end ? current : { start, end }));
    };
    update();
    scroller.addEventListener("scroll", update, { passive: true });
    const observer = typeof ResizeObserver === "undefined" ? undefined : new ResizeObserver(update);
    observer?.observe(scroller);
    return () => {
      scroller.removeEventListener("scroll", update);
      observer?.disconnect();
    };
  }, [root, scale, sheet]);

  const rows: Array<Array<SheetCell | undefined>> = sheet.rows.slice(range.start, range.end);
  const header = "sticky z-10 bg-surface-side px-1 text-center font-normal text-fg-3 tabular-nums";
  return (
    <div className="flex shrink-0 flex-col items-start gap-2" style={{ zoom: scale }}>
      <table
        ref={table}
        className="table-fixed border-separate border-spacing-0 bg-paper text-[13px] leading-[20px] text-paper-fg"
        style={{ width: sheetWidth(sheet) }}
        aria-rowcount={sheet.rows.length + 1}
        aria-colcount={sheet.columns.length + 1}
      >
        <colgroup>
          <col style={{ width: ROW_HEADER }} />
          {sheet.columns.map((width, index) => (
            <col key={index} style={{ width }} />
          ))}
        </colgroup>
        <thead>
          <tr aria-rowindex={1} style={{ height: ROW_HEIGHT }}>
            <th className={`${header} top-0 left-0 z-20 border-r border-b border-line`} aria-colindex={1} />
            {sheet.columns.map((_, index) => (
              <th key={index} scope="col" aria-colindex={index + 2} className={`${header} top-0 border-r border-b border-line`}>
                {columnName(index)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {range.start > 0 && (
            <tr aria-hidden="true" style={{ height: range.start * ROW_HEIGHT }}>
              <td colSpan={sheet.columns.length + 1} />
            </tr>
          )}
          {rows.map((row, offset) => {
            const index = range.start + offset;
            return (
              <tr key={index} aria-rowindex={index + 2} style={{ height: ROW_HEIGHT }}>
                <th scope="row" aria-colindex={1} className={`${header} left-0 border-r border-b border-line`}>
                  {index + 1}
                </th>
                {sheet.columns.map((_, column) => {
                  const cell = row[column];
                  if (cell?.covered) return null;
                  // Comme dans un tableur, un texte déborde sur la cellule vide qui le suit.
                  const next = row[column + 1];
                  const spills = !!cell?.text && !cell.numeric && !cell.colSpan && !next?.text && !next?.covered && column + 1 < sheet.columns.length;
                  return (
                    <td
                      key={column}
                      aria-colindex={column + 2}
                      {...(cell?.colSpan ? { colSpan: cell.colSpan } : {})}
                      {...(cell?.rowSpan ? { rowSpan: Math.min(cell.rowSpan, range.end - index) } : {})}
                      className={cx(
                        "border-r border-b border-r-[#e2e2e2] border-b-[#e2e2e2] px-1 align-bottom whitespace-pre",
                        spills ? "relative z-1 overflow-visible border-r-transparent" : "overflow-hidden text-ellipsis",
                      )}
                      style={cellStyle(cell)}
                    >
                      {cell?.text}
                    </td>
                  );
                })}
              </tr>
            );
          })}
          {range.end < sheet.rows.length && (
            <tr aria-hidden="true" style={{ height: (sheet.rows.length - range.end) * ROW_HEIGHT }}>
              <td colSpan={sheet.columns.length + 1} />
            </tr>
          )}
        </tbody>
      </table>
      {sheet.truncated && <p className="text-sm text-fg-2">{m.sheetTruncated(sheet.rows.length, sheet.columns.length)}</p>}
    </div>
  );
});

function cellStyle(cell: SheetCell | undefined) {
  if (!cell) return undefined;
  return {
    textAlign: cell.align ?? (cell.numeric ? "right" : "left"),
    ...(cell.bold ? { fontWeight: 700 } : {}),
    ...(cell.italic ? { fontStyle: "italic" } : {}),
    ...(cell.color ? { color: cell.color } : {}),
    ...(cell.fill ? { backgroundColor: cell.fill } : {}),
  } as const;
}

/* Noms lus par le profileur de React, y compris en build minifiée (D-568). */
OfficePages.displayName = "OfficePages";
SheetGrid.displayName = "SheetGrid";
