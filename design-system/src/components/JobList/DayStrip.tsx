/* La journée de 24 heures d'une liste de travaux (D-842). Module interne de JobList. */
import { memo, type CSSProperties, type MemoExoticComponent, type ReactNode } from "react";
import { useMinute } from "../../lib/clock";
import { buttonReset, cx } from "../../lib/cx";
import { useMessages } from "../../provider/SocleProvider";
import { JobTile } from "./JobTile";
import type { Job } from "./JobList";

interface Point {
  job: Job;
  hour: number;
  wide: number;
  narrow: number;
}

/** Heures que cache un repère de 22 px : trop près du précédent, il monte d'un étage. */
const REACH = { wide: 0.78, narrow: 1.9 };

function floors(hours: readonly number[], reach: number): number[] {
  const last: number[] = [];
  return hours.map((h) => {
    let floor = 0;
    while (last[floor] !== undefined && h - last[floor]! < reach) floor++;
    last[floor] = h;
    return floor;
  });
}

export function pointsOf(jobs: readonly Job[]): Point[] {
  const all = jobs.flatMap((job) => (job.at ?? []).map((hour) => ({ job, hour }))).sort((a, b) => a.hour - b.hour);
  const hours = all.map((p) => p.hour);
  const wide = floors(hours, REACH.wide);
  const narrow = floors(hours, REACH.narrow);
  return all.map((p, i) => ({ ...p, wide: wide[i] ?? 0, narrow: narrow[i] ?? 0 }));
}

interface DayStripProps {
  points: readonly Point[];
  /** Heure à montrer ; sans elle, l'heure qu'il est. */
  now?: number | undefined;
  active: string | null;
  onActive: (id: string | null) => void;
  onPick: (id: string) => void;
}

const HOURS = [0, 6, 12, 18, 24];

function DayStripView({ points, now, active, onActive, onPick }: DayStripProps) {
  const m = useMessages();
  const clock = new Date(useMinute());
  const hour = now ?? clock.getHours() + clock.getMinutes() / 60;
  const at = (h: number): CSSProperties => ({ left: `${(h / 24) * 100}%` });
  const name = (h: number) => new Intl.NumberFormat(m.locale, { style: "unit", unit: "hour", unitDisplay: "narrow" }).format(h).replace(/(\d)h$/, "$1\u00a0h");
  const high = (key: "wide" | "narrow") => Math.max(0, ...points.map((p) => p[key])) + 1;
  // La liste dit la même chose, avec ses boutons : la frise est un dessin, que la souris peut suivre.
  return (
    <div aria-hidden data-day className="mb-7 min-w-0">
      <div className="relative mx-[11px] h-[calc(var(--fn)*28px+14px)] border-0 border-b-2 border-solid border-line-strong @[560px]:h-[calc(var(--f)*28px+14px)]" style={{ "--f": high("wide"), "--fn": high("narrow") } as CSSProperties}>
        <span data-now className="pointer-events-none absolute top-0 -bottom-1.5 -ml-px w-0.5 bg-accent" style={at(hour)} />
        {points.map(({ job, hour: h, wide, narrow }) => {
          // Le passage en cours garde sa couleur ; les passages finis pâlissent.
          const isPast = h < hour && !(job.run && hour - h < 0.5);
          return (
            <button
              key={`${job.id}-${h}`}
              type="button"
              tabIndex={-1}
              data-mark={job.id}
              data-active={active === job.id}
              data-past={isPast}
              onClick={() => onPick(job.id)}
              onPointerEnter={() => onActive(job.id)}
              onPointerLeave={() => onActive(null)}
              className={cx(
                buttonReset,
                "absolute bottom-[calc(8px+var(--k)*28px)] -ml-[11px] cursor-default rounded-md transition-[scale] duration-[var(--dur-base)] ease-standard [--k:var(--kn)] data-[active=true]:z-2 data-[active=true]:scale-[1.28] @[560px]:[--k:var(--kw)]",
              )}
              style={{ ...at(h), "--kw": wide, "--kn": narrow } as CSSProperties}
            >
              <span className={cx("block", active !== job.id && (job.isPaused ? "opacity-35" : isPast && "opacity-50"))}>
                <JobTile job={job} />
              </span>
            </button>
          );
        })}
        {points.map(({ job, hour: h }) => (
          <span key={`${job.id}-${h}`} className="absolute bottom-0 -ml-px h-1.5 w-0.5 bg-line-strong" style={at(h)} />
        ))}
      </div>
      <div className="relative mx-[11px] mt-2 h-5 text-sm text-fg-2">
        {HOURS.map((h) => (
          <span key={h} className="absolute -translate-x-1/2 whitespace-nowrap" style={at(h)}>
            {name(h)}
          </span>
        ))}
      </div>
    </div>
  );
}

export const DayStrip: MemoExoticComponent<(props: DayStripProps) => ReactNode> = memo(DayStripView);
DayStrip.displayName = "JobList.DayStrip";
