/*
 * Échelle de niveaux nommés, en barres qui montent. Spec : LevelScale.spec.md. Décision : D-831.
 * `radiogroup` de React Aria : chaque barre est un choix ; les barres jusqu'au choix sont pleines.
 */
import { memo, type MemoExoticComponent, type ReactNode } from "react";
import { Radio, RadioGroup as RACRadioGroup } from "react-aria-components/RadioGroup";
import { cx, focusRing } from "../../lib/cx";
import { defined } from "../Field/Field";

export interface Level {
  value: string;
  /** Nom du niveau : « Élevée ». */
  label: string;
  isDisabled?: boolean;
}

export interface LevelScaleProps {
  /** Ce qu'on dose : « Réflexion ». Écrit avant le niveau choisi : « Réflexion élevée ». */
  label: string;
  /** Du plus bas au plus haut, 3 à 7. */
  levels: readonly Level[];
  value: string | null;
  onChange: (value: string) => void;
  /** Texte à côté de l'échelle. Défaut : le libellé et le niveau en minuscules. */
  formatValue?: (level: Level) => string;
  isDisabled?: boolean;
}

function LevelScaleView({ label, levels, value, onChange, formatValue, isDisabled }: LevelScaleProps) {
  const at = levels.findIndex((l) => l.value === value);
  const chosen = levels[at];
  const step = 22 / Math.max(1, levels.length - 1);
  return (
    <div className="socle-box flex min-w-0 flex-wrap items-center gap-x-3 font-sans text-md text-fg">
      <RACRadioGroup aria-label={label} orientation="horizontal" value={value} onChange={onChange} {...defined({ isDisabled })} className="flex items-end gap-[5px] data-disabled:opacity-40">
        {levels.map((l, i) => (
          <Radio key={l.value} value={l.value} aria-label={l.label} {...defined({ isDisabled: l.isDisabled })} className={cx("group/level flex h-(--row-h) min-h-8 w-[26px] cursor-default items-end rounded-sm data-disabled:opacity-40", focusRing)}>
            <span
              data-on={i <= at || undefined}
              title={l.label}
              style={{ height: 10 + i * step }}
              className={cx("w-full rounded-[4px] transition-colors duration-[var(--dur-fast)] ease-standard motion-reduce:transition-none", i <= at ? "bg-accent" : "bg-track group-data-hovered/level:bg-line-strong")}
            />
          </Radio>
        ))}
      </RACRadioGroup>
      {chosen && <span aria-hidden>{formatValue ? formatValue(chosen) : `${label} ${chosen.label.toLowerCase()}`}</span>}
    </div>
  );
}

export const LevelScale: MemoExoticComponent<(props: LevelScaleProps) => ReactNode> = memo(LevelScaleView);
LevelScale.displayName = "LevelScale";
