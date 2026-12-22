/*
 * Travail d'un tour fini, avec les messages écrits entre les actions. Spec : WorkSummary.spec.md. Décision : D-741.
 * Même ligne qu'`ActivityGroup` : une icône et un nombre par sorte, puis la durée. Un clic ouvre tout le travail.
 * La réponse de l'agent reste hors de la ligne, visible.
 */
import { memo, type MemoExoticComponent, type ReactNode, useId, useState } from "react";
import { useMessages } from "../../provider/SocleProvider";
import { type WorkCount, WorkCounts, WorkLine } from "./WorkLine";

export interface WorkSummaryProps {
  /** Durée du travail, en millisecondes. */
  durationMs: number;
  /** Actions du tour : leur sorte et leur état, comptés sur la ligne. */
  items: readonly WorkCount[];
  /** Travail replié : `ActivityGroup`, messages intermédiaires. Sans contenu, la ligne ne s'ouvre pas. */
  children?: ReactNode;
  /** Ouvert au premier affichage. Défaut : fermé. */
  defaultExpanded?: boolean;
}

function WorkSummaryView({ durationMs, items, children, defaultExpanded = false }: WorkSummaryProps): ReactNode {
  const m = useMessages();
  const panel = useId();
  const [open, setOpen] = useState(defaultExpanded);
  const duration = m.workDuration(Math.max(0, Math.round(durationMs / 1000)));
  const openable = children !== undefined && children !== null && children !== false;
  const label = m.workSummary(duration, items.length);
  return (
    <div data-work-summary="" className="min-w-0 font-sans">
      <WorkLine label={label} isOpen={open} panelId={panel} onToggle={openable ? () => setOpen(!open) : undefined}>
        <WorkCounts items={items} />
        <span className="shrink-0 text-fg-3">{duration}</span>
      </WorkLine>
      {openable && open && (
        <div className="socle-unfold">
          <div id={panel} role="region" aria-label={label} className="border-0 border-s-2 border-solid border-track ps-3">
            {children}
          </div>
        </div>
      )}
    </div>
  );
}

/** Travail d'un tour fini : une ligne, qui s'ouvre sur les actions et les messages intermédiaires (D-741). */
export const WorkSummary: MemoExoticComponent<(props: WorkSummaryProps) => ReactNode> = memo(WorkSummaryView);
/* Noms lus par le profileur de React, y compris en build minifiée (D-568). */
WorkSummary.displayName = "WorkSummary";
