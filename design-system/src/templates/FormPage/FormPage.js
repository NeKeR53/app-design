import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
/*
 * FormPage : gabarit d'un long formulaire, rangé en sections ou en étapes, avec un pied collé en bas.
 * Spec : FormPage.spec.md. Décisions : D-022, D-190 à D-196 ; D-341 (récapitulatif des erreurs) ; D-364 (étapes) ;
 * D-511 (enregistrement automatique, brouillon local).
 * L'app décrit les champs (FormField) ; le gabarit les dessine avec les champs Socle.
 */
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { cx } from "../../lib/cx";
import { AutosaveStatus, useAutosave, AUTOSAVE_DELAY } from "../../lib/autosave";
import { Alert } from "../../components/Alert/Alert";
import { ErrorSummary, FormFields, inputFields, useFormModel, } from "../../lib/form";
import { useMessages, useStoredState } from "../../provider/SocleProvider";
import { Button } from "../../components/Button/Button";
import { FormattedValue } from "../../components/FormattedValue/FormattedValue";
import { useConfirm } from "../../components/Modal/useConfirm";
import { ProgressIndicator } from "../../components/ProgressIndicator/ProgressIndicator";
import { Skeleton, SkeletonGroup } from "../../components/Skeleton/Skeleton";
/** Racine : requête de conteneur pour les colonnes des sections (D-193). */
const root = "socle-box @container flex min-h-full flex-col bg-surface font-sans text-md text-fg";
const content = "w-full max-w-[880px] flex-1 px-(--pad) pt-6";
/** Section : titre au-dessus, ou à gauche à partir de 800 px de conteneur (D-193). */
const sectionClass = "grid grid-cols-[minmax(0,1fr)] gap-3 border-t border-line py-6 first-of-type:border-t-0 @min-[800px]:grid-cols-[240px_minmax(0,560px)] @min-[800px]:gap-8";
function Header({ id, title, description, status }) {
    return (_jsxs("header", { className: "mb-2", children: [_jsxs("div", { className: "flex items-baseline gap-3", children: [_jsx("h2", { id: id, className: "m-0 min-w-0 flex-1 text-xl leading-[1.3] font-heading [overflow-wrap:anywhere]", children: title }), status] }), description && _jsx("p", { className: "mt-1 mb-0 text-fg-2", children: description })] }));
}
function SectionHead({ id, title, description, headingRef }) {
    return (_jsxs("div", { className: "min-w-0", children: [_jsx("h3", { id: id, ref: headingRef, tabIndex: headingRef ? -1 : undefined, className: "m-0 text-md font-heading outline-none", children: title }), description && _jsx("p", { className: "mt-0.5 mb-0 text-sm text-fg-3", children: description })] }));
}
function Loading({ title, description, sections }) {
    const id = useId();
    return (_jsx("div", { className: root, children: _jsxs("div", { className: content, children: [_jsx(Header, { id: id, title: title, description: description }), _jsx(SkeletonGroup, { children: sections.map((s, i) => (_jsxs("section", { className: sectionClass, children: [_jsx(SectionHead, { id: `${id}-${i}`, title: s.title, description: s.description }), _jsx("div", { className: "flex flex-col gap-4", children: s.fields.map((_, j) => (_jsxs("div", { className: "flex flex-col gap-1.5", children: [_jsx(Skeleton, { width: 120 }), _jsx(Skeleton, { shape: "rect", height: "var(--row-h)" })] }, j))) })] }, `${s.title}-${i}`))) })] }) }));
}
export function FormPage(props) {
    // En étapes, seule la première se charge (D-364).
    if (props.isLoading)
        return _jsx(Loading, { title: props.title, description: props.description, sections: props.steps ? props.steps.slice(0, 1) : props.sections });
    return _jsx(FormPageBody, { ...props });
}
/* ---------- Récapitulatif des valeurs (D-364) ---------- */
const optionLabel = (options, id) => {
    const flat = options.flatMap((o) => ("options" in o ? o.options : [o]));
    return flat.find((o) => o.id === id)?.label ?? id;
};
/** Valeur lisible d'un champ : libellé de l'option choisie, Oui ou Non, mot de passe masqué. */
function display(f, v) {
    switch (f.type) {
        case "password":
            return { value: v ? "••••••••" : "", format: {} };
        case "number":
            return { value: v, format: { type: "number" } };
        case "textarea":
            return { value: v, format: { type: "longtext" } };
        case "checkbox":
            return { value: v, format: { type: "boolean" } };
        case "select":
            return { value: typeof v === "string" ? optionLabel(f.options, v) : v, format: {} };
        case "radio":
        case "checkboxGroup": {
            const label = (id) => f.options.find((o) => o.value === id)?.label ?? id;
            return { value: Array.isArray(v) ? v.map(label) : typeof v === "string" ? label(v) : v, format: {} };
        }
        case "combobox": {
            const known = [...(f.selectedItems ?? []), ...(f.items ?? [])];
            const label = (id) => known.find((o) => o.id === id)?.label ?? id;
            return { value: Array.isArray(v) ? v.map(label) : typeof v === "string" ? label(v) : v, format: {} };
        }
        default:
            return { value: v, format: {} };
    }
}
function Recap({ id, steps, model, headingRef, onEdit }) {
    const m = useMessages();
    const values = model.values();
    return (_jsxs("div", { className: "pt-6", children: [_jsx("h3", { id: `${id}-recap`, ref: headingRef, tabIndex: -1, className: "m-0 text-md font-heading outline-none", children: m.recapStep }), steps.map((s, i) => (_jsxs("section", { "aria-labelledby": `${id}-r${i}`, className: sectionClass, children: [_jsxs("div", { className: "flex min-w-0 flex-col items-start gap-2", children: [_jsx("h4", { id: `${id}-r${i}`, className: "m-0 text-md font-heading", children: s.title }), _jsx(Button, { size: "sm", onPress: () => onEdit(i), "aria-label": m.editValue(s.title), children: m.edit })] }), _jsx("dl", { className: "m-0 flex min-w-0 flex-col gap-3", children: inputFields(s.fields).map((f) => {
                            const { value, format } = display(f, values[f.name] ?? null);
                            return (_jsxs("div", { className: "flex min-w-0 flex-col gap-0.5", children: [_jsx("dt", { className: "text-sm text-fg-3", children: f.label }), _jsx("dd", { className: "m-0 [overflow-wrap:anywhere]", children: _jsx(FormattedValue, { value: value, ...format }) })] }, f.name));
                        }) })] }, s.id)))] }));
}
/* ---------- Formulaire ---------- */
function FormPageBody({ title, description, sections, steps, initialValues, submitLabel, onSubmit, cancelLabel, onCancel, onDirtyChange, autosave, draftKey }) {
    const m = useMessages();
    const id = useId();
    const confirm = useConfirm();
    const all = useMemo(() => (steps ?? sections ?? []).flatMap((s) => s.fields), [steps, sections]);
    // Étape en cours ; `steps.length` est le récapitulatif (D-364).
    const [step, setStep] = useState(0);
    const stepNames = useMemo(() => (steps ?? []).map((s) => new Set(inputFields(s.fields).map((f) => f.name))), [steps]);
    // Enregistrement automatique (D-511) : seulement en sections ; l'envoi passe alors par `onSave`.
    const auto = autosave && !steps ? autosave : undefined;
    const model = useFormModel(all, initialValues, auto ? auto.onSave : onSubmit, {
        // À partir de 2 erreurs, un récapitulatif en haut du formulaire (D-341).
        summary: true,
        // Erreurs du serveur : première étape en erreur, et le récapitulatif de ses seuls champs (D-364).
        onSubmitErrors: (names) => {
            const at = stepNames.findIndex((own) => names.some((n) => own.has(n)));
            if (at < 0)
                return names;
            setStep(at);
            return names.filter((n) => stepNames[at].has(n));
        },
    });
    const { dirty, status, saving } = model;
    // Enregistrement automatique : planifié à chaque saisie, envoyé si les champs sont valides (D-511).
    const saver = useAutosave(async () => (await model.submit()) !== null, model.formRef, auto?.delay ?? AUTOSAVE_DELAY);
    const rawKey = JSON.stringify(model.raw);
    const firstRaw = useRef(rawKey);
    const schedule = saver.schedule;
    useEffect(() => {
        if (!auto || rawKey === firstRaw.current)
            return;
        if (dirty)
            schedule();
    }, [rawKey, dirty, auto, schedule]);
    // Brouillon local (D-511) : gardé à chaque saisie, proposé au retour, effacé une fois enregistré.
    const [draft, setDraft] = useStoredState(`form:draft:${draftKey ?? ""}`, null);
    const [offered, setOffered] = useState(() => Boolean(draftKey && draft && JSON.stringify(draft) !== rawKey));
    useEffect(() => {
        if (!draftKey || offered)
            return;
        if (dirty)
            setDraft(model.raw);
        else if (draft !== null)
            setDraft(null);
    }, [rawKey, dirty, draftKey, offered]);
    useEffect(() => {
        if (draftKey && status === "saved")
            setDraft(null);
    }, [status, draftKey]);
    const notify = onDirtyChange;
    useEffect(() => {
        notify?.(dirty);
    }, [dirty, notify]);
    // Changement d'étape par l'utilisateur : le focus va au titre de l'étape (D-364).
    const headingRef = useRef(null);
    const [focusHeading, setFocusHeading] = useState(0);
    useEffect(() => {
        if (focusHeading)
            headingRef.current?.focus();
    }, [focusHeading]);
    const go = (index) => {
        setStep(index);
        model.clearSummary();
        setFocusHeading((n) => n + 1);
    };
    const isRecap = steps !== undefined && step === steps.length;
    // L'envoi n'arrive ici que si les champs affichés sont valides : « Suivant » ne vérifie que l'étape (D-364).
    const send = (e) => {
        e.preventDefault();
        if (steps && !isRecap)
            go(step + 1);
        else
            void model.submit();
    };
    // « Annuler » après une saisie : confirmation (D-195).
    const cancel = async () => {
        if (!onCancel)
            return;
        if (!dirty)
            return onCancel();
        const ok = await confirm({ title: m.discardTitle, message: m.discardMessage, confirmLabel: m.discard, tone: "danger" });
        if (ok)
            onCancel();
    };
    const state = status === "dirty" ? m.unsavedChanges : status === "saving" ? m.saving : status === "saved" ? m.saved : "";
    // Étapes : en erreur si un de leurs champs porte une erreur du serveur (D-364).
    const items = steps
        ? [
            ...steps.map((s, i) => {
                const failed = [...stepNames[i]].some((n) => n in model.errors);
                return { id: s.id, title: s.title, ...(s.description ? { description: s.description } : {}), ...(failed ? { status: "error" } : {}) };
            }),
            { id: `${id}-recap`, title: m.recapStep },
        ]
        : [];
    const current = steps && !isRecap ? steps[step] : undefined;
    return (_jsxs("form", { ref: model.formRef, onSubmit: send, onKeyDown: model.onKeyDown, "aria-labelledby": `${id}-title`, "aria-busy": saving || undefined, className: root, children: [_jsxs("div", { className: content, children: [_jsx(Header, { id: `${id}-title`, title: title, description: description, status: auto ? _jsx(AutosaveStatus, { state: status === "error" && saver.state === "saved" ? "failed" : saver.state, onRetry: () => void saver.retry() }) : undefined }), offered && draft && (_jsx("div", { className: "mt-3", children: _jsx(Alert, { tone: "info", title: m.draftFound, children: _jsxs("div", { className: "mt-2 flex flex-wrap gap-2", children: [_jsx(Button, { size: "sm", onPress: () => {
                                            model.replace(draft);
                                            setOffered(false);
                                        }, children: m.draftRestore }), _jsx(Button, { size: "sm", onPress: () => {
                                            setDraft(null);
                                            setOffered(false);
                                        }, children: m.draftDelete })] }) }) })), steps && (_jsx("div", { className: "mt-4 mb-2", children: _jsx(ProgressIndicator, { label: m.formSteps, steps: items, current: items[step].id, onSelect: (sid) => go(items.findIndex((s) => s.id === sid)) }) })), _jsx(ErrorSummary, { model: model }), steps ? (_jsx(_Fragment, { children: isRecap ? (_jsx(Recap, { id: id, steps: steps, model: model, headingRef: headingRef, onEdit: go })) : (current && (_jsxs("section", { "aria-labelledby": `${id}-s${step}`, className: sectionClass, children: [_jsx(SectionHead, { id: `${id}-s${step}`, title: current.title, description: current.description, headingRef: headingRef }), _jsx(FormFields, { fields: current.fields, model: model })] }, current.id))) })) : (_jsx(_Fragment, { children: (sections ?? []).map((s, i) => (_jsxs("section", { "aria-labelledby": `${id}-s${i}`, className: sectionClass, children: [_jsx(SectionHead, { id: `${id}-s${i}`, title: s.title, description: s.description }), _jsx(FormFields, { fields: s.fields, model: model })] }, `${s.title}-${i}`))) }))] }), !auto && _jsxs("footer", { className: cx("sticky bottom-0 z-10 mt-6 flex flex-wrap items-center gap-2 border-t border-line bg-surface px-(--pad) py-2.5", "max-tablet:[&>button]:flex-1"), children: [_jsxs("div", { className: "flex min-h-(--row-h) min-w-0 flex-1 items-center text-sm max-tablet:min-h-0 max-tablet:basis-full", children: [_jsx("span", { "aria-live": "polite", className: cx("text-fg-3", status === "error" && "hidden"), children: state }), status === "error" && (_jsx("span", { role: "alert", className: "text-danger", children: model.message }))] }), onCancel && (_jsx(Button, { onPress: () => void cancel(), isDisabled: saving, children: cancelLabel ?? m.cancel })), steps && step > 0 && (_jsx(Button, { onPress: () => go(step - 1), isDisabled: saving, children: m.back })), _jsx(Button, { type: "submit", variant: "primary", isPending: saving, children: steps && !isRecap ? m.forward : submitLabel })] })] }));
}
