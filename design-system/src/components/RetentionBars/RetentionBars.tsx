/*
 * Des barres dans le temps, et jusqu'où l'on garde tout. Spec : RetentionBars.spec.md. Décision : D-843.
 * La poignée ne s'arrête qu'aux durées permises. Rien n'est changé avant le relâché : raccourcir peut effacer.
 */
import { memo, useRef, useState, type KeyboardEvent, type MemoExoticComponent, type PointerEvent as ReactPointerEvent, type ReactNode } from "react";
import { GripVertical } from "../../icons";
import { cx, nativeFocusRing } from "../../lib/cx";
import { usePointerDrag } from "../../lib/pointerDrag";

export interface RetentionStop {
  /** Durée, dans l'unité de `span`. */
  value: number;
  /** « 3 mois ». */
  label: string;
}

export interface RetentionBarsProps {
  /** Ce que règle la poignée : « Textes complets gardés ». */
  label: string;
  /** Une barre par période, de la plus ancienne à la plus récente. Vide : des barres au plus bas. */
  values: readonly number[];
  /** Durée que couvrent toutes les barres : 365 pour un an, en jours. */
  span: number;
  /** Durées permises, de la plus courte à la plus longue. */
  stops: readonly RetentionStop[];
  value: number;
  /** Au relâché, et à chaque touche. */
  onChange: (value: number) => void;
  /** Ce qui reste des plus anciennes : « L'essentiel, pour toujours ». */
  oldLabel: string;
  /** Ce qui reste des plus récentes, avant la durée : « Les textes complets ». */
  recentLabel: string;
  /** On range en ce moment : une vague passe sur les barres. */
  isWorking?: boolean;
  isDisabled?: boolean;
}

function RetentionBarsView({ label, values, span, stops, value, onChange, oldLabel, recentLabel, isWorking = false, isDisabled = false }: RetentionBarsProps) {
  const area = useRef<HTMLDivElement>(null);
  const [dragged, setDragged] = useState<number | null>(null);
  const { dragging, start } = usePointerDrag();
  const shown = dragged ?? value;
  const index = Math.max(0, stops.findIndex((s) => s.value === shown));
  const text = stops[index]?.label ?? "";
  const top = Math.max(1, ...values);
  const left = Math.max(0, 1 - shown / span);

  const drag = (e: ReactPointerEvent<HTMLElement>) => {
    if (isDisabled || !stops.length) return;
    e.currentTarget.focus();
    let next = value;
    start(
      e,
      (ev) => {
        const box = area.current?.getBoundingClientRect();
        if (!box?.width) return;
        const at = (1 - (ev.clientX - box.left) / box.width) * span;
        next = stops.reduce((a, b) => (Math.abs(b.value - at) < Math.abs(a.value - at) ? b : a)).value;
        setDragged(next);
      },
      () => {
        setDragged(null);
        if (next !== value) onChange(next);
      },
    );
  };
  const onKeyDown = (e: KeyboardEvent) => {
    // La poignée va où va la flèche : à gauche, vers le passé, on garde plus longtemps.
    const to: Record<string, number> = { ArrowLeft: index + 1, ArrowUp: index + 1, ArrowRight: index - 1, ArrowDown: index - 1, Home: 0, End: stops.length - 1 };
    const next = to[e.key];
    if (next === undefined || isDisabled) return;
    e.preventDefault();
    const stop = stops[next];
    if (stop && stop.value !== value) onChange(stop.value);
  };

  return (
    <div className={cx("socle-box flex w-full min-w-0 flex-col gap-3.5 pt-3.5 font-sans text-md text-fg-2", isDisabled && "opacity-40")}>
      <div ref={area} className="relative h-37.5">
        <div aria-hidden data-bars className={cx("flex h-full items-end gap-[3px] max-tablet:gap-px", isWorking && "socle-bar-wave")}>
          {values.map((v, i) => (
            <span
              key={i}
              data-kept={(i + 0.5) / values.length > left}
              className="min-w-0 flex-1 rounded-[3px] bg-track transition-[background-color] duration-[var(--dur-base)] data-[kept=true]:bg-accent"
              style={{ height: `${Math.max(3, (v / top) * 100)}%`, ["--n" as string]: i }}
            />
          ))}
        </div>
        <span aria-hidden className="absolute -top-3 -bottom-1.5 -ml-[2.5px] w-0.5 bg-fg" style={{ left: `${left * 100}%` }} />
        <span
          role="slider"
          tabIndex={isDisabled ? -1 : 0}
          aria-label={label}
          aria-valuemin={0}
          aria-valuemax={Math.max(0, stops.length - 1)}
          aria-valuenow={index}
          aria-valuetext={text}
          {...(isDisabled ? { "aria-disabled": true } : {})}
          onPointerDown={drag}
          onKeyDown={onKeyDown}
          className={cx("absolute -top-4 -ml-[11.5px] grid h-7 w-5 touch-none place-items-center rounded-md bg-fg text-surface", dragging ? "cursor-grabbing" : "cursor-ew-resize", nativeFocusRing, "focus-visible:outline-offset-2")}
          style={{ left: `${left * 100}%` }}
        >
          <GripVertical size={14} />
        </span>
      </div>
      <div aria-hidden className="flex justify-between gap-4">
        <span className="min-w-0">{oldLabel}</span>
        <span className="min-w-0 text-right">
          {recentLabel}, <b className="font-semibold text-fg">{text}</b>
        </span>
      </div>
    </div>
  );
}

export const RetentionBars: MemoExoticComponent<(props: RetentionBarsProps) => ReactNode> = memo(RetentionBarsView);
RetentionBars.displayName = "RetentionBars";
