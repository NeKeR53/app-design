/* La bande des vignettes de la présentation (D-720, D-876) : treize au plus, elle glisse avec celle de devant. */
import { type CSSProperties, type MemoExoticComponent, memo, type ReactNode } from "react";
import type { SheetNarration } from "./PresentNarration";

/** Vignettes à l'écran : au-delà, la bande glisse. */
const STRIP = 13;
/** Pas d'une vignette à la suivante, en pixels : 72 de large, 8 d'écart. */
const STEP = 80;

interface PresentStripProps {
  count: number;
  front: number;
  /** Une clé stable : la vignette glisse, elle n'est pas recréée. */
  keyOf: (index: number) => string;
  /** Le contenu en petit, ou l'icône de son type. */
  faceOf: (index: number) => ReactNode;
  onPick: ((index: number) => void) | undefined;
  /** Le récit : la vignette de devant se remplit avec lui (D-877). */
  narration: SheetNarration | undefined;
}

/** Un autre texte, ou une reprise : les mots et la barre repartent. */
export const taleKey = ({ text, said = 0 }: SheetNarration) => `${said}:${text}`;

/** La part déjà racontée de l'élément de devant. */
function TaleProgress({ text, said = 0, lasts = 0, state }: SheetNarration) {
  const style = { "--tale-lasts": `${lasts.toFixed(2)}s`, "--tale-said": text ? Math.min(1, said / text.length) : 0 } as CSSProperties;
  return <span data-state={state} className="socle-tale-progress" style={style} />;
}

function PresentStripView({ count, front, keyOf, faceOf, onPick, narration }: PresentStripProps) {
  const shown = Math.min(STRIP, count);
  const from = Math.max(0, Math.min(front - Math.floor(STRIP / 2), count - shown));
  // Une de plus de chaque côté : elle entre et sort en glissant.
  const first = Math.max(0, from - 1);
  const last = Math.min(count, from + shown + 1);
  return (
    // La bande se voit et se touche ; la ligne du nom dit la place aux lecteurs d'écran.
    <ol aria-hidden className="socle-present-strip" style={{ width: shown * STEP }}>
      {Array.from({ length: last - first }, (_, offset) => {
        const index = first + offset;
        const isOut = index < from || index >= from + shown;
        const isEdge = (index === from && from > 0) || (index === from + shown - 1 && from + shown < count);
        return (
          <li
            key={keyOf(index)}
            data-current={index === front || undefined}
            data-edge={isEdge || undefined}
            data-out={isOut || undefined}
            className="socle-present-thumb"
            style={{ transform: `translateX(${(index - from) * STEP}px)` }}
            onClick={onPick && index !== front && !isOut ? () => onPick(index) : undefined}
          >
            <span className="socle-present-thumb-face">
              {faceOf(index)}
              {narration && index === front && <TaleProgress key={`${index}:${taleKey(narration)}`} {...narration} />}
            </span>
            <span className="socle-present-thumb-number">{index + 1}</span>
          </li>
        );
      })}
    </ol>
  );
}

/** Les vignettes, celle de devant cernée d'accent. */
export const PresentStrip: MemoExoticComponent<(props: PresentStripProps) => ReactNode> = memo(PresentStripView);
PresentStrip.displayName = "PresentStrip";
