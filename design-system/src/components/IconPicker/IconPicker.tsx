/*
 * Choix d'une icône ou d'une teinte d'identité dans une grille de vignettes. Spec : IconPicker.spec.md. Décision : D-567.
 * Moteur : RadioGroup de React Aria. Un seul arrêt de Tab ; les flèches déplacent et choisissent.
 * Chaque vignette n'a pas de texte visible : son nom s'affiche en info-bulle (survol 500 ms, focus clavier tout de suite).
 */
import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from "react";
import { Radio, RadioGroup } from "react-aria-components/RadioGroup";
import { Tooltip as RACTooltip, TooltipTriggerStateContext, type TooltipTriggerState } from "react-aria-components/Tooltip";
import { useMessages } from "../../provider/SocleProvider";
import { cx, focusRing } from "../../lib/cx";
import { HUES, type Hue } from "../../lib/hue";
import { FieldLabel } from "../Field/Field";
import { TOOLTIP_CLASS, TOOLTIP_DELAY } from "../Tooltip/Tooltip";
import { TopLayer } from "../../lib/topLayer";

export interface IconPickerOption {
  /** Valeur rendue par `onChange`. */
  value: string;
  /** Nom de l'icône : nom accessible et info-bulle (« Banque »). */
  label: string;
  /** Icône de l'app, 16 à 20 px. */
  icon: ReactNode;
  isDisabled?: boolean;
}

interface PickerBaseProps {
  /** Libellé au-dessus de la grille, et nom accessible du groupe. */
  label: string;
  /** Masque le libellé à l'écran (le contexte le donne déjà) ; il reste le nom accessible. */
  hideLabel?: boolean;
  /** `md` : 32 px (défaut). `sm` : 28 px, pour une zone dense. */
  size?: "md" | "sm";
  isDisabled?: boolean;
}

export interface IconPickerProps extends PickerBaseProps {
  options: ReadonlyArray<IconPickerOption>;
  /** Valeur choisie (contrôlé). `null` : aucune vignette choisie. */
  value?: string | null;
  defaultValue?: string;
  onChange?: (value: string) => void;
}

export interface HuePickerProps extends PickerBaseProps {
  /** Teintes proposées, dans cet ordre. Défaut : les 8 teintes d'identité (D-466). */
  hues?: ReadonlyArray<Hue>;
  value?: Hue | null;
  defaultValue?: Hue;
  onChange?: (value: Hue) => void;
}

const GRID = "flex flex-wrap gap-1";
const SIZE = { md: "size-8", sm: "size-7" } as const;

/** Vignette : bord transparent au repos ; choisie, bord `--accent` sur le fond `--selected`. */
const TILE = cx(
  "relative box-border grid shrink-0 cursor-default place-items-center rounded-md border border-transparent text-fg-2 select-none",
  "transition-colors duration-[var(--dur-fast)] ease-standard motion-reduce:transition-none",
  "data-hovered:bg-hover data-hovered:text-fg",
  "data-selected:border-accent data-selected:bg-selected data-selected:text-accent",
  "forced-colors:data-selected:border-[Highlight]",
  "data-disabled:opacity-40",
  focusRing,
);

/** Info-bulle d'une vignette : après 500 ms de survol, ou tout de suite au focus clavier (D-031). */
function TileTip({ anchor, text, isHovered, isFocusVisible }: { anchor: RefObject<HTMLLabelElement | null>; text: string; isHovered: boolean; isFocusVisible: boolean }) {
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

function Tile({ value, label, isDisabled, size, children }: { value: string; label: string; isDisabled?: boolean | undefined; size: "md" | "sm"; children: ReactNode }) {
  const ref = useRef<HTMLLabelElement>(null);
  return (
    <Radio ref={ref} value={value} aria-label={label} {...(isDisabled ? { isDisabled: true } : {})} className={cx(TILE, SIZE[size])}>
      {({ isHovered, isFocusVisible }) => (
        <>
          {children}
          <TileTip anchor={ref} text={label} isHovered={isHovered} isFocusVisible={isFocusVisible} />
        </>
      )}
    </Radio>
  );
}

function Picker({ label, hideLabel, isDisabled, value, defaultValue, onChange, children }: PickerBaseProps & { value?: string | null | undefined; defaultValue?: string | undefined; onChange?: ((value: string) => void) | undefined; children: ReactNode }) {
  return (
    <RadioGroup
      orientation="horizontal"
      className="flex flex-col gap-2 font-sans"
      {...(value !== undefined ? { value } : defaultValue !== undefined ? { defaultValue } : {})}
      {...(onChange ? { onChange } : {})}
      {...(isDisabled ? { isDisabled } : {})}>
      {/* Un choix a toujours une valeur : pas de mention « facultatif ». */}
      <FieldLabel isRequired hidden={hideLabel}>
        {label}
      </FieldLabel>
      <div className={GRID}>{children}</div>
    </RadioGroup>
  );
}

/** Grille d'icônes : l'icône d'un produit, d'un dossier, d'un environnement. */
export function IconPicker({ options, size = "md", ...rest }: IconPickerProps) {
  return (
    <Picker {...rest}>
      {options.map((o) => (
        <Tile key={o.value} value={o.value} label={o.label} isDisabled={o.isDisabled} size={size}>
          <span aria-hidden className="inline-flex">
            {o.icon}
          </span>
        </Tile>
      ))}
    </Picker>
  );
}

/** Pastilles des teintes d'identité (`--hue-*`) : la couleur d'un produit, d'une section, d'une personne. */
export function HuePicker({ hues = HUES, size = "md", onChange, ...rest }: HuePickerProps) {
  const m = useMessages();
  return (
    <Picker {...rest} {...(onChange ? { onChange: (v: string) => onChange(v as Hue) } : {})}>
      {hues.map((hue) => (
        <Tile key={hue} value={hue} label={m.hueName(hue)} size={size}>
          <span
            aria-hidden
            className={cx("size-[18px] rounded-full bg-(--dot) forced-colors:bg-[CanvasText]", size === "sm" && "size-4")}
            style={{ "--dot": `var(--hue-${hue})` } as CSSProperties}
          />
        </Tile>
      ))}
    </Picker>
  );
}

/* Noms lus par le profileur de React, y compris en build minifiée (D-568). */
IconPicker.displayName = "IconPicker";
HuePicker.displayName = "HuePicker";
