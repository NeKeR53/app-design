/*
 * Barre d'états : une part par état, large comme son montant ou son nombre ; un clic filtre.
 * Spec : StateBar.spec.md. Décisions : D-805 (icône et mot), D-809 (barre).
 */
import { memo, type CSSProperties, type MemoExoticComponent, type ReactNode } from "react";
import { ToggleButton } from "react-aria-components/ToggleButton";
import { buttonReset, cx, focusRing } from "../../lib/cx";
import { TONE_COLOR, TONE_ICON } from "../../lib/statusTone";
import type { StatusTone } from "../Badge/Badge";

/** Un état : ce qu'il est, combien il pèse, comment ce poids s'écrit. */
export interface StateBarItem {
  id: string;
  /** Mot de l'état, au pluriel s'il compte des éléments : « Acceptés ». */
  label: string;
  tone?: StatusTone;
  /** Icône de 14 px. Défaut : celle du ton. */
  icon?: ReactNode;
  /** Poids : un montant ou un nombre. La part est large d'autant. À zéro, l'état n'est pas montré. */
  value: number;
  /** Le poids écrit : « 12 400 € », « 8 ». Défaut : `value`. */
  valueText?: string;
}

export interface StateBarProps {
  /** Nom du groupe : « État ». */
  label: string;
  items: ReadonlyArray<StateBarItem>;
  /** État choisi ; `null` : tous. */
  value: string | null;
  /** Un clic choisit l'état ; un clic sur l'état choisi rend `null`. */
  onChange: (id: string | null) => void;
}

const share = cx(
  buttonReset,
  "grid h-11 min-w-26 cursor-default content-center items-center gap-x-[7px] overflow-hidden rounded-md border-b-3 px-2.5 text-start font-sans whitespace-nowrap",
  "[grid-template-columns:auto_1fr] [grid-template-rows:auto_auto]",
  // Le fond suit la couleur de l'état ; la largeur glisse quand un poids change (D-802).
  "bg-[color-mix(in_oklab,var(--state)_15%,var(--surface))] data-hovered:bg-[color-mix(in_oklab,var(--state)_24%,var(--surface))]",
  "border-solid border-[var(--state)] transition-[flex-grow,opacity,background-color] duration-[var(--dur-slow)] ease-standard",
  "forced-colors:border",
  focusRing,
);

function StateBarView({ label, items, value, onChange }: StateBarProps) {
  // Un état vide n'a rien à montrer ; choisi, il reste, pour qu'un clic l'enlève.
  const shown = items.filter((it) => it.value > 0 || it.id === value);
  if (shown.length === 0) return null;
  return (
    <div role="group" aria-label={label} className="socle-state-bar flex flex-wrap gap-[3px]">
      {shown.map((it) => {
        const tone = it.tone ?? "neutral";
        const text = it.valueText ?? String(it.value);
        return (
          <ToggleButton
            key={it.id}
            isSelected={it.id === value}
            onChange={(on) => onChange(on ? it.id : null)}
            aria-label={`${it.label}, ${text}`}
            data-tone={tone}
            className={cx(share, value !== null && it.id !== value && "opacity-38 data-hovered:opacity-100 data-focus-visible:opacity-100")}
            style={{ "--state": TONE_COLOR[tone], flex: `${Math.max(it.value, 0.0001)} 1 0px` } as CSSProperties}
          >
            <span aria-hidden className="inline-grid text-(--state) [&>svg]:size-3.5">
              {it.icon ?? TONE_ICON[tone]}
            </span>
            <span className="min-w-0 truncate text-sm leading-[17px] font-medium text-fg">{it.label}</span>
            <span className="col-start-2 min-w-0 truncate text-xs leading-[16px] text-fg-2 tabular-nums">{text}</span>
          </ToggleButton>
        );
      })}
    </div>
  );
}

/** États d'une liste, en parts proportionnelles qui filtrent (D-809). */
export const StateBar: MemoExoticComponent<(props: StateBarProps) => ReactNode> = memo(StateBarView);
StateBar.displayName = "StateBar";
