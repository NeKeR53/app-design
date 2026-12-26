/*
 * Plusieurs choix à la fois, en tuiles à cocher. Spec : CheckTiles.spec.md. Décision : D-845.
 */
import { memo, useId, type MemoExoticComponent, type ReactNode } from "react";
import { CheckboxButton, CheckboxField } from "react-aria-components/Checkbox";
import { CheckboxGroup } from "react-aria-components/CheckboxGroup";
import { Check } from "../../icons";
import { agentFace } from "../../lib/agentFace";
import { cx, focusRing } from "../../lib/cx";
import { hueStyle, type Hue } from "../../lib/hue";
import { defined } from "../Field/Field";

export interface CheckTile {
  id: string;
  label: string;
  /** Icône de 16 px, dans une tuile (`md`). */
  icon?: ReactNode;
  /** Teinte de la tuile, en couleur `tinted`. */
  hue?: Hue;
  /** Le choix est un agent : son icône sans tuile, teintée sur le trait (D-880). */
  isAgent?: boolean;
  isDisabled?: boolean;
}

export interface CheckTilesProps {
  /** Ce qu'on coche : nom du groupe, écrit au-dessus sauf avec `hideLabel`. */
  label: string;
  hideLabel?: boolean;
  options: readonly CheckTile[];
  /** Les choix cochés. */
  value: readonly string[];
  onChange: (value: string[]) => void;
  /** `md` : tuiles de 46 px, en colonnes. `sm` : des mots courts qui se suivent. */
  size?: "sm" | "md";
  isDisabled?: boolean;
}

/** La coche garde sa place : cocher ne déplace rien. */
const tile = {
  md: "h-[46px] gap-2.5 rounded-lg pr-3 pl-2.5",
  // Sans coche, le mot se centre dans la même largeur (13 px de coche et 6 px d'écart, partagés).
  sm: "h-(--btn-h-sm) gap-1.5 rounded-md px-[18.5px] data-selected:pr-2.5 data-selected:pl-2",
} as const;

function CheckTilesView({ label, hideLabel, options, value, onChange, size = "md", isDisabled }: CheckTilesProps) {
  const id = useId();
  return (
    <div className="socle-box flex w-full min-w-0 flex-col gap-2 font-sans text-md text-fg">
      {!hideLabel && (
        <span id={id} className="font-medium">
          {label}
        </span>
      )}
      <CheckboxGroup
        {...(hideLabel ? { "aria-label": label } : { "aria-labelledby": id })}
        value={[...value]}
        onChange={onChange}
        {...defined({ isDisabled })}
        className={size === "md" ? "grid grid-cols-[repeat(auto-fill,minmax(min(168px,100%),1fr))] gap-2.5" : "flex flex-wrap gap-1.5"}
      >
        {options.map((o) => (
          <CheckboxField key={o.id} value={o.id} {...defined({ isDisabled: o.isDisabled })} className="flex min-w-0">
            <CheckboxButton
              className={cx(
                "group/check flex w-full min-w-0 cursor-default items-center select-none",
                "shadow-[inset_0_0_0_1px_var(--line)] transition-[background-color,box-shadow] duration-[var(--dur-fast)] ease-standard",
                "data-hovered:shadow-[inset_0_0_0_1px_var(--line-strong)] data-selected:bg-soft data-disabled:opacity-40",
                tile[size],
                focusRing,
              )}
            >
              {o.icon && size === "md" && o.isAgent && <span className="flex opacity-60 group-data-selected/check:opacity-100">{agentFace({ icon: o.icon, hue: o.hue, size: 26 })}</span>}
              {o.icon && size === "md" && !o.isAgent && (
                <span aria-hidden data-hue={o.hue} {...hueStyle(o.hue)} className="socle-tile inline-grid size-[26px] shrink-0 place-items-center rounded-md opacity-40 group-data-selected/check:opacity-100 [&_svg]:size-4">
                  {o.icon}
                </span>
              )}
              {size === "sm" && <Check size={13} strokeWidth={2.4} className="hidden shrink-0 text-accent-text group-data-selected/check:block" />}
              <span className="min-w-0 flex-1 truncate font-medium text-fg-2 group-data-selected/check:text-fg">{o.label}</span>
              {size === "md" && <Check size={16} strokeWidth={2.4} className="shrink-0 text-accent-text opacity-0 group-data-selected/check:opacity-100" />}
            </CheckboxButton>
          </CheckboxField>
        ))}
      </CheckboxGroup>
    </div>
  );
}

export const CheckTiles: MemoExoticComponent<(props: CheckTilesProps) => ReactNode> = memo(CheckTilesView);
CheckTiles.displayName = "CheckTiles";
