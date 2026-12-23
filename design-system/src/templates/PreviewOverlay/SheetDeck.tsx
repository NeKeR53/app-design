/*
 * Un document page par page (D-876) : celle de devant d'abord, ses voisines ensuite, les vignettes en dernier. Les
 * autres pages ne sont ni montées ni dessinées : cent diapositives s'ouvrent comme dix.
 */
import { type MemoExoticComponent, memo, type ReactNode, useEffect, useLayoutEffect, useRef, useState } from "react";
import { installFontFallbacks } from "../../components/DocumentViewer/OfficeView";
import { renderPdfPage } from "../../components/DocumentViewer/pdf";
import { useMessages } from "../../provider/SocleProvider";
import { type Deck, useRoom } from "./useSheetDocument";

interface DeckPageProps {
  deck: Deck;
  /** À partir de 0. */
  index: number;
  /** Pixels CSS par unité de la page. */
  scale: number;
  onDrawn?: ((index: number) => void) | undefined;
}

/** Une page, à une échelle. Le dessin d'avant reste jusqu'au nouveau. */
function DeckPageView({ deck, index, scale, onDrawn }: DeckPageProps) {
  const holder = useRef<HTMLDivElement>(null);
  const { pdf, office } = deck.opened;
  const drawn = useRef(onDrawn);
  useLayoutEffect(() => {
    drawn.current = onDrawn;
  });
  useLayoutEffect(() => {
    const element = holder.current;
    if (!element || !office?.mountPage) return;
    installFontFallbacks();
    office.mountPage(element.shadowRoot ?? element.attachShadow({ mode: "open" }), index);
    drawn.current?.(index);
  }, [office, index]);
  useEffect(() => {
    const element = holder.current;
    if (!element || !pdf) return;
    let live = true;
    const render = renderPdfPage(pdf.document, index + 1, scale);
    render.promise.then(
      (canvas) => {
        if (!live) return;
        element.replaceChildren(canvas);
        drawn.current?.(index);
      },
      // Une page illisible garde son cadre blanc ; les suivantes se dessinent.
      () => live && drawn.current?.(index),
    );
    return () => {
      live = false;
      render.cancel();
    };
  }, [pdf, index, scale]);
  const size = pdf?.sizes[index] ?? deck;
  // `transform`, pas `zoom` : WebKit donne une taille minimale au texte réduit par `zoom`, et une vignette déborderait.
  if (office)
    return (
      <div className="overflow-hidden bg-paper" style={{ width: Math.floor(deck.width * scale), height: Math.floor(deck.height * scale) }}>
        <div ref={holder} className="origin-top-left" style={{ transform: `scale(${scale})`, width: deck.width, height: deck.height }} />
      </div>
    );
  return (
    <div
      ref={holder}
      className="bg-paper [&>canvas]:block [&>canvas]:size-full"
      style={{ width: Math.floor(size.width * scale), height: Math.floor(size.height * scale) }}
    />
  );
}
const DeckPage: MemoExoticComponent<(props: DeckPageProps) => ReactNode> = memo(DeckPageView);
DeckPage.displayName = "DeckPage";

/** Vignette : 72 px de large, comme toutes celles de la bande. */
const THUMB_WIDTH = 72;

/** La vignette d'une page. */
export const DeckThumb: MemoExoticComponent<(props: { deck: Deck; index: number }) => ReactNode> = memo(function DeckThumb({ deck, index }) {
  return <DeckPage deck={deck} index={index} scale={THUMB_WIDTH / (deck.opened.pdf?.sizes[index]?.width ?? deck.width)} />;
});
DeckThumb.displayName = "DeckThumb";

interface SheetDeckProps {
  deck: Deck;
  front: number;
  title: string;
  /** Celle de devant est dessinée : les vignettes peuvent suivre. */
  onFrontDrawn: () => void;
}

/** La page de devant, aussi grande que la place le permet. */
function SheetDeckView({ deck, front, title, onFrontDrawn }: SheetDeckProps) {
  const m = useMessages();
  const zone = useRef<HTMLDivElement>(null);
  const room = useRoom(zone);
  const [ready, setReady] = useState<number>();
  const frontDrawn = useRef({ front, onFrontDrawn });
  useLayoutEffect(() => {
    frontDrawn.current = { front, onFrontDrawn };
  });
  const [onDrawn] = useState(() => (index: number) => {
    if (index !== frontDrawn.current.front) return;
    setReady(index);
    frontDrawn.current.onFrontDrawn();
  });
  // Ses voisines se dessinent derrière elle : la suivante est prête quand elle passe devant.
  const pages = [front, ...(ready === front ? [front + 1, front - 1] : [])].filter((index) => index >= 0 && index < deck.count);
  return (
    <div ref={zone} className="socle-present-room">
      {room &&
        pages.map((index) => {
          const size = deck.opened.pdf?.sizes[index] ?? deck;
          return (
            <div
              key={index}
              {...(index === front ? { role: "img", "aria-label": `${title}, ${m.pageNumber(index + 1)}` } : { "aria-hidden": true })}
              data-front={index === front || undefined}
              className="socle-present-page"
            >
              <DeckPage deck={deck} index={index} scale={Math.min(room.width / size.width, room.height / size.height)} onDrawn={onDrawn} />
            </div>
          );
        })}
    </div>
  );
}
export const SheetDeck: MemoExoticComponent<(props: SheetDeckProps) => ReactNode> = memo(SheetDeckView);
SheetDeck.displayName = "SheetDeck";
