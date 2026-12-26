/*
 * Adapté du starter Tailwind de React Aria (adobe/react-spectrum, starters/tailwind),
 * licence Apache 2.0. Spec : IconButton.spec.md. D-485 : élément bouton donné à l'app (`buttonRef`). D-853 : `hue`.
 */
import { useId, type CSSProperties, type ReactNode, type Ref } from "react";
import { Button } from "react-aria-components/Button";
import { ToggleButton } from "react-aria-components/ToggleButton";
import { buttonReset, cx, focusRing } from "../../lib/cx";
import { hueStyle, type Hue } from "../../lib/hue";
import { PendingSpinner } from "../../lib/pending";
import { Tooltip } from "../Tooltip/Tooltip";

export interface IconButtonProps {
  /** Icône de l'app (D-011) ou icône interne de Socle (D-028). */
  icon: ReactNode;
  /** Nom accessible et texte de l'info-bulle. */
  label: string;
  /** Raccourci affiché dans l'info-bulle, par exemple "Mod+B" (D-032). */
  shortcut?: string;
  onPress?: () => void;
  isDisabled?: boolean;
  /**
   * Inactif avec une raison : le bouton garde le focus (`aria-disabled`), un clic ne fait rien ;
   * l'info-bulle montre `label` puis la raison, qui devient la description accessible. Prime sur `isDisabled`.
   */
  disabledReason?: string;
  /** Chargement : l'icône devient une roue, clics ignorés, focus et info-bulle gardés (D-107). Sans effet sur une bascule. */
  isPending?: boolean;
  /** Si fourni, le bouton devient une bascule (`aria-pressed`). */
  isSelected?: boolean;
  onChange?: (isSelected: boolean) => void;
  /** Côté préféré de l'info-bulle. */
  tooltipPlacement?: "top" | "bottom" | "start" | "end";
  /**
   * Élément bouton, pour l'app (D-485) : lui rendre le focus à la fermeture d'un panneau qu'il a ouvert,
   * ou s'en servir d'ancre. Lu dans `onPress` ou plus tard ; jamais pour changer son rendu.
   */
  buttonRef?: Ref<HTMLButtonElement>;
  /**
   * Activité en cours (D-578). `playing` : l'icône bat doucement (lecture à voix haute) ;
   * `recording` : un anneau `--danger` entoure le bouton, son épaisseur suit `level` (micro ouvert).
   * Sans effet si l'utilisateur réduit les animations, sauf l'anneau, qui reste fixe.
   */
  activity?: "playing" | "recording";
  /** Niveau du signal, de 0 à 1, pour `activity="recording"` : anneau de 1 à 5 px. */
  level?: number;
  /**
   * L'icône est celle d'un élément, pas d'une action (D-853) : le bouton prend sa tuile de teinte, comme dans le menu et
   * les listes. Neutre hors couleur `tinted`. Sans effet sur une bascule.
   */
  hue?: Hue;
}

/** Taille `--icon-btn` (D-035), rayon 8 px (D-036, D-040), une seule variante transparente (D-037) ; au survol, fond `--hover` et icône en `--accent-text` (D-476). */
const base = cx(
  buttonReset,
  "inline-grid size-(--icon-btn) shrink-0 cursor-default place-items-center rounded-md text-fg",
  "transition-colors duration-[var(--dur-fast)] ease-standard",
  "data-hovered:bg-hover data-hovered:text-accent-text data-pressed:bg-selected",
  "data-disabled:opacity-40 data-disabled:data-hovered:bg-transparent",
  focusRing,
);
/**
 * Tuile de teinte (D-853) : le fond reste celui de la tuile ; le survol et la pression passent par un liseré.
 * 2 px d'air de chaque côté, dans la place du bouton : d'une ligne à l'autre, les tuiles ne se touchent pas (D-862).
 * L'air est le bord du bouton, transparent au repos : il se clique, et il devient le liseré.
 */
const tile = cx(
  buttonReset,
  "socle-tile inline-grid size-(--icon-btn) shrink-0 cursor-default place-items-center rounded-[calc(var(--radius-md)+2px)] border-2 border-solid border-transparent bg-clip-padding [&_svg]:size-4",
  "transition-[border-color] duration-[var(--dur-fast)] ease-standard data-hovered:border-selected data-pressed:border-line-strong",
  "data-disabled:opacity-40 [--spinner-fg:currentColor]",
  // Hors de la tuile : sur une teinte, l'anneau ne se verrait pas.
  "outline-none outline-focus data-focus-visible:outline-1 data-focus-visible:outline-solid data-focus-visible:outline-offset-0",
);
const tileInactive = "opacity-40 data-hovered:border-transparent data-pressed:border-transparent";
/** Inactif avec une raison : rendu désactivé, sans survol ni pression, mais focusable. */
const inactive = "opacity-40 data-hovered:bg-transparent data-hovered:text-fg-2 data-pressed:bg-transparent";
/** En attente (D-107) : pas d'opacité de désactivation, pas de survol. */
const pending = "data-pending:opacity-100 data-pending:bg-transparent";
/** Sélectionné : fond clair, qui fonce au survol (D-034). */
const selected = "data-selected:bg-hover data-selected:text-fg data-selected:data-hovered:bg-selected data-selected:data-hovered:text-accent-text";

export function IconButton({ icon, label, shortcut, onPress, isDisabled, disabledReason, isPending = false, isSelected, onChange, tooltipPlacement = "bottom", buttonRef, activity, level = 0, hue }: IconButtonProps) {
  const reasonId = useId();
  const off = Boolean(disabledReason);
  // Sans raccourci, l'info-bulle répète le nom accessible : on ne la relie pas par `aria-describedby`,
  // sinon le lecteur d'écran lit le nom deux fois (Tooltip.spec.md, Accessibilité).
  // Une valeur vide remplace celle de React Aria ; avec un raccourci, la description reste.
  // Inactif : la description est la raison seule, toujours liée.
  const describedBy = off ? { "aria-describedby": reasonId, "aria-disabled": true } : shortcut ? {} : { "aria-describedby": "" };
  const disabled = isDisabled && !off ? { isDisabled } : {};
  const ref = buttonRef ? { ref: buttonRef } : {};
  const button =
    isSelected === undefined ? (
      <Button {...ref} aria-label={label} {...describedBy} {...(hue ? { "data-hue": hue, ...hueStyle(hue) } : {})} className={hue ? cx(tile, off && tileInactive) : cx(base, pending, off && inactive)} isPending={isPending} {...(onPress && !off ? { onPress } : {})} {...disabled}>
        {isPending ? <PendingSpinner /> : activity === "playing" ? <span className="socle-pulse inline-grid place-items-center">{icon}</span> : icon}
      </Button>
    ) : (
      <ToggleButton
        {...ref}
        aria-label={label}
        {...describedBy}
        className={cx(base, selected, off && inactive)}
        isSelected={isSelected}
        {...(onChange && !off ? { onChange } : {})}
        {...disabled}
      >
        {icon}
      </ToggleButton>
    );
  const ring = activity === "recording";
  const levelStyle = ring ? ({ "--socle-level": Math.min(1, Math.max(0, level)).toFixed(2) } as CSSProperties) : undefined;
  const content = (
    <>
      <Tooltip content={label} placement={tooltipPlacement} {...(shortcut ? { shortcut } : {})} {...(disabledReason ? { description: disabledReason } : {})}>
        {button}
      </Tooltip>
      {disabledReason && (
        <span id={reasonId} hidden>
          {disabledReason}
        </span>
      )}
    </>
  );
  // L'anneau est porté par une enveloppe, du même arrondi que le bouton (D-881) : le déclencheur de l'info-bulle reste le bouton lui-même.
  return ring ? (
    <span className="socle-level-ring inline-flex rounded-md text-danger" style={levelStyle}>
      {content}
    </span>
  ) : (
    content
  );
}

/* Noms lus par le profileur de React, y compris en build minifiée (D-568). */
IconButton.displayName = "IconButton";
