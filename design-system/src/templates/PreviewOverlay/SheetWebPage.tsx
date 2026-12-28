/*
 * Une page web de la présentation (D-902), dans un cadre isolé sans script. Une diapositive se voit entière en 16:9 ;
 * une page longue se lit à l'échelle 1 et défile. Un calque prend la souris : le clavier reste à la vue.
 * Spec : PreviewOverlay.spec.md.
 */
import { type MemoExoticComponent, type MouseEvent, memo, type ReactNode, useEffect, useLayoutEffect, useRef, useState, type WheelEvent } from "react";
import { useRoom } from "./useSheetDocument";
import { followLink, linkAt, measurePage, type PageLayout, type PreparedPage, placeImage, preparePage, scrollPage, SLIDE_WIDTH, slideHeight, type SheetWebSource } from "./webPage";

/** La page se montre au plus tard après ce temps, mesurée ou non. */
const SHOW_MS = 500;
const AS_SLIDE: PageLayout = { kind: "slide", width: SLIDE_WIDTH };

/** La taille du cadre dans la place utile : la fenêtre virtuelle de la page, et son échelle. */
function frameOf(layout: PageLayout, room: { width: number; height: number }) {
  if (layout.kind === "slide") {
    const height = slideHeight(layout.width);
    return { width: layout.width, height, scale: Math.min(room.width / layout.width, room.height / height) };
  }
  const width = Math.max(Math.round(room.width), layout.width);
  const scale = Math.min(1, room.width / width);
  return { width, height: Math.round(room.height / (scale || 1)), scale };
}

function SheetWebPageView({ page, title }: { page: SheetWebSource; title: string }) {
  const zone = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  const room = useRoom(zone);
  const [prepared, setPrepared] = useState<PreparedPage & { of: string }>();
  const [layout, setLayout] = useState<PageLayout>();
  const [isLate, setLate] = useState(false);
  const [isOnLink, setOnLink] = useState(false);
  // `resolveImage` peut être recréé par l'app : seule une autre page repart.
  const resolve = useRef(page.resolveImage);
  useLayoutEffect(() => {
    resolve.current = page.resolveImage;
  });
  const { html } = page;
  useEffect(() => {
    let live = true;
    void preparePage(html, resolve.current).then((next) => live && setPrepared({ ...next, of: html }));
    return () => {
      live = false;
    };
  }, [html]);
  useEffect(() => {
    const timer = setTimeout(() => setLate(true), SHOW_MS);
    return () => clearTimeout(timer);
  }, []);
  const shown = prepared && room ? frameOf(layout ?? AS_SLIDE, room) : undefined;
  // La mesure redimensionne le cadre : sa taille se pose ici, après elle aussi.
  useLayoutEffect(() => {
    const element = frame.current;
    if (!element || !shown) return;
    element.style.width = `${shown.width}px`;
    element.style.height = `${shown.height}px`;
    element.style.transform = `scale(${shown.scale})`;
  });
  const measure = () => {
    if (!frame.current) return;
    let found = AS_SLIDE;
    try {
      found = measurePage(frame.current);
    } catch {
      // Une page qu'on ne sait pas mesurer se montre en 16:9.
    }
    setLayout({ ...found });
  };
  const onLoad = () => {
    measure();
    for (const { rank, source } of prepared?.late ?? [])
      void source.then((found) => {
        const inside = frame.current?.contentDocument;
        if (found && inside) placeImage(inside, rank, found, measure);
      });
  };
  /** Le point de la page sous la souris. */
  const pointOf = (event: MouseEvent<HTMLElement>) => {
    const inside = frame.current?.contentDocument;
    if (!inside || !shown?.scale) return undefined;
    const box = event.currentTarget.getBoundingClientRect();
    // La vue peut être elle-même à l'échelle (animation d'entrée) : la boîte dessinée fait foi.
    const ratio = box.width ? shown.width / box.width : 1 / shown.scale;
    return { inside, x: (event.clientX - box.left) * ratio, y: (event.clientY - box.top) * ratio };
  };
  const onClick = (event: MouseEvent<HTMLElement>) => {
    const at = pointOf(event);
    const href = at && linkAt(at.inside, at.x, at.y);
    if (at && href) followLink(at.inside, href, page);
  };
  const onMouseMove = (event: MouseEvent<HTMLElement>) => {
    const at = pointOf(event);
    const href = at && linkAt(at.inside, at.x, at.y);
    setOnLink(Boolean(href && (href.startsWith("#") || page.onLink || page.onLocalLink)));
  };
  const onWheel = (event: WheelEvent<HTMLElement>) => {
    const at = pointOf(event);
    if (!at || !shown) return;
    // Lignes et pages : une molette sans pixels.
    const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? shown.height : 1 / shown.scale;
    scrollPage(at.inside, at.x, at.y, event.deltaX * unit, event.deltaY * unit);
  };
  return (
    <div ref={zone} className="socle-present-room">
      {prepared && shown && (
        <div
          data-place="front"
          data-page-kind={layout?.kind}
          data-ready={layout || isLate ? "" : undefined}
          className="socle-present-web"
          style={{ width: Math.round(shown.width * shown.scale), height: Math.round(shown.height * shown.scale) }}
        >
          {/* `allow-same-origin` sans `allow-scripts`, jamais les deux : aucun script ne tourne, l'app peut mesurer. */}
          <iframe ref={frame} title={title} tabIndex={-1} sandbox="allow-same-origin" referrerPolicy="no-referrer" srcDoc={prepared.srcdoc} onLoad={onLoad} />
          <div role="presentation" data-link={isOnLink ? "" : undefined} onClick={onClick} onMouseMove={onMouseMove} onWheel={onWheel} className="socle-present-web-touch" />
        </div>
      )}
    </div>
  );
}

/** La page web d'un fichier. */
export const SheetWebPage: MemoExoticComponent<(props: { page: SheetWebSource; title: string }) => ReactNode> = memo(SheetWebPageView);
SheetWebPage.displayName = "SheetWebPage";
