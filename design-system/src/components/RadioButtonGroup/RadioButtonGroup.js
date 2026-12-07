import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
/*
 * Un choix parmi quelques options visibles. Spec : RadioButtonGroup.spec.md.
 * Décisions : D-022, D-130, D-132, D-135, D-138 ; D-342 (lecture seule) et D-344 (message d'obligation). Adapté du starter Tailwind de React Aria (Apache 2.0).
 */
import { useContext } from "react";
import { RadioButton, RadioField, RadioGroup as RACRadioGroup, RadioGroupStateContext } from "react-aria-components/RadioGroup";
import { Text } from "react-aria-components/Text";
import { cx } from "../../lib/cx";
import { FieldHelp, FieldLabel, defined } from "../Field/Field";
import { choiceDescription, choiceRow, choiceText, groupList, indicator, indicatorReadOnly } from "../Field/choice";
function Option({ value, children, description, isDisabled }) {
    const readOnly = useContext(RadioGroupStateContext)?.isReadOnly ?? false;
    return (_jsx(RadioField, { value: value, ...defined({ isDisabled }), className: "flex", children: _jsxs(RadioButton, { className: choiceRow, children: [_jsx("span", { className: cx(readOnly ? indicatorReadOnly : indicator, "rounded-full"), children: _jsx("span", { className: cx("hidden size-1.5 rounded-full group-data-selected/choice:block", readOnly ? "bg-fg-2" : "bg-accent-fg") }) }), _jsxs("span", { className: choiceText, children: [children, description && (_jsx(Text, { slot: "description", className: choiceDescription, children: description }))] })] }) }));
}
export function RadioButtonGroup({ label, hideLabel, description, error, isRequired, requiredMessage, orientation, children, validate, ...rest }) {
    return (_jsxs(RACRadioGroup, { ...defined(rest), ...defined({
            isRequired,
            isInvalid: error ? true : undefined,
            validate: validate ? (v) => validate(v) : undefined,
        }), className: "socle-box group/field flex min-w-0 flex-col gap-1 font-sans text-md text-fg data-disabled:opacity-40", children: [_jsx(FieldLabel, { isRequired: isRequired, hidden: hideLabel, isReadOnly: rest.isReadOnly, children: label }), _jsx("div", { className: groupList(orientation), children: children }), _jsx(FieldHelp, { description: description, error: error, kind: "choice", label: label, requiredMessage: requiredMessage })] }));
}
RadioButtonGroup.Option = Option;
