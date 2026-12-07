import { jsx as _jsx, Fragment as _Fragment, jsxs as _jsxs } from "react/jsx-runtime";
/**
 * Texte coupé avec une ellipse, texte complet dans une info-bulle Socle (Tooltip.spec.md, « Contenu »).
 * La bulle s'affiche seulement si le texte est vraiment coupé (scrollWidth > clientWidth) :
 * - tout de suite quand l'élément qui le contient est mis en avant au clavier (`highlighted`) ;
 * - après 500 ms de survol à la souris (D-031), survol donné par `hovered` ou suivi sur le texte.
 * Sert aux éléments dont le focus est géré à part (option de liste, étiquette de recherche).
 */
import { useEffect, useMemo, useRef, useState } from "react";
import { Tooltip as RACTooltip, TooltipTriggerStateContext } from "react-aria-components/Tooltip";
import { TOOLTIP_CLASS, TOOLTIP_DELAY } from "../components/Tooltip/Tooltip";
import { TopLayer } from "./topLayer";
export function TruncatedText({ text, textClass = "min-w-0 truncate", highlighted = false, hovered }) {
    const ref = useRef(null);
    const [ownHover, setOwnHover] = useState(false);
    const [open, setOpen] = useState(false);
    const isHovered = hovered ?? ownHover;
    useEffect(() => {
        const el = ref.current;
        const cut = () => !!el && el.scrollWidth > el.clientWidth + 1;
        let timer;
        if (highlighted)
            timer = setTimeout(() => setOpen(cut()), 0);
        else if (isHovered)
            timer = setTimeout(() => setOpen(cut()), TOOLTIP_DELAY);
        else
            timer = setTimeout(() => setOpen(false), 0);
        return () => clearTimeout(timer);
    }, [highlighted, isHovered, text]);
    // Sans TooltipTrigger, React Aria attend un état dans son contexte : on le fournit.
    const state = useMemo(() => ({ isOpen: open, open: () => setOpen(true), close: () => setOpen(false), shouldSkipAnimation: false }), [open]);
    return (_jsxs(_Fragment, { children: [_jsx("span", { ref: ref, className: textClass, onPointerEnter: hovered === undefined ? (e) => e.pointerType === "mouse" && setOwnHover(true) : undefined, onPointerLeave: hovered === undefined ? () => setOwnHover(false) : undefined, children: text }), _jsx(TooltipTriggerStateContext.Provider, { value: state, children: _jsx(TopLayer, { anchor: ref, children: _jsx(RACTooltip, { triggerRef: ref, placement: "bottom", offset: 6, containerPadding: 8, className: TOOLTIP_CLASS, children: text }) }) })] }));
}
