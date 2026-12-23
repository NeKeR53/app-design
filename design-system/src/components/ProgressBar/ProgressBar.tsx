/*
 * Barre de progression. Spec : ProgressBar.spec.md. Décisions : D-164, D-496, D-586, D-851.
 */
import { ProgressBar as RACProgressBar } from "react-aria-components/ProgressBar";
import { cx } from "../../lib/cx";
import { useMessages } from "../../provider/SocleProvider";

export interface ProgressBarProps {
  /** Ce qui avance : « Import des contacts », « Espace utilisé ». Affiché au-dessus de la barre. */
  label: string;
  /** Valeur courante. Sans valeur, la barre est indéterminée. */
  value?: number;
  /** Valeur maximale (100 par défaut : la valeur s'affiche en pourcentage). */
  max?: number;
  /** Affiche la valeur à droite du libellé. */
  showValue?: boolean;
  /** Ton du remplissage : un seuil franchi (`warning`, `danger`), ou un travail en cours (`running`, D-496). */
  tone?: "accent" | "warning" | "danger" | "running";
  /**
   * Barre seule, sans ligne de libellé ni valeur (D-586) : dans une ligne ou une cellule qui nomme déjà ce qui avance.
   * Le libellé reste le nom accessible.
   */
  hideLabel?: boolean;
  /** Avancement dit en clair (« 3 tâches sur 5 », « 2 min restantes ») : remplace la valeur affichée et lue (D-586). */
  valueText?: string;
}

const FILL = { accent: "bg-accent", warning: "bg-warning", danger: "bg-danger", running: "bg-running" } as const;

/** Rail de 4 px, libellé au-dessus, valeur à droite (D-164). */
export function ProgressBar({ label, value, max = 100, showValue = true, tone = "accent", hideLabel = false, valueText: spoken }: ProgressBarProps) {
  const m = useMessages();
  const indeterminate = value === undefined;
  const bounded = indeterminate ? 0 : Math.min(Math.max(0, value), max);
  const fraction = max === 100 ? null : `${bounded} / ${max}`;
  return (
    <RACProgressBar
      aria-label={label}
      isIndeterminate={indeterminate}
      {...(indeterminate ? {} : { value: bounded, maxValue: max })}
      {...(spoken !== undefined ? { valueLabel: spoken } : fraction ? { valueLabel: m.progressOf(String(bounded), String(max)) } : {})}
      className={cx("flex w-full flex-col font-sans", !hideLabel && "gap-1")}
    >
      {({ percentage, valueText }) => (
        <>
          {!hideLabel && (
            <span className="flex min-w-0 justify-between gap-2 text-sm text-fg-2">
              <span className="min-w-0 truncate">{label}</span>
              {showValue && !indeterminate && <span className="shrink-0 text-fg-3 tabular-nums">{spoken ?? fraction ?? valueText}</span>}
            </span>
          )}
          <span className="relative block h-1 overflow-hidden rounded-full bg-field">
            {indeterminate ? (
              <span className={cx("socle-reload absolute inset-y-0 w-[30%] rounded-full", FILL[tone])} />
            ) : (
              <span className={cx("absolute inset-y-0 left-0 rounded-full transition-[width] duration-(--dur-slow) ease-standard", FILL[tone])} style={{ width: `${percentage ?? 0}%` }} />
            )}
          </span>
        </>
      )}
    </RACProgressBar>
  );
}

/* Noms lus par le profileur de React, y compris en build minifiée (D-568). */
ProgressBar.displayName = "ProgressBar";
