import { jsx as _jsx, Fragment as _Fragment, jsxs as _jsxs } from "react/jsx-runtime";
/*
 * Choix entre 2 et 7 options, appliqué tout de suite ; un seul choix (défaut) ou plusieurs (D-513). Spec : SegmentedControl.spec.md.
 * Validation : docs/validation/components/Nouveaux-P2-P3-v1.html (S1 et S2, options A).
 * Un choix : rôle `radiogroup` (React Aria RadioGroup), un arrêt de Tab, les flèches déplacent et choisissent.
 * Plusieurs : boutons bascule `aria-pressed` (React Aria ToggleButtonGroup), les flèches déplacent, Espace bascule.
 */
import { useEffect, useMemo, useRef, useState } from "react";
import { Radio, RadioGroup } from "react-aria-components/RadioGroup";
import { SelectionIndicator } from "react-aria-components/SelectionIndicator";
import { ToggleButton } from "react-aria-components/ToggleButton";
import { ToggleButtonGroup } from "react-aria-components/ToggleButtonGroup";
import { Tooltip as RACTooltip, TooltipTriggerStateContext } from "react-aria-components/Tooltip";
import { cx, focusRing } from "../../lib/cx";
import { TOOLTIP_CLASS, TOOLTIP_DELAY } from "../Tooltip/Tooltip";
import { TopLayer } from "../../lib/topLayer";
/** Fond `--field`, 2 px de marge, rayon 8 px ; hauteur `--row-h` (densité). */
const GROUP = "socle-box isolate inline-flex h-(--row-h) max-w-full items-stretch gap-0.5 rounded-md bg-field p-0.5 font-sans text-md data-disabled:opacity-40";
/** Segment : rayon 4 px (contrôle dans un contrôle, D-040) ; le fond du choix est dans INDICATOR. */
const SEGMENT = cx("relative inline-flex min-w-0 cursor-default items-center justify-center gap-1.5 rounded-sm px-2.5 text-fg-2 select-none", "[[data-density=desktop]_&]:px-2", "transition-colors duration-[var(--dur-fast)] ease-standard", "data-hovered:text-fg", "data-selected:font-medium data-selected:text-fg", "data-disabled:opacity-40 data-disabled:data-hovered:text-fg-2", focusRing);
/**
 * Carte du segment choisi : `--segment-selected` (plus claire que le rail, D-436) et `shadow-sm`. Elle glisse
 * vers le nouveau choix en `--dur-fast` (D-460). Derrière tous les libellés (`isolate` sur le groupe).
 * Taille en % et pas `inset-0` : une largeur `auto` ne s'anime pas. Mouvement réduit : aucune transition.
 */
const INDICATOR = "pointer-events-none absolute top-0 left-0 -z-1 h-full w-full rounded-sm bg-segment-selected shadow-sm transition-[translate,width] duration-[var(--dur-fast)] ease-standard motion-reduce:transition-none";
/** Info-bulle d'un segment à icône seule : après 500 ms de survol, ou tout de suite au focus clavier (D-031). */
function SegmentTip({ anchor, text, isHovered, isFocusVisible }) {
    const [hoverOpen, setHoverOpen] = useState(false);
    useEffect(() => {
        if (!isHovered) {
            setHoverOpen(false);
            return;
        }
        const t = setTimeout(() => setHoverOpen(true), TOOLTIP_DELAY);
        return () => clearTimeout(t);
    }, [isHovered]);
    const open = hoverOpen || isFocusVisible;
    const state = useMemo(() => ({ isOpen: open, open: () => { }, close: () => setHoverOpen(false), shouldSkipAnimation: false }), [open]);
    return (_jsx(TooltipTriggerStateContext.Provider, { value: state, children: _jsx(TopLayer, { anchor: anchor, children: _jsx(RACTooltip, { triggerRef: anchor, placement: "bottom", offset: 6, containerPadding: 8, className: TOOLTIP_CLASS, children: text }) }) }));
}
function Segment({ option }) {
    const ref = useRef(null);
    const iconOnly = Boolean(option.hideLabel && option.icon);
    return (_jsx(Radio, { ref: ref, value: option.value, ...(option.isDisabled ? { isDisabled: true } : {}), className: cx(SEGMENT, iconOnly && "px-1.5 [[data-density=desktop]_&]:px-1.5"), children: ({ isSelected, isHovered, isFocusVisible }) => (_jsxs(_Fragment, { children: [_jsx(SelectionIndicator, { isSelected: isSelected, className: INDICATOR }), option.icon && _jsx("span", { className: "inline-flex shrink-0", "aria-hidden": "true", children: option.icon }), _jsx("span", { className: iconOnly ? "sr-only" : "min-w-0 truncate", children: option.label }), _jsx(Meta, { value: option.meta }), iconOnly && _jsx(SegmentTip, { anchor: ref, text: option.label, isHovered: isHovered, isFocusVisible: isFocusVisible })] })) }));
}
/** Compteur d'une option : `--fg-3`, chiffres de largeur égale (D-513). */
function Meta({ value }) {
    if (value === undefined || value === "")
        return null;
    return _jsx("span", { className: "shrink-0 text-sm text-fg-3 tabular-nums", children: value });
}
/** Segment d'un choix multiple : chaque segment choisi porte sa carte (D-513). */
function ToggleSegment({ option }) {
    const ref = useRef(null);
    const iconOnly = Boolean(option.hideLabel && option.icon);
    return (_jsx(ToggleButton, { ref: ref, id: option.value, ...(option.isDisabled ? { isDisabled: true } : {}), className: cx(SEGMENT, "border-0 bg-transparent font-sans text-md", iconOnly && "px-1.5 [[data-density=desktop]_&]:px-1.5", "data-selected:bg-segment-selected data-selected:shadow-sm"), children: ({ isHovered, isFocusVisible }) => (_jsxs(_Fragment, { children: [option.icon && _jsx("span", { className: "inline-flex shrink-0", "aria-hidden": "true", children: option.icon }), _jsx("span", { className: iconOnly ? "sr-only" : "min-w-0 truncate", children: option.label }), _jsx(Meta, { value: option.meta }), iconOnly && _jsx(SegmentTip, { anchor: ref, text: option.label, isHovered: isHovered, isFocusVisible: isFocusVisible })] })) }));
}
export function SegmentedControl(props) {
    const { label, options, isDisabled } = props;
    if (props.selectionMode === "multiple") {
        const { values, defaultValues, onValuesChange } = props;
        return (_jsx(ToggleButtonGroup, { "aria-label": label, selectionMode: "multiple", orientation: "horizontal", className: GROUP, ...(values !== undefined ? { selectedKeys: new Set(values) } : { defaultSelectedKeys: new Set(defaultValues ?? []) }), ...(onValuesChange ? { onSelectionChange: (keys) => onValuesChange(new Set([...keys].map(String))) } : {}), ...(isDisabled ? { isDisabled } : {}), children: options.map((o) => (_jsx(ToggleSegment, { option: o }, o.value))) }));
    }
    const { value, defaultValue, onChange, name } = props;
    const first = options.find((o) => !o.isDisabled)?.value;
    return (_jsx(RadioGroup, { "aria-label": label, orientation: "horizontal", className: GROUP, ...(value !== undefined ? { value } : { defaultValue: defaultValue ?? first ?? null }), ...(onChange ? { onChange } : {}), ...(isDisabled ? { isDisabled } : {}), ...(name ? { name } : {}), children: options.map((o) => (_jsx(Segment, { option: o }, o.value))) }));
}
