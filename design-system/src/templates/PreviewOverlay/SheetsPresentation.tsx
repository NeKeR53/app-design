/*
 * Le calque en présentation (D-720, D-876) : une suite à parcourir, de tout type (photos, documents, sons, vidéos), ou
 * les pages d'un seul document. Un élément en grand ; en haut, la bande des vignettes, puis son nom. Aucun bouton pour
 * passer de l'un à l'autre : la voix, le clavier, un clic sur une vignette. Spec : PreviewOverlay.spec.md.
 */
import { type KeyboardEvent, type MemoExoticComponent, memo, type MouseEvent, type ReactNode, useEffect, useRef, useState } from "react";
import { pressLetterKey } from "../../components/Companion/options";
import { failureText } from "../../components/DocumentViewer/DocumentViewer";
import { Skeleton, SkeletonGroup } from "../../components/Skeleton/Skeleton";
import { useMessages } from "../../provider/SocleProvider";
import { AskWindow, type SheetAsk } from "./PreviewAsk";
import { PresentNarration, type SheetNarration } from "./PresentNarration";
import { PresentStrip, taleKey } from "./PresentStrip";
import { DeckThumb, SheetDeck } from "./SheetDeck";
import { SheetDocument } from "./SheetDocument";
import { SheetFileCard, SheetGestures } from "./SheetFileCard";
import { SheetMedia } from "./SheetMedia";
import { SheetWebPage } from "./SheetWebPage";
import type { PreviewSheet } from "./sheetTypes";
import { isPhoto, SheetPhoto } from "./SheetPhoto";
import { scrollFront } from "./scrollFront";
import { type Deck, deckOf, type SheetDocumentState, useSheetDocument } from "./useSheetDocument";

/** Un numéro tapé au clavier attend Entrée, au plus ce temps. */
const TYPED_MS = 2000;
/** Un clic ailleurs que sur le contenu ferme. */
const CONTENT = ".socle-sheet, .socle-present-frame, .socle-present-box, .socle-present-page, .socle-media-video, .socle-present-web, [data-page], [data-office]";

/** Le contenu en petit s'il se dessine, sinon l'icône de son type, sinon son titre. */
function faceOf(sheet: PreviewSheet): ReactNode {
  const src = sheet.thumbnail ?? sheet.image?.src;
  if (src) return <img src={src} alt="" decoding="async" referrerPolicy="no-referrer" />;
  if (sheet.file) return <span className="socle-present-thumb-icon">{sheet.file.icon}</span>;
  return <span className="socle-present-thumb-text">{sheet.title}</span>;
}

/** « 3 pages », « 8 diapositives », « 2 feuilles » : ce que l'app n'a pas dit elle-même. */
function sizeOf(state: SheetDocumentState | undefined, m: ReturnType<typeof useMessages>): string | undefined {
  if (state?.state !== "ready") return undefined;
  const { loaded, pdf, office, sheets } = state.opened;
  if (sheets) return sheets.length > 1 ? m.sheetTotal(sheets.length) : undefined;
  const pages = pdf?.sizes.length ?? office?.pageCount;
  if (pages === undefined) return undefined;
  return loaded.format === "pptx" ? m.slideTotal(pages) : m.pageTotal(pages);
}

interface SheetsPresentationProps {
  sheets: readonly PreviewSheet[];
  frontId: string | undefined;
  clearEdge: "top" | "bottom";
  onBrowse: ((id: string) => void) | undefined;
  onDismiss: (() => void) | undefined;
  isLeaving: boolean;
  narration: SheetNarration | undefined;
  /** La question à laquelle ce contenu répond (D-884). */
  ask?: SheetAsk | undefined;
  /** La feuille d'un contenu à lire (un courriel) : le même cadre que les autres dispositions. */
  renderSheet: (sheet: PreviewSheet, position: number) => ReactNode;
}

/** Un son ou une vidéo que ce poste ne lit pas : sa fiche, comme un format inconnu. */
function Media({ sheet }: { sheet: PreviewSheet }) {
  const m = useMessages();
  const [hasFailed, setFailed] = useState(false);
  const media = sheet.file?.media;
  if (!media || hasFailed) return <SheetFileCard sheet={sheet} reason={m.mediaUnreadable} />;
  return <SheetMedia media={media} title={sheet.title} onFail={() => setFailed(true)} />;
}

interface StageProps {
  sheet: PreviewSheet;
  document: SheetDocumentState | undefined;
  deck: Deck | undefined;
  page: number;
  position: number;
  count: number;
  onPageDrawn: () => void;
  renderSheet: SheetsPresentationProps["renderSheet"];
}

/** L'élément de devant, selon son type. */
function Stage({ sheet, document, deck, page, position, count, onPageDrawn, renderSheet }: StageProps) {
  const m = useMessages();
  const { file } = sheet;
  if (file?.failure) return <SheetFileCard sheet={sheet} reason={file.failure} />;
  if (deck) return <SheetDeck deck={deck} front={page} title={sheet.title} onFrontDrawn={onPageDrawn} />;
  if (document?.state === "loading")
    return (
      <div className="socle-present-box socle-box border border-solid border-line bg-surface-raised [&>div]:size-full">
        <SkeletonGroup label={m.readingDocument}>
          <Skeleton shape="rect" width="100%" height="100%" />
        </SkeletonGroup>
      </div>
    );
  if (document?.state === "failed") return <SheetFileCard sheet={sheet} reason={failureText(m, document.kind)} />;
  if (document) return document.opened.loaded.format === null ? <SheetFileCard sheet={sheet} /> : <SheetDocument opened={document.opened} title={sheet.title} />;
  if (file?.media) return <Media sheet={sheet} />;
  if (file?.page) return <SheetWebPage page={file.page} title={sheet.title} />;
  if (isPhoto(sheet)) return <SheetPhoto sheet={sheet} position={position} count={count} hasName={false} />;
  if (file && sheet.children == null) return <SheetFileCard sheet={sheet} />;
  return renderSheet(sheet, position);
}

function SheetsPresentationView({ sheets, frontId, clearEdge, onBrowse, onDismiss, isLeaving, narration, ask, renderSheet }: SheetsPresentationProps) {
  const m = useMessages();
  const root = useRef<HTMLDivElement>(null);
  const [typed, setTyped] = useState<{ digits: string; at: number }>();
  // Les touches répondent dès l'ouverture, sans clic.
  useEffect(() => root.current?.focus({ preventScroll: true }), []);
  const front = Math.max(
    0,
    sheets.findIndex((sheet) => sheet.id === frontId),
  );
  const sheet = sheets[front];
  const source = sheet?.file?.failure ? undefined : sheet?.file?.document;
  const document = useSheetDocument(source);
  const opened = document?.state === "ready" ? document.opened : undefined;
  // Un document seul se montre page par page ; dans une suite, il défile et la bande reste celle des contenus.
  const deck = sheets.length === 1 ? deckOf(opened) : undefined;
  const [ownPage, setOwnPage] = useState(1);
  const [drawnDeck, setDrawnDeck] = useState<Deck["opened"]>();
  const pages = deck?.count ?? 1;
  const onOpen = source?.onOpen;
  useEffect(() => {
    if (opened) onOpen?.(pages);
    // `onOpen` peut être recréé par l'app : seul un document ouvert l'appelle.
  }, [opened, pages]);
  // Sa fiche porte déjà son nom et ses gestes : ils ne se lisent pas deux fois.
  const isCard = Boolean(sheet?.file && (sheet.file.failure || document?.state === "failed" || (!source && !sheet.file.media && !sheet.file.page && !sheet.image && sheet.children == null)));
  const frontKey = sheet?.id;
  // Ce qui avait le clavier (une icône cliquée, un onglet) part avec son contenu : la vue le reprend, les flèches répondent toujours.
  useEffect(() => {
    const element = root.current;
    const focused = element?.ownerDocument.activeElement;
    if (element && (!focused || focused === element.ownerDocument.body)) element.focus({ preventScroll: true });
  }, [frontKey, isCard]);
  if (!sheet) return null;

  const count = deck ? pages : sheets.length;
  const at = deck ? Math.max(0, Math.min(pages, source?.page ?? ownPage) - 1) : front;
  // Pas de boucle : au bout, on y reste.
  const go = (index: number) => {
    const target = Math.max(0, Math.min(count - 1, index));
    if (target === at) return;
    if (!deck) onBrowse?.((sheets[target] as PreviewSheet).id);
    else {
      setOwnPage(target + 1);
      source?.onPageChange?.(target + 1);
    }
  };
  const onKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (event.defaultPrevented) return;
    const key = event.key;
    if (key === "Escape" && onDismiss) {
      event.preventDefault();
      onDismiss();
    } else if (key === "ArrowRight" || key === "ArrowLeft") {
      event.preventDefault();
      go(at + (key === "ArrowRight" ? 1 : -1));
    } else if (key === "Home" || key === "End") {
      event.preventDefault();
      go(key === "Home" ? 0 : count - 1);
    } else if (/^[0-9]$/.test(key)) {
      event.preventDefault();
      const fresh = typed && event.timeStamp - typed.at < TYPED_MS ? typed.digits : "";
      setTyped({ digits: `${fresh}${key}`.slice(-4), at: event.timeStamp });
    } else if (key === "Enter" && typed) {
      event.preventDefault();
      setTyped(undefined);
      const rank = Number(typed.digits);
      if (event.timeStamp - typed.at < TYPED_MS && rank >= 1 && rank <= count) go(rank - 1);
    } else if (key === "ArrowDown" || key === "ArrowUp" || key === "PageDown" || key === "PageUp") {
      scrollFront(event);
    }
  };
  // La lettre ou le rang d'un choix listé passe avant le numéro de page (D-897), à la capture : un bouton à info-bulle
  // garde ses touches.
  const onLetter = (event: KeyboardEvent<HTMLElement>) => {
    if (!ask || event.defaultPrevented || !pressLetterKey(root.current, event)) return;
    event.preventDefault();
    event.stopPropagation();
  };
  const caption = sheet.caption ?? (deck ? undefined : sizeOf(document, m));
  const gestures = sheet.file?.gestures ?? [];
  // Les vignettes d'un document attendent que sa page de devant soit dessinée.
  const isDeckDrawn = deck !== undefined && drawnDeck === deck.opened;
  const shown = (
    <>
      {count > 1 && (
        <PresentStrip
          count={count}
          front={at}
          keyOf={(index) => (deck ? `page-${index}` : (sheets[index] as PreviewSheet).id)}
          faceOf={(index) => (deck ? isDeckDrawn && <DeckThumb deck={deck} index={index} /> : faceOf(sheets[index] as PreviewSheet))}
          onPick={deck || onBrowse ? go : undefined}
          narration={narration}
        />
      )}
      <div data-hidden={isCard || undefined} className="socle-present-name-line">
        <p aria-live="polite" className="m-0 flex min-w-0 items-baseline gap-[0.75em]">
          {count > 1 && (
            <span className="socle-present-place">
              {at + 1} / {count}
            </span>
          )}
          <b className="truncate font-semibold">{sheet.title}</b>
          {caption && <span className="truncate text-sm text-fg-2">{caption}</span>}
        </p>
        {gestures.length > 0 && !isCard && <SheetGestures gestures={gestures} />}
      </div>
      <div className="socle-present-stage">
        <Stage
          key={sheet.id}
          sheet={sheet}
          document={document}
          deck={deck}
          page={at}
          position={at + 1}
          count={count}
          onPageDrawn={() => setDrawnDeck(deck?.opened)}
          renderSheet={renderSheet}
        />
      </div>
      {narration && <PresentNarration key={`${at}:${taleKey(narration)}`} {...narration} />}
    </>
  );
  return (
    <div
      ref={root}
      tabIndex={-1}
      onKeyDown={onKeyDown}
      onKeyDownCapture={onLetter}
      onClick={(event: MouseEvent) => {
        if (!(event.target as Element).closest(`${CONTENT}, .socle-present-thumb, .socle-present-name-line, .socle-tale-card, .socle-askwin`)) onDismiss?.();
      }}
      data-arrangement="present"
      data-clear={clearEdge}
      data-ask={ask ? "" : undefined}
      data-leaving={isLeaving || undefined}
      data-tale={narration ? "" : undefined}
      className="socle-sheets socle-box fixed inset-0 overflow-hidden bg-transparent font-sans text-fg outline-none"
    >
      {ask && sheets.length === 1 && !sheet.file && !isPhoto(sheet) ? (
        // Un seul texte : sa hauteur est celle du contenu, sans nom répété.
        <AskWindow ask={ask} kind="single" onDismiss={onDismiss}>
          {renderSheet(sheet, 1)}
        </AskWindow>
      ) : ask ? (
        <AskWindow ask={ask} kind="present" isWide onDismiss={onDismiss}>
          <div className="socle-askwin-present">{shown}</div>
        </AskWindow>
      ) : (
        shown
      )}
    </div>
  );
}

/** La présentation du calque : une suite, un élément en grand (D-720). */
export const SheetsPresentation: MemoExoticComponent<(props: SheetsPresentationProps) => ReactNode> = memo(SheetsPresentationView);
SheetsPresentation.displayName = "SheetsPresentation";
