import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
/*
 * Adapté du starter Tailwind de React Aria (adobe/react-spectrum, starters/tailwind),
 * licence Apache 2.0. Spec : Tooltip.spec.md.
 */
import { cloneElement, isValidElement } from "react";
import { Tooltip as RACTooltip, TooltipTrigger } from "react-aria-components/Tooltip";
import { useMessages, useSocle } from "../../provider/SocleProvider";
import { ariaShortcut, formatShortcut } from "../../lib/shortcut";
import { TooltipTopLayer } from "../../lib/topLayer";
/** Délai d'apparition au premier survol (D-031). */
export const TOOLTIP_DELAY = 500;
/** Bulle sombre constante (D-030), rayon 8 px (D-040), sans flèche (D-033), fondu de 120 ms. */
export const TOOLTIP_CLASS = "max-w-[240px] rounded-md border border-tip-line bg-tip-bg px-2 py-[3px] font-sans text-sm leading-[1.4] text-tip-fg transition-opacity duration-[var(--dur-fast)] ease-standard data-entering:opacity-0 data-exiting:opacity-0";
export function Tooltip({ content, placement = "bottom", shortcut, description, children }) {
    const { isMac } = useSocle();
    const m = useMessages();
    // React Aria filtre aria-keyshortcuts : on le pose directement sur l'élément.
    const keys = shortcut ? ariaShortcut(shortcut, isMac) : null;
    // La référence posée par l'app sur l'élément (`buttonRef`, D-485) est gardée.
    const trigger = keys && isValidElement(children)
        ? cloneElement(children, {
            ref: (el) => {
                el?.setAttribute("aria-keyshortcuts", keys);
                const own = children.props.ref;
                if (typeof own === "function")
                    own(el);
                else if (own)
                    own.current = el;
            },
        })
        : children;
    return (_jsxs(TooltipTrigger, { delay: TOOLTIP_DELAY, closeDelay: 0, children: [trigger, _jsx(TooltipTopLayer, { children: _jsxs(RACTooltip, { placement: placement, offset: 6, containerPadding: 8, className: TOOLTIP_CLASS, children: [content, shortcut && _jsx("kbd", { className: "ml-2 font-sans text-tip-fg-2", children: formatShortcut(shortcut, isMac, m) }), description && _jsx("span", { className: "block text-tip-fg-2", children: description })] }) })] }));
}
