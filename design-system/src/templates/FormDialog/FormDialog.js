import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
/*
 * Formulaire en modale : `useOpenForm()` rend `openForm(spec)`, une promesse des valeurs.
 * Spec : FormDialog.spec.md. Décisions : D-190 à D-192, D-196 à D-198.
 * L'hôte est rendu par SocleProvider, comme la confirmation (D-127, D-197).
 */
import { createContext, useCallback, useContext, useEffect, useId, useRef, useState } from "react";
import { AlertTriangle } from "../../icons";
import { FormFields, inputFields, useFormModel } from "../../lib/form";
import { useMessages } from "../../provider/SocleProvider";
import { Button } from "../../components/Button/Button";
import { Modal } from "../../components/Modal/Modal";
const OpenFormContext = createContext(null);
/** Formulaire court en modale. Demande `SocleProvider` à la racine de l'app (D-197). */
export function useOpenForm() {
    const open = useContext(OpenFormContext);
    if (!open)
        throw new Error("[socle-ui] useOpenForm demande un SocleProvider à la racine de l'app.");
    return open;
}
/** Taille (D-198) : `sm` jusqu'à quatre champs sans zone de texte ni groupe, sinon `md`. */
export function formDialogSize(fields) {
    const simple = fields.every((f) => f.type !== "fieldset" && f.type !== "textarea" && f.type !== "checkboxGroup");
    return simple && inputFields(fields).length <= 4 ? "sm" : "md";
}
let seq = 0;
/** Hôte unique du formulaire en modale, placé par SocleProvider. */
export function FormDialogProvider({ children }) {
    const [request, setRequest] = useState(null);
    const [isOpen, setOpen] = useState(false);
    const current = useRef(null);
    // Une nouvelle demande ferme la précédente, qui rend `null` (D-197).
    const openForm = useCallback((options) => new Promise((resolve) => {
        current.current?.resolve(null);
        seq += 1;
        const r = { id: seq, options, resolve };
        current.current = r;
        setRequest(r);
        setOpen(true);
    }), []);
    useEffect(() => () => current.current?.resolve(null), []);
    const settle = useCallback((values) => {
        const r = current.current;
        current.current = null;
        setOpen(false);
        r?.resolve(values);
    }, []);
    return (_jsxs(OpenFormContext.Provider, { value: openForm, children: [children, request && _jsx(FormDialogView, { options: request.options, isOpen: isOpen, onDone: settle }, request.id)] }));
}
function FormDialogView({ options, isOpen, onDone }) {
    const m = useMessages();
    const id = useId();
    const model = useFormModel(options.fields, options.initialValues, options.onSubmit);
    const { saving, status } = model;
    const send = async (e) => {
        e.preventDefault();
        const values = await model.submit();
        if (values)
            onDone(values);
    };
    return (_jsx(Modal, { isOpen: isOpen, onOpenChange: (open) => !open && onDone(null), title: options.title, ...(options.description ? { description: options.description } : {}), size: formDialogSize(options.fields), isBusy: saving, footer: _jsxs(_Fragment, { children: [_jsx(Button, { onPress: () => onDone(null), isDisabled: saving, children: options.cancelLabel ?? m.cancel }), _jsx(Button, { type: "submit", form: `${id}-form`, variant: "primary", isPending: saving, children: options.submitLabel })] }), children: _jsxs("form", { id: `${id}-form`, ref: model.formRef, onSubmit: (e) => void send(e), onKeyDown: model.onKeyDown, "aria-label": options.title, className: "flex min-w-0 flex-col gap-4", children: [_jsx(FormFields, { fields: options.fields, model: model }), status === "error" && model.message && (_jsxs("div", { role: "alert", className: "flex items-start gap-1.5 text-sm text-danger", children: [_jsx(AlertTriangle, { size: 14, className: "mt-0.5 shrink-0" }), _jsx("span", { children: model.message })] }))] }) }));
}
