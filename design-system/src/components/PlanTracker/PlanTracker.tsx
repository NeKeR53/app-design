/*
 * Plan de l'agent, posé sur la saisie. Spec : PlanTracker.spec.md. Décisions : D-610, D-742.
 * Replié : une ligne de 38 px, l'étape en cours et l'avancement en petits carrés. Au survol, au clic ou à Entrée, la
 * ligne s'agrandit vers le haut, par-dessus le relevé : rien ne bouge dessous. Une étape finie se coche, puis la
 * suivante monte à sa place. Hauteurs fixes : rien n'est mesuré.
 */
import { memo, useContext, useEffect, useId, useRef, useState, type CSSProperties, type FocusEvent, type KeyboardEvent, type MemoExoticComponent, type PointerEvent, type ReactNode } from "react";
import { Button as RACButton } from "react-aria-components/Button";
import { Play } from "../../icons";
import { ChatDockContext } from "../../lib/chatDock";
import { buttonReset, cx, insetFocusRing } from "../../lib/cx";
import { leavingRef } from "../../lib/listMotion";
import { useHeldStep } from "../../lib/steady";
import { useMessages } from "../../provider/SocleProvider";
import { Button } from "../Button/Button";

export type PlanTrackerStatus = "pending" | "in_progress" | "done";

export interface PlanTrackerStep {
  /** Identifiant stable ; sans lui, le rang de l'étape. */
  id?: string;
  /** Texte de l'étape, court : « Clarifier la demande ». */
  label: string;
  status: PlanTrackerStatus;
  /** Temps passé sur l'étape, au bout de sa ligne. */
  durationMs?: number;
}

export interface PlanTrackerProps {
  /** Étapes du plan, dans l'ordre. Vide, ou toutes faites : rien n'est rendu. */
  steps: readonly PlanTrackerStep[];
  /** Nom de la liste dépliée. Défaut : « Étapes du plan » (i18n). */
  label?: string;
  /** L'agent est arrêté : l'étape ne tourne plus. */
  isPaused?: boolean;
  /** « Reprendre », sur la ligne d'un plan arrêté. */
  onResume?: () => void;
}

/** Hauteur d'une étape, et de la ligne repliée (avec 1 px de marge en haut et en bas). */
const STEP = 36;
const LINE = STEP + 2;
/** Marge du plan ouvert, en haut et en bas. */
const PAD = 6;
/** Le survol ouvre après 70 ms et ferme 180 ms après la sortie : un passage rapide ne fait rien clignoter. */
const OPEN_DELAY = 70;
const CLOSE_DELAY = 180;

/**
 * Étape en cours : la première `in_progress`, sinon la première `pending`. `-1` : aucune (plan vide ou terminé).
 */
export function currentPlanStep(steps: readonly PlanTrackerStep[]): number {
  const running = steps.findIndex((step) => step.status === "in_progress");
  return running >= 0 ? running : steps.findIndex((step) => step.status === "pending");
}

/** Une étape finie se voit cochée 420 ms avant que la suivante monte ; la dernière, 650 ms avant que le plan parte. */
const holdDone = (from: number, to: number) => (to < 0 ? 650 : to > from && from >= 0 ? 420 : 0);

function StepMark({ status, isPaused, label }: { status: PlanTrackerStatus; isPaused: boolean; label: string }) {
  return (
    <span role="img" aria-label={label} data-status={status} data-paused={isPaused || undefined} className="socle-step-mark">
      {status === "done" && (
        <svg viewBox="0 0 14 14" aria-hidden="true" focusable="false">
          <path d="M3.6 7.3 6 9.7l4.5-5.2" />
        </svg>
      )}
    </span>
  );
}

function PlanTrackerView({ steps, label, isPaused = false, onResume }: PlanTrackerProps): ReactNode {
  const m = useMessages();
  const listId = useId();
  const docked = useContext(ChatDockContext);
  const [hovered, setHovered] = useState(false);
  const [pinned, setPinned] = useState(false);
  const panel = useRef<HTMLDivElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const at = currentPlanStep(steps);
  const held = useHeldStep(at, holdDone);
  const row = Math.min(held < 0 ? at : held, steps.length - 1);
  const open = (hovered || pinned) && row >= 0;

  useEffect(() => () => clearTimeout(timer.current), []);
  // Un plan plus haut que sa place défile : ouvert, l'étape en cours est à l'écran ; replié, il revient en haut.
  useEffect(() => {
    const el = panel.current;
    if (!el) return;
    // La hauteur visée, pas celle du premier instant du dépli : un plan qui tient en entier ne défile pas.
    const unfolding = el.getAnimations().find((a) => (a as CSSTransition).transitionProperty === "height");
    const aimed = (unfolding?.effect as KeyframeEffect | undefined)?.getKeyframes().at(-1)?.height;
    const room = Number.parseFloat(String(aimed ?? "")) || el.clientHeight;
    el.scrollTop = open ? Math.max(0, Math.min(row * STEP - room / 2, steps.length * STEP + 2 * PAD - room)) : 0;
  }, [open, row, steps.length]);

  if (row < 0) return null;
  const current = steps[row] as PlanTrackerStep;
  const summary = m.planStep(row + 1, steps.length, current.label);
  const statusLabel = { pending: m.planPending, in_progress: isPaused ? m.planPaused : m.planRunning, done: m.planDone } as const;
  const resumable = isPaused && Boolean(onResume) && !open;

  const hover = (next: boolean) => (e: PointerEvent) => {
    if (e.pointerType === "touch") return;
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setHovered(next), next ? OPEN_DELAY : CLOSE_DELAY);
  };
  // Le focus qui sort du plan le replie ; Échap aussi, et le focus reste sur la ligne.
  const onBlur = (e: FocusEvent<HTMLDivElement>) => {
    if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setPinned(false);
  };
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== "Escape" || !pinned) return;
    e.preventDefault();
    e.stopPropagation();
    setPinned(false);
  };
  const height: CSSProperties["height"] = open ? `min(${steps.length * STEP + 2 * PAD}px, max(${LINE}px, 40cqh), 360px)` : LINE;

  return (
    <div
      ref={leavingRef}
      data-plan-tracker=""
      data-open={open || undefined}
      className={cx("socle-plan relative z-[2] font-sans text-fg", !docked && "rounded-composer shadow-[0_0_0_1px_var(--line-strong)]")}
      style={{ height: LINE }}
      onPointerEnter={hover(true)}
      onPointerLeave={hover(false)}
      onBlur={onBlur}
      onKeyDown={onKeyDown}
    >
      <div
        ref={panel}
        data-plan-tracker-panel=""
        style={{ height }}
        className={cx(
          "socle-plan-panel socle-box absolute inset-x-0 bottom-0 bg-soft",
          docked ? "rounded-t-[9px]" : "rounded-composer",
          open ? "overflow-y-auto overscroll-contain shadow-[0_0_0_1px_var(--line-strong),0_-10px_28px_-8px_rgb(20_28_40/0.2)]" : "overflow-hidden",
        )}
      >
        <ol
          id={listId}
          aria-label={label ?? m.planSteps}
          aria-hidden={!open}
          className="socle-plan-steps m-0 list-none p-0"
          style={{ transform: `translateY(${open ? PAD : 1 - row * STEP}px)`, height: open ? steps.length * STEP + PAD : undefined }}
        >
          {steps.map((step, index) => (
            <li
              key={step.id ?? index}
              data-status={step.status}
              aria-current={index === row ? "step" : undefined}
              className={cx("socle-plan-step relative flex items-center gap-3 px-3.5 text-md", index === row ? "font-medium text-fg" : "text-fg-2")}
              style={{ height: STEP }}
            >
              <StepMark status={step.status} isPaused={isPaused} label={statusLabel[step.status]} />
              <span className={cx("min-w-0 flex-1 truncate", index === row && !open && "pe-36 @max-[480px]:pe-16")} title={step.label}>
                {step.label}
              </span>
              <span className={cx("min-w-11 text-end text-sm font-normal text-fg-2 tabular-nums", resumable && "invisible", !open && (step.durationMs ? "@max-[480px]:hidden" : "hidden"))}>{step.durationMs ? m.workDuration(Math.round(step.durationMs / 1000)) : ""}</span>
            </li>
          ))}
        </ol>
      </div>
      {/* Avancement : un petit carré par étape, sur la ligne repliée seulement. */}
      {!open && !resumable && (
        <span aria-hidden="true" data-plan-progress="" className={cx("pointer-events-none absolute bottom-4 flex max-w-32 gap-[3px] @max-[480px]:right-3.5 @max-[480px]:max-w-14", steps[row]?.durationMs ? "right-[76px]" : "right-3.5")}>
          {steps.map((step, index) => (
            <span key={step.id ?? index} data-status={index === row && step.status !== "done" ? "in_progress" : step.status} className="socle-plan-segment" />
          ))}
        </span>
      )}
      {/* Tout le cadre replié est le bouton ; ouvert, il garde sa ligne du bas et laisse lire et défiler le plan. */}
      <RACButton
        aria-expanded={open}
        aria-controls={listId}
        aria-label={summary}
        onPress={() => {
          clearTimeout(timer.current);
          setPinned(!pinned);
          if (pinned) setHovered(false);
        }}
        className={cx(buttonReset, insetFocusRing, "absolute inset-0 cursor-default rounded-t-[9px]", !docked && "rounded-b-[10px]")}
      />
      {resumable && (
        <span className="absolute right-2 bottom-[5px]">
          <Button size="sm" icon={<Play size={13} />} onPress={() => onResume?.()}>
            {m.planResume}
          </Button>
        </span>
      )}
      {/* Un changement d'étape s'annonce sans prendre le focus ; l'affichage initial ne s'annonce pas. */}
      <span aria-live="polite" className="sr-only">
        {summary}
      </span>
    </div>
  );
}

/** Plan de l'agent, posé sur la saisie : l'étape en cours sur une ligne ; tout le plan au survol (D-610, D-742). */
export const PlanTracker: MemoExoticComponent<(props: PlanTrackerProps) => ReactNode> = memo(PlanTrackerView);
/* Noms lus par le profileur de React, y compris en build minifiée (D-568). */
PlanTracker.displayName = "PlanTracker";
