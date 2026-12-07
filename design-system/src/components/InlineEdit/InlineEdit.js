import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
/*
 * Texte modifiable sur place. Spec : InlineEdit.spec.md.
 * Décisions : D-322 (apparence), D-323 (clavier et enregistrement), D-324 (texte seulement) ;
 * D-343 (limite dépassable) et D-344 (message d'obligation).
 * Le champ reprend les pièces internes de Field (D-130) ; il garde la police du texte affiché.
 */
import { useEffect, useId, useRef, useState } from "react";
import { FieldError } from "react-aria-components/FieldError";
import { Input, TextArea, TextField as RACTextField } from "react-aria-components/TextField";
import { useMessages } from "../../provider/SocleProvider";
import { cx } from "../../lib/cx";
import { CharCount, FieldLabel, fieldBox, requiredText } from "../Field/Field";
/** Même boîte au repos et en saisie : le texte ne bouge pas à l'ouverture (D-322). */
const box = "-mx-[7px] -my-[3px] rounded-md border px-1.5 py-0.5";
export function InlineEdit({ value, label, onSave, mode = "line", placeholder, isRequired, requiredMessage, validate, isDisabled = false, isEditing, onEditingChange, maxLength, }) {
    const m = useMessages();
    const [ownEditing, setOwnEditing] = useState(false);
    const editing = !isDisabled && (isEditing ?? ownEditing);
    const trigger = useRef(null);
    const returnFocus = useRef(false);
    const setEditing = (next) => {
        if (isEditing === undefined)
            setOwnEditing(next);
        onEditingChange?.(next);
    };
    // Après Entrée ou Échap, le focus revient à la valeur (D-323).
    useEffect(() => {
        if (editing || !returnFocus.current)
            return;
        returnFocus.current = false;
        trigger.current?.focus();
    }, [editing]);
    const empty = value.trim() === "";
    const text = (_jsx("span", { className: cx("block min-w-0 break-words", mode === "multiline" && "whitespace-pre-wrap", empty && "text-fg-3"), children: empty ? (placeholder ?? "—") : value }));
    if (isDisabled)
        return _jsx("span", { className: "block min-w-0", children: text });
    if (editing)
        return (_jsx(Editor, { value: value, label: label, mode: mode, onSave: onSave, isRequired: isRequired, requiredMessage: requiredMessage, validate: validate, maxLength: maxLength, onClose: (focus) => {
                returnFocus.current = focus;
                setEditing(false);
            } }));
    return (_jsxs("span", { className: cx("socle-box relative block min-w-0 border-transparent hover:border-line-strong", 
        // Anneau commun (D-425) sur la valeur : le bouton qui reçoit le focus est masqué.
        "outline-focus has-[button:focus-visible]:outline-1 has-[button:focus-visible]:outline-solid has-[button:focus-visible]:-outline-offset-1", box), onClick: (e) => {
            // Une sélection de texte dans la valeur reste une sélection.
            const sel = window.getSelection();
            if (sel && !sel.isCollapsed && sel.anchorNode && e.currentTarget.contains(sel.anchorNode))
                return;
            setEditing(true);
        }, children: [text, _jsx("button", { ref: trigger, type: "button", className: "sr-only", "aria-keyshortcuts": "F2", onClick: (e) => {
                    e.stopPropagation();
                    setEditing(true);
                }, onKeyDown: (e) => {
                    if (e.key !== "F2")
                        return;
                    e.preventDefault();
                    setEditing(true);
                }, children: m.editValue(label) })] }));
}
function Editor({ value, label, mode, onSave, isRequired, requiredMessage, validate, maxLength, onClose, }) {
    const m = useMessages();
    const countId = useId();
    const [draft, setDraft] = useState(value);
    const [error, setError] = useState(null);
    const [pending, setPending] = useState(false);
    // Fermé, ou en cours d'enregistrement : le blur qui suit n'enregistre rien de plus.
    const done = useRef(false);
    const draftRef = useRef(value);
    const root = useRef(null);
    // Le champ perd le focus avant de disparaître : son blur ne tombe pas pendant le rendu de React.
    const finish = (focus) => {
        done.current = true;
        const active = document.activeElement;
        if (active instanceof HTMLElement && root.current?.contains(active))
            active.blur();
        onClose(focus);
    };
    const check = (v) => {
        if (isRequired && v.trim() === "")
            return requiredText(m, "text", label, requiredMessage);
        if (maxLength !== undefined && v.length > maxLength)
            return m.tooLong(maxLength);
        return validate?.(v) ?? null;
    };
    const commit = async (focus) => {
        if (done.current)
            return;
        const next = mode === "line" ? draftRef.current.trim() : draftRef.current.replace(/\s+$/, "");
        if (next === value)
            return finish(focus);
        const problem = check(next);
        if (problem) {
            setError(problem);
            return;
        }
        done.current = true;
        setError(null);
        try {
            const result = onSave(next);
            if (result && typeof result.then === "function") {
                setPending(true);
                await result;
            }
            finish(focus);
        }
        catch {
            // La saisie reste ouverte avec sa valeur (D-323).
            done.current = false;
            setPending(false);
            setError(m.actionFailed);
        }
    };
    const cancel = () => {
        if (done.current)
            return;
        finish(true);
    };
    const onKeyDown = (e) => {
        if (e.nativeEvent.isComposing)
            return;
        if (e.key === "Escape") {
            e.preventDefault();
            e.stopPropagation();
            cancel();
            return;
        }
        if (e.key !== "Enter" || e.shiftKey)
            return;
        if (mode === "multiline" && !(e.metaKey || e.ctrlKey))
            return;
        e.preventDefault();
        void commit(true);
    };
    const lines = draft.split("\n").length;
    const fieldClass = cx(fieldBox({ isReadOnly: false }), box, "block w-[calc(100%+14px)] max-w-none", pending && "cursor-progress");
    const font = { font: "inherit", color: "inherit" };
    return (_jsxs(RACTextField, { ref: root, value: draft, onChange: (v) => {
            draftRef.current = v;
            setDraft(v);
            if (error)
                setError(null);
        }, isReadOnly: pending, isInvalid: Boolean(error), autoFocus: true, ...(maxLength !== undefined && draft.length > maxLength ? { "aria-describedby": countId } : {}), onBlur: () => void commit(false), className: "socle-box group/field flex min-w-0 flex-col gap-1", children: [_jsx(FieldLabel, { hidden: true, isRequired: true, children: label }), mode === "multiline" ? (_jsx(TextArea, { rows: Math.min(10, Math.max(2, lines)), className: cx(fieldClass, "resize-none"), style: font, onKeyDown: onKeyDown, "aria-busy": pending || undefined })) : (_jsx(Input, { className: fieldClass, style: font, onKeyDown: onKeyDown, "aria-busy": pending || undefined })), maxLength === undefined ? (_jsx(FieldError, { className: "text-sm text-danger", children: error })) : (_jsxs("div", { className: "flex gap-2", children: [_jsx(FieldError, { className: "text-sm text-danger", children: error }), _jsx(CharCount, { id: countId, length: draft.length, max: maxLength, hideUnder: true })] }))] }));
}
