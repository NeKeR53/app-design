import { jsx as _jsx, Fragment as _Fragment, jsxs as _jsxs } from "react/jsx-runtime";
/*
 * Sources citées par une réponse (D-411). Spec : SourceList.spec.md.
 * Une puce numérotée par source : numéro, titre coupé, détail (page) ; le passage cité en info-bulle.
 * Un clic ouvre la source ; la source montrée en ce moment est marquée.
 */
import { useId } from "react";
import { Button } from "react-aria-components/Button";
import { buttonReset, cx, focusRing } from "../../lib/cx";
import { useMessages } from "../../provider/SocleProvider";
import { Tooltip } from "../Tooltip/Tooltip";
/** Longueur au-delà de laquelle le passage de l'info-bulle est coupé. */
const EXCERPT_MAX = 200;
const CHIP = "inline-flex h-7 max-w-[min(100%,320px)] min-w-0 items-center gap-1.5 rounded-md border pr-2 pl-1 text-sm text-fg";
function cut(text) {
    const clean = text.replace(/\s+/g, " ").trim();
    return clean.length > EXCERPT_MAX ? `${clean.slice(0, EXCERPT_MAX - 1).trimEnd()}…` : clean;
}
/** Puces des sources citées, sous une réponse (D-411). */
export function SourceList({ sources, onOpen, currentId, label }) {
    const m = useMessages();
    const labelId = useId();
    if (sources.length === 0)
        return null;
    return (_jsxs("div", { className: "socle-box flex min-w-0 items-start gap-2 font-sans text-sm", "data-source-list": "", children: [_jsx("span", { id: labelId, className: "shrink-0 leading-7 text-fg-3", children: label ?? m.sourcesLabel }), _jsx("ul", { "aria-labelledby": labelId, className: "m-0 flex min-w-0 flex-1 list-none flex-wrap gap-1.5 p-0", children: sources.map((source, index) => {
                    const n = index + 1;
                    const current = currentId != null && source.id === currentId;
                    const body = (_jsxs(_Fragment, { children: [_jsx("span", { "aria-hidden": true, className: "inline-grid h-[18px] min-w-[18px] shrink-0 place-items-center rounded-sm bg-surface px-1 text-xs font-medium text-fg-2 tabular-nums", children: n }), _jsx("span", { className: "min-w-0 truncate", children: source.title }), source.detail && _jsx("span", { className: "shrink-0 text-fg-3 tabular-nums", children: source.detail })] }));
                    const name = m.sourceName(n, source.title, source.detail);
                    return (_jsx("li", { className: "flex max-w-full min-w-0", "data-source": n, children: onOpen ? (_jsx(Tooltip, { content: source.detail ? `${source.title} · ${source.detail}` : source.title, ...(source.excerpt ? { description: `« ${cut(source.excerpt)} »` } : {}), placement: "top", children: _jsx(Button, { "aria-label": name, ...(current ? { "aria-current": "true" } : {}), "data-current": current || undefined, onPress: () => onOpen(source, index), className: cx(buttonReset, CHIP, "cursor-default", current ? "border-line-strong bg-selected" : "border-line bg-surface-side data-hovered:bg-hover data-pressed:bg-selected", focusRing), children: body }) })) : (_jsxs("span", { className: cx(CHIP, "border-line bg-surface-side"), children: [_jsx("span", { className: "sr-only", children: name }), _jsx("span", { "aria-hidden": true, className: "contents", children: body })] })) }, source.id));
                }) })] }));
}
