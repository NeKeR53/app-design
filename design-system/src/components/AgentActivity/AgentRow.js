import { jsx as _jsx, Fragment as _Fragment, jsxs as _jsxs } from "react/jsx-runtime";
/*
 * Ligne d'agent repliable, interne : délégation (AgentActivity kind="delegate"), message entre agents (AgentMessage),
 * en-tête d'échange (ActivityGroup exchange) et compte rendu (AgentReport). Décisions : D-444 à D-447.
 * Même ligne que les outils (28 px, `--fs-sm` en `--fg-2`, icône de 15 px), robot neutre (pas d'accent, D-001),
 * chevron juste après le texte, sans roue (D-391). Dépliée : un panneau à cadre `--line`, sans fond, aligné sur le texte : les boutons secondaires et le champ y gardent leur fond `--field` (D-449).
 */
import { useId, useState } from "react";
import { Button } from "react-aria-components/Button";
import { Bot, ChevronDown } from "../../icons";
import { buttonReset, cx, focusRing } from "../../lib/cx";
/** Ligne : 28 px de haut au moins, texte `--fs-sm` en `--fg-2`, icône de 15 px (comme une ligne d'outil). */
export const agentLine = "flex min-h-7 min-w-0 items-center gap-2 py-0.5 text-sm text-fg-2";
/** Nom d'agent mis en avant : graisse moyenne, `--fg`. */
export const agentName = "font-semibold text-fg";
export function AgentRow({ label, title, meta, children, open: controlled, onOpenChange, defaultOpen = false, end, bare = false, buttonRef, data }) {
    const panel = useId();
    const [own, setOwn] = useState(defaultOpen);
    const open = controlled ?? own;
    const setOpen = (v) => {
        if (controlled === undefined)
            setOwn(v);
        onOpenChange?.(v);
    };
    const openable = children !== undefined && children !== null && children !== false;
    const content = (_jsxs(_Fragment, { children: [_jsx(Bot, { size: 15 }), _jsx("span", { className: "min-w-0 truncate", title: title, children: label }), meta && _jsx("span", { className: "shrink-0 text-fg-3 tabular-nums", children: meta }), openable && _jsx(ChevronDown, { size: 12, className: cx("shrink-0 text-fg-3", !open && "-rotate-90") })] }));
    return (_jsxs("div", { ...data, className: "relative min-w-0 font-sans", children: [_jsxs("div", { className: "flex min-w-0 items-center gap-2", children: [openable ? (_jsx(Button, { ref: buttonRef, "aria-expanded": open, ...(open ? { "aria-controls": panel } : {}), onPress: () => setOpen(!open), className: cx(buttonReset, agentLine, "-mx-0.5 max-w-full cursor-default rounded-sm px-0.5 text-start data-hovered:text-fg", focusRing), children: content })) : (_jsx("div", { className: agentLine, children: content })), end && _jsx("div", { className: "ms-auto flex shrink-0 items-center", children: end })] }), openable && open && (_jsx("div", { id: panel, className: cx("ms-[23px] mt-1 mb-3 flex min-w-0 flex-col gap-2 text-sm text-fg", !bare && "socle-box rounded-md border border-line px-3 py-2.5"), children: children }))] }));
}
/** Note sous le texte d'un panneau : état de remise, accusé, explication d'une action ; `--fs-sm` en `--fg-2`. */
export function AgentNote({ children, icon, id }) {
    return (_jsxs("p", { id: id, className: "m-0 flex items-center gap-1.5 text-sm text-fg-2", children: [icon, _jsx("span", { className: "min-w-0", children: children })] }));
}
