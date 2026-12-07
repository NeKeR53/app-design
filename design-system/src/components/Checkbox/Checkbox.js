import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
/*
 * Case à cocher et groupe de cases. Spec : Checkbox.spec.md.
 * Décisions : D-022, D-040, D-130, D-132, D-135, D-137, D-138 ; D-342 (lecture seule) et D-344 (message d'obligation). Adapté du starter Tailwind de React Aria (Apache 2.0).
 */
import { useContext } from "react";
import { CheckboxButton, CheckboxField } from "react-aria-components/Checkbox";
import { CheckboxGroup as RACCheckboxGroup, CheckboxGroupStateContext } from "react-aria-components/CheckboxGroup";
import { FieldError } from "react-aria-components/FieldError";
import { Text } from "react-aria-components/Text";
import { useMessages } from "../../provider/SocleProvider";
import { cx } from "../../lib/cx";
import { Check, Minus } from "../../icons";
import { FieldHelp, FieldLabel, InlineLock, defined, errorText } from "../Field/Field";
import { choiceDescription, choiceRow, choiceText, groupList, indicator, indicatorReadOnly } from "../Field/choice";
export function Checkbox({ children, description, error, requiredMessage, ...rest }) {
    const m = useMessages();
    const group = useContext(CheckboxGroupStateContext);
    const inGroup = group !== null;
    const readOnly = Boolean(rest.isReadOnly || group?.isReadOnly);
    return (_jsxs(CheckboxField, { ...defined(rest), ...defined({ isInvalid: error ? true : undefined }), className: "flex flex-col gap-1", children: [_jsx(CheckboxButton, { className: choiceRow, children: ({ isSelected, isIndeterminate }) => (_jsxs(_Fragment, { children: [_jsx("span", { className: cx(readOnly ? indicatorReadOnly : indicator, "rounded-sm"), children: isIndeterminate ? _jsx(Minus, { size: 12, strokeWidth: 3 }) : isSelected ? _jsx(Check, { size: 12, strokeWidth: 3 }) : null }), _jsxs("span", { className: choiceText, children: [_jsxs("span", { children: [children, readOnly && !inGroup && _jsx(InlineLock, {})] }), description && (_jsx(Text, { slot: "description", className: choiceDescription, children: description }))] })] })) }), !inGroup && _jsx(FieldError, { className: "text-sm text-danger", children: (v) => error ?? errorText(v, m, "checkbox", children, requiredMessage) })] }));
}
export function CheckboxGroup({ label, hideLabel, description, error, isRequired, requiredMessage, orientation, children, ...rest }) {
    return (_jsxs(RACCheckboxGroup, { ...defined(rest), ...defined({ isRequired, isInvalid: error ? true : undefined }), className: cx("socle-box group/field flex min-w-0 flex-col gap-1 font-sans text-md text-fg data-disabled:opacity-40", orientation === "grid" && "@container w-full"), children: [_jsx(FieldLabel, { isRequired: isRequired, hidden: hideLabel, isReadOnly: rest.isReadOnly, children: label }), _jsx("div", { className: groupList(orientation), children: children }), _jsx(FieldHelp, { description: description, error: error, kind: "group", label: label, requiredMessage: requiredMessage })] }));
}
