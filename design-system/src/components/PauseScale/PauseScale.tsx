/*
 * Silences qu'on attend, en secondes, sur une même échelle. Spec : PauseScale.spec.md. Décision : D-837.
 * Une ligne par silence : ce qu'on dit, le silence qu'on tire, ce qui part. Seules les valeurs permises se choisissent.
 */
import { memo, useId, type CSSProperties, type KeyboardEvent, type MemoExoticComponent, type ReactNode } from "react";
import { cx } from "../../lib/cx";
import { useMessages } from "../../provider/SocleProvider";
import { SoundWave } from "../SoundWave/SoundWave";

/** Un silence en secondes ; `null` : jamais tout seul, un clic décide. */
export type Pause = number | null;

export interface PauseRow {
  id: string;
  /** Ce qui attend : « Dictée ». */
  label: string;
  icon?: ReactNode;
  value: Pause;
  /** Valeurs permises, de la plus courte à la plus longue ; `null` à la fin. */
  stops: readonly Pause[];
  onChange: (value: Pause) => void;
  isDisabled?: boolean;
}

export interface PauseScaleProps {
  /** Ce que règle l'échelle : « Votre phrase part après ». Nom du groupe ; il ne s'écrit pas. */
  label: string;
  rows: readonly PauseRow[];
  /** Dernière seconde de l'échelle. Défaut : la plus longue des valeurs permises, arrondie au-dessus. */
  max?: number;
  /** Nom du dernier cran, s'il y en a un : « au clic ». */
  manualLabel?: string;
  /** Icône de ce qui part après le silence. */
  endIcon?: ReactNode;
}

/** Place du cran « au clic », après la dernière seconde. */
const MANUAL = 0.6;
const columns = "grid grid-cols-[120px_minmax(0,1fr)_52px] items-center gap-x-3.5 @[560px]:grid-cols-[128px_150px_minmax(0,1fr)_52px_34px]";
/** Centre de la poignée, de 15 px de large, pour une position de 0 à 1. */
const at = (x: number): CSSProperties => ({ left: `calc(7.5px + ${x} * (100% - 15px))` });

function PauseScaleView({ label, rows, max, manualLabel = "", endIcon }: PauseScaleProps) {
  const { locale } = useMessages();
  const id = useId();
  const longest = Math.max(1, ...rows.flatMap((r) => r.stops.map((s) => s ?? 0)));
  const last = max ?? Math.ceil(longest);
  const hasManual = rows.some((r) => r.stops.includes(null));
  const end = hasManual ? last + MANUAL : last;
  const place = (pause: Pause) => pause ?? end;
  const text = (pause: Pause) => (pause === null ? manualLabel : new Intl.NumberFormat(locale, { style: "unit", unit: "second", unitDisplay: "narrow", maximumFractionDigits: 1 }).format(pause).replace(/(\d)s$/, "$1\u00a0s"));
  const marks = Array.from({ length: last + 1 }, (_, s) => ({ x: s / end, name: s === 0 ? "0" : text(s) }));
  return (
    <div role="group" aria-label={label} className="socle-box @container flex w-full min-w-0 flex-col gap-1.5 font-sans text-md text-fg">
      {rows.map((row) => {
        const nearest = (x: number) => row.stops.reduce((a, b) => (Math.abs(place(b) - x) < Math.abs(place(a) - x) ? b : a));
        const pick = (next: Pause | undefined) => {
          if (next !== undefined && next !== row.value) row.onChange(next);
        };
        const onKeyDown = (e: KeyboardEvent) => {
          const now = row.stops.indexOf(row.value);
          const to: Record<string, number> = { ArrowRight: now + 1, ArrowUp: now + 1, ArrowLeft: now - 1, ArrowDown: now - 1, Home: 0, End: row.stops.length - 1 };
          const next = to[e.key];
          if (next === undefined) return;
          e.preventDefault();
          pick(row.stops[next]);
        };
        return (
          <div key={row.id} data-pause={row.id} className={cx(columns, "min-h-14", row.isDisabled && "opacity-40")}>
            <span id={`${id}-${row.id}`} className="flex min-w-0 items-center gap-2 font-medium">
              {row.icon && (
                <span aria-hidden className="inline-flex shrink-0 text-fg-2 [&_svg]:size-4">
                  {row.icon}
                </span>
              )}
              <span className="min-w-0 truncate">{row.label}</span>
            </span>
            <span className="hidden @[560px]:block">
              <SoundWave seed={row.id} bars={34} />
            </span>
            <span className="relative flex min-w-0">
              {row.stops.map((s) => (
                <span key={String(s)} aria-hidden data-stop className="absolute top-[18px] -ml-px h-[5px] w-0.5 rounded-full bg-fg-3" style={at(place(s) / end)} />
              ))}
              <input
                type="range"
                min={0}
                max={end}
                step={0.05}
                value={place(row.value)}
                onChange={(e) => pick(nearest(Number(e.target.value)))}
                onKeyDown={onKeyDown}
                aria-labelledby={`${id}-${row.id}`}
                aria-valuetext={text(row.value)}
                disabled={Boolean(row.isDisabled)}
                className="socle-range"
                style={{ "--range-fill": `${(place(row.value) / end) * 100}%` } as CSSProperties}
              />
            </span>
            <span aria-hidden className="font-semibold whitespace-nowrap tabular-nums">
              {text(row.value)}
            </span>
            {endIcon && (
              <span aria-hidden data-sends={row.value !== null} className={cx("hidden size-[34px] place-items-center rounded-md bg-accent text-accent-fg transition-opacity duration-[var(--dur-base)] @[560px]:grid [&_svg]:size-4", row.value === null && "opacity-30")}>
                {endIcon}
              </span>
            )}
          </div>
        );
      })}
      <div aria-hidden className={cx(columns, "-mt-2.5 text-sm text-fg-2")}>
        <span className="relative col-start-2 h-[18px] @[560px]:col-start-3">
          {[...marks, ...(hasManual ? [{ x: 1, name: manualLabel }] : [])].map((mark) => (
            // En étroit, la dernière seconde laisse sa place à « au clic ».
            <span key={mark.x} className={cx("absolute -translate-x-1/2 whitespace-nowrap", hasManual && mark.x === last / end && "hidden @[560px]:inline")} style={at(mark.x)}>
              {mark.name}
            </span>
          ))}
        </span>
      </div>
    </div>
  );
}

export const PauseScale: MemoExoticComponent<(props: PauseScaleProps) => ReactNode> = memo(PauseScaleView);
PauseScale.displayName = "PauseScale";
