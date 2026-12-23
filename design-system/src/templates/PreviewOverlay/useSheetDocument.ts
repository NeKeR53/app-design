/* Le document de l'élément de devant (D-876) : ouvert une fois, libéré quand un autre passe devant. */
import { type RefObject, useEffect, useLayoutEffect, useRef, useState } from "react";
import { type OpenedDocument, openDocument } from "../../components/DocumentViewer/openDocument";
import { DocumentError } from "../../components/DocumentViewer/pdf";
import type { SheetDocumentSource } from "./sheetFile";

export type SheetDocumentState = { state: "loading" } | { state: "failed"; kind: DocumentError["kind"] } | { state: "ready"; opened: OpenedDocument };

const LOADING: SheetDocumentState = { state: "loading" };

export function useSheetDocument(source: SheetDocumentSource | undefined): SheetDocumentState | undefined {
  // `of` : la source ouverte. Une autre passe devant : l'ancien document ne se montre pas à sa place.
  const [shown, setShown] = useState<{ of: unknown; state: SheetDocumentState }>();
  const engines = useRef(source);
  useLayoutEffect(() => {
    engines.current = source;
  });
  const key = source?.src ?? source?.data;
  const { name, type } = source ?? {};
  useEffect(() => {
    if (key === undefined || name === undefined) return;
    let live = true;
    let opened: OpenedDocument | undefined;
    const { loadPdf, loadOffice } = engines.current ?? {};
    openDocument(typeof key === "string" ? { src: key } : { data: key }, { name, type, loadPdf, loadOffice }).then(
      (next) => {
        if (!live) return next.release();
        opened = next;
        setShown({ of: key, state: { state: "ready", opened: next } });
      },
      (cause: unknown) => {
        if (live) setShown({ of: key, state: { state: "failed", kind: cause instanceof DocumentError ? cause.kind : "read" } });
      },
    );
    return () => {
      live = false;
      opened?.release();
    };
  }, [key, name, type]);
  if (!source) return undefined;
  return shown && shown.of === key ? shown.state : LOADING;
}

/** Taille utile d'une zone, sans ses marges, et la taille de son texte. */
export function useRoom(zone: RefObject<HTMLElement | null>): { width: number; height: number; em: number } | undefined {
  const [room, setRoom] = useState<{ width: number; height: number; em: number }>();
  useLayoutEffect(() => {
    const element = zone.current;
    if (!element) return;
    const measure = () => {
      const style = getComputedStyle(element);
      const pad = (...sides: string[]) => sides.reduce((sum, side) => sum + (Number.parseFloat(side) || 0), 0);
      const width = Math.max(0, element.clientWidth - pad(style.paddingLeft, style.paddingRight));
      const height = Math.max(0, element.clientHeight - pad(style.paddingTop, style.paddingBottom));
      const em = Number.parseFloat(style.fontSize) || 14;
      setRoom((known) => (known && known.width === width && known.height === height && known.em === em ? known : { width, height, em }));
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, [zone]);
  return room;
}

/** Une suite de pages à montrer une par une : des diapositives, un PDF en largeur. */
export interface Deck {
  opened: OpenedDocument;
  count: number;
  width: number;
  height: number;
}

/** Un document qui se montre page par page. Un texte en hauteur se lit en défilant. */
export function deckOf(opened: OpenedDocument | undefined): Deck | undefined {
  const { pdf, office } = opened ?? {};
  if (!opened) return undefined;
  if (office?.mountPage) return { opened, count: office.pageCount, width: office.width, height: office.height };
  if (!pdf || pdf.sizes.length === 0 || pdf.sizes.some((size) => size.width <= size.height)) return undefined;
  return { opened, count: pdf.sizes.length, width: Math.max(...pdf.sizes.map((size) => size.width)), height: Math.max(...pdf.sizes.map((size) => size.height)) };
}
