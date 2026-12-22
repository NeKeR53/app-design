/*
 * Tâches de fond d'un agent ou d'un processus. Spec : BackgroundTasks.spec.md. Décisions : D-401, D-472, D-473, D-784.
 * Une ligne par tâche en cours : repère qui tourne ou icône de l'app, libellé, étape, durée qui avance, bouton d'arrêt.
 * Puis une ligne de résumé des tâches finies, les échecs en `--danger` ; avec `history`, elle se déplie sur leur liste.
 * Les lignes viennent de `taskRows.tsx`, partagées avec `ActivityPanel`.
 */
import { memo, type MemoExoticComponent, type ReactNode, useRef } from "react";
import { useListMotion } from "../../lib/listMotion";
import { useMessages } from "../../provider/SocleProvider";
import { TaskRow, TaskSummary, countFinished } from "./taskRows";

export type BackgroundTaskKind = "command" | "agent" | "other";

export interface BackgroundTask {
  /** Identifiant stable. */
  id: string;
  /** Libellé : la commande, la description du sous-agent. Coupé sur une ligne, texte complet en info-bulle. */
  title: string;
  /** Type de la tâche : `command`, `agent`, `other`. Défaut : `other`. Sans effet visible (D-719) : prendre `icon`. */
  kind?: BackgroundTaskKind;
  /**
   * Icône de 20 px à la place du repère : celui qui fait la tâche, dans une liste qui en mêle plusieurs (D-784). L'app
   * l'anime si elle veut. À donner à toutes les tâches de la liste, ou à aucune.
   */
  icon?: ReactNode;
  /** Début de la tâche (horodatage en ms ou date) : sert à la durée, mise à jour chaque seconde. */
  startedAt: number | Date;
  /**
   * Arrête la tâche : bouton carré toujours visible. Une promesse garde le bouton en attente jusqu'à sa fin.
   * Sans fonction, pas de bouton (l'app ne sait pas arrêter cette tâche).
   */
  onStop?: () => void | Promise<unknown>;
  /** Étape en cours, après le libellé, sur la même ligne : « Lit src/page.tsx ». Coupée la première (D-472, D-784). */
  step?: string;
  /** Déroulé de la tâche, créé au dépli : mission, outils appelés, sortie, résultat. Rend la ligne dépliable (D-472). */
  detail?: ReactNode;
  /**
   * Ouvre la tâche ailleurs, le plus souvent dans un `Modal` : la ligne devient un bouton (D-473). Passe avant `detail`.
   */
  onOpen?: () => void;
}

export interface FinishedBackgroundTask extends Omit<BackgroundTask, "onStop" | "step" | "icon"> {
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

function BackgroundTasksView({ tasks, history, finished, failed, label }: BackgroundTasksProps): ReactNode {
  const m = useMessages();
  const ref = useRef<HTMLDivElement>(null);
  useListMotion(ref, tasks.map((task) => task.id));
  const summary = { finished, failed, history };
  if (!tasks.length && !countFinished(summary).done) return <p className="m-0 text-md text-fg-3">{m.tasksEmpty}</p>;
  const hasIcons = tasks.some((task) => task.icon);
  return (
    <div ref={ref} className="relative flex min-w-0 flex-col">
      {tasks.length ? (
        <ul aria-label={label ?? m.tasksLabel} className="m-0 flex min-w-0 list-none flex-col p-0">
          {tasks.map((task) => (
            <TaskRow key={task.id} task={task} hasIcons={hasIcons} motionId={task.id} />
          ))}
        </ul>
      ) : null}
      <TaskSummary {...summary} />
    </div>
  );
}

/** Sous React.memo (D-572). */
export const BackgroundTasks: MemoExoticComponent<(props: BackgroundTasksProps) => ReactNode> = memo(BackgroundTasksView);

/* Noms lus par le profileur de React, y compris en build minifiée (D-568). */
BackgroundTasks.displayName = "BackgroundTasks";
