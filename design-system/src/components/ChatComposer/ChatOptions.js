import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Button } from "react-aria-components/Button";
import { buttonReset, cx, focusRing } from "../../lib/cx";
/** Sous le cadre de ChatComposer : 4 px au-dessus, 4 px entre les contrôles, une seule ligne. */
export function ChatOptions({ start, children, label }) {
    return (_jsxs("div", { role: "group", "aria-label": label, className: "socle-box mt-1 flex min-w-0 flex-nowrap items-center gap-1 font-sans text-sm text-fg", children: [start && _jsx("div", { className: "flex min-w-0 items-center gap-1 truncate text-fg-2", children: start }), _jsx("span", { className: "min-w-0 flex-1" }), _jsx("div", { className: "flex shrink-0 items-center gap-1", children: children })] }));
}
/**
 * Bouton texte de la rangée : sans cadre, hauteur `--btn-h-sm`, fond `--hover` au survol et quand son menu est ouvert.
 * Il sert de déclencheur à `DropdownMenu` et à `Popover`.
 */
export function ChatOptionButton({ label, value, icon, onPress, isDisabled = false, "aria-label": ariaLabel }) {
    return (_jsxs(Button, { ...(ariaLabel ? { "aria-label": ariaLabel } : {}), ...(onPress ? { onPress } : {}), isDisabled: isDisabled, className: cx(buttonReset, "inline-flex h-(--btn-h-sm) max-w-60 min-w-0 shrink-0 cursor-default items-center gap-1.5 rounded-md px-2 font-sans text-sm whitespace-nowrap text-fg", "transition-colors duration-[var(--dur-fast)] ease-standard", "data-hovered:bg-hover not-aria-expanded:data-pressed:bg-selected aria-expanded:bg-hover data-disabled:opacity-40 data-disabled:data-hovered:bg-transparent", focusRing), children: [icon && _jsx("span", { className: "inline-grid size-(--icon) shrink-0 place-items-center text-fg-2", children: icon }), _jsx("span", { className: "min-w-0 truncate", children: label }), value && " ", value && _jsx("span", { className: "min-w-0 truncate text-fg-3", children: value })] }));
}
