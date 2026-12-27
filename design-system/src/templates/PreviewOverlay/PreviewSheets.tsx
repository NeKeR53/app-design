/*
 * Le calque avec plusieurs feuilles (D-718) : un contenu, une feuille, toujours le même cadre : une petite ligne, un
 * titre, le contenu. Aucun bouton : l'app agit à la voix ou au clavier. `row` : à voir ensemble, côte à côte, 2 au plus,
 * 3 sur un grand écran. `stack` : une devant, la précédente et la suivante derrière. Spec : PreviewOverlay.spec.md.
 */
import { pressLetterKey } from "../../components/Companion/options";
import { AskWindow, type SheetAsk } from "./PreviewAsk";
import { type KeyboardEvent, type MemoExoticComponent, type ReactNode, memo, useEffect, useRef } from "react";
import { useMedia } from "../../lib/media";
import { Sheet, type SheetPlace } from "./Sheet";
import type { SheetNarration } from "./PresentNarration";
import type { PreviewSheet } from "./sheetTypes";
import { isPhoto, SheetPhoto } from "./SheetPhoto";
import { scrollFront } from "./scrollFront";
import { SheetsPresentation } from "./SheetsPresentation";
import { SheetsList, SheetsRecall } from "./SheetsReading";

export interface PreviewSheetsProps {
  sheets: readonly PreviewSheet[];
  /** La feuille de devant ; la première des feuilles côte à côte s'il y en a trop. Défaut : la première. */
  frontId?: string;
  /**
   * `stack` : à parcourir. `row` : à voir ensemble. `recall` : un contenu à juger, les autres sur une ligne. `list` : une
   * suite de textes, la liste à gauche. `present` : une suite de tout type, ou les pages d'un document, un élément en grand. Défaut : `stack`.
   */
  arrangement?: "row" | "stack" | "present" | "recall" | "list";
  /** `recall` : le contenu à juger. `frontId` : lui, ou celui à ouvrir à côté. Défaut : la dernière feuille. */
  mainId?: string;
  /** Bord où l'app garde sa pastille : les feuilles lui laissent la place. Défaut : `bottom`. */
  clearEdge?: "top" | "bottom";
  /** Flèche gauche ou droite, clic sur une feuille de derrière : celle à mettre devant. */
  onBrowse?: (id: string) => void;
  /** `present` : ce que l'app raconte devant l'élément de devant, ses mots sous l'image (D-877). */
  narration?: SheetNarration;
  /** Échap, ou clic sur le fond. */
  onDismiss?: () => void;
  /** À juger (D-884) : la vue devient une seule fenêtre, le titre et la croix, les contenus, les actions (D-892). */
  ask?: SheetAsk | undefined;
  /** La fenêtre se ferme : les feuilles s'effacent d'un fondu et ne répondent plus. L'app les garde jusqu'à la fin. */
  isLeaving?: boolean;
}

/** Assez large pour trois feuilles lisibles. */
const LARGE_SCREEN = "(min-width: 1920px)";

/** Les feuilles montées et leur place. Les autres attendent sans être montées. */
function placed(count: number, front: number, isRow: boolean, max: number): { index: number; place: SheetPlace }[] {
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

function PreviewSheetsView({ sheets, frontId, arrangement = "stack", mainId, clearEdge = "bottom", onBrowse, onDismiss, isLeaving = false, narration, ask }: PreviewSheetsProps) {
  const max = useMedia(LARGE_SCREEN) ? 3 : 2;
  const root = useRef<HTMLDivElement>(null);
  // Les touches répondent dès l'ouverture, sans clic.
  useEffect(() => root.current?.focus({ preventScroll: true }), []);
  const count = sheets.length;
  const front = Math.max(
    0,
    sheets.findIndex((sheet) => sheet.id === frontId),
  );
  // À juger, la fenêtre ne montre pas une feuille qui dépasse : au-delà, elles se parcourent en pile.
  const isRow = arrangement === "row" && count > 1 && (!ask || count <= max);
  const shown = placed(count, front, isRow, max);
  const canBrowse = onBrowse !== undefined && count > (isRow ? max : 1);
  const browse = (index: number) => {
    const sheet = sheets[(index + count) % count];
    if (sheet) onBrowse?.(sheet.id);
  };
  const isRecall = arrangement === "recall" && count > 1;
  const isList = arrangement === "list" && count > 1;
  const main = isRecall ? (sheets.find((sheet) => sheet.id === mainId) ?? sheets[count - 1]) : undefined;
  const recalled = main ? sheets.filter((sheet) => sheet !== main) : [];
  // Pas de boucle dans une liste ni un rappel : au bout, on y reste.
  const step = (offset: 1 | -1) => {
    if (!main && !isList) {
      if (canBrowse) browse(front + offset);
      return canBrowse;
    }
    // Flèche gauche : le contenu rappelé s'ouvre, à gauche ; droite : retour au contenu à juger.
    const order = main ? [...recalled, main] : sheets;
    const at = main && sheets[front] === main ? recalled.length : order.indexOf(sheets[front] as PreviewSheet);
    const target = order[Math.max(0, Math.min(count - 1, at + offset))];
    if (target && target !== sheets[front]) onBrowse?.(target.id);
    return onBrowse !== undefined;
  };
  const onKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (event.defaultPrevented) return;
    if (event.key === "Escape" && onDismiss) {
      event.preventDefault();
      onDismiss();
    } else if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
      if (step(event.key === "ArrowRight" ? 1 : -1)) event.preventDefault();
    } else if (event.key === "ArrowDown" || event.key === "ArrowUp" || event.key === "PageDown" || event.key === "PageUp") {
      scrollFront(event);
    }
  };
  // La lettre ou le rang d'un choix listé (D-897), à la capture : un bouton à info-bulle garde ses touches.
  const onLetter = (event: KeyboardEvent<HTMLElement>) => {
    if (ask && !event.defaultPrevented && pressLetterKey(root.current, event)) event.preventDefault();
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
        isLeaving={isLeaving}
        narration={narration}
        ask={ask}
        renderSheet={(sheet, position) => (
          <Sheet key={sheet.id} sheet={sheet} place="front" isWide={sheet.image !== undefined || sheet.file?.isWide === true} position={position} count={count} onPick={undefined} />
        )}
      />
    );
  const [only] = sheets;
  let content: ReactNode;
  if (main) content = <SheetsRecall main={main} recalled={recalled} openId={frontId === main.id ? undefined : frontId} onOpen={(id) => onBrowse?.(id)} />;
  else if (isList) content = <SheetsList sheets={sheets} front={front} onPick={(id) => onBrowse?.(id)} />;
  else if (count === 1 && only && isPhoto(only)) content = <SheetPhoto key={only.id} sheet={only} position={1} count={1} hasName={!ask || only.title !== ask.question} />;
  else
    content = shown.map(({ index, place }) => {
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
    });
  return (
    <div
      ref={root}
      tabIndex={-1}
      onKeyDown={onKeyDown}
      onKeyDownCapture={onLetter}
      onClick={(event) => {
        // Le fond : ni une feuille, ni une image.
        if (!(event.target as Element).closest(".socle-askwin, .socle-sheet, .socle-present-frame, .socle-present-box, .socle-present-name")) onDismiss?.();
      }}
      data-arrangement={isRow ? "row" : main ? "recall" : isList ? "list" : "stack"}
      data-clear={clearEdge}
      data-ask={ask ? "" : undefined}
      data-count={isRow ? Math.min(count, max) : 1}
      data-leaving={isLeaving || undefined}
      className="socle-sheets socle-box fixed inset-0 overflow-hidden bg-transparent font-sans text-fg outline-none"
    >
      {ask ? (
        <AskWindow ask={ask} kind={isRow ? "row" : main ? "recall" : isList ? "list" : count === 1 ? "single" : "stack"} isWide={isRow || Boolean(main) || isList || (count === 1 && only?.image !== undefined)} onDismiss={onDismiss}>
          {content}
        </AskWindow>
      ) : (
        content
      )}
    </div>
  );
}

/** Les feuilles à lire du calque, sans bouton d'action (D-718). */
export const PreviewSheets: MemoExoticComponent<(props: PreviewSheetsProps) => ReactNode> = memo(PreviewSheetsView);
PreviewSheets.displayName = "PreviewSheets";
