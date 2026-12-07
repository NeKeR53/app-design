import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
/*
 * Champ nombre. Spec : NumberField.spec.md.
 * Validation : docs/validation/components/Nouveaux-P1-v1.html (N1 à N3, options A).
 * Moteur : NumberField de React Aria (format de la langue, rôle, flèches ↑ ↓, Origine / Fin).
 * D-480 : focus, sortie et clavier pilotés par l'app.
 */
import { useContext, useLayoutEffect, useRef } from "react";
import { Button, Group, Input, NumberField as RACNumberField, NumberFieldStateContext, } from "react-aria-components/NumberField";
import { FieldError } from "react-aria-components/FieldError";
import { I18nProvider } from "react-aria-components/I18nProvider";
import { Text } from "react-aria-components/Text";
import { useMessages } from "../../provider/SocleProvider";
import { buttonReset, cx } from "../../lib/cx";
import { ChevronDown, ChevronUp } from "../../icons";
import { FieldLabel, ReadOnlyLock, defined, errorText, fieldBox, fieldRoot, fieldFocusBorder } from "../Field/Field";
const focusWithin = cx("outline-none", fieldFocusBorder("data-focus-within"));
const stepButton = cx(buttonReset, "grid min-h-0 flex-1 cursor-default place-items-center text-fg-2", "data-hovered:bg-hover data-hovered:text-fg data-pressed:bg-selected data-disabled:opacity-40 data-disabled:data-hovered:bg-transparent");
/** Nombre lisible dans la langue, pour les messages d'erreur. */
function fmt(n, locale, options) {
    return new Intl.NumberFormat(locale, options).format(n);
}
/** Message sous le champ : hors bornes, hors pas, ou message de Field (D-132). */
function numberError(v, m, { minValue, maxValue, step, formatOptions, label, requiredMessage }) {
    const d = v.validationDetails;
    const f = (n) => fmt(n, m.locale, formatOptions);
    if (d?.rangeUnderflow || d?.rangeOverflow) {
        if (minValue !== undefined && maxValue !== undefined)
            return m.numberRange(f(minValue), f(maxValue));
        if (minValue !== undefined)
            return m.numberMin(f(minValue));
        if (maxValue !== undefined)
            return m.numberMax(f(maxValue));
    }
    if (d?.stepMismatch && step !== undefined)
        return m.numberStep(fmt(step, m.locale));
    return errorText(v, m, "text", label, requiredMessage);
}
/**
 * Pas de dix (Maj + ↑ ↓, Page haut / bas) : React Aria ne fait qu'un pas.
 * La touche est prise avant le champ, la valeur est bornée au minimum et au maximum (D-356, option A).
 */
function useLargeStep(step, minValue, maxValue, formatOptions) {
    const state = useContext(NumberFieldStateContext);
    const m = useMessages();
    return (e) => {
        if (!state)
            return;
        const up = (e.key === "ArrowUp" && e.shiftKey) || e.key === "PageUp";
        const down = (e.key === "ArrowDown" && e.shiftKey) || e.key === "PageDown";
        if (!up && !down)
            return;
        const target = e.target;
        if (target.readOnly || target.disabled)
            return;
        e.preventDefault();
        e.stopPropagation();
        const unit = formatOptions?.style === "percent" && step === 1 ? 0.01 : step;
        const current = state.numberValue;
        let next = Number.isNaN(current) ? (up ? (minValue ?? 0) : (maxValue ?? 0)) : current + (up ? 10 : -10) * unit;
        if (minValue !== undefined)
            next = Math.max(minValue, next);
        if (maxValue !== undefined)
            next = Math.min(maxValue, next);
        next = Number(next.toFixed(10));
        state.setNumberValue(next);
        state.setInputValue(fmt(next, m.locale, formatOptions));
        state.commitValidation();
    };
}
/**
 * Touche pour l'app, comme dans TextInput : sans `continuePropagation`, elle ne remonte pas (D-480).
 * Posée sur l'élément saisi, elle passe après les touches du champ : Entrée a déjà relu la saisie.
 */
function withPropagation(handler) {
    return (e) => {
        let stop = true;
        handler({
            ...e,
            preventDefault: () => e.preventDefault(),
            isDefaultPrevented: () => e.isDefaultPrevented(),
            stopPropagation: () => {
                stop = true;
            },
            continuePropagation: () => {
                stop = false;
            },
            isPropagationStopped: () => stop,
        });
        if (stop && !e.isPropagationStopped())
            e.stopPropagation();
    };
}
function NumberBox({ isReadOnly, unit, placeholder, step, minValue, maxValue, formatOptions, inputRef, onKeyDown, }) {
    const m = useMessages();
    const onKeyDownCapture = useLargeStep(step, minValue, maxValue, formatOptions);
    return (_jsxs("div", { className: "relative", onKeyDownCapture: onKeyDownCapture, children: [_jsxs(Group, { className: cx(fieldBox({ isReadOnly }), focusWithin, "flex h-(--row-h) items-stretch overflow-hidden", isReadOnly && "pr-8"), children: [_jsx(Input, { ...defined({ placeholder, ref: inputRef, onKeyDown: onKeyDown ? withPropagation(onKeyDown) : undefined }), className: cx("m-0 h-full min-w-0 flex-1 border-0 bg-transparent pl-2.5 font-sans text-md text-right text-fg tabular-nums outline-none placeholder:text-fg-3", unit ? "pr-1" : "pr-2.5") }), unit && (_jsx("span", { "aria-hidden": "true", className: "flex shrink-0 items-center pr-2.5 text-fg-3 select-none", children: unit })), !isReadOnly && (_jsxs("div", { className: "flex w-[22px] shrink-0 flex-col border-l border-line", children: [_jsx(Button, { slot: "increment", "aria-label": m.increase, className: stepButton, children: _jsx(ChevronUp, { size: 12 }) }), _jsx(Button, { slot: "decrement", "aria-label": m.decrease, className: cx(stepButton, "border-t border-line"), children: _jsx(ChevronDown, { size: 12 }) })] }))] }), isReadOnly && _jsx(ReadOnlyLock, {})] }));
}
export function NumberField({ label, hideLabel, description, error, isRequired, requiredMessage, isReadOnly, width = "sm", value, defaultValue, onChange, validate, minValue, maxValue, step, formatOptions, unit, placeholder, inputRef, onFocus, onBlur, onKeyDown, ...rest }) {
    const m = useMessages();
    // Entrée et la sortie relisent la saisie (flushSync) avant d'appeler l'app : on appelle sa fonction
    // du dernier rendu, qui voit la valeur que `onChange` vient de lui donner (D-480).
    const latest = useRef({ onFocus, onBlur, onKeyDown });
    useLayoutEffect(() => {
        latest.current = { onFocus, onBlur, onKeyDown };
    });
    const toNumber = (n) => (n === null ? Number.NaN : n);
    const fromNumber = (n) => (Number.isNaN(n) ? null : n);
    return (_jsx(I18nProvider, { locale: m.locale, children: _jsxs(RACNumberField, { ...defined(rest), ...defined({
                isRequired,
                isReadOnly,
                isInvalid: error ? true : undefined,
                value: toNumber(value),
                defaultValue: toNumber(defaultValue),
                onChange: onChange ? (n) => onChange(fromNumber(n)) : undefined,
                validate: validate ? (n) => validate(fromNumber(n)) : undefined,
                minValue,
                maxValue,
                step,
                formatOptions,
                onFocus: onFocus ? () => latest.current.onFocus?.() : undefined,
                onBlur: onBlur ? () => latest.current.onBlur?.() : undefined,
            }), 
            // Bornes vérifiées en quittant le champ, avec un message (D-356) : la valeur saisie n'est pas corrigée en silence.
            commitBehavior: "validate", isWheelDisabled: true, className: fieldRoot(width), children: [_jsxs(FieldLabel, { isRequired: isRequired, hidden: hideLabel, children: [label, unit && _jsxs("span", { className: "sr-only", children: [" (", unit, ")"] })] }), _jsx(NumberBox, { isReadOnly: isReadOnly, unit: unit, placeholder: placeholder, step: step ?? 1, minValue: minValue, maxValue: maxValue, formatOptions: formatOptions, inputRef: inputRef, onKeyDown: onKeyDown ? (e) => latest.current.onKeyDown?.(e) : undefined }), description && (_jsx(Text, { slot: "description", className: "socle-desc text-sm text-fg-3 group-data-invalid/field:hidden", children: description })), _jsx(FieldError, { className: "text-sm text-danger", children: (v) => error ?? numberError(v, m, { minValue, maxValue, step, formatOptions, label, requiredMessage }) })] }) }));
}
