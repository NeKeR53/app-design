/*
 * Frise d'événements : ce qui s'est passé sur une période, une ligne par source (tickets, pipelines, déploiements).
 * Spec : EventTimeline.spec.md. Décision : D-566.
 */
import { useRef, type KeyboardEvent } from "react";
import { CircleAlert } from "../../icons";
import { useMessages } from "../../provider/SocleProvider";
import { cx, nativeFocusRing } from "../../lib/cx";
import { Spinner } from "../Spinner/Spinner";

/** Verdict d'un événement : la couleur du point, et un mot dans le nom accessible. */
export type EventTimelineTone = "success" | "warning" | "danger" | "neutral";

export interface EventTimelineEvent {
  id: string;
  /** Moment de l'événement : date, horodatage en millisecondes ou chaîne ISO. */
  at: Date | number | string;
  /** Titre : info-bulle et nom accessible (« Pipeline #42 réussi »). */
  title: string;
  tone?: EventTimelineTone;
}

export interface EventTimelineLane {
  id: string;
  /** Nom de la ligne, à gauche : « Tickets », « Déploiements ». */
  label: string;
  /** La source charge (barre qui court sur la ligne) ou n'a pas répondu (icône d'alerte). */
  state?: "loading" | "error";
  events: ReadonlyArray<EventTimelineEvent>;
}

export interface EventTimelineProps {
  /** Nom de la frise : « Historique du 23 nov. au 7 déc. ». */
  label: string;
  /** Début et fin de la période ; les événements hors période ne sont pas tracés. */
  start: Date | number | string;
  end: Date | number | string;
  lanes: ReadonlyArray<EventTimelineLane>;
  /** Événement choisi : son point grossit. L'app montre son détail sous la frise. */
  selectedId?: string;
  onSelect?: (id: string) => void;
  /** Date de l'axe (début et fin). Défaut : « 23 nov. ». */
  formatDate?: (date: Date) => string;
  /** Date d'un événement, dans son nom et son info-bulle. Défaut : « 23 nov. 2026 à 14:05 ». */
  formatDateTime?: (date: Date) => string;
}

const time = (value: Date | number | string) => (value instanceof Date ? value.getTime() : new Date(value).getTime());
/* Formats par défaut dans la langue des libellés (`messages.locale`, D-636). */
const dayMonth = (locale: string) => (date: Date) => date.toLocaleDateString(locale, { day: "numeric", month: "short" });
const dateTime = (locale: string) => (date: Date) =>
  date.toLocaleString(locale, { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });

/** Point plein du ton, cerné de `--surface` puis d'un trait du ton ; en couleurs forcées, `CanvasText`. */
const TONE: Record<EventTimelineTone, string> = {
  success: "bg-success [--dot:var(--success)]",
  warning: "bg-warning [--dot:var(--warning)]",
  danger: "bg-danger [--dot:var(--danger)]",
  neutral: "bg-fg-3 [--dot:var(--fg-3)]",
};

/** Une ligne par source ; un point par événement, placé à sa date. Les flèches vont d'un point à l'autre. */
export function EventTimeline({
  label,
  start,
  end,
  lanes,
  selectedId,
  onSelect,
  formatDate: formatDateProp,
  formatDateTime: formatDateTimeProp,
}: EventTimelineProps) {
  const m = useMessages();
  const formatDate = formatDateProp ?? dayMonth(m.locale);
  const formatDateTime = formatDateTimeProp ?? dateTime(m.locale);
  const root = useRef<HTMLDivElement>(null);
  const from = time(start);
  const to = time(end);
  const span = Math.max(to - from, 1);
  const rows = lanes.map((lane) => ({
    ...lane,
    points: lane.events
      .map((event) => ({ ...event, ms: time(event.at) }))
      .filter(({ ms }) => ms >= from && ms <= to)
      .sort((a, b) => a.ms - b.ms),
  }));
  const all = rows.flatMap(({ points }) => points);
  // Un seul arrêt de Tab : l'événement choisi, sinon le plus récent.
  const tabStop = all.some(({ id }) => id === selectedId) ? selectedId : all.reduce<(typeof all)[number] | undefined>((last, p) => (!last || p.ms >= last.ms ? p : last), undefined)?.id;

  const move = (event: KeyboardEvent<HTMLButtonElement>, laneIndex: number, pointIndex: number) => {
    const lane = rows[laneIndex]?.points ?? [];
    const ms = lane[pointIndex]?.ms ?? from;
    let target: { id: string } | undefined;
    if (event.key === "ArrowRight") target = lane[pointIndex + 1];
    else if (event.key === "ArrowLeft") target = lane[pointIndex - 1];
    else if (event.key === "Home") target = lane[0];
    else if (event.key === "End") target = lane.at(-1);
    else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      // Ligne voisine qui a des points : le point le plus proche dans le temps.
      const step = event.key === "ArrowDown" ? 1 : -1;
      for (let i = laneIndex + step; i >= 0 && i < rows.length; i += step) {
        const points = rows[i]?.points ?? [];
        if (!points.length) continue;
        target = points.reduce((best, p) => (Math.abs(p.ms - ms) < Math.abs(best.ms - ms) ? p : best));
        break;
      }
    } else return;
    event.preventDefault();
    if (!target) return;
    onSelect?.(target.id);
    root.current?.querySelector<HTMLButtonElement>(`[data-event-id="${CSS.escape(target.id)}"]`)?.focus();
  };

  return (
    <div
      ref={root}
      role="group"
      aria-label={label}
      aria-busy={lanes.some(({ state }) => state === "loading") || undefined}
      className="socle-event-timeline socle-focus-scroll overflow-x-auto pt-5 pb-4 font-sans">
      <div aria-hidden className="ml-28 flex min-w-[560px] justify-between pb-2 text-xs text-fg-3 tabular-nums">
        <span>{formatDate(new Date(from))}</span>
        <span>{formatDate(new Date(to))}</span>
      </div>
      {rows.map((lane, laneIndex) => (
        <div
          key={lane.id}
          role="group"
          aria-label={lane.label}
          className="grid min-h-[42px] min-w-[672px] grid-cols-[100px_minmax(560px,1fr)] items-center gap-3">
          <span className="flex min-w-0 items-center gap-1.5 text-sm text-fg-2">
            <span className="truncate">{lane.label}</span>
            {lane.state === "loading" ? (
              <Spinner label={m.eventTimelineLoading(lane.label)} />
            ) : lane.state === "error" ? (
              <span role="img" aria-label={m.eventTimelineError(lane.label)} className="inline-flex shrink-0 text-danger">
                <CircleAlert size={13} />
              </span>
            ) : null}
          </span>
          <div
            data-loading={lane.state === "loading" || undefined}
            className={cx(
              "relative h-px bg-line forced-colors:bg-[CanvasText]",
              "before:absolute before:-top-[3px] before:left-0 before:h-[7px] before:w-px before:bg-line before:content-['']",
              "after:absolute after:-top-[3px] after:right-0 after:h-[7px] after:w-px after:bg-line after:content-['']",
            )}>
            {lane.state === "loading" ? (
              <span aria-hidden className="absolute inset-0 overflow-hidden">
                <span className="socle-reload absolute -inset-y-px w-[28%] bg-accent opacity-55" />
              </span>
            ) : null}
            {lane.points.map((point, pointIndex) => {
              const tone = point.tone ?? "neutral";
              const when = formatDateTime(new Date(point.ms));
              const selected = point.id === selectedId;
              return (
                <button
                  key={point.id}
                  type="button"
                  data-event-id={point.id}
                  data-tone={tone}
                  aria-pressed={selected}
                  aria-label={`${point.title}, ${when}`}
                  title={`${point.title} · ${when}`}
                  tabIndex={point.id === tabStop ? 0 : -1}
                  onClick={() => onSelect?.(point.id)}
                  onKeyDown={(event) => move(event, laneIndex, pointIndex)}
                  style={{ left: `${Math.min(98, Math.max(2, ((point.ms - from) / span) * 100))}%` }}
                  className={cx(
                    "group absolute top-1/2 grid size-7 -translate-x-1/2 -translate-y-1/2 cursor-pointer place-items-center rounded-full border-0 bg-transparent p-0",
                    nativeFocusRing,
                  )}>
                  <span
                    aria-hidden
                    className={cx(
                      "box-border size-2.5 rounded-full border-2 border-surface shadow-[0_0_0_1px_var(--dot)] transition-transform duration-[var(--dur-fast)] ease-standard motion-reduce:transition-none",
                      "group-hover:scale-[1.45] group-aria-pressed:scale-[1.45]",
                      "forced-colors:bg-[CanvasText] forced-colors:group-aria-pressed:bg-[Highlight]",
                      TONE[tone],
                    )}
                  />
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}

/* Noms lus par le profileur de React, y compris en build minifiée (D-568). */
EventTimeline.displayName = "EventTimeline";
