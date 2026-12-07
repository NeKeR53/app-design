import { jsx as _jsx, Fragment as _Fragment, jsxs as _jsxs } from "react/jsx-runtime";
/*
 * Enregistrement automatique (D-511) : un délai après la dernière saisie, les champs valides sont enregistrés ;
 * l'état s'affiche dans l'en-tête. Usage interne : FormPage, Drawer en mode formulaire.
 */
import { useCallback, useEffect, useRef, useState } from "react";
import { Button } from "react-aria-components/Button";
import { useMessages } from "../provider/SocleProvider";
import { buttonReset, cx, focusRing } from "./cx";
/** Délai par défaut après la dernière saisie (D-511). */
export const AUTOSAVE_DELAY = 800;
/** Vrai si tous les champs du formulaire sont valides, sans déclencher les messages du navigateur. */
export function fieldsValid(form) {
    if (!form)
        return true;
    return [...form.querySelectorAll("input, textarea, select")].every((el) => el.disabled || el.validity.valid) && !form.querySelector("[aria-invalid=true]");
}
/**
 * Planifie l'enregistrement : `schedule()` à chaque saisie, `save` après `delay` ms de calme. Des champs invalides :
 * état « À corriger », rien n'est envoyé. `save` rejeté ou rendu `false` : « Échec », `retry()` relance.
 */
export function useAutosave(save, formRef, delay = AUTOSAVE_DELAY) {
    const [state, setState] = useState("idle");
    const timer = useRef(undefined);
    const saveRef = useRef(save);
    saveRef.current = save;
    const run = useCallback(async () => {
        clearTimeout(timer.current);
        if (!fieldsValid(formRef.current)) {
            setState("invalid");
            return;
        }
        setState("saving");
        try {
            const ok = await saveRef.current();
            setState(ok === false ? "failed" : "saved");
        }
        catch {
            setState("failed");
        }
    }, [formRef]);
    const schedule = useCallback(() => {
        clearTimeout(timer.current);
        setState("pending");
        timer.current = setTimeout(() => void run(), delay);
    }, [run, delay]);
    useEffect(() => () => clearTimeout(timer.current), []);
    return { state, schedule, retry: run };
}
/** État de l'enregistrement automatique, dans l'en-tête (D-511) : annoncé poliment ; « Réessayer » après un échec. */
export function AutosaveStatus({ state, onRetry }) {
    const m = useMessages();
    const text = state === "saving" || state === "pending" ? m.saving : state === "saved" ? m.saved : state === "invalid" ? m.autosaveInvalid : state === "failed" ? m.autosaveFailed : "";
    return (_jsxs("span", { className: cx("flex shrink-0 items-center gap-1 text-sm", state === "failed" || state === "invalid" ? "text-danger" : "text-fg-3"), children: [_jsx("span", { role: "status", children: text }), state === "failed" && (_jsxs(_Fragment, { children: [_jsx("span", { "aria-hidden": true, children: "\u00B7" }), _jsx(Button, { onPress: onRetry, className: cx(buttonReset, "rounded-sm text-accent-text underline-offset-2 data-hovered:underline", focusRing), children: m.retry })] }))] }));
}
