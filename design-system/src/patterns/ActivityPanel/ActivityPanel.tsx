/*
 * Suivi d'une conversation ou d'un agent, dans la zone droite. Spec : ActivityPanel.spec.md. Décision : D-783.
 * Une seule liste, de maintenant à plus tard : ce qui tourne, puis ce qui arrive. Dessous, les fichiers produits.
 */
import { memo, useMemo, useRef, type MemoExoticComponent, type ReactNode } from "react";
import { Button } from "../../components/Button/Button";
import type { BackgroundTask, FinishedBackgroundTask } from "../../components/BackgroundTasks/BackgroundTasks";
import { Row, TaskRow, TaskSummary, countFinished, usePendingPress } from "../../components/BackgroundTasks/taskRows";
import { FileThumbnailGrid, type FileThumbnailItem } from "../../components/FileThumbnail/FileThumbnail";
import { IconButton } from "../../components/IconButton/IconButton";
import { Play } from "../../icons";
import { useToday } from "../../lib/clock";
import { cx } from "../../lib/cx";
import { useListMotion } from "../../lib/listMotion";
import { TruncatedText } from "../../lib/truncated";
import { useMessages } from "../../provider/SocleProvider";

export interface UpcomingRun {
  /** Identifiant stable. */
  id: string;
  title: string;
  /** Prochain passage (horodatage en ms ou date) : il donne l'ordre et l'heure affichée, « 18:00 », « demain 8:00 ». */
  at?: number | Date;
  /** À la place de l'heure, sans prochain passage : « À l'arrivée d'un courriel », « En pause ». */
  meta?: string;
  /** Icône de 20 px à la place du repère : celui qui fera le travail. À donner à toutes les lignes, ou à aucune. */
  icon?: ReactNode;
  /** Le dernier passage a échoué : la raison, en mots. La ligne reste montrée au-delà de `maxUpcoming`. */
  error?: string;
  /** Lance maintenant. Une promesse garde le bouton en attente. Sans fonction, pas de bouton. */
  onRun?: () => void | Promise<unknown>;
  /** Ouvre l'automatisation : le libellé devient un bouton. */
  onOpen?: () => void;
}

export interface ActivityPanelProps {
  /** Tâches en cours, celles de `BackgroundTasks`. */
  tasks?: readonly BackgroundTask[];
  /** Tâches finies : une ligne de résumé, qui se déplie avec `history`. */
  history?: readonly FinishedBackgroundTask[];
  finished?: number;
  failed?: number;
  /** Automatisations à venir, dans n'importe quel ordre : le suivi les range de la plus proche à la plus lointaine. */
  upcoming?: readonly UpcomingRun[];
  /** Nombre d'automatisations montrées. Défaut : toutes. Un assistant qui suit plusieurs agents en montre trois. */
  maxUpcoming?: number;
  /** Mène aux automatisations non montrées : « Tout voir », seulement s'il en reste. */
  onSeeAllUpcoming?: () => void;
  /** Fichiers produits, le plus récent d'abord. */
  files?: readonly FileThumbnailItem[];
  /** Message de l'app en tête : une panne de lecture, un chargement. Il remplace la phrase vide. */
  notice?: ReactNode;
}

const NONE: readonly never[] = [];

/** De la plus proche à la plus lointaine, puis celles sans heure ; au plus `max`, et toujours celles en échec. */
function arrange(upcoming: readonly UpcomingRun[], max: number) {
  const sorted = [...upcoming].sort((a, b) => Number(a.at ?? Infinity) - Number(b.at ?? Infinity) || 0);
  return sorted.filter((run, rank) => rank < max || run.error);
}

const DAY = 86_400_000;

/** « 18:00 », « demain 8:00 », « jeu. 8:00 » dans la semaine, puis « 24 déc. ». */
function whenText(at: number | Date, today: number, locale: string) {
  const date = new Date(at);
  // Arrondi : un jour de changement d'heure dure 23 ou 25 heures.
  const days = Math.round((new Date(at).setHours(0, 0, 0, 0) - today) / DAY);
  if (days < -1 || days > 6) return new Intl.DateTimeFormat(locale, { day: "numeric", month: "short" }).format(date);
  const time = new Intl.DateTimeFormat(locale, { hour: "numeric", minute: "2-digit" }).format(date);
  if (days === 0) return time;
  const day =
    Math.abs(days) === 1
      ? new Intl.RelativeTimeFormat(locale, { numeric: "auto" }).format(days, "day")
      : new Intl.DateTimeFormat(locale, { weekday: "short" }).format(date);
  return `${day} ${time}`;
}

function UpcomingRow({ run, hasIcons, motionId }: { run: UpcomingRun; hasIcons: boolean; motionId: string }) {
  const m = useMessages();
  const today = useToday();
  const { isPending, press } = usePendingPress(run.onRun);
  return (
    <Row
      title={run.title}
      {...(run.error ? { name: `${run.title}, ${run.error}`, note: <TruncatedText text={run.error} textClass="min-w-0 flex-1 truncate text-sm text-danger" /> } : {})}
      icon={run.icon}
      state="waiting"
      hasIcons={hasIcons}
      isInset
      motionId={motionId}
      onOpen={run.onOpen}
      end={
        <>
          {run.at !== undefined ? (
            <time dateTime={new Date(run.at).toISOString()} className={cx("shrink-0 text-sm font-medium text-accent-text tabular-nums", !run.onRun && "me-2")}>
              {whenText(run.at, today, m.locale)}
            </time>
          ) : run.meta ? (
            <span className={cx("max-w-[45%] shrink-0 truncate text-sm text-fg-2", !run.onRun && "me-2")}>{run.meta}</span>
          ) : null}
          {run.onRun ? <IconButton icon={<Play size={14} />} label={m.activityRun(run.title)} onPress={press} isPending={isPending} /> : null}
        </>
      }
    />
  );
}

function ActivityPanelView({
  tasks = NONE,
  history,
  finished,
  failed,
  upcoming = NONE,
  maxUpcoming = Infinity,
  onSeeAllUpcoming,
  files = NONE,
  notice,
}: ActivityPanelProps) {
  const m = useMessages();
  const ref = useRef<HTMLDivElement>(null);
  const runs = useMemo(() => arrange(upcoming, maxUpcoming), [upcoming, maxUpcoming]);
  useListMotion(ref, [...tasks.map((task) => `task:${task.id}`), ...runs.map((run) => `run:${run.id}`)]);
  const summary = { finished, failed, history };
  const hasRows = tasks.length > 0 || runs.length > 0;
  const hasSummary = countFinished(summary).done > 0;
  const hasIcons = tasks.some((task) => task.icon) || runs.some((run) => run.icon);
  const isEmpty = !hasRows && !hasSummary && !files.length;
  return (
    // Sous un en-tête de zone, la première ligne s'en approche.
    <div ref={ref} className="relative flex min-w-0 flex-col pt-4 pb-7 font-sans text-md text-fg in-data-zone-headed:pt-1">
      {notice ? <div className="px-5 pb-3">{notice}</div> : null}
      {isEmpty && !notice ? <p className="m-0 px-5 py-2 text-fg-2">{m.activityEmpty}</p> : null}
      {hasRows ? (
        <ul aria-label={m.activityList} className="m-0 flex min-w-0 list-none flex-col p-0">
          {tasks.map((task) => (
            <TaskRow key={`task:${task.id}`} task={task} hasIcons={hasIcons} isInset motionId={`task:${task.id}`} />
          ))}
          {runs.map((run) => (
            <UpcomingRow key={`run:${run.id}`} run={run} hasIcons={hasIcons} motionId={`run:${run.id}`} />
          ))}
        </ul>
      ) : null}
      {onSeeAllUpcoming && runs.length < upcoming.length ? (
        <div className={cx("flex pe-3", hasIcons ? "ps-[42px]" : "ps-9")}>
          <Button size="sm" variant="subtle" onPress={onSeeAllUpcoming}>
            {m.activitySeeAll}
          </Button>
        </div>
      ) : null}
      {hasSummary ? (
        <div className="flex min-w-0 flex-col px-5">
          <TaskSummary {...summary} />
        </div>
      ) : null}
      {files.length ? (
        <div className={cx("px-5", (hasRows || hasSummary) && "pt-[22px]")}>
          <FileThumbnailGrid label={m.activityFiles} items={files} />
        </div>
      ) : null}
    </div>
  );
}

/** Sous React.memo (D-572). */
export const ActivityPanel: MemoExoticComponent<(props: ActivityPanelProps) => ReactNode> = memo(ActivityPanelView);
ActivityPanel.displayName = "ActivityPanel";
