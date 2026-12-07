/*
 * Choix entre 2 et 7 options, appliqué tout de suite ; un seul choix (défaut) ou plusieurs (D-513). Spec : SegmentedControl.spec.md.
 * Validation : docs/validation/components/Nouveaux-P2-P3-v1.html (S1 et S2, options A).
 * Un choix : rôle `radiogroup` (React Aria RadioGroup), un arrêt de Tab, les flèches déplacent et choisissent.
 * Plusieurs : boutons bascule `aria-pressed` (React Aria ToggleButtonGroup), les flèches déplacent, Espace bascule.
 */
import { useEffect, useMemo, useRef, useState, type ReactNode, type RefObject } from "react";
import { Radio, RadioGroup } from "react-aria-components/RadioGroup";
import { SelectionIndicator } from "react-aria-components/SelectionIndicator";
import { ToggleButton } from "react-aria-components/ToggleButton";
import { ToggleButtonGroup } from "react-aria-components/ToggleButtonGroup";
import { Tooltip as RACTooltip, TooltipTriggerStateContext, type TooltipTriggerState } from "react-aria-components/Tooltip";
import { cx, focusRing } from "../../lib/cx";
import { TOOLTIP_CLASS, TOOLTIP_DELAY } from "../Tooltip/Tooltip";
import { TopLayer } from "../../lib/topLayer";

export interface SegmentedOption {
  /** Valeur rendue par `onChange`. */
  value: string;
  /** Libellé court. Toujours le nom accessible, même caché. */
  label: string;
  /** Icône de l'app, avant le libellé (D-011). */
  icon?: ReactNode;
  /** Icône seule : le libellé est caché à l'écran, il reste le nom accessible et s'affiche en info-bulle. Exige `icon`. */
  hideLabel?: boolean;
  isDisabled?: boolean;
  /** Compteur ou précision courte après le libellé, en `--fg-3` : « 12 » (D-513). Lu avec le libellé. */
  meta?: string | number;
}

interface SegmentedBaseProps {
  /** Nom du groupe, lu par le lecteur d'écran (« Affichage »). Il n'est pas affiché : le contexte le donne. */
  label: string;
  /** 2 à 7 options ; au-delà, `Select` ou `ComboBox` (D-513). */
  options: ReadonlyArray<SegmentedOption>;
  isDisabled?: boolean;
}

/** Un seul choix (défaut). */
export interface SegmentedSingleProps extends SegmentedBaseProps {
  selectionMode?: "single";
  /** Valeur choisie (contrôlé). */
  value?: string;
  /** Valeur de départ (non contrôlé). Défaut : la première option. */
  defaultValue?: string;
  /** Appelé dès qu'un segment est choisi (D-007). */
  onChange?: (value: string) => void;
  /** Nom dans le formulaire envoyé. */
  name?: string;
}

/** Plusieurs choix à la fois : filtres cumulables (D-513). Aucun choix est permis. */
export interface SegmentedMultipleProps extends SegmentedBaseProps {
  selectionMode: "multiple";
  /** Valeurs choisies (contrôlé). */
  values?: Iterable<string>;
  /** Valeurs de départ (non contrôlé). Défaut : aucune. */
  defaultValues?: Iterable<string>;
  onValuesChange?: (values: Set<string>) => void;
}

export type SegmentedControlProps = SegmentedSingleProps | SegmentedMultipleProps;

/** Fond `--field`, 2 px de marge, rayon 8 px ; hauteur `--row-h` (densité). */
const GROUP =
  "socle-box socle-field isolate inline-flex h-(--row-h) max-w-full items-stretch gap-0.5 rounded-md bg-field p-0.5 font-sans text-md data-disabled:opacity-40";

/** Segment : rayon 4 px (contrôle dans un contrôle, D-040) ; le fond du choix est dans INDICATOR. */
const SEGMENT = cx(
  "relative inline-flex min-w-0 cursor-default items-center justify-center gap-1.5 rounded-sm px-2.5 text-fg-2 select-none",
  "[[data-density=desktop]_&]:px-2",
  "transition-colors duration-[var(--dur-fast)] ease-standard",
  "data-hovered:text-fg",
  "data-selected:font-medium data-selected:text-fg",
  "data-disabled:opacity-40 data-disabled:data-hovered:text-fg-2",
  focusRing,
);

/**
 * Carte du segment choisi : `--segment-selected` (plus claire que le rail, D-436) et `shadow-sm`. Elle glisse
 * vers le nouveau choix en `--dur-fast` (D-460). Derrière tous les libellés (`isolate` sur le groupe).
 * Taille en % et pas `inset-0` : une largeur `auto` ne s'anime pas. Mouvement réduit : aucune transition.
 */
const INDICATOR =
  "pointer-events-none absolute top-0 left-0 -z-1 h-full w-full rounded-sm bg-segment-selected shadow-sm transition-[translate,width] duration-[var(--dur-fast)] ease-standard motion-reduce:transition-none";

/** Info-bulle d'un segment à icône seule : après 500 ms de survol, ou tout de suite au focus clavier (D-031). */
function SegmentTip({ anchor, text, isHovered, isFocusVisible }: { anchor: RefObject<HTMLLabelElement | null>; text: string; isHovered: boolean; isFocusVisible: boolean }) {
  const [hoverOpen, setHoverOpen] = useState(false);
  useEffect(() => {
    if (!isHovered) {
      setHoverOpen(false);
      return;
    }
    const t = setTimeout(() => setHoverOpen(true), TOOLTIP_DELAY);
    return () => clearTimeout(t);
  }, [isHovered]);
  const open = hoverOpen || isFocusVisible;
  const state = useMemo<TooltipTriggerState>(
    () => ({ isOpen: open, open: () => {}, close: () => setHoverOpen(false), shouldSkipAnimation: false }) as TooltipTriggerState,
    [open],
  );
  // Bulle montée seulement ouverte (D-569).
  if (!open) return null;
  return (
    <TooltipTriggerStateContext.Provider value={state}>
      <TopLayer anchor={anchor}>
        <RACTooltip triggerRef={anchor} placement="bottom" offset={6} containerPadding={8} className={TOOLTIP_CLASS}>
          {text}
        </RACTooltip>
      </TopLayer>
    </TooltipTriggerStateContext.Provider>
  );
}

function Segment({ option }: { option: SegmentedOption }) {
  const ref = useRef<HTMLLabelElement>(null);
  const iconOnly = Boolean(option.hideLabel && option.icon);
  return (
    <Radio ref={ref} value={option.value} {...(option.isDisabled ? { isDisabled: true } : {})} className={cx(SEGMENT, iconOnly && "px-1.5 [[data-density=desktop]_&]:px-1.5")}>
      {({ isSelected, isHovered, isFocusVisible }) => (
        <>
          <SelectionIndicator isSelected={isSelected} className={INDICATOR} />
          {option.icon && <span className="inline-flex shrink-0" aria-hidden="true">{option.icon}</span>}
          <span className={iconOnly ? "sr-only" : "min-w-0 truncate"}>{option.label}</span>
          <Meta value={option.meta} />
          {iconOnly && <SegmentTip anchor={ref} text={option.label} isHovered={isHovered} isFocusVisible={isFocusVisible} />}
        </>
      )}
    </Radio>
  );
}

/** Compteur d'une option : `--fg-3`, chiffres de largeur égale (D-513). */
function Meta({ value }: { value: string | number | undefined }) {
  if (value === undefined || value === "") return null;
  return <span className="shrink-0 text-sm text-fg-3 tabular-nums">{value}</span>;
}

/** Segment d'un choix multiple : chaque segment choisi porte sa carte (D-513). */
function ToggleSegment({ option }: { option: SegmentedOption }) {
  const ref = useRef<HTMLButtonElement>(null);
  const iconOnly = Boolean(option.hideLabel && option.icon);
  return (
    <ToggleButton
      ref={ref}
      id={option.value}
      {...(option.isDisabled ? { isDisabled: true } : {})}
      className={cx(SEGMENT, "border-0 bg-transparent font-sans text-md", iconOnly && "px-1.5 [[data-density=desktop]_&]:px-1.5", "data-selected:bg-segment-selected data-selected:shadow-sm")}
    >
      {({ isHovered, isFocusVisible }) => (
        <>
          {option.icon && <span className="inline-flex shrink-0" aria-hidden="true">{option.icon}</span>}
          <span className={iconOnly ? "sr-only" : "min-w-0 truncate"}>{option.label}</span>
          <Meta value={option.meta} />
          {iconOnly && <SegmentTip anchor={ref as unknown as RefObject<HTMLLabelElement | null>} text={option.label} isHovered={isHovered} isFocusVisible={isFocusVisible} />}
        </>
      )}
    </ToggleButton>
  );
}

export function SegmentedControl(props: SegmentedControlProps) {
  const { label, options, isDisabled } = props;
  if (props.selectionMode === "multiple") {
    const { values, defaultValues, onValuesChange } = props;
    return (
      <ToggleButtonGroup
        aria-label={label}
        selectionMode="multiple"
        orientation="horizontal"
        className={GROUP}
        {...(values !== undefined ? { selectedKeys: new Set(values) } : { defaultSelectedKeys: new Set(defaultValues ?? []) })}
        {...(onValuesChange ? { onSelectionChange: (keys: Set<string | number>) => onValuesChange(new Set([...keys].map(String))) } : {})}
        {...(isDisabled ? { isDisabled } : {})}
      >
        {options.map((o) => (
          <ToggleSegment key={o.value} option={o} />
        ))}
      </ToggleButtonGroup>
    );
  }
  const { value, defaultValue, onChange, name } = props;
  const first = options.find((o) => !o.isDisabled)?.value;
  return (
    <RadioGroup
      aria-label={label}
      orientation="horizontal"
      className={GROUP}
      {...(value !== undefined ? { value } : { defaultValue: defaultValue ?? first ?? null })}
      {...(onChange ? { onChange } : {})}
      {...(isDisabled ? { isDisabled } : {})}
      {...(name ? { name } : {})}
    >
      {options.map((o) => (
        <Segment key={o.value} option={o} />
      ))}
    </RadioGroup>
  );
}

/* Noms lus par le profileur de React, y compris en build minifiée (D-568). */
SegmentedControl.displayName = "SegmentedControl";
