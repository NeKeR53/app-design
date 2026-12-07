import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
/*
 * Curseur pour un réglage approximatif. Spec : Slider.spec.md.
 * Validation : docs/validation/components/Nouveaux-P4-v1.html (SL1, option A ; D-366).
 * Moteur : Slider de React Aria (rôle `slider`, flèches, Origine / Fin, glisser).
 */
import { useContext, useId, useLayoutEffect, useRef } from "react";
import { Label, Slider as RACSlider, SliderFill, SliderOutput, SliderStateContext, SliderThumb, SliderTrack } from "react-aria-components/Slider";
import { I18nProvider } from "react-aria-components/I18nProvider";
import { useMessages } from "../../provider/SocleProvider";
import { cx, focusRing } from "../../lib/cx";
import { defined, fieldRoot } from "../Field/Field";
const thumbClass = cx("top-1/2 size-4 cursor-default rounded-full border-2 border-primary bg-surface", "transition-[outline-color] duration-[var(--dur-fast)] ease-standard", focusRing, "data-dragging:bg-field");
/**
 * Page haut / bas : dix pas (React Aria prend un dixième de l'étendue).
 * La touche est prise avant la poignée ; `onChangeEnd` est appelé comme pour une flèche.
 */
function LargeStep({ index, step, children }) {
    const state = useContext(SliderStateContext);
    const onKeyDownCapture = (e) => {
        if (!state || state.isDisabled || (e.key !== "PageUp" && e.key !== "PageDown"))
            return;
        e.preventDefault();
        e.stopPropagation();
        state.setThumbDragging(index, true);
        if (e.key === "PageUp")
            state.incrementThumb(index, 10 * step);
        else
            state.decrementThumb(index, 10 * step);
        state.setThumbDragging(index, false);
    };
    return (_jsx("div", { className: "contents", onKeyDownCapture: onKeyDownCapture, children: children }));
}
export function Slider({ label, hideLabel, description, value, defaultValue, onChange, onChangeEnd, minValue = 0, maxValue = 100, step = 1, formatOptions, formatValue, showSteps = false, isDisabled, width = "md", name, }) {
    const m = useMessages();
    const descId = useId();
    const range = Array.isArray(value ?? defaultValue);
    const thumbs = range ? [m.sliderMinimum, m.sliderMaximum] : [undefined];
    // React Aria passe un nombre ou un tableau selon la valeur reçue : on rend le même type.
    const cast = (v) => (Array.isArray(v) ? [v[0], v[1]] : v);
    const root = useRef(null);
    const stepCount = Math.round((maxValue - minValue) / step);
    const marks = showSteps && stepCount > 0 && stepCount <= 20 ? Array.from({ length: stepCount + 1 }, (_, i) => i / stepCount) : [];
    // React Aria lit le nombre formaté : avec `formatValue`, le texte lu (`aria-valuetext`) suit le texte affiché.
    const syncValueText = () => {
        if (!formatValue)
            return;
        root.current?.querySelectorAll('input[type="range"]').forEach((input) => {
            input.setAttribute("aria-valuetext", formatValue(Number(input.value)));
        });
    };
    useLayoutEffect(syncValueText);
    return (_jsx(I18nProvider, { locale: m.locale, children: _jsxs(RACSlider, { ...defined({
                value: value,
                defaultValue: (defaultValue ?? (value === undefined ? minValue : undefined)),
                // Sans valeur pilotée par l'app, React Aria redessine seul : on remet le texte lu après chaque changement.
                onChange: onChange || formatValue
                    ? (v) => {
                        onChange?.(cast(v));
                        if (formatValue)
                            requestAnimationFrame(syncValueText);
                    }
                    : undefined,
                onChangeEnd: onChangeEnd ? (v) => onChangeEnd(cast(v)) : undefined,
                formatOptions,
                isDisabled,
            }), minValue: minValue, maxValue: maxValue, step: step, className: fieldRoot(width), ref: root, children: [_jsxs("div", { className: "flex items-baseline justify-between gap-3", children: [_jsx(Label, { className: cx("min-w-0 truncate text-sm font-medium text-fg", hideLabel && "sr-only"), children: label }), _jsx(SliderOutput, { className: "ml-auto shrink-0 text-sm text-fg-2 tabular-nums", children: formatValue ? ({ state }) => state.values.map((v) => formatValue(v)).join(" – ") : undefined })] }), _jsxs(SliderTrack, { "data-part": "track", className: "relative h-4 w-full", children: [_jsx("div", { className: "absolute inset-x-0 top-1/2 h-1 -translate-y-1/2 rounded-full bg-field", children: _jsx(SliderFill, { "data-part": "fill", className: "rounded-full bg-primary" }) }), marks.map((at) => (_jsx("span", { "aria-hidden": "true", "data-part": "step", className: "pointer-events-none absolute top-1/2 size-1 -translate-x-1/2 -translate-y-1/2 rounded-full bg-line-strong", style: { left: `${at * 100}%` } }, at))), thumbs.map((thumbLabel, i) => (_jsx(LargeStep, { index: i, step: step, children: _jsx(SliderThumb, { index: i, "data-part": "thumb", className: thumbClass, ...defined({ "aria-label": thumbLabel, "aria-describedby": description ? descId : undefined, name }) }) }, i)))] }), description && (_jsx("span", { id: descId, className: "text-sm text-fg-3", children: description }))] }) }));
}
