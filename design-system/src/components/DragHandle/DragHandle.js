import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
/*
 * Poignée de déplacement : bouton-icône qu'on glisse à la souris, ou qu'on saisit au clavier. Spec : DragHandle.spec.md.
 * Décision : D-492. Socle ne déplace rien : l'app suit le pointeur et décide de la place ; la poignée porte l'apparence,
 * le clavier (saisir, déplacer, déposer, annuler) et les annonces.
 */
import { useId, useState } from "react";
import { useMessages } from "../../provider/SocleProvider";
import { buttonReset, cx, nativeFocusRing } from "../../lib/cx";
import { GripVertical } from "../../icons";
const DIRECTIONS = { ArrowUp: "up", ArrowDown: "down", ArrowLeft: "left", ArrowRight: "right" };
/** Bouton-icône de 22 px, rayon 4 px, comme les actions d'une ligne (D-040, D-053, D-492). */
export function DragHandle({ label, isLifted = false, isDisabled = false, onPointerDown, onLift, onMove, onDrop, onCancel }) {
    const m = useMessages();
    const hintId = useId();
    const [held, setHeld] = useState(false);
    const [message, setMessage] = useState("");
    const lifted = held || isLifted;
    const end = (drop) => {
        setHeld(false);
        setMessage((drop ? onDrop?.() : onCancel?.()) || (drop ? m.dragDropped : m.dragCancelled));
    };
    const onKeyDown = (e) => {
        if (!held) {
            if (e.key !== " " && e.key !== "Enter")
                return;
            e.preventDefault();
            setHeld(true);
            setMessage(onLift?.() || m.dragLifted);
            return;
        }
        const direction = DIRECTIONS[e.key];
        if (direction) {
            e.preventDefault();
            const said = onMove?.(direction);
            if (said)
                setMessage(said);
        }
        else if (e.key === " " || e.key === "Enter") {
            e.preventDefault();
            end(true);
        }
        else if (e.key === "Escape") {
            e.preventDefault();
            e.stopPropagation();
            end(false);
        }
    };
    return (_jsxs("span", { className: "inline-flex shrink-0", children: [_jsx("button", { type: "button", "aria-label": label, "aria-describedby": hintId, "aria-pressed": lifted, "data-drag-handle": "", disabled: isDisabled, ...(onPointerDown ? { onPointerDown } : {}), onKeyDown: onKeyDown, 
                // La saisie au clavier s'annule quand le focus quitte la poignée.
                onBlur: () => held && end(false), className: cx(buttonReset, "inline-grid size-[22px] touch-none place-items-center rounded-sm text-fg-3 disabled:opacity-40", lifted ? "cursor-grabbing bg-selected text-fg" : "cursor-grab enabled:hover:bg-hover enabled:hover:text-fg", nativeFocusRing), children: _jsx(GripVertical, { size: 14 }) }), _jsx("span", { id: hintId, hidden: true, children: m.dragHandleHint }), _jsx("span", { role: "status", className: "sr-only", children: message })] }));
}
