/*
 * Poignée de déplacement : bouton-icône qu'on glisse à la souris, ou qu'on saisit au clavier. Spec : DragHandle.spec.md.
 * Décision : D-492. Socle ne déplace rien : l'app suit le pointeur et décide de la place ; la poignée porte l'apparence,
 * le clavier (saisir, déplacer, déposer, annuler) et les annonces.
 */
import { useId, useState, type KeyboardEvent, type PointerEvent } from "react";
import { useMessages } from "../../provider/SocleProvider";
import { buttonReset, cx, nativeFocusRing } from "../../lib/cx";
import { GripVertical } from "../../icons";

export type DragDirection = "up" | "down" | "left" | "right";

export interface DragHandleProps {
  /** Nom accessible, avec l'élément : « Déplacer PROJ-12 ». */
  label: string;
  /** L'app déplace l'élément à la souris : la poignée paraît saisie (`aria-pressed`). */
  isLifted?: boolean;
  /** Poignée inactive (enregistrement en cours) : ni glisser ni clavier. */
  isDisabled?: boolean;
  /** Début d'un glisser à la souris ou au doigt : l'app suit le pointeur (D-492). */
  onPointerDown?: (event: PointerEvent<HTMLButtonElement>) => void;
  /** Espace ou Entrée : l'élément est saisi. Le texte renvoyé est annoncé à la place de la consigne. */
  onLift?: () => string | void;
  /** Flèche, élément saisi : l'app déplace l'élément ou sa cible. Le texte renvoyé est annoncé (« Colonne En cours »). */
  onMove?: (direction: DragDirection) => string | void;
  /** Espace ou Entrée, élément saisi : l'app dépose l'élément. Le texte renvoyé est annoncé, sinon « Déposé. ». */
  onDrop?: () => string | void;
  /** Échap ou sortie du focus, élément saisi : l'app remet l'élément. Le texte renvoyé est annoncé, sinon « Déplacement annulé. ». */
  onCancel?: () => string | void;
}

const DIRECTIONS: Record<string, DragDirection> = { ArrowUp: "up", ArrowDown: "down", ArrowLeft: "left", ArrowRight: "right" };

/** Bouton-icône de 22 px, rayon 4 px, comme les actions d'une ligne (D-040, D-053, D-492). */
export function DragHandle({ label, isLifted = false, isDisabled = false, onPointerDown, onLift, onMove, onDrop, onCancel }: DragHandleProps) {
  const m = useMessages();
  const hintId = useId();
  const [held, setHeld] = useState(false);
  const [message, setMessage] = useState("");
  const lifted = held || isLifted;

  const end = (drop: boolean) => {
    setHeld(false);
    setMessage((drop ? onDrop?.() : onCancel?.()) || (drop ? m.dragDropped : m.dragCancelled));
  };

  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (!held) {
      if (e.key !== " " && e.key !== "Enter") return;
      e.preventDefault();
      setHeld(true);
      setMessage(onLift?.() || m.dragLifted);
      return;
    }
    const direction = DIRECTIONS[e.key];
    if (direction) {
      e.preventDefault();
      const said = onMove?.(direction);
      if (said) setMessage(said);
    } else if (e.key === " " || e.key === "Enter") {
      e.preventDefault();
      end(true);
    } else if (e.key === "Escape") {
      e.preventDefault();
      e.stopPropagation();
      end(false);
    }
  };

  return (
    <span className="inline-flex shrink-0">
      <button
        type="button"
        aria-label={label}
        aria-describedby={hintId}
        aria-pressed={lifted}
        data-drag-handle=""
        disabled={isDisabled}
        {...(onPointerDown ? { onPointerDown } : {})}
        onKeyDown={onKeyDown}
        // La saisie au clavier s'annule quand le focus quitte la poignée.
        onBlur={() => held && end(false)}
        className={cx(
          buttonReset,
          "inline-grid size-[22px] touch-none place-items-center rounded-sm text-fg-3 disabled:opacity-40",
          lifted ? "cursor-grabbing bg-selected text-fg" : "cursor-grab enabled:hover:bg-hover enabled:hover:text-fg",
          nativeFocusRing,
        )}
      >
        <GripVertical size={14} />
      </button>
      <span id={hintId} hidden>
        {m.dragHandleHint}
      </span>
      <span role="status" className="sr-only">
        {message}
      </span>
    </span>
  );
}

/* Noms lus par le profileur de React, y compris en build minifiée (D-568). */
DragHandle.displayName = "DragHandle";
