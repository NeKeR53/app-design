import { jsx as _jsx, Fragment as _Fragment, jsxs as _jsxs } from "react/jsx-runtime";
/*
 * Choix d'une couleur dans un nuancier prédéfini. Spec : ColorPicker.spec.md.
 * Validation : docs/validation/components/Nouveaux-P4-v1.html (CP1, option A ; D-367).
 * Moteur : ColorSwatchPicker, ColorSwatch et ColorField de React Aria. Valeurs en hexadécimal (« #2a78d6 »).
 */
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { ColorSwatch } from "react-aria-components/ColorSwatch";
import { ColorSwatchPicker, ColorSwatchPickerItem } from "react-aria-components/ColorSwatchPicker";
import { ColorField, Input, Label } from "react-aria-components/ColorField";
import { ListBoxContext } from "react-aria-components/ListBox";
import { Tooltip as RACTooltip, TooltipTriggerStateContext } from "react-aria-components/Tooltip";
import { I18nProvider } from "react-aria-components/I18nProvider";
import { useMessages } from "../../provider/SocleProvider";
import { contrast, parseHex } from "../../lib/color";
import { cx } from "../../lib/cx";
import { fieldBox, fieldRoot } from "../Field/Field";
import { TOOLTIP_CLASS, TOOLTIP_DELAY } from "../Tooltip/Tooltip";
import { TopLayer } from "../../lib/topLayer";
/** Couleurs des graphiques, thème clair (`--chart-1` à `--chart-8`, base.css) : la palette par défaut. */
const CHART_COLORS = [
    ["#2a78d6", "blue"],
    ["#eb6834", "orange"],
    ["#1baf7a", "green"],
    ["#eda100", "yellow"],
    ["#e87ba4", "pink"],
    ["#008300", "darkGreen"],
    ["#6250d6", "violet"],
    ["#e34948", "red"],
];
export function defaultColors(m) {
    return CHART_COLORS.map(([value, key]) => ({ value, name: m.colorName(key) }));
}
/** Hexadécimal minuscule à 6 chiffres, ou null si la valeur n'en est pas un. */
function normalize(hex) {
    const rgb = hex ? parseHex(hex) : null;
    return rgb ? "#" + rgb.map((c) => c.toString(16).padStart(2, "0")).join("") : null;
}
/** Contraste insuffisant (< 4,5:1), ou null s'il suffit ou ne se calcule pas. */
function lowContrast(color, text) {
    const a = color ? parseHex(color) : null;
    const b = text ? parseHex(text) : null;
    if (!a || !b)
        return null;
    const r = contrast(a, b);
    return r < 4.5 ? r : null;
}
/** Info-bulle d'une pastille : après 500 ms de survol, ou tout de suite au focus clavier (D-031). */
function SwatchTip({ anchor, text, isHovered, isFocusVisible }) {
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
/**
 * Pastille de 24 px, rayon 4 px, trait intérieur léger (une couleur claire reste visible).
 * Choisie : anneau `--fg` de 2 px, décalé de 2 px. Focus clavier : anneau `--focus` au-delà.
 */
const swatchItemClass = cx("relative size-6 cursor-default rounded-sm outline-none", "data-selected:shadow-[0_0_0_2px_var(--surface),0_0_0_4px_var(--fg)]", "outline-focus data-focus-visible:outline-1 data-focus-visible:outline-solid data-focus-visible:outline-offset-[6px]", "data-disabled:opacity-40");
function Swatch({ option, isDisabled }) {
    const ref = useRef(null);
    return (_jsx(ColorSwatchPickerItem, { ref: ref, color: option.value, "aria-label": option.name, className: swatchItemClass, ...(isDisabled ? { isDisabled } : {}), children: ({ isHovered, isFocusVisible }) => (_jsxs(_Fragment, { children: [_jsx(ColorSwatch, { colorName: option.name, className: "size-full rounded-sm shadow-[inset_0_0_0_1px_rgb(0_0_0/0.12)]" }), _jsx(SwatchTip, { anchor: ref, text: option.name, isHovered: isHovered, isFocusVisible: isFocusVisible })] })) }));
}
/** Couleur transparente : aucune pastille choisie. */
const NONE = "#00000000";
export function ColorPicker({ label, hideLabel, description, colors, value, defaultValue, onChange, allowsCustom = false, contrastWith, isDisabled, width, }) {
    const m = useMessages();
    const labelId = useId();
    const descId = useId();
    const warnId = useId();
    const palette = colors ?? defaultColors(m);
    const [own, setOwn] = useState(() => normalize(defaultValue));
    const current = value !== undefined ? normalize(value) : own;
    const set = (hex) => {
        if (!hex || hex === current)
            return;
        if (value === undefined)
            setOwn(hex);
        onChange?.(hex);
    };
    const ratio = lowContrast(current, contrastWith);
    const describedBy = [description && descId, ratio !== null && warnId].filter(Boolean).join(" ") || undefined;
    return (_jsx(I18nProvider, { locale: m.locale, children: _jsxs("div", { role: "group", "aria-labelledby": labelId, className: cx(fieldRoot(width), "gap-1.5"), ...(isDisabled ? { "data-disabled": true } : {}), children: [_jsx("span", { id: labelId, className: cx("w-fit text-sm font-medium text-fg", hideLabel && "sr-only"), children: label }), _jsx(ListBoxContext.Provider, { value: { selectionBehavior: "replace" }, children: _jsx(ColorSwatchPicker, { "aria-labelledby": labelId, ...(describedBy ? { "aria-describedby": describedBy } : {}), value: current ?? NONE, onChange: (c) => set(normalize(c.toString("hex"))), className: "flex flex-wrap gap-2 p-1", children: palette.map((option) => (_jsx(Swatch, { option: option, isDisabled: isDisabled }, option.value))) }) }), allowsCustom && (_jsxs(ColorField, { value: current, onChange: (c) => set(c ? normalize(c.toString("hex")) : null), ...(describedBy ? { "aria-describedby": describedBy } : {}), ...(isDisabled ? { isDisabled } : {}), className: "flex w-40 flex-col gap-1", children: [_jsx(Label, { className: "w-fit text-sm text-fg-2", children: m.colorHex }), _jsx(Input, { className: cx(fieldBox(), "h-(--row-h) px-2.5 font-mono tabular-nums placeholder:text-fg-3"), placeholder: "#2a78d6" })] })), description && (_jsx("span", { id: descId, className: "text-sm text-fg-3", children: description })), _jsx("span", { id: warnId, "aria-live": "polite", className: "text-sm text-warning empty:hidden", children: ratio !== null ? m.colorLowContrast(ratio.toLocaleString(m.locale, { maximumFractionDigits: 1 })) : "" })] }) }));
}
