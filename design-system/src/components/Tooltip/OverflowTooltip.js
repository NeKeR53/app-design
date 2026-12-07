import { jsx as _jsx, Fragment as _Fragment, jsxs as _jsxs } from "react/jsx-runtime";
/**
 * Info-bulles Socle pour des éléments qui ne sont pas des boutons (usage interne) :
 * - OverflowTooltip : texte coupé avec une ellipse, texte complet dans la bulle,
 *   seulement s'il est vraiment coupé (Tooltip.spec.md, « Contenu ») ;
 * - HintTooltip : petite icône d'état non focusable (indicateur de sidebar, D-055).
 * La bulle s'ouvre au survol après 500 ms (D-031), ou tout de suite au focus clavier
 * de l'élément qui la contient (onglet, ligne, bouton).
 */
import { useEffect, useMemo, useRef, useState } from "react";
import { Tooltip as RACTooltip, TooltipTriggerStateContext } from "react-aria-components/Tooltip";
import { TOOLTIP_CLASS, TOOLTIP_DELAY } from "./Tooltip";
import { TopLayer } from "../../lib/topLayer";
const HOST = '[role="tab"],[role="row"],[role="columnheader"],[role="gridcell"],[role="menuitem"],[role="menuitemradio"],button,a';
function useHoverTooltip(ref, onlyIfCut, rowRef) {
    const [open, setOpen] = useState(false);
    useEffect(() => {
        const el = ref.current;
        if (!el)
            return;
        const host = onlyIfCut ? (el.closest(HOST) ?? el) : el;
        // Bulle à côté : ancrée à la ligne entière (et non à sa cellule), pour s'ouvrir hors de la liste.
        if (rowRef)
            rowRef.current = host.closest('[role="row"]') ?? host;
        let timer;
        const allowed = () => !onlyIfCut || el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1;
        const show = (now) => {
            clearTimeout(timer);
            if (!allowed())
                return;
            if (now)
                setOpen(true);
            else
                timer = setTimeout(() => setOpen(true), TOOLTIP_DELAY);
        };
        const hide = () => {
            clearTimeout(timer);
            setOpen(false);
        };
        const enter = (e) => e.pointerType === "mouse" && show(false);
        const focus = () => host.matches(":focus-visible") && show(true);
        const esc = (e) => e.key === "Escape" && hide();
        host.addEventListener("pointerenter", enter);
        host.addEventListener("pointerleave", hide);
        host.addEventListener("pointerdown", hide);
        host.addEventListener("focus", focus);
        host.addEventListener("blur", hide);
        window.addEventListener("keydown", esc);
        return () => {
            clearTimeout(timer);
            host.removeEventListener("pointerenter", enter);
            host.removeEventListener("pointerleave", hide);
            host.removeEventListener("pointerdown", hide);
            host.removeEventListener("focus", focus);
            host.removeEventListener("blur", hide);
            window.removeEventListener("keydown", esc);
        };
    }, [ref, onlyIfCut, rowRef]);
    return [open, setOpen];
}
function Bubble({ anchor, open, setOpen, text, placement = "bottom" }) {
    // Sans TooltipTrigger, React Aria attend quand même un état dans son contexte : on le fournit.
    const state = useMemo(() => ({ isOpen: open, open: () => setOpen(true), close: () => setOpen(false), shouldSkipAnimation: false }), [open, setOpen]);
    return (_jsx(TooltipTriggerStateContext.Provider, { value: state, children: _jsx(TopLayer, { anchor: anchor, children: _jsx(RACTooltip, { triggerRef: anchor, placement: placement, offset: 6, containerPadding: 8, className: TOOLTIP_CLASS, children: text }) }) }));
}
/**
 * `beside` : la bulle s'ouvre à droite de la ligne qui contient le texte, et non sous le texte.
 * Pour une liste serrée (sidebar, D-395), où une bulle dessous couvrirait la ligne suivante.
 */
export function OverflowTooltip({ text, textClass, children, beside = false }) {
    const ref = useRef(null);
    const rowRef = useRef(null);
    const [open, setOpen] = useHoverTooltip(ref, true, beside ? rowRef : undefined);
    return (_jsxs(_Fragment, { children: [_jsx("span", { ref: ref, className: textClass ?? "min-w-0 truncate", children: children ?? text }), _jsx(Bubble, { anchor: beside ? rowRef : ref, open: open, setOpen: setOpen, text: text, placement: beside ? "end" : "bottom" })] }));
}
export function HintTooltip({ label, frameClass, children }) {
    const ref = useRef(null);
    const [open, setOpen] = useHoverTooltip(ref, false);
    return (_jsxs(_Fragment, { children: [_jsx("span", { ref: ref, role: "img", "aria-label": label, className: frameClass, children: children }), _jsx(Bubble, { anchor: ref, open: open, setOpen: setOpen, text: label })] }));
}
