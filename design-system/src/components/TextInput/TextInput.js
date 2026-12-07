import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
/*
 * Champ de saisie d'une ligne. Spec : TextInput.spec.md.
 * Décisions : D-022, D-130 à D-133 ; D-343 (limite dépassable), D-344 (message d'obligation) ; D-478 (focus et clavier pilotés par l'app) ;
 * D-488 (mentions « @Nom » dans le texte) ; D-519 (mot de passe avec œil).
 * Adapté du starter Tailwind de React Aria (Apache 2.0).
 */
import { useCallback, useId, useRef, useState } from "react";
import { Button } from "react-aria-components/Button";
import { Eye, EyeOff } from "../../icons";
import { Tooltip } from "../Tooltip/Tooltip";
import { Input, TextField as RACTextField } from "react-aria-components/TextField";
import { useMessages } from "../../provider/SocleProvider";
import { buttonReset, cx, focusRing } from "../../lib/cx";
import { CharCount, FieldHelp, FieldLabel, ReadOnlyLock, defined, fieldBox, fieldRoot, withMaxLength } from "../Field/Field";
import { useTextMentions } from "../Field/textMentions";
export function TextInput({ label, hideLabel, description, error, isRequired, requiredMessage, isReadOnly, width, type = "text", placeholder, maxLength, validate, value, defaultValue, onChange, inputRef, mentions, onKeyDown, autoComplete, onReveal, ...rest }) {
    const [revealed, setRevealed] = useState(false);
    const [revealing, setRevealing] = useState(false);
    const secret = type === "password";
    const m = useMessages();
    const countId = useId();
    const [inner, setInner] = useState(defaultValue ?? "");
    const text = value ?? inner;
    const over = maxLength !== undefined && text.length > maxLength;
    const setText = (v) => {
        if (value === undefined)
            setInner(v);
        onChange?.(v);
    };
    // Le champ garde sa propre référence (ancre des mentions) et la partage avec l'app (D-478).
    const own = useRef(null);
    const setRef = useCallback((el) => {
        own.current = el;
        if (typeof inputRef === "function")
            inputRef(el);
        else if (inputRef)
            inputRef.current = el;
    }, [inputRef]);
    const mention = useTextMentions({ mentions, label, value: text, setValue: setText, onKeyDown, multiline: false, fieldRef: own });
    return (_jsxs(RACTextField, { ...defined(rest), ...defined({
            isRequired,
            isReadOnly,
            // Avec des mentions, le champ insère du texte : sa valeur est toujours pilotée (D-488).
            // Avec `onReveal`, la valeur lue s'écrit dans le champ : elle aussi est toujours pilotée (D-547).
            value: mentions || (secret && onReveal) ? text : value,
            defaultValue: mentions || (secret && onReveal) ? undefined : defaultValue,
            onKeyDown: mention.onKeyDown,
            validate: withMaxLength(validate, maxLength, m),
            isInvalid: error ? true : undefined,
            "aria-describedby": over ? countId : undefined,
        }), onChange: setText, type: secret && revealed ? "text" : type, ...(secret ? { autoComplete: autoComplete ?? "off", spellCheck: "false", autoCorrect: "off", autoCapitalize: "off" } : defined({ autoComplete })), className: fieldRoot(width), children: [_jsx(FieldLabel, { isRequired: isRequired, hidden: hideLabel, children: label }), _jsxs("div", { className: "relative", children: [_jsx(Input, { ref: setRef, ...defined({ placeholder }), ...mention.inputProps, className: cx(fieldBox({ isReadOnly }), "h-(--row-h) px-2.5 placeholder:text-fg-3", (isReadOnly || secret) && "pr-8", isReadOnly && secret && "pr-14") }), secret && (_jsx("span", { className: cx("absolute inset-y-0 flex items-center", isReadOnly ? "right-7" : "right-1"), children: _jsx(Tooltip, { content: revealed ? m.hideValue : m.showValue, children: _jsx(Button, { "aria-label": m.showValue, "aria-pressed": revealed, isDisabled: revealing || Boolean(rest.isDisabled), onPress: async () => {
                                    // Champ vide d'une valeur enregistrée : l'app la lit d'abord (D-547).
                                    if (!revealed && !text && onReveal) {
                                        setRevealing(true);
                                        try {
                                            const stored = await onReveal();
                                            if (stored === undefined)
                                                return;
                                            setText(stored);
                                        }
                                        finally {
                                            setRevealing(false);
                                        }
                                    }
                                    setRevealed((v) => !v);
                                }, className: cx(buttonReset, "inline-grid size-6 place-items-center rounded-sm text-fg-2 data-hovered:bg-hover data-hovered:text-fg [&>svg]:size-3.5", focusRing), children: revealed ? _jsx(EyeOff, {}) : _jsx(Eye, {}) }) }) })), isReadOnly && _jsx(ReadOnlyLock, {})] }), mention.list, _jsx(FieldHelp, { description: description, error: error, kind: type === "email" ? "email" : type === "url" ? "url" : "text", label: label, requiredMessage: requiredMessage, extra: maxLength !== undefined ? _jsx(CharCount, { id: countId, length: text.length, max: maxLength, hideUnder: true }) : undefined })] }));
}
