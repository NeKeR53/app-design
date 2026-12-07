import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
/*
 * Champ de texte sur plusieurs lignes, qui grandit avec le texte. Spec : TextArea.spec.md.
 * Décisions : D-022, D-130 à D-133 ; D-343 (limite dépassable), D-344 (message d'obligation) ; D-478 (focus et clavier pilotés par l'app) ; D-481 (code) ;
 * D-488 (mentions « @Nom » dans le texte). Adapté du starter Tailwind de React Aria (Apache 2.0).
 */
import { useCallback, useId, useLayoutEffect, useRef, useState } from "react";
import { TextArea as RACTextArea, TextField as RACTextField } from "react-aria-components/TextField";
import { useMessages } from "../../provider/SocleProvider";
import { cx } from "../../lib/cx";
import { CharCount, FieldHelp, FieldLabel, ReadOnlyLock, defined, fieldBox, fieldRoot, withMaxLength } from "../Field/Field";
import { useTextMentions } from "../Field/textMentions";
/** Ajuste la hauteur au texte, entre minRows et maxRows lignes (D-133). */
function fit(el, minRows, maxRows) {
    const cs = getComputedStyle(el);
    const line = parseFloat(cs.lineHeight);
    const extra = parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom) + parseFloat(cs.borderTopWidth) + parseFloat(cs.borderBottomWidth);
    el.style.height = "auto";
    const h = Math.min(Math.max(el.scrollHeight + parseFloat(cs.borderTopWidth) + parseFloat(cs.borderBottomWidth), line * minRows + extra), line * maxRows + extra);
    el.style.height = `${h}px`;
    el.style.overflowY = el.scrollHeight + parseFloat(cs.borderTopWidth) + parseFloat(cs.borderBottomWidth) > h + 1 ? "auto" : "hidden";
}
export function TextArea({ label, hideLabel, description, error, isRequired, requiredMessage, isReadOnly, width, placeholder, validate, maxLength, minRows = 3, maxRows = 10, value, defaultValue, onChange, inputRef, isCode = false, mentions, onKeyDown, ...rest }) {
    const m = useMessages();
    const ref = useRef(null);
    // Le champ garde sa propre référence (hauteur ajustée) et la partage avec l'app (D-478).
    const setRef = useCallback((el) => {
        ref.current = el;
        if (typeof inputRef === "function")
            inputRef(el);
        else if (inputRef)
            inputRef.current = el;
    }, [inputRef]);
    const countId = useId();
    const [inner, setInner] = useState(defaultValue ?? "");
    const text = value ?? inner;
    const resize = useCallback(() => {
        if (ref.current)
            fit(ref.current, minRows, maxRows);
    }, [minRows, maxRows]);
    useLayoutEffect(resize, [resize, text]);
    const setText = (v) => {
        if (value === undefined)
            setInner(v);
        onChange?.(v);
    };
    const mention = useTextMentions({ mentions, label, value: text, setValue: setText, onKeyDown, multiline: true, fieldRef: ref });
    return (_jsxs(RACTextField, { ...defined(rest), ...defined({
            isRequired,
            isReadOnly,
            // Avec des mentions, le champ insère du texte : sa valeur est toujours pilotée (D-488).
            value: mentions ? text : value,
            defaultValue: mentions ? undefined : defaultValue,
            onKeyDown: mention.onKeyDown,
            validate: withMaxLength(validate, maxLength, m), isInvalid: error ? true : undefined, "aria-describedby": maxLength ? countId : undefined
        }), onChange: setText, className: fieldRoot(width), children: [_jsx(FieldLabel, { isRequired: isRequired, hidden: hideLabel, children: label }), _jsxs("div", { className: "relative", children: [_jsx(RACTextArea, { ref: setRef, rows: minRows, ...defined({ placeholder }), ...mention.inputProps, ...(isCode ? { spellCheck: false, autoCorrect: "off", autoCapitalize: "off" } : {}), className: cx(fieldBox({ isReadOnly, isCode }), "block resize-none px-2.5 py-1.5 leading-(--lh) placeholder:text-fg-3", isReadOnly && "pr-8") }), isReadOnly && _jsx(ReadOnlyLock, {})] }), mention.list, _jsx(FieldHelp, { description: description, error: error, label: label, requiredMessage: requiredMessage, extra: maxLength ? _jsx(CharCount, { id: countId, length: text.length, max: maxLength }) : undefined })] }));
}
