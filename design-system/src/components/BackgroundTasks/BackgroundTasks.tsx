/*
 * Tâches de fond d'un agent ou d'un processus. Spec : BackgroundTasks.spec.md. Décisions : D-401, D-472, D-473.
 * Une ligne par tâche en cours (icône du type, libellé coupé, durée qui avance, bouton d'arrêt toujours visible),
 * avec, si l'app les fournit, son étape en cours et son déroulé au dépli. Puis une ligne de résumé des tâches finies,
 * les échecs en `--danger` ; avec `history`, elle se déplie sur la liste des tâches finies.
 */
import { type ReactNode, useEffect, useId, useState } from "react";
import { Button } from "react-aria-components/Button";
import { Bot, ChevronDown, SquareTerminal, Square, Wrench } from "../../icons";
import { buttonReset, cx, focusRing } from "../../lib/cx";
import { TruncatedText } from "../../lib/truncated";
import { useMessages } from "../../provider/SocleProvider";
import { elapsedSeconds } from "../AgentActivity/WorkStatus";
import { IconButton } from "../IconButton/IconButton";

export type BackgroundTaskKind = "command" | "agent" | "other";

export interface BackgroundTask {
  /** Identifiant stable. */
  id: string;
  /** Libellé : la commande, la description du sous-agent. Coupé sur une ligne, texte complet en info-bulle. */
  title: string;
  /** Type, qui choisit l'icône : `command` (terminal), `agent` (robot), `other` (outil). Défaut : `other`. */
  kind?: BackgroundTaskKind;
  /** Début de la tâche (horodatage en ms ou date) : sert à la durée, mise à jour chaque seconde. */
  startedAt: number | Date;
  /**
   * Arrête la tâche : bouton carré toujours visible. Une promesse garde le bouton en attente jusqu'à sa fin.
   * Sans fonction, pas de bouton (l'app ne sait pas arrêter cette tâche).
   */
  onStop?: () => void | Promise<unknown>;
  /** Étape en cours, sous le libellé : « Lit src/page.tsx ». Coupée sur une ligne (D-472). */
  step?: string;
  /** Déroulé de la tâche, créé au dépli : mission, outils appelés, sortie, résultat. Rend la ligne dépliable (D-472). */
  detail?: ReactNode;
  /**
   * Ouvre la tâche ailleurs, le plus souvent dans un `Modal` : la ligne devient un bouton (D-473). Passe avant `detail`.
   */
  onOpen?: () => void;
}

export interface FinishedBackgroundTask extends Omit<BackgroundTask, "onStop" | "step"> {
  /** Issue de la tâche. Défaut : `done`. */
  status?: "done" | "error" | "stopped";
  /** Fin de la tâche : sert à sa durée, figée. */
  endedAt: number | Date;
}

export interface BackgroundTasksProps {
  /** Tâches en cours, dans l'ordre de lancement. */
  tasks: readonly BackgroundTask[];
  /** Tâches finies, échecs compris. Défaut : la longueur de `history`, sinon 0. */
  finished?: number;
  /** Tâches finies en échec. Défaut : les échecs de `history`, sinon 0. */
  failed?: number;
  /** Tâches finies, la plus récente d'abord : la ligne de résumé se déplie sur leur liste (D-472). */
  history?: readonly FinishedBackgroundTask[];
  /** Nom accessible de la liste. Défaut : « Tâches en arrière-plan ». */
  label?: string;
}

const ICONS = { command: SquareTerminal, agent: Bot, other: Wrench } as const;

function useNow(active: boolean) {
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    if (!active) return;
    setNow(Date.now());
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [active]);
  return now;
}

/** Ligne commune : libellé (dépliable s'il y a un déroulé), étape, durée, fin de ligne, puis le déroulé. */
function TaskLine({
  task,
  duration,
  end,
}: {
  task: BackgroundTask | FinishedBackgroundTask;
  duration: ReactNode;
  end?: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const Icon = ICONS[task.kind ?? "other"];
  const step = "step" in task ? task.step : undefined;
  const openTask = task.onOpen;
  const expandable = !openTask && task.detail !== undefined && task.detail !== null && task.detail !== false;
  const title = (
    <>
      <Icon size={16} className="shrink-0 text-fg-2" />
      <span className="flex min-w-0 flex-1 flex-col">
        <TruncatedText text={task.title} textClass="min-w-0 truncate" />
        {step ? <span className="min-w-0 truncate text-sm text-fg-3">{step}</span> : null}
      </span>
    </>
  );
  return (
    <li className="flex min-w-0 flex-col text-md text-fg">
      <div className="flex min-h-(--row-h) min-w-0 items-center gap-2">
        {openTask ? (
          <Button
            aria-haspopup="dialog"
            aria-label={step ? `${task.title}, ${step}` : task.title}
            onPress={openTask}
            className={cx(
              buttonReset,
              "flex min-w-0 flex-1 items-center gap-2 rounded-sm text-start text-md text-fg data-hovered:text-fg-2",
              focusRing,
            )}
          >
            {title}
          </Button>
        ) : expandable ? (
          <Button
            aria-expanded={open}
            aria-label={step ? `${task.title}, ${step}` : task.title}
            {...(open ? { "aria-controls": panelId } : {})}
            onPress={() => setOpen(!open)}
            className={cx(
              buttonReset,
              "flex min-w-0 flex-1 items-center gap-2 rounded-sm text-start text-md text-fg data-hovered:text-fg-2",
              focusRing,
            )}
          >
            {title}
            <ChevronDown size={12} className={cx("shrink-0 text-fg-3", !open && "-rotate-90")} />
          </Button>
        ) : (
          title
        )}
        {duration}
        {end}
      </div>
      {expandable && open ? (
        <div id={panelId} role="group" aria-label={task.title} className="flex min-w-0 flex-col gap-2 ps-6 pb-2">
          {task.detail}
        </div>
      ) : null}
    </li>
  );
}

function TaskRow({ task, now }: { task: BackgroundTask; now: number }) {
  const m = useMessages();
  const [stopping, setStopping] = useState(false);
  const stop = task.onStop;
  const press = () => {
    if (!stop) return;
    const result = stop();
    if (result && typeof (result as Promise<unknown>).then === "function") {
      setStopping(true);
      (result as Promise<unknown>).then(
        () => setStopping(false),
        () => setStopping(false),
      );
    }
  };
  return (
    <TaskLine
      task={task}
      duration={
        // `timer` : non annoncé à chaque seconde, lisible à la demande.
        <span role="timer" className="shrink-0 text-sm text-fg-3 tabular-nums">
          {m.workDuration(elapsedSeconds(task.startedAt, now))}
        </span>
      }
      end={stop ? <IconButton icon={<Square size={14} />} label={m.taskStop(task.title)} onPress={press} isPending={stopping} /> : null}
    />
  );
}

function FinishedRow({ task }: { task: FinishedBackgroundTask }) {
  const m = useMessages();
  const failed = task.status === "error";
  return (
    <TaskLine
      task={task}
      duration={
        <span className="shrink-0 text-sm text-fg-3 tabular-nums">
          {task.status === "error" || task.status === "stopped" ? (
            <span className={cx(failed && "font-medium text-danger")}>{failed ? m.taskFailed : m.taskStopped} · </span>
          ) : null}
          {m.workDuration(elapsedSeconds(task.startedAt, Number(task.endedAt)))}
        </span>
      }
    />
  );
}

/** Ligne de résumé ; avec `history`, un bouton qui déplie la liste des tâches finies. */
function Summary({ finished, failed, history }: { finished: number; failed: number; history?: readonly FinishedBackgroundTask[] }) {
  const m = useMessages();
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const failures = failed ? <span className="font-medium text-danger">{m.tasksFailed(failed)}</span> : null;
  if (!history?.length)
    return (
      <p className="flex min-h-(--row-h) items-center justify-between gap-2 text-sm text-fg-3">
        <span>{m.tasksFinished(finished)}</span>
        {failures}
      </p>
    );
  return (
    <>
      <Button
        aria-expanded={open}
        {...(open ? { "aria-controls": panelId } : {})}
        onPress={() => setOpen(!open)}
        className={cx(
          buttonReset,
          "flex min-h-(--row-h) items-center justify-between gap-2 rounded-sm text-sm text-fg-3 data-hovered:text-fg-2",
          focusRing,
        )}
      >
        <span className="flex items-center gap-1">
          {m.tasksFinished(finished)}
          <ChevronDown size={12} className={cx("shrink-0", !open && "-rotate-90")} />
        </span>
        {failures}
      </Button>
      {open ? (
        <ul id={panelId} aria-label={m.tasksFinished(finished)} className="flex min-w-0 flex-col">
          {history.map((task) => (
            <FinishedRow key={task.id} task={task} />
          ))}
        </ul>
      ) : null}
    </>
  );
}

export function BackgroundTasks({ tasks, history, finished, failed, label }: BackgroundTasksProps): ReactNode {
  const m = useMessages();
  const now = useNow(tasks.length > 0);
  const done = finished ?? history?.length ?? 0;
  const errors = failed ?? history?.filter((task) => task.status === "error").length ?? 0;
  if (!tasks.length && !done) return <p className="text-md text-fg-3">{m.tasksEmpty}</p>;
  return (
    <div className="flex min-w-0 flex-col">
      {tasks.length ? (
        <ul aria-label={label ?? m.tasksLabel} className="flex min-w-0 flex-col">
          {tasks.map((task) => (
            <TaskRow key={task.id} task={task} now={now} />
          ))}
        </ul>
      ) : null}
      {done ? <Summary finished={done} failed={errors} {...(history ? { history } : {})} /> : null}
    </div>
  );
}

/* Noms lus par le profileur de React, y compris en build minifiée (D-568). */
BackgroundTasks.displayName = "BackgroundTasks";
