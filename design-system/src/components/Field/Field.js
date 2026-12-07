import { jsxs as _jsxs, jsx as _jsx, Fragment as _Fragment } from "react/jsx-runtime";
/*
 * Anatomie commune des champs : libellé, cadre, aide, erreur. Spec : Field.spec.md.
 * Décisions : D-022, D-130 à D-134. Module interne, non exporté par index.ts :
 * TextInput, TextArea, Select (et ComboBox) l'importent.
 */
import { createContext, useContext, useEffect, useRef, useState } from "react";
import { FieldError } from "react-aria-components/FieldError";
import { Label } from "react-aria-components/Label";
import { Text } from "react-aria-components/Text";
import { useMessages } from "../../provider/SocleProvider";
import { cx } from "../../lib/cx";
import { Lock } from "../../icons";
const widths = {
    xs: "w-24",
    sm: "w-40",
    md: "w-60",
    lg: "w-90",
    full: "w-full",
};
/** Racine d'un champ : colonne de 4 px d'écart ; sur mobile, toute la largeur (D-133) ; désactivé à 40 %. */
export function fieldRoot(width = "full") {
    return cx("socle-box group/field flex max-w-full min-w-0 flex-col gap-1 font-sans text-md text-fg max-tablet:w-full", widths[width], "data-disabled:opacity-40");
}
/**
 * Cadre d'un champ (D-130) : fond surface, bord marqué, bord plus foncé au survol,
 * bord `--focus` au focus, de la même épaisseur, sans anneau autour (D-549), bord rouge en erreur. Lecture seule : fond gris, sans survol (D-131).
 */
export function fieldBox({ isReadOnly = false, isCode = false } = {}) {
    return cx(
    // Code (D-481) : chasse fixe à la place de la police du texte.
    "socle-box m-0 w-full min-w-0 rounded-md border text-md text-fg outline-none", isCode ? "font-mono" : "font-sans", "transition-colors duration-[var(--dur-fast)] ease-standard", 
    // Focus (D-549) : le bord prend la couleur `--focus`, même épaisseur, sans second cadre ; survol compris.
    fieldFocusBorder("data-focused"), isReadOnly
        ? "border-line bg-surface-side"
        : cx("border-line-strong bg-surface data-hovered:border-fg-3", "data-invalid:border-danger data-invalid:data-hovered:border-danger group-data-invalid/field:border-danger", "group-data-open/field:border-focus"));
}
/**
 * Bord de focus d'un cadre de champ (D-549) : le bord garde son épaisseur et prend la couleur `--focus`, survol
 * compris ; aucun anneau autour. Couleurs forcées : bord `Highlight`. `variant` : l'état qui porte le focus
 * (`data-focused` du champ, `data-focus-within` d'un groupe React Aria, `focus-within` natif).
 */
export function fieldFocusBorder(variant) {
    const map = {
        "data-focused": "data-focused:border-focus data-focused:data-hovered:border-focus forced-colors:data-focused:border-[Highlight]",
        "data-focus-within": "data-focus-within:border-focus data-focus-within:data-hovered:border-focus forced-colors:data-focus-within:border-[Highlight]",
        "focus-within": "focus-within:border-focus focus-within:hover:border-focus forced-colors:focus-within:border-[Highlight]",
    };
    return map[variant];
}
/** Liste flottante d'un Select ou d'un ComboBox (D-134) : style du DropdownMenu, au moins la largeur du cadre. */
export const listPopoverClass = "socle-box max-h-80 min-w-(--trigger-width) max-w-[max(320px,var(--trigger-width))] overflow-auto rounded-lg border border-line bg-surface-raised p-1 font-sans text-md text-fg shadow-md outline-none";
/** Option d'une liste : hauteur de ligne, mise en avant en --hover, coche à droite (D-050). */
export const optionClass = cx("flex h-(--row-h) cursor-default items-center gap-2 rounded-md px-2.5 outline-none select-none", "data-focused:bg-hover data-disabled:opacity-40");
/** En-tête d'une section de liste. */
export const sectionHeaderClass = "px-2.5 pt-1.5 pb-0.5 text-sm text-fg-3";
/** Dans un `Fieldset` `isOptional`, la légende porte « (facultatif) » une fois pour tous ses champs (D-548). */
export const OptionalGroupContext = createContext(false);
/**
 * Libellé au-dessus du champ (D-022, D-130) ; « (facultatif) » si le champ n'est pas obligatoire, sauf dans un groupe
 * déjà marqué facultatif (D-548).
 * `isReadOnly` : cadenas après le libellé, pour un groupe de choix en lecture seule (D-342).
 */
export function FieldLabel({ children, isRequired, hidden, isReadOnly, }) {
    const m = useMessages();
    const inOptionalGroup = useContext(OptionalGroupContext);
    return (_jsxs(Label, { className: cx("w-fit text-sm font-medium text-fg", hidden && "sr-only"), children: [children, !isRequired && !hidden && !inOptionalGroup && _jsxs("span", { className: "font-normal text-fg-3", children: [" ", m.optional] }), isReadOnly && !hidden && _jsx(InlineLock, {})] }));
}
/**
 * Cadenas de 14 px après un libellé : choix en lecture seule (D-342). Hors du nom accessible :
 * le lecteur d'écran dit déjà « lecture seule » (`aria-readonly`).
 */
export function InlineLock() {
    const m = useMessages();
    return (_jsx("span", { "aria-hidden": true, className: "ml-1.5 inline-flex align-[-2px] text-fg-3", title: m.readOnly, children: _jsx(Lock, { size: 14 }) }));
}
/**
 * Champ obligatoire vide (D-344) : `requiredMessage`, sinon une phrase construite à partir du
 * libellé cité (« Renseignez « Date de début ». », « Choisissez une valeur pour « Statut ». »,
 * « Cochez « J'accepte les conditions ». »), sinon le message générique. Le libellé garde sa casse ;
 * un deux-points ou un astérisque final est retiré.
 */
export function requiredText(m, kind, label, requiredMessage) {
    if (requiredMessage)
        return requiredMessage;
    const l = label?.trim().replace(/[\s:*]+$/u, "");
    if (l)
        return kind === "choice" || kind === "group" ? m.requiredPick(l) : kind === "checkbox" ? m.requiredTick(l) : m.requiredText(l);
    return kind === "choice" ? m.requiredChoice : kind === "checkbox" ? m.requiredCheckbox : kind === "group" ? m.requiredGroup : m.requiredField;
}
export function errorText(v, m, kind = "text", label, requiredMessage) {
    const d = v.validationDetails;
    if (d?.valueMissing)
        return requiredText(m, kind, label, requiredMessage);
    if (d?.typeMismatch)
        return kind === "email" ? m.invalidEmail : kind === "url" ? m.invalidUrl : m.invalidValue;
    if (d?.customError || !d)
        return v.validationErrors.join(" ") || m.invalidValue;
    return m.invalidValue;
}
/**
 * Sous le champ : l'aide, puis l'erreur qui prend sa place (D-130).
 * `error` : erreur imposée par l'app, prioritaire (D-132).
 */
export function FieldHelp({ description, error, kind, extra, label, requiredMessage, }) {
    const m = useMessages();
    return (_jsxs(_Fragment, { children: [(description || extra) && (_jsxs("div", { className: "flex gap-2 group-data-invalid/field:[&>.socle-desc]:hidden", children: [description && (_jsx(Text, { slot: "description", className: "socle-desc text-sm text-fg-3", children: description })), extra] })), _jsx(FieldError, { className: "text-sm text-danger", children: (v) => error ?? errorText(v, m, kind, label, requiredMessage) })] }));
}
/** Cadenas de la lecture seule (D-131). */
export function ReadOnlyLock() {
    const m = useMessages();
    return (_jsx("span", { className: "pointer-events-none absolute top-0 right-2.5 flex h-(--row-h) items-center text-fg-3", title: m.readOnly, children: _jsx(Lock, { size: 14, "aria-hidden": true }) }));
}
/**
 * Limite de caractères dépassable (D-343) : pas d'attribut `maxlength` ; au-delà de `max`,
 * la vérification refuse la valeur avec « Saisissez n caractères au plus. ».
 */
export function withMaxLength(validate, max, m) {
    if (max === undefined)
        return validate;
    return (v) => (v.length > max ? m.tooLong(max) : (validate?.(v) ?? null));
}
/**
 * Compteur de caractères (D-343) : « 12 / 500 » en `--fg-3` ; au-delà de la limite,
 * « 4 caractères en trop » en `--danger`. Une seule zone `aria-live="polite"` le lit 1 s après la
 * dernière frappe. `hideUnder` : compteur visible seulement au-delà de la limite (TextInput, InlineEdit).
 */
export function CharCount({ id, length, max, hideUnder = false }) {
    const m = useMessages();
    const over = length - max;
    const shown = over > 0 ? m.charsOver(over) : m.charCount(length, max);
    const spoken = over > 0 ? m.charsOver(over) : hideUnder ? "" : m.charsLeft(max - length);
    const [said, setSaid] = useState("");
    // Rien n'est lu à l'ouverture : seulement quand le texte à lire change, 1 s après la dernière frappe.
    const last = useRef(spoken);
    useEffect(() => {
        if (spoken === last.current)
            return;
        const t = setTimeout(() => {
            last.current = spoken;
            setSaid(spoken);
        }, 1000);
        return () => clearTimeout(t);
    }, [spoken]);
    return (_jsxs(_Fragment, { children: [(!hideUnder || over > 0) && (_jsx("span", { id: id, className: cx("ml-auto shrink-0 text-xs", over > 0 ? "text-danger" : "text-fg-3"), children: shown })), _jsx("span", { "aria-live": "polite", className: "sr-only", children: said })] }));
}
/** Retire les clés à `undefined` (exactOptionalPropertyTypes) avant de passer des props à React Aria. */
export function defined(o) {
    return Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined));
}
