/*
 * Interrupteur pour un réglage qui s'applique tout de suite. Spec : Toggle.spec.md.
 * Décisions : D-007, D-014, D-059, D-136, D-137 ; D-342 (lecture seule), D-828 (carré). Adapté du starter Tailwind de React Aria (Apache 2.0).
 */
import { useId, type ReactNode } from "react";
import { Switch as RACSwitch } from "react-aria-components/Switch";
import { cx } from "../../lib/cx";
import { InlineLock, defined } from "../Field/Field";
import { alignFirstLine, choiceDescription, choiceRow, choiceText, indicatorFocus } from "../Field/choice";

export interface ToggleProps {
  /** Libellé ; nom accessible, même masqué. */
  children: string;
  /** Masque le libellé : ligne de réglage, `PropertyRow` (D-136). */
  hideLabel?: boolean;
  /** Ligne sous le libellé visible. */
  description?: string;
  /** Icône avant le libellé, 16 px. */
  icon?: ReactNode;
  isSelected?: boolean;
  defaultSelected?: boolean;
  /** L'effet s'applique tout de suite (D-007, D-137). */
  onChange?: (isSelected: boolean) => void;
  isDisabled?: boolean;
  /** Lecture seule : piste grise, en `--fg-2` si activé, cadenas après le libellé ; focusable (D-342). */
  isReadOnly?: boolean;
  name?: string;
}

/** Interrupteur carré de 32 × 19 px, partout le même (D-136, D-828). */
export function Toggle({ children, hideLabel, description, icon, ...rest }: ToggleProps) {
  const readOnly = Boolean(rest.isReadOnly);
  const id = useId();
  // La description complète le nom, elle n'en fait pas partie.
  const described = description && !hideLabel ? { "aria-labelledby": `${id}-name`, "aria-describedby": `${id}-desc` } : {};
  return (
    <RACSwitch {...defined(rest)} {...defined({ "aria-label": hideLabel ? children : undefined })} {...described} className={cx(choiceRow, hideLabel && "items-center")}>
      <span
        className={cx(
          "relative h-[19px] w-8 shrink-0 rounded-md transition-[background-color,box-shadow] duration-[var(--dur-fast)] ease-standard motion-reduce:transition-none",
          readOnly
            ? "bg-surface-side shadow-[inset_0_0_0_1px_var(--line)] group-data-selected/choice:bg-fg-2"
            : "bg-surface shadow-[inset_0_0_0_1.5px_var(--fg-3)] group-data-selected/choice:bg-accent group-data-selected/choice:shadow-none",
          !hideLabel && alignFirstLine(19),
          indicatorFocus,
        )}
      >
        <span
          className={cx(
            "absolute top-1 left-1 size-[11px] rounded-[3px] bg-fg-3 transition-[translate,background-color] duration-[var(--dur-base)] ease-standard group-data-selected/choice:translate-x-[13px] motion-reduce:transition-none",
            readOnly ? "group-data-selected/choice:bg-surface" : "group-data-selected/choice:bg-accent-fg",
          )}
        />
      </span>
      {hideLabel && readOnly && <InlineLock />}
      {!hideLabel && icon && (
        <span aria-hidden className="flex h-[calc(var(--fs-md)*var(--lh))] shrink-0 items-center text-fg-2 [&_svg]:size-4">
          {icon}
        </span>
      )}
      {!hideLabel && (
        <span className={choiceText}>
          <span id={`${id}-name`}>
            {children}
            {readOnly && <InlineLock />}
          </span>
          {description && <span id={`${id}-desc`} className={choiceDescription}>{description}</span>}
        </span>
      )}
    </RACSwitch>
  );
}

/* Noms lus par le profileur de React, y compris en build minifiée (D-568). */
Toggle.displayName = "Toggle";
