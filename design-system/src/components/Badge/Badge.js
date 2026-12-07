import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
/*
 * Statut : point et libellé (Badge), ou point seul nommé (BadgeDot).
 * Spec : Badge.spec.md. Décisions : D-160, D-161, D-162, D-496, D-497.
 */
import { createContext, useContext } from "react";
import { Focusable } from "react-aria-components/Focusable";
import { cx } from "../../lib/cx";
import { Tooltip } from "../Tooltip/Tooltip";
const TONE = {
    neutral: "bg-fg-3",
    pending: "border-[1.5px] border-solid border-fg-3 bg-transparent",
    info: "bg-info",
    success: "bg-success",
    warning: "bg-warning",
    danger: "bg-danger",
    running: "bg-running",
};
/** Point de 7 px, décoratif. En couleurs forcées, sa forme dit le ton (D-497). Usage interne. */
export function Dot({ tone }) {
    return _jsx("i", { "aria-hidden": true, "data-tone": tone, className: cx("socle-dot box-border inline-block size-[7px] shrink-0 rounded-full", TONE[tone]) });
}
/** Statut : point coloré et libellé, sans fond (D-160), ou à pastille teintée (D-468). */
export function Badge({ children, tone = "neutral" }) {
    return (_jsxs("span", { "data-tone": tone, className: "socle-badge inline-flex max-w-full min-w-0 shrink-0 items-center gap-1.5 font-sans text-xs whitespace-nowrap text-fg-2", children: [_jsx(Dot, { tone: tone }), _jsx("span", { className: "min-w-0 truncate", children: children })] }));
}
/**
 * Vrai dans une grille (Table) : un seul arrêt de tabulation pour toute la grille, les flèches
 * se déplacent de case en case. Usage interne.
 */
export const InGridContext = createContext(false);
/** Point de statut seul, quand le libellé ne tient pas. Nommé, avec info-bulle au survol et au focus (D-162). */
export function BadgeDot({ label, tone = "neutral" }) {
    // Dans une grille, le point sort de l'ordre de tabulation : les flèches l'atteignent avec sa
    // case, qui lui passe le focus, et l'info-bulle s'ouvre. Son nom reste celui de l'image.
    const inGrid = useContext(InGridContext);
    return (_jsx(Tooltip, { content: label, placement: "top", children: _jsx(Focusable, { children: _jsx("span", { role: "img", "aria-label": label, tabIndex: inGrid ? -1 : 0, className: cx("inline-grid size-6 shrink-0 cursor-default place-items-center rounded-sm align-middle outline-none", "focus-visible:outline-1 focus-visible:outline-solid outline-focus focus-visible:-outline-offset-1"), children: _jsx(Dot, { tone: tone }) }) }) }));
}
