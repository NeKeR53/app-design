/*
 * Le calque avec plusieurs feuilles (D-718) : un contenu, une feuille, toujours le même cadre : une petite ligne, un
 * titre, le contenu. Aucun bouton : l'app agit à la voix ou au clavier. `row` : à voir ensemble, côte à côte, 2 au plus,
 * 3 sur un grand écran. `stack` : une devant, la précédente et la suivante derrière. Spec : PreviewOverlay.spec.md.
 */
import { type KeyboardEvent, type MemoExoticComponent, type ReactNode, memo, useEffect, useRef } from "react";
import { useMedia } from "../../lib/media";
import { useMessages } from "../../provider/SocleProvider";
import { type PreviewOverlayImage, SheetImage } from "./SheetImage";
import { SheetsPresentation } from "./SheetsPresentation";

/** Un contenu à lire : un courriel, un ticket, un plan, un calendrier. La feuille ne sait pas lequel. */
export interface PreviewSheet {
  id: string;
  title: string;
  /** Petite ligne au-dessus du titre : « Claire Fournier, aujourd'hui à 16:52 ». En direct : `MeetingTime`. */
  caption?: ReactNode;
  /** Image à juger : la feuille s'élargit si elle est seule. */
  image?: PreviewOverlayImage;
  /** Vignette de la bande en présentation, plus légère que l'image. Défaut : l'image. */
  thumbnail?: string;
  children?: ReactNode;
  /** L'en-tête reste en place, le contenu défile seul : `MeetingTranscript` (D-860). */
  fill?: boolean;
  sources?: { label?: string; items: readonly string[] };
}

export interface PreviewSheetsProps {
  sheets: readonly PreviewSheet[];
  /** La feuille de devant ; la première des feuilles côte à côte s'il y en a trop. Défaut : la première. */
  frontId?: string;
  /** `row` : à voir ensemble. `stack` : à parcourir. `present` : une suite, un élément en grand. Défaut : `stack`. */
  arrangement?: "row" | "stack" | "present";
  /** Bord où l'app garde sa pastille : les feuilles lui laissent la place. Défaut : `bottom`. */
  clearEdge?: "top" | "bottom";
  /** Flèche gauche ou droite, clic sur une feuille de derrière : celle à mettre devant. */
  onBrowse?: (id: string) => void;
  /** Échap, ou clic sur le fond. */
  onDismiss?: () => void;
}

/** Assez large pour trois feuilles lisibles. */
const LARGE_SCREEN = "(min-width: 1920px)";

type Place = "front" | "before" | "after" | "next";

function Sheet({
  sheet,
  place,
  isWide,
  position,
  count,
  onPick,
}: {
  sheet: PreviewSheet;
  place: Place;
  isWide: boolean;
  position: number;
  count: number;
  onPick: (() => void) | undefined;
}) {
  const m = useMessages();
  const { title, caption, image, children, fill, sources } = sheet;
  const isFront = place === "front";
  const hasSources = Boolean(sources && sources.items.length > 0);
  return (
    <article
      aria-label={title}
      aria-posinset={position}
      aria-setsize={count}
      aria-hidden={isFront ? undefined : true}
      data-place={place}
      {...(isWide ? { "data-wide": "" } : {})}
      {...(fill ? { "data-fill": "" } : {})}
      className="socle-sheet socle-box border border-solid border-line bg-surface-raised text-md text-fg forced-colors:border-[CanvasText]"
      onClick={onPick}
    >
      {/* Derrière, la feuille n'est qu'une surface : son texte ne se lit pas. */}
      <div inert={!isFront} className="socle-sheet-body">
        {caption && <p className="m-0 mb-[0.5em] text-sm text-fg-2">{caption}</p>}
        <h1 className="m-0 mb-[0.8em] font-heading text-2xl leading-[1.25] font-semibold tracking-[-0.012em] text-balance text-fg">{title}</h1>
        {image && (
          <div className="mb-[1em] overflow-hidden rounded-md">
            <SheetImage {...image} />
          </div>
        )}
        {children}
        {hasSources && sources && (
          <p className="m-0 mt-[1.4em] text-sm text-fg-2">{m.overlaySourcesLine(sources.label ?? m.overlaySources, sources.items.join(" · "))}</p>
        )}
      </div>
    </article>
  );
}

/** Les feuilles montées et leur place. Les autres attendent sans être montées. */
function placed(count: number, front: number, isRow: boolean, max: number): { index: number; place: Place }[] {
  const at = (offset: number) => (front + offset + count) % count;
  if (isRow) {
    // Toutes tiennent : elles gardent leur ordre, quelle que soit celle de devant.
    if (count <= max) return Array.from({ length: count }, (_, index) => ({ index, place: "front" }));
    return [...Array.from({ length: max }, (_, offset) => ({ index: at(offset), place: "front" as const })), { index: at(max), place: "next" }];
  }
  if (count === 1) return [{ index: 0, place: "front" }];
  if (count === 2) return front === 0 ? [{ index: 0, place: "front" }, { index: 1, place: "after" }] : [{ index: 0, place: "before" }, { index: 1, place: "front" }];
  return [
    { index: at(-1), place: "before" },
    { index: front, place: "front" },
    { index: at(1), place: "after" },
  ];
}

function PreviewSheetsView({ sheets, frontId, arrangement = "stack", clearEdge = "bottom", onBrowse, onDismiss }: PreviewSheetsProps) {
  const max = useMedia(LARGE_SCREEN) ? 3 : 2;
  const root = useRef<HTMLDivElement>(null);
  // Les touches répondent dès l'ouverture, sans clic.
  useEffect(() => root.current?.focus({ preventScroll: true }), []);
  const count = sheets.length;
  const front = Math.max(
    0,
    sheets.findIndex((sheet) => sheet.id === frontId),
  );
  const isRow = arrangement === "row" && count > 1;
  const shown = placed(count, front, isRow, max);
  const canBrowse = onBrowse !== undefined && count > (isRow ? max : 1);
  const browse = (index: number) => {
    const sheet = sheets[(index + count) % count];
    if (sheet) onBrowse?.(sheet.id);
  };
  const onKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (event.defaultPrevented) return;
    if (event.key === "Escape" && onDismiss) {
      event.preventDefault();
      onDismiss();
    } else if ((event.key === "ArrowRight" || event.key === "ArrowLeft") && canBrowse) {
      event.preventDefault();
      browse(front + (event.key === "ArrowRight" ? 1 : -1));
    } else if (event.key === "ArrowDown" || event.key === "ArrowUp" || event.key === "PageDown" || event.key === "PageUp") {
      const front = event.currentTarget.querySelector('[data-place="front"]');
      const sheet = front?.querySelector("[data-sheet-scroll]") ?? front;
      if (!sheet || sheet.scrollHeight <= sheet.clientHeight) return;
      event.preventDefault();
      const step = event.key.startsWith("Page") ? sheet.clientHeight * 0.9 : 56;
      sheet.scrollBy({ top: event.key.endsWith("Down") ? step : -step });
    }
  };
  if (count === 0) return null;
  if (arrangement === "present")
    return (
      <SheetsPresentation
        sheets={sheets}
        frontId={frontId}
        clearEdge={clearEdge}
        onBrowse={onBrowse}
        onDismiss={onDismiss}
        renderSheet={(sheet, position) => (
          <Sheet key={sheet.id} sheet={sheet} place="front" isWide={sheet.image !== undefined} position={position} count={count} onPick={undefined} />
        )}
      />
    );
  return (
    <div
      ref={root}
      tabIndex={-1}
      onKeyDown={onKeyDown}
      onClick={(event) => {
        if (event.target === event.currentTarget) onDismiss?.();
      }}
      data-arrangement={isRow ? "row" : "stack"}
      data-clear={clearEdge}
      data-count={isRow ? Math.min(count, max) : 1}
      className="socle-sheets socle-box fixed inset-0 overflow-hidden bg-transparent font-sans text-fg outline-none"
    >
      {shown.map(({ index, place }) => {
        const sheet = sheets[index];
        if (!sheet) return null;
        return (
          <Sheet
            key={sheet.id}
            sheet={sheet}
            place={place}
            isWide={!isRow && sheet.image !== undefined}
            position={index + 1}
            count={count}
            onPick={place === "front" || !onBrowse ? undefined : () => onBrowse(sheet.id)}
          />
        );
      })}
    </div>
  );
}

/** Les feuilles à lire du calque, sans bouton (D-718). */
export const PreviewSheets: MemoExoticComponent<(props: PreviewSheetsProps) => ReactNode> = memo(PreviewSheetsView);
PreviewSheets.displayName = "PreviewSheets";
