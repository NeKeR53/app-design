import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
/*
 * Formulaire déclaratif : modèle de champ, valeurs, envoi et rendu des champs.
 * Partagé par FormPage et le formulaire en modale (useOpenForm). Spec : templates/FormPage/FormPage.spec.md.
 * Décisions : D-190 à D-192, D-196 ; D-341 (récapitulatif des erreurs), D-344 (message d'obligation) ; D-364 (étapes).
 * Module interne : seuls les types sont exportés par index.ts.
 */
import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { AlertTriangle } from "../icons";
import { useMessages } from "../provider/SocleProvider";
import { Checkbox, CheckboxGroup } from "../components/Checkbox/Checkbox";
import { ComboBox } from "../components/ComboBox/ComboBox";
import { Fieldset } from "../components/Fieldset/Fieldset";
import { RadioButtonGroup } from "../components/RadioButtonGroup/RadioButtonGroup";
import { Select } from "../components/Select/Select";
import { TextArea } from "../components/TextArea/TextArea";
import { TextInput } from "../components/TextInput/TextInput";
import { cx, nativeFocusRing } from "./cx";
/* ---------- Valeurs ---------- */
/** Les champs qui portent une valeur, fieldsets dépliés. */
export function inputFields(fields) {
    return fields.flatMap((f) => (f.type === "fieldset" ? f.fields : [f]));
}
const text = (v) => (typeof v === "string" ? v : typeof v === "number" ? String(v) : "");
const key = (v) => (typeof v === "string" ? v : typeof v === "number" ? String(v) : null);
const list = (v) => (Array.isArray(v) ? v.map(String) : []);
const truthy = (v) => v === true || v === 1 || v === "1" || v === "true";
/** Valeur de départ, sous la forme tenue par le champ (un nombre est tenu en texte). */
function rawOf(f, given) {
    const v = given === undefined ? f.defaultValue : given;
    switch (f.type) {
        case "number":
            return typeof v === "number" ? String(v).replace(".", ",") : text(v);
        case "select":
        case "radio":
            return key(v);
        case "combobox":
            return f.selectionMode === "multiple" ? list(v) : key(v);
        case "checkbox":
            return truthy(v);
        case "checkboxGroup":
            return list(v);
        default:
            return text(v);
    }
}
function initialRaw(fields, initial) {
    const src = (initial ?? {});
    return Object.fromEntries(fields.map((f) => [f.name, rawOf(f, src[f.name])]));
}
/** Nombre saisi : virgule acceptée, espaces ignorés ; `null` si vide, `NaN` si illisible. */
function parseNumber(s) {
    const t = s.replace(/\s/g, "").replace(",", ".");
    return t === "" ? null : Number(t);
}
function valueOf(f, raw) {
    switch (f.type) {
        case "number":
            return parseNumber(raw);
        case "password":
            return raw;
        case undefined:
        case "text":
        case "email":
        case "url":
        case "tel":
        case "textarea":
            return raw.trim();
        default:
            return raw;
    }
}
function toValues(fields, raw) {
    return Object.fromEntries(fields.map((f) => [f.name, valueOf(f, raw[f.name])]));
}
/** Vérification d'un nombre : format, bornes, puis la règle du champ. */
function checkNumber(f, s, values, m) {
    const n = parseNumber(s);
    if (n !== null && Number.isNaN(n))
        return m.invalidNumber;
    if (n !== null && f.min !== undefined && n < f.min)
        return m.numberTooSmall(f.min);
    if (n !== null && f.max !== undefined && n > f.max)
        return m.numberTooLarge(f.max);
    return f.validate?.(n, values);
}
/** Champs d'une ligne où Entrée envoie (comportement natif). */
const LINE_TYPES = new Set(["text", "email", "url", "tel", "password", "search"]);
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
/** Focus sur le premier champ en erreur du formulaire (D-132). */
function focusFirstInvalid(form) {
    const el = form?.querySelector("[aria-invalid=true], [data-invalid] input:not([type=hidden]), [data-invalid] button, [data-invalid] textarea");
    el?.focus();
}
/** Chaque champ rendu est enveloppé par `data-form-field="<name>"` (sans effet sur la mise en page). */
const FIELD_ATTR = "data-form-field";
/** Focus sur le premier contrôle d'un champ : le texte, le bouton d'une liste, la première case. */
function focusFieldIn(form, name) {
    const box = form?.querySelector(`[${FIELD_ATTR}="${CSS.escape(name)}"]`);
    box?.querySelector("input:not([type=hidden]):not(:disabled), textarea:not(:disabled), button:not(:disabled), [contenteditable=true]")?.focus();
}
/** Le récapitulatif apparaît à partir de 2 champs en erreur ; avec un seul, le focus va au champ (D-341). */
const SUMMARY_MIN = 2;
export function useFormModel(all, initialValues, onSubmit, options = {}) {
    const withSummary = options.summary ?? false;
    const m = useMessages();
    const fields = useMemo(() => inputFields(all), [all]);
    const [baseline, setBaseline] = useState(() => initialRaw(fields, initialValues));
    const [raw, setRaw] = useState(baseline);
    const [errors, setErrors] = useState({});
    const [status, setStatus] = useState("idle");
    const [message, setMessage] = useState(null);
    const [focusErrors, setFocusErrors] = useState(0);
    const [summary, setSummary] = useState(null);
    const [focusSummary, setFocusSummary] = useState(0);
    const formRef = useRef(null);
    const summaryRef = useRef(null);
    const rawRef = useRef(raw);
    rawRef.current = raw;
    const busy = useRef(false);
    const submitRef = useRef(onSubmit);
    submitRef.current = onSubmit;
    const routeRef = useRef(options.onSubmitErrors);
    routeRef.current = options.onSubmitErrors;
    const dirty = !same(raw, baseline);
    const set = useCallback((name, value) => {
        setRaw((r) => ({ ...r, [name]: value }));
        setErrors((e) => {
            if (!(name in e))
                return e;
            const next = { ...e };
            delete next[name];
            return next;
        });
        setStatus((s) => (s === "saving" ? s : "dirty"));
    }, []);
    const values = useCallback(() => toValues(fields, rawRef.current), [fields]);
    const replace = useCallback((next) => {
        setRaw(next);
        setErrors({});
        setStatus("dirty");
    }, []);
    useEffect(() => {
        if (focusErrors)
            focusFirstInvalid(formRef.current);
    }, [focusErrors]);
    useEffect(() => {
        if (focusSummary)
            summaryRef.current?.focus();
    }, [focusSummary]);
    /** Montre le récapitulatif pour ces champs, ou le retire ; rend vrai s'il est affiché. */
    const showSummary = useCallback((names) => {
        if (!withSummary)
            return false;
        if (names.length < SUMMARY_MIN) {
            setSummary(null);
            return false;
        }
        setSummary(names);
        setFocusSummary((n) => n + 1);
        return true;
    }, [withSummary]);
    // Vérification du navigateur à l'envoi : un événement `invalid` par champ en erreur, dans l'ordre du formulaire,
    // tous dans la même tâche. React Aria met déjà le focus sur le premier ; le récapitulatif le prend ensuite.
    useEffect(() => {
        const form = formRef.current;
        if (!withSummary || !form)
            return;
        let batch = null;
        let timer;
        const onInvalid = (e) => {
            const name = e.target.closest(`[${FIELD_ATTR}]`)?.getAttribute(FIELD_ATTR);
            if (!batch) {
                batch = [];
                timer = setTimeout(() => {
                    const names = batch ?? [];
                    batch = null;
                    showSummary(names);
                }, 0);
            }
            if (name && !batch.includes(name))
                batch.push(name);
        };
        form.addEventListener("invalid", onInvalid, true);
        return () => {
            form.removeEventListener("invalid", onInvalid, true);
            clearTimeout(timer);
        };
    }, [withSummary, showSummary]);
    const focusField = useCallback((name) => focusFieldIn(formRef.current, name), []);
    const clearSummary = useCallback(() => setSummary(null), []);
    const submit = useCallback(async () => {
        if (busy.current)
            return null;
        const sent = rawRef.current;
        const v = toValues(fields, sent);
        busy.current = true;
        setStatus("saving");
        setMessage(null);
        try {
            const result = await submitRef.current?.(v);
            if (result && ((result.errors && Object.keys(result.errors).length > 0) || result.message)) {
                const errs = result.errors ?? {};
                setErrors(errs);
                setMessage(result.message ?? m.fixErrors);
                setStatus("error");
                const names = fields.filter((f) => f.name in errs).map((f) => f.name);
                const shown = routeRef.current?.(names) ?? names;
                if (!showSummary(shown))
                    setFocusErrors((n) => n + 1);
                return null;
            }
            setSummary(null);
            setBaseline(sent);
            setErrors({});
            setStatus("saved");
            return v;
        }
        catch (e) {
            setMessage(e instanceof Error && e.message ? e.message : m.saveFailed);
            setStatus("error");
            return null;
        }
        finally {
            busy.current = false;
        }
    }, [fields, m, showSummary]);
    // Entrée dans un champ d'une ligne, et Mod+Entrée de partout, envoient (D-196). Entrée est traitée ici
    // plutôt que laissée au navigateur : le bouton d'envoi peut être hors du <form> (pied de la modale).
    const onKeyDown = useCallback((e) => {
        if (e.key !== "Enter" || e.defaultPrevented || e.nativeEvent.isComposing)
            return;
        const t = e.target;
        const oneLine = t instanceof HTMLInputElement && LINE_TYPES.has(t.type) && !t.hasAttribute("role");
        if (!(e.metaKey || e.ctrlKey) && !oneLine)
            return;
        e.preventDefault();
        formRef.current?.requestSubmit();
    }, []);
    return {
        fields,
        raw,
        set,
        replace,
        errors,
        dirty,
        status: status === "dirty" && !dirty ? "idle" : status,
        message,
        saving: status === "saving",
        values,
        submit,
        formRef,
        summary,
        summaryRef,
        focusField,
        clearSummary,
        onKeyDown,
    };
}
/* ---------- Rendu des champs ---------- */
/** Retire les clés à `undefined` (exactOptionalPropertyTypes). */
function opt(o) {
    return Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined));
}
function Control({ field: f, model }) {
    const m = useMessages();
    const value = model.raw[f.name];
    const onChange = (v) => model.set(f.name, v);
    const common = opt({ name: f.name, description: f.description, isRequired: f.isRequired, isDisabled: f.isDisabled, error: model.errors[f.name] });
    const required = opt({ requiredMessage: f.requiredMessage });
    // La règle du champ reçoit aussi les autres valeurs (D-192).
    const check = (rule) => (rule ? (v) => rule(v, model.values()) : undefined);
    switch (f.type) {
        case "number":
            return (_jsx(TextInput, { ...common, ...required, ...opt({ placeholder: f.placeholder }), label: f.label, width: f.width ?? "sm", value: value, onChange: onChange, validate: (s) => checkNumber(f, s, model.values(), m) }));
        case "textarea":
            return (_jsx(TextArea, { ...common, ...required, ...opt({ placeholder: f.placeholder, maxLength: f.maxLength, minRows: f.minRows, maxRows: f.maxRows, width: f.width, validate: check(f.validate) }), label: f.label, value: value, onChange: onChange }));
        case "select":
            return (_jsx(Select, { ...common, ...required, ...opt({ placeholder: f.placeholder, width: f.width, validate: check(f.validate) }), label: f.label, options: f.options, value: value, onChange: onChange }));
        case "combobox": {
            const source = opt({ items: f.items, loadItems: f.loadItems, selectedItems: f.selectedItems, allowsCustomValue: f.allowsCustomValue, onCreate: f.onCreate, placeholder: f.placeholder, width: f.width });
            const rule = f.validate;
            return f.selectionMode === "multiple" ? (_jsx(ComboBox, { ...common, ...required, ...source, ...opt({ validate: rule ? (v) => rule(v, model.values()) : undefined }), selectionMode: "multiple", label: f.label, value: value, onChange: onChange })) : (_jsx(ComboBox, { ...common, ...required, ...source, ...opt({ validate: rule ? (v) => rule(v, model.values()) : undefined }), label: f.label, value: value, onChange: onChange }));
        }
        case "radio":
            return (_jsx(RadioButtonGroup, { ...common, ...required, ...opt({ orientation: f.orientation, validate: check(f.validate) }), label: f.label, value: value, onChange: onChange, children: f.options.map((o) => (_jsx(RadioButtonGroup.Option, { value: o.value, ...opt({ description: o.description, isDisabled: o.isDisabled }), children: o.label }, o.value))) }));
        case "checkbox":
            return (_jsx(Checkbox, { ...common, ...required, ...opt({ validate: check(f.validate) }), isSelected: value, onChange: onChange, children: f.label }));
        case "checkboxGroup":
            return (_jsx(CheckboxGroup, { ...common, ...required, ...opt({ orientation: f.orientation, validate: check(f.validate) }), label: f.label, value: value, onChange: onChange, children: f.options.map((o) => (_jsx(Checkbox, { value: o.value, ...opt({ description: o.description, isDisabled: o.isDisabled }), children: o.label }, o.value))) }));
        default:
            return (_jsx(TextInput, { ...common, ...required, ...opt({ placeholder: f.placeholder, autoComplete: f.autoComplete, maxLength: f.maxLength, width: f.width, validate: check(f.validate) }), type: f.type ?? "text", label: f.label, value: value, onChange: onChange }));
    }
}
/** Les champs, l'un sous l'autre, 16 px d'écart (D-191). */
export function FormFields({ fields, model }) {
    const field = (f) => (_jsx("div", { [FIELD_ATTR]: f.name, className: "contents", children: _jsx(Control, { field: f, model: model }) }, f.name));
    return (_jsx("div", { className: "flex min-w-0 flex-col gap-4", children: fields.map((f) => f.type === "fieldset" ? (_jsx(Fieldset, { legend: f.legend, ...opt({ description: f.description, isOptional: f.isOptional, isDisabled: f.isDisabled }), children: f.fields.map(field) }, `fieldset:${f.legend}`)) : (field(f))) }));
}
/**
 * Récapitulatif des erreurs (D-341) : à partir de 2 champs en erreur à l'envoi, un encart en haut du
 * formulaire, bord `--danger`, « n erreurs à corriger » et un lien par champ, dans l'ordre du formulaire.
 * Il prend le focus ; un lien met le focus dans son champ. Il se met à jour au prochain envoi.
 */
export function ErrorSummary({ model }) {
    const m = useMessages();
    const id = useId();
    const items = (model.summary ?? []).flatMap((n) => model.fields.filter((f) => f.name === n));
    if (items.length === 0)
        return null;
    return (_jsxs("div", { ref: model.summaryRef, role: "alert", tabIndex: -1, "aria-labelledby": id, className: cx("socle-box mb-4 rounded-md border border-danger bg-surface px-3 py-2.5 text-md", nativeFocusRing), children: [_jsxs("p", { id: id, className: "m-0 flex items-center gap-1.5 font-medium text-danger", children: [_jsx(AlertTriangle, { size: 14, className: "shrink-0", "aria-hidden": true }), m.errorSummary(items.length)] }), _jsx("ul", { className: "m-0 mt-1.5 flex list-none flex-col gap-1 p-0 pl-5", children: items.map((f) => (_jsx("li", { children: _jsx("a", { href: `#${f.name}`, onClick: (e) => {
                            e.preventDefault();
                            model.focusField(f.name);
                        }, className: cx("rounded-sm text-danger underline underline-offset-2 hover:no-underline", nativeFocusRing), children: f.label }) }, f.name))) })] }));
}
