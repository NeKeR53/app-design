/*
 * Lignes d'une liste de tâches, communes à `BackgroundTasks` et à `ActivityPanel` (D-783, D-784). Non exportées de Socle.
 * Une ligne de 40 px : un repère ou l'icône de l'app, un libellé, une fin de ligne. Un trait vertical relie les repères.
 */
import { memo, type MemoExoticComponent, type ReactNode, useId, useState } from "react";
import { Button } from "react-aria-components/Button";
import { ChevronDown, Square } from "../../icons";
import { useSecond } from "../../lib/clock";
import { buttonReset, cx, focusRing } from "../../lib/cx";
import { TruncatedText } from "../../lib/truncated";
import { useMessages } from "../../provider/SocleProvider";
import { elapsedSeconds } from "../AgentActivity/WorkStatus";
import { IconButton } from "../IconButton/IconButton";
import type { BackgroundTask, FinishedBackgroundTask } from "./BackgroundTasks";

/** Piste du repère et du trait : l'accent, très pâle, sur la surface. */
const TRACK = "[--track:color-mix(in_oklab,var(--accent)_26%,var(--surface))]";

/** Repère carré de 14 px : un contour s'il attend, un anneau qui tourne s'il est en cours. Seul `transform` bouge. */
function Marker({ running }: { running: boolean }) {
  if (!running) return <span aria-hidden data-marker="waiting" className="relative z-[1] box-border size-3.5 shrink-0 rounded-sm border-2 border-(--track) bg-surface" />;
  return (
    <span aria-hidden data-marker="running" className="relative z-[1] size-3.5 shrink-0 overflow-hidden rounded-sm">
      <span className="socle-spin absolute -inset-[3px] bg-[conic-gradient(var(--track)_0_55%,var(--accent)_82%_100%)] [animation-duration:1.2s]" />
      <span className="absolute inset-[2.5px] rounded-[2px] bg-surface" />
    </span>
  );
}

export interface RowProps {
  title: string;
  /** Suite du libellé, sur la même ligne, coupée la première. */
  note?: ReactNode;
  /** Nom du bouton de la ligne. Défaut : `title`. */
  name?: string;
  /** Icône de l'app, à la place du repère. */
  icon?: ReactNode;
  /** `null` : ni repère ni icône (une tâche finie). */
  state: "running" | "waiting" | null;
  /** La liste a des icônes : la colonne prend leur largeur, sans trait entre les repères. */
  hasIcons: boolean;
  /** Dans un panneau : la ligne va d'un bord à l'autre et porte ses marges. */
  isInset: boolean;
  motionId?: string;
  detail?: ReactNode;
  onOpen?: (() => void) | undefined;
  opensDialog?: boolean;
  end: ReactNode;
}

function RowView({ title, note, name = title, icon, state, hasIcons, isInset, motionId, detail, onOpen, opensDialog, end }: RowProps) {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const expandable = !onOpen && detail !== undefined && detail !== null && detail !== false;
  const text = (
    <>
      <TruncatedText text={title} textClass="min-w-0 truncate" />
      {note}
    </>
  );
  const button = cx(buttonReset, "flex min-w-0 flex-1 items-center gap-2 rounded-sm text-start text-md text-fg data-hovered:text-accent-text", focusRing);
  return (
    <li
      {...(motionId ? { "data-motion-id": motionId } : {})}
      className={cx(
        TRACK,
        "relative flex min-w-0 flex-col text-md text-fg",
        state && !hasIcons && "not-last:after:absolute not-last:after:top-[27px] not-last:after:-bottom-[13px] not-last:after:w-0.5 not-last:after:bg-(--track) not-last:after:content-['']",
        isInset ? "ps-5 pe-3 not-last:after:start-[26px]" : "not-last:after:start-1.5",
      )}
    >
      <div className="flex min-h-10 min-w-0 items-center gap-3">
        {state ? (
          <span className={cx("inline-grid shrink-0 place-items-center", hasIcons ? "size-5" : "size-3.5")}>{icon ? <span aria-hidden className="inline-grid size-5 place-items-center">{icon}</span> : <Marker running={state === "running"} />}</span>
        ) : null}
        {onOpen ? (
          <Button {...(opensDialog ? { "aria-haspopup": "dialog" as const } : {})} aria-label={name} onPress={onOpen} className={button}>
            {text}
          </Button>
        ) : expandable ? (
          <Button aria-expanded={open} aria-label={name} {...(open ? { "aria-controls": panelId } : {})} onPress={() => setOpen(!open)} className={button}>
            {text}
            <ChevronDown size={12} className={cx("shrink-0 text-fg-3", !open && "-rotate-90")} />
          </Button>
        ) : (
          <span className="flex min-w-0 flex-1 items-center gap-2">{text}</span>
        )}
        {end}
      </div>
      {expandable && open ? (
        <div id={panelId} role="group" aria-label={title} className={cx("flex min-w-0 flex-col gap-2 pb-2", state && (hasIcons ? "ps-8" : "ps-6.5"))}>
          {detail}
        </div>
      ) : null}
    </li>
  );
}

export const Row: MemoExoticComponent<(props: RowProps) => ReactNode> = memo(RowView);
Row.displayName = "BackgroundTasks.Row";

/** Bouton qui attend la fin de la promesse rendue par l'app, réussie ou non. */
export function usePendingPress(action: (() => void | Promise<unknown>) | undefined) {
  const [isPending, setPending] = useState(false);
  const press = () => {
    const result = action?.();
    if (!result || typeof result.then !== "function") return;
    setPending(true);
    const done = () => setPending(false);
    result.then(done, done);
  };
  return { isPending, press };
}

/** Durée qui avance : seul ce texte se redessine chaque seconde. `timer` : non annoncé, lisible à la demande. */
function Elapsed({ since, isLast }: { since: number | Date; isLast: boolean }) {
  const m = useMessages();
  return (
    <span role="timer" className={cx("shrink-0 text-sm text-fg-2 tabular-nums", isLast && "me-2")}>
      {m.workDuration(elapsedSeconds(since, useSecond()))}
    </span>
  );
}

export interface TaskRowProps {
  task: BackgroundTask;
  hasIcons: boolean;
  isInset?: boolean;
  motionId?: string;
}

function TaskRowView({ task, hasIcons, isInset = false, motionId }: TaskRowProps) {
  const m = useMessages();
  const { isPending, press } = usePendingPress(task.onStop);
  return (
    <Row
      title={task.title}
      {...(task.step ? { name: `${task.title}, ${task.step}`, note: <span className="min-w-0 flex-1 truncate text-sm text-fg-3">{task.step}</span> } : {})}
      icon={task.icon}
      state="running"
      hasIcons={hasIcons}
      isInset={isInset}
      {...(motionId ? { motionId } : {})}
      detail={task.detail}
      onOpen={task.onOpen}
      opensDialog
      end={
        <>
          <Elapsed since={task.startedAt} isLast={isInset && !task.onStop} />
          {task.onStop ? <IconButton icon={<Square size={18} />} label={m.taskStop(task.title)} onPress={press} isPending={isPending} /> : null}
        </>
      }
    />
  );
}

export const TaskRow: MemoExoticComponent<(props: TaskRowProps) => ReactNode> = memo(TaskRowView);
TaskRow.displayName = "BackgroundTasks.TaskRow";

function FinishedRow({ task }: { task: FinishedBackgroundTask }) {
  const m = useMessages();
  const failed = task.status === "error";
  return (
    <Row
      title={task.title}
      state={null}
      hasIcons={false}
      isInset={false}
      detail={task.detail}
      onOpen={task.onOpen}
      opensDialog
      end={
        <span className="shrink-0 text-sm text-fg-3 tabular-nums">
          {failed || task.status === "stopped" ? <span className={cx(failed && "font-medium text-danger")}>{failed ? m.taskFailed : m.taskStopped} · </span> : null}
          {m.workDuration(elapsedSeconds(task.startedAt, Number(task.endedAt)))}
        </span>
      }
    />
  );
}

export interface TaskSummaryProps {
  finished?: number | undefined;
  failed?: number | undefined;
  history?: readonly FinishedBackgroundTask[] | undefined;
}

/** Tâches finies et échecs : les nombres de l'app, sinon ceux de `history`. */
export function countFinished({ finished, failed, history }: TaskSummaryProps) {
  return {
    done: finished ?? history?.length ?? 0,
    errors: failed ?? history?.filter((task) => task.status === "error").length ?? 0,
  };
}

/** Ligne de résumé ; avec `history`, un bouton qui déplie la liste des tâches finies. */
function TaskSummaryView(props: TaskSummaryProps) {
  const m = useMessages();
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const { done, errors } = countFinished(props);
  const { history } = props;
  if (!done) return null;
  const failures = errors ? <span className="font-medium text-danger">{m.tasksFailed(errors)}</span> : null;
  if (!history?.length)
    return (
      <p className="m-0 flex min-h-(--row-h) items-center justify-between gap-2 text-sm text-fg-3">
        <span>{m.tasksFinished(done)}</span>
        {failures}
      </p>
    );
  return (
    <>
      <Button
        aria-expanded={open}
        {...(open ? { "aria-controls": panelId } : {})}
        onPress={() => setOpen(!open)}
        className={cx(buttonReset, "flex min-h-(--row-h) items-center justify-between gap-2 rounded-sm text-sm text-fg-3 data-hovered:text-fg-2", focusRing)}
      >
        <span className="flex items-center gap-1">
          {m.tasksFinished(done)}
          <ChevronDown size={12} className={cx("shrink-0", !open && "-rotate-90")} />
        </span>
        {failures}
      </Button>
      {open ? (
        <ul id={panelId} aria-label={m.tasksFinished(done)} className="m-0 flex min-w-0 list-none flex-col p-0">
          {history.map((task) => (
            <FinishedRow key={task.id} task={task} />
          ))}
        </ul>
      ) : null}
    </>
  );
}

export const TaskSummary: MemoExoticComponent<(props: TaskSummaryProps) => ReactNode> = memo(TaskSummaryView);
TaskSummary.displayName = "BackgroundTasks.Summary";
