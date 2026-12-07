/*
 * Choix d'une zone sur une capture. Spec : RegionPicker.spec.md. Décision : D-579.
 * Calque plein écran : la capture figée, sur laquelle l'utilisateur trace un cadre à la souris.
 */
import { type KeyboardEvent as ReactKeyboardEvent, type PointerEvent as ReactPointerEvent, useEffect, useRef, useState, memo, type MemoExoticComponent, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { cx } from "../../lib/cx";
import { Button } from "../Button/Button";

/** Zone en pixels de l'image. */
export interface RegionRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface RegionPickerProps {
  /** Adresse de l'image (capture, `blob:` ou `data:`). */
  src: string;
  /** Taille de l'image en pixels : la zone rendue est dans ce repère, quelle que soit la taille affichée. */
  width: number;
  height: number;
  /** Consigne de la barre du bas. */
  hint: string;
  /** Nom accessible du calque. */
  label: string;
  /** Zone tracée (relâchement du bouton), ou `null` : « toute l'image » (bouton ou Entrée). */
  onConfirm: (rect: RegionRect | null) => void;
  /** Annuler (bouton ou Échap). */
  onCancel: () => void;
  /** Libellé du bouton qui prend toute l'image. Défaut : « Toute l'image ». */
  wholeLabel?: string;
  /** En deçà (px), le geste est un clic : il ne désigne pas de zone. Défaut : 6. */
  minSize?: number;
  /** Reçoit le calque, pour l'app : décrire ce qui est sous la zone sans compter le calque. Jamais pour changer son rendu. */
  onLayer?: (layer: HTMLDivElement | null) => void;
}

const clamp = (value: number, max: number) => Math.min(Math.max(value, 0), max);

function between(a: { x: number; y: number }, b: { x: number; y: number }, size: { width: number; height: number }): RegionRect {
  const x1 = clamp(Math.min(a.x, b.x), size.width);
  const y1 = clamp(Math.min(a.y, b.y), size.height);
  const x2 = clamp(Math.max(a.x, b.x), size.width);
  const y2 = clamp(Math.max(a.y, b.y), size.height);
  return { x: Math.round(x1), y: Math.round(y1), width: Math.round(x2 - x1), height: Math.round(y2 - y1) };
}

const percent = (value: number, total: number) => `${(value / total) * 100}%`;

/** Rendu dans `document.body`, au-dessus de tout : la barre latérale et les panneaux se désignent aussi. */
function RegionPickerView({
  src,
  width,
  height,
  hint,
  label,
  onConfirm,
  onCancel,
  wholeLabel = "Toute l'image",
  minSize = 6,
  onLayer,
}: RegionPickerProps) {
  const layer = useRef<HTMLDivElement | null>(null);
  const image = useRef<HTMLImageElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const origin = useRef<{ x: number; y: number } | null>(null);
  const [rect, setRect] = useState<RegionRect | null>(null);

  useEffect(() => {
    layer.current?.focus();
  }, []);

  const setLayer = (element: HTMLDivElement | null) => {
    layer.current = element;
    onLayer?.(element);
  };

  /** Point du pointeur en pixels de l'image, quelle que soit sa taille affichée. */
  const toImage = (event: ReactPointerEvent) => {
    const box = image.current?.getBoundingClientRect();
    if (!box || box.width === 0 || box.height === 0) return { x: 0, y: 0 };
    return { x: ((event.clientX - box.left) / box.width) * width, y: ((event.clientY - box.top) / box.height) * height };
  };

  const onPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.button !== 0 || bar.current?.contains(event.target as Node)) return;
    event.preventDefault();
    event.currentTarget.setPointerCapture?.(event.pointerId);
    origin.current = toImage(event);
    setRect(null);
  };
  const onPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!origin.current) return;
    setRect(between(origin.current, toImage(event), { width, height }));
  };
  const onPointerUp = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!origin.current) return;
    const final = between(origin.current, toImage(event), { width, height });
    origin.current = null;
    if (final.width < minSize || final.height < minSize) {
      setRect(null);
      return;
    }
    onConfirm(final);
  };
  const onKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      onCancel();
    } else if (event.key === "Enter" && event.target === event.currentTarget) {
      event.preventDefault();
      onConfirm(null);
    }
  };

  return createPortal(
    <div
      ref={setLayer}
      role="application"
      aria-label={label}
      tabIndex={-1}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onKeyDown={onKeyDown}
      className={cx(
        "fixed inset-0 z-[70] cursor-crosshair touch-none overflow-hidden bg-surface outline-none select-none",
        // Tout est assombri tant qu'aucune zone n'est tracée ; ensuite, seule la zone reste claire.
        !rect && "after:pointer-events-none after:absolute after:inset-0 after:bg-scrim after:content-['']",
      )}
    >
      <div className="relative w-full">
        <img ref={image} className="pointer-events-none block h-auto w-full" src={src} alt="" draggable={false} />
        {rect ? (
          <div
            data-region
            className="pointer-events-none absolute rounded-sm border-2 border-danger shadow-[0_0_0_9999px_var(--scrim)]"
            style={{ left: percent(rect.x, width), top: percent(rect.y, height), width: percent(rect.width, width), height: percent(rect.height, height) }}
          />
        ) : null}
      </div>
      {/* En bas : le haut de la fenêtre (barre d'outils) est souvent ce que l'utilisateur veut encadrer. */}
      <div
        ref={bar}
        role="toolbar"
        aria-label={hint}
        className="absolute bottom-4 left-1/2 z-[1] flex -translate-x-1/2 cursor-default items-center gap-2 whitespace-nowrap rounded-md border border-line bg-surface py-1.5 pr-1.5 pl-3 shadow-md"
      >
        <span className="text-md text-fg">{hint}</span>
        <Button onPress={onCancel}>Annuler</Button>
        <Button variant="primary" onPress={() => onConfirm(null)}>
          {wholeLabel}
        </Button>
      </div>
    </div>,
    document.body,
  );
}

/** Sous React.memo : un parent qui se redessine avec les mêmes props ne redessine pas ce composant (D-572). */
export const RegionPicker: MemoExoticComponent<(props: RegionPickerProps) => ReactNode> = memo(RegionPickerView);
RegionPicker.displayName = "RegionPicker";
