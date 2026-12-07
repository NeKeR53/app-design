import { jsxs as _jsxs, jsx as _jsx } from "react/jsx-runtime";
/*
 * Groupe de champs différents qui forment un tout, sous une légende. Spec : Fieldset.spec.md.
 * Décisions : D-022, D-130, D-138.
 */
import { useId } from "react";
import { useMessages } from "../../provider/SocleProvider";
import { OptionalGroupContext } from "../Field/Field";
export function Fieldset({ legend, description, error, isOptional, isDisabled, children }) {
    const m = useMessages();
    const id = useId();
    const help = error ?? description;
    return (_jsxs("fieldset", { disabled: isDisabled, "aria-describedby": help ? `${id}-help` : undefined, "aria-invalid": error ? true : undefined, className: "socle-box m-0 flex min-w-0 flex-col gap-1 border-0 p-0 font-sans text-md text-fg", children: [_jsxs("legend", { className: "mb-1 p-0 text-sm font-medium text-fg", children: [legend, isOptional && _jsxs("span", { className: "font-normal text-fg-3", children: [" ", m.optional] })] }), _jsx("div", { className: isDisabled ? "flex flex-col gap-3 opacity-40" : "flex flex-col gap-3", children: _jsx(OptionalGroupContext.Provider, { value: Boolean(isOptional), children: children }) }), help && (_jsx("div", { id: `${id}-help`, role: error ? "alert" : undefined, className: error ? "text-sm text-danger" : "text-sm text-fg-3", children: help }))] }));
}
