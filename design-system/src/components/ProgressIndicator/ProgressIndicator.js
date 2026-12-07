import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
/*
 * Étapes numérotées d'un parcours. Spec : ProgressIndicator.spec.md.
 * Décisions : D-325 (anatomie, quatre états), D-326 (retour en arrière, largeur étroite) ;
 * D-364 (l'étape en cours peut être en erreur ; une étape après elle n'est jamais un bouton).
 */
import { useEffect, useRef } from "react";
import { Button } from "react-aria-components/Button";
import { useMessages } from "../../provider/SocleProvider";
import { buttonReset, cx, focusRing, nativeFocusRing } from "../../lib/cx";
import { Check } from "../../icons";
/** État d'une étape : imposé, sinon déduit de sa place par rapport à l'étape en cours. */
export function stepStatus(steps, current, index) {
    const own = steps[index]?.status;
    if (own)
        return own;
    const at = steps.findIndex((s) => s.id === current);
    return index < at ? "done" : index === at ? "current" : "todo";
}
const markClass = {
    todo: "border-line-strong text-fg-3",
    current: "border-primary bg-primary text-primary-fg",
    done: "border-success text-success",
    error: "border-danger bg-danger text-danger-fg",
};
const titleClass = {
    todo: "text-fg-2",
    current: "text-fg",
    done: "text-fg-2",
    error: "text-danger",
};
export function ProgressIndicator({ label, steps, current, onSelect, orientation = "horizontal" }) {
    const m = useMessages();
    const vertical = orientation === "vertical";
    // Retour à une étape : le bouton cliqué devient l'étape en cours (un simple texte) ;
    // le focus irait sur `body`. On le pose sur l'étape en cours pour garder la place au clavier.
    const refocus = useRef(false);
    const currentRef = useRef(null);
    const at = steps.findIndex((s) => s.id === current);
    useEffect(() => {
        if (!refocus.current)
            return;
        refocus.current = false;
        const active = document.activeElement;
        if (!active || active === document.body || !active.isConnected)
            currentRef.current?.focus();
    });
    return (_jsx("ol", { "aria-label": label, "data-orientation": orientation, className: cx("socle-box m-0 flex list-none p-0 font-sans text-md", vertical ? "flex-col" : "@container items-center"), children: steps.map((step, i) => {
            const status = stepStatus(steps, current, i);
            // L'étape en cours reste l'étape en cours, même en erreur (D-364) ; on ne revient qu'en arrière (D-326).
            const isCurrent = i === at;
            const clickable = Boolean(onSelect) && i < at && (status === "done" || status === "error");
            const content = (_jsxs(_Fragment, { children: [_jsx("span", { "aria-hidden": true, className: cx("inline-grid size-[22px] shrink-0 place-items-center rounded-full border text-xs font-semibold", markClass[status]), children: status === "done" ? _jsx(Check, { size: 13 }) : status === "error" ? "!" : i + 1 }), _jsxs("span", { className: cx("flex min-w-0 flex-col", 
                        // Sous 380 px, seul le titre de l'étape en cours reste visible (D-326) ;
                        // les autres restent lus par les lecteurs d'écran (nom du bouton, « (fait) »).
                        !vertical && !isCurrent && "@max-[380px]:sr-only"), children: [_jsxs("span", { className: cx("truncate", isCurrent ? "font-medium" : "", titleClass[status]), children: [step.title, status === "done" && _jsxs("span", { className: "sr-only", children: [" (", m.stepDone, ")"] }), status === "error" && _jsxs("span", { className: "sr-only", children: [" (", m.stepError, ")"] })] }), step.description && (_jsx("span", { className: cx("truncate text-sm text-fg-3", !vertical && "@max-[560px]:hidden"), children: step.description }))] })] }));
            const itemClass = "-mx-1.5 flex min-w-0 items-center gap-2 rounded-md px-1.5 py-1 text-left";
            return (_jsx("li", { "aria-current": isCurrent ? "step" : undefined, className: cx("flex min-w-0", vertical ? "flex-col" : "items-center", !vertical && i > 0 && "flex-1", 
                // Trait entre deux étapes (D-325).
                i > 0 && (vertical
                    ? "before:ml-[11px] before:h-3 before:w-px before:bg-line-strong"
                    : "before:mx-2 before:h-px before:min-w-3 before:flex-1 before:basis-6 before:bg-line-strong")), children: clickable ? (_jsx(Button, { onPress: () => {
                        refocus.current = true;
                        onSelect?.(step.id);
                    }, className: cx(buttonReset, itemClass, "cursor-pointer data-hovered:bg-hover", focusRing), children: content })) : (_jsx("span", { ref: isCurrent ? currentRef : undefined, tabIndex: isCurrent ? -1 : undefined, className: cx(itemClass, 
                    // Même anneau que focusRing, sur :focus-visible (élément sans React Aria).
                    nativeFocusRing), children: content })) }, step.id));
        }) }));
}
