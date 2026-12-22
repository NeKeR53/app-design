/*
 * L'agent travaille, sans action en cours : il réfléchit, il écrit, il attend. Spec : WorkStatus.spec.md. Décision : D-740.
 * Neuf carrés et le temps. Un mot seulement s'il apprend quelque chose : une autorisation attendue, un libellé de l'app.
 */
import { memo, type MemoExoticComponent, type ReactNode } from "react";
import { useElapsed } from "../../lib/steady";
import { useMessages } from "../../provider/SocleProvider";
import { type WorkMove, WorkSquares } from "../WorkSquares/WorkSquares";

export type WorkPhase = "thinking" | "tool" | "writing" | "approval" | "working";

export interface WorkStatusProps {
  /**
   * Étape : `thinking`, `writing` et `working` (défaut) se lisent dans le mouvement, leur nom est lu sans être vu ;
   * `tool` montre « Outil en cours : X », `approval` « Autorisation requise ».
   */
  phase?: WorkPhase;
  /** Nom de l'outil, pour `phase="tool"`. */
  toolName?: string;
  /** Libellé propre à l'app, toujours visible ; remplace celui de `phase`. */
  label?: string;
  /** Début du travail (horodatage en ms ou date) : sert au temps écoulé. */
  startedAt: number | Date;
}

const MOVE: Record<WorkPhase, WorkMove> = { thinking: "turn", tool: "rise", writing: "fill", approval: "turn", working: "turn" };

/** Secondes entières écoulées depuis `start`. */
export function elapsedSeconds(start: number | Date, now: number): number {
  return Math.max(0, Math.floor((now - (typeof start === "number" ? start : start.getTime())) / 1000));
}

function WorkStatusView({ phase = "working", toolName, label, startedAt }: WorkStatusProps): ReactNode {
  const m = useMessages();
  const elapsed = useElapsed(startedAt);
  const names: Record<WorkPhase, string> = {
    thinking: m.workThinking,
    tool: m.workTool(toolName ?? ""),
    writing: m.workWriting,
    approval: m.workApproval,
    working: m.workWorking,
  };
  const shown = label !== undefined || phase === "tool" || phase === "approval";
  return (
    <div data-work-status={phase} className="socle-box flex min-h-7 items-center gap-3.5 font-sans text-sm text-fg-2 tabular-nums">
      <WorkSquares move={MOVE[phase]} isPaused={phase === "approval"} />
      {/* Région polie : seul le libellé y est, il est lu quand il change. */}
      <span role="status" className={shown ? "min-w-0 text-fg [overflow-wrap:anywhere]" : "sr-only"}>
        {label ?? names[phase]}
      </span>
      {/* `timer` : non annoncé par défaut, lisible à la demande. */}
      <span role="timer" className="shrink-0 text-fg-3">
        {m.workDuration(elapsed)}
      </span>
    </div>
  );
}

/** L'agent travaille : neuf carrés et le temps (D-740). */
export const WorkStatus: MemoExoticComponent<(props: WorkStatusProps) => ReactNode> = memo(WorkStatusView);
/* Noms lus par le profileur de React, y compris en build minifiée (D-568). */
WorkStatus.displayName = "WorkStatus";
