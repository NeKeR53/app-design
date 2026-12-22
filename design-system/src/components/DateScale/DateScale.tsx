/*
 * Échéance dessinée : où l'on en est entre deux dates. Spec : DateScale.spec.md. Décision : D-811.
 */
import { memo, useState, type MemoExoticComponent, type ReactNode } from "react";
import { useMessages } from "../../provider/SocleProvider";
import { toDate } from "../FormattedValue/FormattedValue";

export interface DateScaleProps {
  /** Début : date d'envoi, premier jour. `Date`, `AAAA-MM-JJ`, ISO ou horodatage. */
  start: Date | string | number;
  /** Fin : l'échéance. */
  end: Date | string | number;
  /** Où l'on en est. Défaut : maintenant. */
  value?: Date | string | number;
  /** Ce que dit l'échelle, au milieu : « Expire demain ». */
  label: string;
  /** `accent` (défaut) ; `warning` ou `danger` quand l'échéance presse ou est passée. */
  tone?: "accent" | "warning" | "danger";
}

const COLOR = { accent: "var(--accent)", warning: "var(--warning)", danger: "var(--danger)" } as const;

function DateScaleView({ start, end, value, label, tone = "accent" }: DateScaleProps) {
  const m = useMessages();
  const [now] = useState(() => Date.now());
  const from = toDate(start);
  const to = toDate(end);
  if (!from || !to) return null;
  const at = (value === undefined ? null : toDate(value))?.getTime() ?? now;
  const span = to.getTime() - from.getTime();
  const ratio = span <= 0 ? 1 : Math.min(1, Math.max(0, (at - from.getTime()) / span));
  const day = new Intl.DateTimeFormat(m.locale, { day: "numeric", month: "short" });
  const position = `${Math.round(ratio * 1000) / 10}%`;
  return (
    <div className="socle-date-scale font-sans" style={{ color: COLOR[tone] }}>
      {/* Le curseur reste dans la piste : 7 px de marge de chaque côté, sa demi-largeur. */}
      <div aria-hidden className="relative my-1 h-1.5 rounded-[3px] bg-track forced-colors:border forced-colors:border-solid">
        <i className="block h-full rounded-[3px] bg-current" style={{ width: position }} />
        <i data-date-cursor="" className="absolute -top-1 -ml-[7px] size-3.5 rounded-sm bg-current shadow-[0_0_0_2.5px_var(--surface)] forced-colors:bg-[Highlight]" style={{ left: `clamp(7px, ${position}, calc(100% - 7px))` }} />
      </div>
      <div className="mt-2.5 flex items-baseline justify-between gap-3 text-sm text-fg-2">
        <time dateTime={from.toISOString()}>{day.format(from)}</time>
        <span className="min-w-0 text-center font-medium text-fg">{label}</span>
        <time dateTime={to.toISOString()}>{day.format(to)}</time>
      </div>
    </div>
  );
}

/** Échéance entre deux dates, dessinée (D-811). */
export const DateScale: MemoExoticComponent<(props: DateScaleProps) => ReactNode> = memo(DateScaleView);
DateScale.displayName = "DateScale";
