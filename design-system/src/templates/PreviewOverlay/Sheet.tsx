/* Une feuille à lire du calque (D-718, D-867) : sa tête et ses pièces jointes restent, son contenu défile. */
import { type MemoExoticComponent, type ReactNode, memo, useEffect, useRef, useState } from "react";
import { useMessages } from "../../provider/SocleProvider";
import type { PreviewSheet } from "./sheetTypes";
import { SheetImage } from "./SheetImage";
import { SheetFiles, SheetHeader, SheetHistory, SheetMore } from "./SheetParts";

export type SheetPlace = "front" | "before" | "after" | "next" | "aside";

/** Il reste au moins une ligne à lire plus bas. */
const REST_PX = 12;

/** Le contenu : il défile, et s'efface en bas quand il continue. */
function SheetScroll({ sheet }: { sheet: PreviewSheet }) {
  const m = useMessages();
  const zone = useRef<HTMLDivElement>(null);
  const [goesOn, setGoesOn] = useState(false);
  const { image, children, fill, sources, extras = [], earlier = [] } = sheet;
  useEffect(() => {
    const el = zone.current;
    const inside = el?.firstElementChild;
    if (!el || !inside || fill) return;
    const read = () => setGoesOn(el.scrollHeight - el.scrollTop - el.clientHeight > REST_PX);
    const observer = new ResizeObserver(read);
    observer.observe(el);
    observer.observe(inside);
    el.addEventListener("scroll", read, { passive: true });
    return () => {
      observer.disconnect();
      el.removeEventListener("scroll", read);
    };
  }, [fill]);
  return (
    <div ref={zone} {...(fill ? {} : { "data-sheet-scroll": "" })} data-goes-on={goesOn || undefined} className="socle-sheet-scroll">
      <div className="socle-sheet-body">
        {image && (
          <div className="mb-[1em] overflow-hidden rounded-md">
            <SheetImage {...image} />
          </div>
        )}
        {children}
        {sources && sources.items.length > 0 && (
          <p className="m-0 mt-[1.2em] text-sm text-fg-2">{m.overlaySourcesLine(sources.label ?? m.overlaySources, sources.items.join(" · "))}</p>
        )}
        {extras.map((extra) => (
          <SheetMore key={extra.id} extra={extra} />
        ))}
        {earlier.length > 0 && <SheetHistory earlier={earlier} />}
      </div>
    </div>
  );
}

/** Tête, contenu, pièces jointes. */
function SheetContentView({ sheet }: { sheet: PreviewSheet }) {
  return (
    <>
      <SheetHeader sheet={sheet} />
      <SheetScroll key={sheet.id} sheet={sheet} />
      {sheet.files && sheet.files.length > 0 && <SheetFiles files={sheet.files} />}
    </>
  );
}
export const SheetContent: MemoExoticComponent<(props: { sheet: PreviewSheet }) => ReactNode> = memo(SheetContentView);
SheetContent.displayName = "SheetContent";

export interface SheetProps {
  sheet: PreviewSheet;
  place: SheetPlace;
  isWide: boolean;
  position: number;
  count: number;
  /** Au-dessus de la tête : les contenus rappelés. */
  recall?: ReactNode;
  onPick?: (() => void) | undefined;
}

function SheetView({ sheet, place, isWide, position, count, recall, onPick }: SheetProps) {
  const isFront = place === "front";
  return (
    <article
      aria-label={sheet.title}
      aria-posinset={position}
      aria-setsize={count}
      aria-hidden={isFront ? undefined : true}
      data-place={place}
      {...(isWide ? { "data-wide": "" } : {})}
      {...(sheet.fill ? { "data-fill": "" } : {})}
      className="socle-sheet socle-box border border-solid border-line bg-surface-raised text-md text-fg forced-colors:border-[CanvasText]"
      onClick={onPick}
    >
      {/* Derrière, la feuille n'est qu'une surface : son texte ne se lit pas. */}
      <div inert={!isFront} className="socle-sheet-inside">
        {recall}
        <SheetContent sheet={sheet} />
      </div>
    </article>
  );
}

/** Une feuille du calque. */
export const Sheet: MemoExoticComponent<(props: SheetProps) => ReactNode> = memo(SheetView);
Sheet.displayName = "Sheet";
