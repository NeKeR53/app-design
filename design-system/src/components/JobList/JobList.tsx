/*
 * Des travaux, et l'heure où ils partent seuls. Spec : JobList.spec.md. Décision : D-842.
 * Une ligne par travail : en cours (barre, durée, arrêt), à venir (heure, lancer), en échec (raison, réparer).
 * Si un travail a des heures, la journée se dessine au-dessus ; survoler l'une montre l'autre.
 */
import { memo, useRef, useState, type MemoExoticComponent, type ReactNode } from "react";
import { CircleAlert, Pause, Play, RotateCcw, Square, X } from "../../icons";
import { useSecond } from "../../lib/clock";
import { cx } from "../../lib/cx";
import type { Hue } from "../../lib/hue";
import { useMessages } from "../../provider/SocleProvider";
import { elapsedSeconds } from "../AgentActivity/WorkStatus";
import { usePendingPress } from "../BackgroundTasks/taskRows";
import { Button } from "../Button/Button";
import { IconButton } from "../IconButton/IconButton";
import { ProgressBar } from "../ProgressBar/ProgressBar";
import { DayStrip, pointsOf } from "./DayStrip";
import { JobTile } from "./JobTile";

export interface JobRun {
  startedAt: number | Date;
  /** Part faite, de 0 à 100. Sans elle, la barre va et vient. */
  progress?: number;
}

export interface Job {
  id: string;
  label: string;
  /** Qui fait le travail. */
  icon: ReactNode;
  hue?: Hue;
  /** Le travail est celui d'un agent : son icône sans tuile (D-880). */
  isAgent?: boolean;
  /** Heures du jour où il part seul, de 0 à 24 : `7.5` pour 7:30. */
  at?: readonly number[];
  /** Quand il part, ou comment il a fini : « 7:30 », « toutes les 2 min », « Arrêté ». */
  when?: string;
  /** Il travaille en ce moment. */
  run?: JobRun;
  isPaused?: boolean;
  /** Son dernier passage a échoué : pourquoi, et ce qui le répare. */
  error?: { text: string; action?: { label: string; icon?: ReactNode; onPress: () => void } };
  /** Le lancer. Sans heure ni répétition (`isOnce`), le bouton dit « Recommencer ». */
  onRun?: () => void | Promise<unknown>;
  /** L'arrêter : le bouton attend la fin de la promesse. */
  onStop?: () => void | Promise<unknown>;
  /** Le mettre en pause, ou le reprendre. */
  onPauseChange?: (isPaused: boolean) => void;
  /** L'enlever de la liste. */
  onRemove?: () => void;
  /** Un travail demandé une fois : il ne repart pas seul. */
  isOnce?: boolean;
}

export interface JobListProps {
  /** « Ce qui tourne seul ». Nom de la liste ; il ne s'écrit pas. */
  label: string;
  /** Dans l'ordre à montrer : en cours, en échec, puis par heure. */
  jobs: readonly Job[];
  /** Heure de la frise, de 0 à 24. Défaut : l'heure qu'il est. */
  now?: number;
}

/** Une seule unité : la ligne ne tremble pas à chaque seconde. */
function Elapsed({ startedAt }: { startedAt: number | Date }) {
  const { locale } = useMessages();
  const s = elapsedSeconds(startedAt, useSecond());
  const [value, unit] = s < 60 ? [s, "second"] : s < 3600 ? [Math.floor(s / 60), "minute"] : [Math.floor(s / 3600), "hour"];
  return <>{new Intl.NumberFormat(locale, { style: "unit", unit: String(unit), unitDisplay: "short" }).format(Number(value))}</>;
}

interface JobRowProps {
  job: Job;
  isActive: boolean;
  onActive: (id: string | null) => void;
}

function JobRowView({ job, isActive, onActive }: JobRowProps) {
  const m = useMessages();
  const stop = usePendingPress(job.onStop);
  const start = usePendingPress(job.onRun);
  const { run, error, label } = job;
  const faded = job.isPaused && !run && "opacity-50";
  const failed = !run && error;
  return (
    <li
      data-job={job.id}
      data-state={run ? "running" : failed ? "error" : job.isPaused ? "paused" : "idle"}
      onPointerEnter={() => onActive(job.id)}
      onPointerLeave={() => onActive(null)}
      className={cx("-mx-1 flex min-h-[46px] flex-wrap items-center gap-x-3 px-1 transition-colors duration-[var(--dur-fast)] not-first:border-0 not-first:border-t not-first:border-solid not-first:border-line", failed && "pt-2.5 @[560px]:pt-0", isActive && "bg-soft")}
    >
      <span className={cx("inline-flex", faded)}>
        <JobTile job={job} />
      </span>
      <span className={cx("min-w-0 flex-1 truncate font-medium", faded)}>{label}</span>
      {failed && (
        <span className="order-last flex min-w-0 basis-full items-center gap-3 pt-1.5 pb-2.5 pl-[34px] text-danger @[560px]:order-none @[560px]:basis-auto @[560px]:p-0">
          <span className="inline-flex min-w-0 items-center gap-1.5">
            <CircleAlert size={15} className="shrink-0" />
            <span className="min-w-0 text-sm">{failed.text}</span>
          </span>
          {failed.action && (
            <Button size="sm" {...(failed.action.icon ? { icon: failed.action.icon } : {})} aria-label={`${failed.action.label} ${label}`} onPress={failed.action.onPress}>
              {failed.action.label}
            </Button>
          )}
        </span>
      )}
      {run && (
        <span className="w-16 shrink-0 @[560px]:w-32">
          <ProgressBar label={label} hideLabel {...(run.progress === undefined ? {} : { value: run.progress })} />
        </span>
      )}
      <span className="min-w-14 shrink-0 text-right text-sm text-fg-2 tabular-nums">{run ? stop.isPending ? m.jobStopping : <Elapsed startedAt={run.startedAt} /> : job.isPaused ? m.jobPaused : job.when}</span>
      {/* Deux places de bouton sur toutes les lignes : elles restent alignées. */}
      <span className="grid shrink-0 grid-cols-[repeat(2,var(--icon-btn))] gap-1">
        {run
          ? job.onStop && <IconButton icon={<Square size={15} />} label={m.taskStop(label)} isPending={stop.isPending} onPress={stop.press} />
          : job.onRun && <IconButton icon={job.isOnce ? <RotateCcw size={15} /> : <Play size={15} />} label={job.isOnce ? m.jobAgain(label) : m.jobRun(label)} isPending={start.isPending} onPress={start.press} />}
        {job.onPauseChange ? (
          <IconButton icon={job.isPaused ? <RotateCcw size={15} /> : <Pause size={15} />} label={job.isPaused ? m.jobResume(label) : m.jobPause(label)} onPress={() => job.onPauseChange?.(!job.isPaused)} />
        ) : (
          job.onRemove && !run && <IconButton icon={<X size={15} />} label={m.jobRemove(label)} onPress={job.onRemove} />
        )}
      </span>
    </li>
  );
}

const JobRow: MemoExoticComponent<(props: JobRowProps) => ReactNode> = memo(JobRowView);
JobRow.displayName = "JobList.Row";

function JobListView({ label, jobs, now }: JobListProps) {
  const list = useRef<HTMLUListElement>(null);
  const [active, setActive] = useState<string | null>(null);
  const points = pointsOf(jobs);
  const pick = (id: string) => {
    setActive(id);
    const row = [...(list.current?.children ?? [])].find((li) => li.getAttribute("data-job") === id);
    row?.scrollIntoView({ block: "nearest" });
  };
  return (
    <div className="socle-box @container w-full min-w-0 font-sans text-md text-fg">
      {points.length > 0 && <DayStrip points={points} now={now} active={active} onActive={setActive} onPick={pick} />}
      <ul ref={list} aria-label={label} className="m-0 flex list-none flex-col p-0">
        {jobs.map((job) => (
          <JobRow key={job.id} job={job} isActive={active === job.id} onActive={setActive} />
        ))}
      </ul>
    </div>
  );
}

export const JobList: MemoExoticComponent<(props: JobListProps) => ReactNode> = memo(JobListView);
JobList.displayName = "JobList";
