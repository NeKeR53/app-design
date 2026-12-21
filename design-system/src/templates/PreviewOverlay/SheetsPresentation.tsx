/*
 * Le calque en présentation (D-720) : une suite à parcourir (les photos d'un album, les diapositives d'un document, une
 * série de courriels). Un élément en grand ; en haut, la bande des numéros dit qu'il y en a d'autres ; l'étiquette dit
 * la place et le nom. Aucun bouton : l'app passe de l'un à l'autre à la voix, le clavier aussi. Spec :
 * PreviewOverlay.spec.md.
 */
import { type KeyboardEvent, type MemoExoticComponent, memo, type ReactNode, useEffect, useRef, useState } from "react";
import { Skeleton, SkeletonGroup } from "../../components/Skeleton/Skeleton";
import { useMessages } from "../../provider/SocleProvider";
import type { PreviewSheet } from "./PreviewSheets";
import { SheetImage } from "./SheetImage";

/** Vignettes montées dans la bande : au-delà, elle glisse avec l'élément de devant. */
const STRIP = 13;
/** Un numéro tapé au clavier attend Entrée, au plus ce temps. */
const TYPED_MS = 2000;

/** Les vignettes de la bande, autour de celle de devant. */
function stripWindow(count: number, front: number): [number, number] {
  const from = Math.max(0, Math.min(front - Math.floor(STRIP / 2), count - STRIP));
  return [from, Math.min(count, from + STRIP)];
}

/** Une image seule, sans texte : elle se montre nue, entière, aussi grande que la place le permet. */
const isPhoto = (sheet: PreviewSheet) => sheet.image !== undefined && sheet.children == null && !sheet.sources?.items.length;

function Thumb({
  sheet,
  index,
  isFront,
  isEdge,
  onPick,
}: {
  sheet: PreviewSheet;
  index: number;
  isFront: boolean;
  isEdge: boolean;
  onPick: (() => void) | undefined;
}) {
  const src = sheet.thumbnail ?? sheet.image?.src;
  return (
    <li data-current={isFront || undefined} data-edge={isEdge || undefined} className="socle-present-thumb" onClick={onPick}>
      <span className="socle-present-thumb-face">
        {src ? (
          <img src={src} alt="" decoding="async" referrerPolicy="no-referrer" />
        ) : (
          <span className="socle-present-thumb-text">{sheet.title}</span>
        )}
      </span>
      <span className="socle-present-thumb-number">{index + 1}</span>
    </li>
  );
}

function Photo({ sheet, position, count }: { sheet: PreviewSheet; position: number; count: number }) {
  const m = useMessages();
  const image = sheet.image;
  if (!image) return null;
  const ready = image.src !== undefined && image.status !== "loading" && image.status !== "error";
  return (
    <figure aria-label={sheet.title} aria-posinset={position} aria-setsize={count} data-place="front" className="socle-present-photo m-0">
      {ready ? (
        <SheetImage {...image} />
      ) : image.status === "error" ? (
        <div className="socle-present-box socle-box border border-solid border-line bg-surface-raised text-fg">
          <SheetImage {...image} />
        </div>
      ) : (
        <div className="socle-present-box">
          <SkeletonGroup label={m.imageLoading(image.alt)}>
            <Skeleton shape="rect" width="100%" height="100%" />
          </SkeletonGroup>
        </div>
      )}
    </figure>
  );
}

interface SheetsPresentationProps {
  sheets: readonly PreviewSheet[];
  frontId: string | undefined;
  clearEdge: "top" | "bottom";
  onBrowse: ((id: string) => void) | undefined;
  onDismiss: (() => void) | undefined;
  /** La feuille d'un contenu à lire (un courriel) : le même cadre que les autres dispositions. */
  renderSheet: (sheet: PreviewSheet, position: number) => ReactNode;
}

function SheetsPresentationView({ sheets, frontId, clearEdge, onBrowse, onDismiss, renderSheet }: SheetsPresentationProps) {
  const root = useRef<HTMLDivElement>(null);
  const [typed, setTyped] = useState<{ digits: string; at: number }>();
  // Les touches répondent dès l'ouverture, sans clic.
  useEffect(() => root.current?.focus({ preventScroll: true }), []);
  const count = sheets.length;
  const front = Math.max(
    0,
    sheets.findIndex((sheet) => sheet.id === frontId),
  );
  const sheet = sheets[front];
  if (!sheet) return null;
  // Pas de boucle : au bout, on y reste.
  const go = (index: number) => {
    const target = sheets[Math.max(0, Math.min(count - 1, index))];
    if (target && target.id !== sheet.id) onBrowse?.(target.id);
  };
  const onKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (event.defaultPrevented) return;
    const key = event.key;
    if (key === "Escape" && onDismiss) {
      event.preventDefault();
      onDismiss();
    } else if (key === "ArrowRight" || key === "ArrowLeft") {
      event.preventDefault();
      go(front + (key === "ArrowRight" ? 1 : -1));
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
      const shown = event.currentTarget.querySelector('[data-place="front"]');
      if (!shown || shown.scrollHeight <= shown.clientHeight) return;
      event.preventDefault();
      const step = key.startsWith("Page") ? shown.clientHeight * 0.9 : 56;
      shown.scrollBy({ top: key.endsWith("Down") ? step : -step });
    }
  };
  const [from, to] = stripWindow(count, front);
  return (
    <div
      ref={root}
      tabIndex={-1}
      onKeyDown={onKeyDown}
      onClick={(event) => {
        if (event.target === event.currentTarget) onDismiss?.();
      }}
      data-arrangement="present"
      data-clear={clearEdge}
      className="socle-sheets socle-box fixed inset-0 overflow-hidden bg-transparent font-sans text-fg outline-none"
    >
      {/* La bande se voit et se touche ; l'étiquette dit la place aux lecteurs d'écran. */}
      <ol aria-hidden className="socle-present-strip">
        {sheets.slice(from, to).map((item, offset) => {
          const index = from + offset;
          return (
            <Thumb
              key={item.id}
              sheet={item}
              index={index}
              isFront={index === front}
              isEdge={(offset === 0 && from > 0) || (index === to - 1 && to < count)}
              onPick={onBrowse && index !== front ? () => onBrowse(item.id) : undefined}
            />
          );
        })}
      </ol>
      <p
        aria-live="polite"
        data-socle-scheme="dark"
        className="socle-float socle-present-label socle-box m-0 border border-solid border-(--float-line) bg-float-bg"
      >
        <b className="font-semibold tabular-nums">
          {front + 1} / {count}
        </b>
        <span className="truncate">{sheet.title}</span>
        {sheet.caption && <span className="truncate text-fg-2">{sheet.caption}</span>}
      </p>
      <div className="socle-present-stage" onClick={(event) => event.target === event.currentTarget && onDismiss?.()}>
        {isPhoto(sheet) ? <Photo key={sheet.id} sheet={sheet} position={front + 1} count={count} /> : renderSheet(sheet, front + 1)}
      </div>
    </div>
  );
}

/** La présentation du calque : une suite, un élément en grand (D-720). */
export const SheetsPresentation: MemoExoticComponent<(props: SheetsPresentationProps) => ReactNode> = memo(SheetsPresentationView);
SheetsPresentation.displayName = "SheetsPresentation";
