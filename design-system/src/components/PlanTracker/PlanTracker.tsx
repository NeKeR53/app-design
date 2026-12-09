/*
 * Suivi du plan de l'agent, au-dessus de la saisie. Spec : PlanTracker.spec.md. Décision : D-610.
 * Replié : une ligne, l'étape en cours et son rang (« 2/5 »). Au survol de la souris, ou par Entrée, Espace ou un appui
 * sur écran tactile, le cadre grandit vers le haut et montre tout le plan, par-dessus le relevé : rien ne bouge dessous.
 * Le plan déplié n'est monté qu'ouvert (D-569).
 */
import { memo, useId, useState, type FocusEvent, type KeyboardEvent, type MemoExoticComponent, type PointerEvent, type ReactNode } from "react";
import { Button as RACButton } from "react-aria-components/Button";
import { ChevronUp, Circle, CircleCheck, CircleDot } from "../../icons";
import { buttonReset, cx, insetFocusRing } from "../../lib/cx";
import { useMessages } from "../../provider/SocleProvider";

export type PlanTrackerStatus = "pending" | "in_progress" | "done";

export interface PlanTrackerStep {
  /** Identifiant stable ; sans lui, le rang de l'étape. */
  id?: string;
  /** Texte de l'étape, court : « Clarifier la demande ». */
  label: string;
  status: PlanTrackerStatus;
}

export interface PlanTrackerProps {
  /** Étapes du plan, dans l'ordre. Vide, ou toutes faites : rien n'est rendu. */
  steps: readonly PlanTrackerStep[];
  /** Nom de la liste dépliée. Défaut : « Étapes du plan » (i18n). */
  label?: string;
}

/**
 * Étape en cours : la première `in_progress`, sinon la première `pending`. `-1` : aucune (plan vide ou terminé).
 */
export function currentPlanStep(steps: readonly PlanTrackerStep[]): number {
  const running = steps.findIndex((step) => step.status === "in_progress");
  return running >= 0 ? running : steps.findIndex((step) => step.status === "pending");
}

function StepMark({ status, label }: { status: PlanTrackerStatus; label: string }) {
  const props = { size: 16, role: "img", "aria-hidden": undefined, "aria-label": label } as const;
  if (status === "done") return <CircleCheck {...props} className="shrink-0 text-fg-3" />;
  if (status === "in_progress") return <CircleDot {...props} className="shrink-0 text-fg" />;
  return <Circle {...props} className="shrink-0 text-fg-3" />;
}

function PlanTrackerView({ steps, label }: PlanTrackerProps): ReactNode {
  const m = useMessages();
  const listId = useId();
  const [hovered, setHovered] = useState(false);
  const [pinned, setPinned] = useState(false);
  const at = currentPlanStep(steps);
  if (at < 0) return null;
  const current = steps[at] as PlanTrackerStep;
  const open = hovered || pinned;
  const rank = `${at + 1}/${steps.length}`;
  const summary = m.planStep(at + 1, steps.length, current.label);
  const statusLabel = { pending: m.planPending, in_progress: m.planRunning, done: m.planDone } as const;

  const onPointerEnter = (e: PointerEvent) => {
    if (e.pointerType === "mouse") setHovered(true);
  };
  const onPointerLeave = (e: PointerEvent) => {
    if (e.pointerType === "mouse") setHovered(false);
  };
  // Le focus qui sort du suivi le replie ; Échap aussi, et le focus revient à la ligne.
  const onBlur = (e: FocusEvent<HTMLDivElement>) => {
    if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setPinned(false);
  };
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== "Escape" || !pinned) return;
    e.preventDefault();
    e.stopPropagation();
    setPinned(false);
  };

  return (
    <div data-plan-tracker="" data-open={open || undefined} className="relative font-sans text-fg" onPointerEnter={onPointerEnter} onPointerLeave={onPointerLeave} onBlur={onBlur} onKeyDown={onKeyDown}>
      {open && (
        <div
          id={listId}
          data-plan-tracker-steps=""
          className="socle-box socle-focus-scroll absolute inset-x-0 bottom-full z-10 -mb-px max-h-[min(40cqh,360px)] overflow-auto overscroll-contain rounded-t-lg border border-line border-b-0 bg-surface px-3 pt-2 pb-1"
        >
          <ol aria-label={label ?? m.planSteps} className="m-0 flex list-none flex-col p-0">
            {steps.map((step, index) => (
              <li
                key={step.id ?? index}
                aria-current={index === at ? "step" : undefined}
                className={cx(
                  "flex min-h-7 items-center gap-2 py-0.5 text-md",
                  index === at ? "font-medium text-fg" : step.status === "done" ? "text-fg-3" : "text-fg-2",
                )}
              >
                <StepMark status={step.status} label={statusLabel[step.status]} />
                <span className="w-8 shrink-0 text-sm text-fg-3 tabular-nums">{`${index + 1}/${steps.length}`}</span>
                <span className="min-w-0 [overflow-wrap:anywhere]">{step.label}</span>
              </li>
            ))}
          </ol>
        </div>
      )}
      <RACButton
        aria-expanded={open}
        {...(open ? { "aria-controls": listId } : {})}
        aria-label={summary}
        // Souris : le survol suffit ; clavier et écran tactile : la ligne ouvre et ferme.
        onPress={(e) => {
          if (e.pointerType !== "mouse") setPinned(!pinned);
        }}
        className={cx(
          buttonReset,
          insetFocusRing,
          "socle-box flex h-8 w-full cursor-default items-center gap-2 border border-line bg-surface px-3 text-start text-md text-fg",
          open ? "rounded-b-lg" : "rounded-lg",
        )}
      >
        <StepMark status={current.status} label={statusLabel[current.status]} />
        <span className="w-8 shrink-0 text-sm text-fg-2 tabular-nums">{rank}</span>
        <span className="min-w-0 flex-1 truncate">{current.label}</span>
        <ChevronUp size={14} className={cx("shrink-0 text-fg-3", open && "rotate-180")} />
      </RACButton>
      {/* Un changement d'étape s'annonce sans prendre le focus ; l'affichage initial ne s'annonce pas. */}
      <span aria-live="polite" className="sr-only">
        {summary}
      </span>
    </div>
  );
}

/** Suivi du plan de l'agent : une ligne, l'étape en cours ; tout le plan au survol (D-610). */
export const PlanTracker: MemoExoticComponent<(props: PlanTrackerProps) => ReactNode> = memo(PlanTrackerView);
/* Noms lus par le profileur de React, y compris en build minifiée (D-568). */
PlanTracker.displayName = "PlanTracker";
