import { jsx as _jsx, Fragment as _Fragment, jsxs as _jsxs } from "react/jsx-runtime";
/*
 * Choix d'une valeur dans une liste fermée et courte. Spec : Select.spec.md.
 * Décisions : D-022, D-050, D-130, D-132 à D-134 ; D-342 (lecture seule) et D-344 (message d'obligation). Adapté du starter Tailwind de React Aria (Apache 2.0).
 */
import { useContext } from "react";
import { Header, ListBox, ListBoxItem, ListBoxSection } from "react-aria-components/ListBox";
import { Popover } from "react-aria-components/Popover";
import { Button, Select as RACSelect, SelectStateContext, SelectValue } from "react-aria-components/Select";
import { Input, TextField as RACTextField } from "react-aria-components/TextField";
import { useMessages } from "../../provider/SocleProvider";
import { cx } from "../../lib/cx";
import { TruncatedText } from "../../lib/truncated";
import { Check, ChevronDown } from "../../icons";
import { FieldHelp, FieldLabel, ReadOnlyLock, defined, fieldBox, fieldRoot, listPopoverClass, optionClass, sectionHeaderClass } from "../Field/Field";
import { PopoverTopLayer } from "../../lib/topLayer";
const isSection = (o) => "options" in o;
/**
 * Une option : libellé, coche à droite sur la valeur choisie (D-050, D-134).
 * Libellé coupé : info-bulle au survol (500 ms) ou tout de suite à la mise en avant au clavier.
 */
export function OptionItem({ option }) {
    return (_jsx(ListBoxItem, { id: option.id, textValue: option.label, ...defined({ isDisabled: option.isDisabled }), className: optionClass, children: ({ isSelected, isHovered, isFocusVisible }) => (_jsxs(_Fragment, { children: [_jsx(TruncatedText, { text: option.label, textClass: "min-w-0 flex-1 truncate", hovered: isHovered, highlighted: isFocusVisible }), isSelected && _jsx(Check, { size: 16, className: "shrink-0 text-fg-2" })] })) }));
}
/** Valeur choisie, coupée : info-bulle avec le texte complet (Tooltip.spec.md), sauf liste ouverte. */
function SelectedValue({ hovered, highlighted }) {
    const isOpen = useContext(SelectStateContext)?.isOpen ?? false;
    return (_jsx(SelectValue, { className: "min-w-0 flex-1 truncate data-placeholder:text-fg-3", children: ({ isPlaceholder, selectedText, defaultChildren }) => isPlaceholder ? defaultChildren : _jsx(TruncatedText, { text: selectedText, textClass: "block truncate", hovered: hovered && !isOpen, highlighted: highlighted && !isOpen }) }));
}
/** Select en lecture seule : un champ de texte en lecture seule qui montre le libellé de la valeur. */
function ReadOnlySelect({ label, hideLabel, description, error, isRequired, width, options, value, defaultValue, name, isDisabled, autoFocus, onBlur }) {
    const id = value === undefined ? defaultValue : value;
    const all = options.flatMap((o) => (isSection(o) ? o.options : [o]));
    const text = all.find((o) => o.id === id)?.label ?? "";
    return (_jsxs(RACTextField, { isReadOnly: true, value: text, ...defined({ isRequired, isDisabled, autoFocus, onBlur, isInvalid: error ? true : undefined }), className: fieldRoot(width), children: [_jsx(FieldLabel, { isRequired: isRequired, hidden: hideLabel, children: label }), _jsxs("div", { className: "relative", children: [_jsx(Input, { placeholder: "\u2014", className: cx(fieldBox({ isReadOnly: true }), "h-(--row-h) truncate pr-8 pl-2.5 placeholder:text-fg-3") }), _jsx(ReadOnlyLock, {})] }), _jsx(FieldHelp, { description: description, error: error }), name !== undefined && _jsx("input", { type: "hidden", name: name, value: id ?? "" })] }));
}
export function Select({ isReadOnly, ...props }) {
    if (isReadOnly)
        return _jsx(ReadOnlySelect, { ...props });
    return _jsx(EditableSelect, { ...props });
}
function EditableSelect({ label, hideLabel, description, error, isRequired, requiredMessage, width, options, value, defaultValue, onChange, validate, placeholder, ...rest }) {
    const m = useMessages();
    return (_jsxs(RACSelect, { ...defined(rest), ...defined({
            isRequired,
            isInvalid: error ? true : undefined,
            value: value === undefined ? undefined : value,
            defaultValue: defaultValue === undefined ? undefined : defaultValue,
            onChange: onChange ? (k) => onChange(k === null ? null : String(k)) : undefined,
            validate: validate ? (k) => validate(k === null ? null : String(k)) : undefined,
        }), placeholder: placeholder ?? m.choose, className: fieldRoot(width), children: [_jsx(FieldLabel, { isRequired: isRequired, hidden: hideLabel, children: label }), _jsx(Button, { className: cx(fieldBox(), "flex h-(--row-h) cursor-default items-center gap-2 pr-2 pl-2.5 text-left"), children: ({ isHovered, isFocusVisible }) => (_jsxs(_Fragment, { children: [_jsx(SelectedValue, { hovered: isHovered, highlighted: isFocusVisible }), _jsx(ChevronDown, { size: 16, className: "shrink-0 text-fg-2" })] })) }), _jsx(FieldHelp, { description: description, error: error, kind: "choice", label: label, requiredMessage: requiredMessage }), _jsx(PopoverTopLayer, { children: _jsx(Popover, { offset: 4, containerPadding: 8, className: listPopoverClass, children: _jsx(ListBox, { className: "outline-none", children: options.map((o) => isSection(o) ? (_jsxs(ListBoxSection, { id: o.title, children: [_jsx(Header, { className: sectionHeaderClass, children: o.title }), o.options.map((opt) => (_jsx(OptionItem, { option: opt }, opt.id)))] }, o.title)) : (_jsx(OptionItem, { option: o }, o.id))) }) }) })] }));
}
