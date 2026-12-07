import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
/*
 * Bouton à action par défaut et menu des variantes. Spec : SplitButton.spec.md.
 * Validation : docs/validation/components/Nouveaux-P4-v1.html (SB1, option A ; D-365).
 * Composition : Button (action par défaut) et DropdownMenu (variantes), ouvert par un chevron accolé.
 */
import { useId, useState } from "react";
import { Button as RACButton } from "react-aria-components/Button";
import { useMessages } from "../../provider/SocleProvider";
import { buttonReset, cx, focusRing } from "../../lib/cx";
import { ChevronDown } from "../../icons";
import { Button, inactiveClass } from "../Button/Button";
import { DropdownMenu } from "../DropdownMenu/DropdownMenu";
import { Tooltip } from "../Tooltip/Tooltip";
const chevronBase = cx(buttonReset, "inline-grid min-h-(--target-min) min-w-(--target-min) shrink-0 cursor-default place-items-center rounded-e-md px-1.5", "border-s transition-colors duration-[var(--dur-fast)] ease-standard", "data-disabled:opacity-40", focusRing);
const chevronSizes = { md: "h-(--row-h)", sm: "h-(--btn-h-sm)" };
/** Fond et séparateur de 1 px : mêmes teintes que Button. En thème « outline », chaque partie a déjà son trait. */
const chevronRest = {
    primary: "bg-primary text-primary-fg border-[color-mix(in_srgb,var(--primary-fg)_30%,transparent)]",
    secondary: "socle-btn-secondary bg-field text-fg border-[color-mix(in_srgb,var(--fg)_15%,transparent)] [:root[data-button-secondary=outline]_&]:border-s-0",
};
const chevronInteractive = {
    primary: "data-hovered:bg-[color-mix(in_srgb,var(--primary)_82%,var(--primary-mix))] data-pressed:bg-[color-mix(in_srgb,var(--primary)_72%,var(--primary-mix))] data-pending:bg-primary",
    secondary: "data-hovered:bg-hover data-pressed:bg-selected data-pending:bg-field",
};
export function SplitButton({ children, variant = "secondary", size = "md", icon, onPress, items, isPending = false, isDisabled, disabledReason, type, form, }) {
    const m = useMessages();
    const reasonId = useId();
    const [open, setOpen] = useState(false);
    const inactive = Boolean(disabledReason);
    const name = m.splitMoreOptions(children);
    // En attente ou inactif : le menu ne s'ouvre ni au clic ni au clavier (↓, Entrée, Espace).
    const blocked = isPending || inactive;
    const chevron = (_jsx(RACButton, { "aria-label": name, className: cx(chevronBase, chevronSizes[size], chevronRest[variant], inactive ? inactiveClass : chevronInteractive[variant]), isPending: isPending, ...(isDisabled && !inactive ? { isDisabled } : {}), ...(inactive ? { "aria-disabled": true, "aria-describedby": reasonId } : { "aria-describedby": "" }), children: _jsx(ChevronDown, {}) }));
    return (_jsxs("span", { className: "inline-flex shrink-0 items-stretch [&>.socle-btn:first-child]:rounded-e-none", children: [_jsx(Button, { variant: variant, size: size, icon: icon, isPending: isPending, ...(onPress ? { onPress } : {}), ...(isDisabled ? { isDisabled } : {}), ...(disabledReason ? { disabledReason } : {}), ...(type ? { type } : {}), ...(form ? { form } : {}), children: children }), _jsx(DropdownMenu, { label: name, placement: "bottom end", isOpen: open && !blocked, onOpenChange: (next) => setOpen(next && !blocked), trigger: _jsx(Tooltip, { content: name, ...(disabledReason ? { description: disabledReason } : {}), children: chevron }), children: items.map((item) => (_jsx(DropdownMenu.Item, { ...item }, String(item.id ?? item.label)))) }), inactive && (_jsx("span", { id: reasonId, hidden: true, children: disabledReason }))] }));
}
