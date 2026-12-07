import { jsx as _jsx, Fragment as _Fragment, jsxs as _jsxs } from "react/jsx-runtime";
/*
 * ComboBox : champ de formulaire qui propose une liste de choix pendant la saisie.
 * Choix simple ou multiple, source locale ou asynchrone (D-140).
 * Spec : ComboBox.spec.md. Décisions : D-140 à D-147 ; D-482 (texte piloté par l'app) ; D-487 (liste fournie par l'app : attente,
 * erreur, ligne « Créer », limite d'affichage) ; anatomie des champs : Field.spec.md (D-130 à D-134).
 * Le champ n'est pas un ComboBox de React Aria (étiquettes, « Ajouter », lignes d'attente dans la liste) :
 * il fournit lui-même les contextes de libellé, d'aide et d'erreur pour reprendre les pièces de Field.
 */
import { Fragment, useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { FieldErrorContext } from "react-aria-components/FieldError";
import { LabelContext } from "react-aria-components/Label";
import { Popover } from "react-aria-components/Popover";
import { TextContext } from "react-aria-components/Text";
import { useMessages } from "../../provider/SocleProvider";
import { buttonReset, cx } from "../../lib/cx";
import { Check, ChevronDown, Plus, X } from "../../icons";
import { Spinner } from "../Spinner/Spinner";
import { FieldHelp, FieldLabel, ReadOnlyLock, fieldBox, fieldRoot, listPopoverClass, optionClass, requiredText, sectionHeaderClass } from "../Field/Field";
import { TopLayer } from "../../lib/topLayer";
/** Seuils de la recherche distante, communs avec la barre de recherche (D-080, D-145). */
const MIN_CHARS = 2;
const DELAY = 300;
/** Validité « vide », complétée selon la vérification (D-132). */
const VALID = {
    badInput: false,
    customError: false,
    patternMismatch: false,
    rangeOverflow: false,
    rangeUnderflow: false,
    stepMismatch: false,
    tooLong: false,
    tooShort: false,
    typeMismatch: false,
    valid: true,
    valueMissing: false,
};
const norm = (s) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
/** Met en gras le texte cherché, sans casse ni accents (D-087). */
function highlight(text, query) {
    const q = norm(query.trim());
    if (!q)
        return text;
    const chars = Array.from(text);
    const starts = [];
    let flat = "";
    for (const c of chars) {
        starts.push(flat.length);
        flat += norm(c);
    }
    const at = flat.indexOf(q);
    if (at < 0)
        return text;
    const from = starts.findIndex((s) => s >= at);
    let to = starts.findIndex((s) => s >= at + q.length);
    if (to < 0)
        to = chars.length;
    return (_jsxs(_Fragment, { children: [chars.slice(0, from).join(""), _jsx("strong", { className: "font-semibold", children: chars.slice(from, to).join("") }), chars.slice(to).join("")] }));
}
let createdSeq = 0;
export function ComboBox(props) {
    const { label, hideLabel = false, description, isRequired = false, requiredMessage, error, isDisabled = false, isReadOnly = false, width = "full", name, placeholder, items, loadItems, selectedItems, allowsCustomValue = false, onCreate, autoFocus, isLoading = false, loadError, onRetry, createAction, emptyMessage, maxVisibleItems, } = props;
    const multiple = props.selectionMode === "multiple";
    const m = useMessages();
    const baseId = useId();
    const inputId = `${baseId}-input`;
    const listId = `${baseId}-list`;
    const labelId = `${baseId}-label`;
    const helpId = `${baseId}-help`;
    const errId = `${baseId}-error`;
    const rootRef = useRef(null);
    const frameRef = useRef(null);
    const inputRef = useRef(null);
    const listRef = useRef(null);
    /* ---------- Valeur (contrôlée ou non) ---------- */
    const toIds = (v) => (Array.isArray(v) ? v : v ? [v] : []);
    const [ownIds, setOwnIds] = useState(() => toIds(props.defaultValue));
    const ids = props.value !== undefined ? toIds(props.value) : ownIds;
    const setIds = (next) => {
        if (props.value === undefined)
            setOwnIds(next);
        if (props.selectionMode === "multiple")
            props.onChange?.(next);
        else
            props.onChange?.(next[0] ?? null);
    };
    /* ---------- Éléments connus, pour retrouver les libellés ---------- */
    const known = useRef(new Map());
    for (const it of items ?? [])
        known.current.set(it.id, it);
    for (const it of selectedItems ?? [])
        known.current.set(it.id, it);
    const labelOf = (id) => known.current.get(id)?.label ?? id;
    const selectedLabel = !multiple && ids[0] ? labelOf(ids[0]) : "";
    /* ---------- Texte, liste ---------- */
    // Choix simple : l'app peut piloter le texte (D-482) ; sinon le champ le garde.
    const single = props.selectionMode !== "multiple" ? props : null;
    const textControlled = single?.inputValue !== undefined;
    const [ownText, setOwnText] = useState(selectedLabel);
    const text = single?.inputValue ?? ownText;
    const setText = (next) => {
        if (!textControlled)
            setOwnText(next);
        if (next !== text)
            single?.onInputChange?.(next);
    };
    const [typed, setTyped] = useState(false); // le texte vient de la frappe : il filtre
    const [open, setOpen] = useState(false);
    const [hlState, setHlState] = useState({ key: "", i: -1 });
    const [armed, setArmed] = useState(null); // étiquette mise en avant (D-147)
    const [focused, setFocused] = useState(false);
    // En choix simple, le texte suit la valeur quand on n'est pas en train de taper, sauf s'il est à l'app (D-482).
    useEffect(() => {
        if (!multiple && !focused && !textControlled)
            setOwnText(selectedLabel);
    }, [multiple, focused, selectedLabel, textControlled]);
    /* ---------- Source asynchrone (D-145, D-081, D-082) ---------- */
    const [remote, setRemote] = useState({ status: "short" });
    const abort = useRef(null);
    const timer = useRef(undefined);
    const load = useCallback((q) => {
        if (!loadItems)
            return;
        abort.current?.abort();
        const ctrl = new AbortController();
        abort.current = ctrl;
        setRemote({ status: "loading" });
        Promise.resolve()
            .then(() => loadItems(q, ctrl.signal))
            .then((found) => {
            if (ctrl.signal.aborted)
                return; // seule la réponse à la dernière saisie compte
            for (const it of found)
                known.current.set(it.id, it);
            setRemote({ status: "done", items: found });
        })
            .catch(() => {
            if (!ctrl.signal.aborted)
                setRemote({ status: "error" });
        });
    }, [loadItems]);
    const request = (q) => {
        if (!loadItems)
            return;
        clearTimeout(timer.current);
        abort.current?.abort();
        if (q.trim().length < MIN_CHARS) {
            setRemote({ status: "short" });
            return;
        }
        setRemote({ status: "loading" });
        timer.current = setTimeout(() => load(q.trim()), DELAY);
    };
    useEffect(() => () => {
        clearTimeout(timer.current);
        abort.current?.abort();
    }, []);
    /* ---------- Lignes de la liste ---------- */
    const query = typed ? text.trim() : "";
    const found = useMemo(() => {
        if (loadItems)
            return remote.status === "done" ? remote.items : [];
        const q = norm(query);
        return (items ?? []).filter((it) => !q || norm(it.label).includes(q));
    }, [items, loadItems, remote, query]);
    // Source locale chargée par l'app : attente et erreur viennent de l'app (D-487).
    const localWait = !loadItems && isLoading;
    const localError = !loadItems && !isLoading && loadError ? loadError : null;
    const visible = useMemo(() => (maxVisibleItems !== undefined && found.length > maxVisibleItems ? found.slice(0, Math.max(0, maxVisibleItems)) : found), [found, maxVisibleItems]);
    const hidden = found.length - visible.length;
    const rows = useMemo(() => {
        const r = [];
        const exact = found.some((it) => norm(it.label) === norm(query));
        const ready = loadItems ? remote.status === "done" || remote.status === "error" : !isLoading;
        if (allowsCustomValue && query && !exact && ready)
            r.push({ kind: "add", text: query });
        for (const it of visible)
            r.push({ kind: "item", item: it });
        if (createAction && !allowsCustomValue && query && !exact && ready)
            r.push({ kind: "create", text: query });
        return r;
    }, [found, visible, query, allowsCustomValue, createAction, loadItems, isLoading, remote.status]);
    const enabled = (i) => {
        const row = rows[i];
        return row !== undefined && !(row.kind === "item" && row.item.isDisabled);
    };
    /** Le premier élément trouvé est mis en avant ; « Ajouter » seulement s'il n'y en a aucun (D-142). */
    const firstHl = (list) => {
        const i = list.findIndex((r) => r.kind === "item" && !r.item.isDisabled);
        return i >= 0 ? i : list.length ? 0 : -1;
    };
    // La mise en avant vaut pour un jeu de lignes : quand les lignes changent, on revient au défaut
    // (le premier élément trouvé si l'on a tapé, rien sinon), sans attendre un effet.
    const rowsKey = `${query}|${rows.map((r) => (r.kind === "item" ? r.item.id : r.kind)).join(",")}`;
    const hl = hlState.key === rowsKey ? hlState.i : query ? firstHl(rows) : -1;
    const setHl = (i) => setHlState({ key: rowsKey, i });
    const openList = () => {
        if (isReadOnly || isDisabled)
            return;
        setOpen(true);
        if (!typed)
            request("");
    };
    const closeList = () => {
        setOpen(false);
        setHl(-1);
    };
    /* ---------- Vérification (D-132) ---------- */
    const value = multiple ? ids : (ids[0] ?? null);
    const check = (() => {
        // Texte piloté par l'app sans choix (D-482) : le texte saisi tient lieu de valeur pour l'obligation (D-487).
        if (isRequired && ids.length === 0 && !(textControlled && text.trim()))
            return { missing: true, custom: null };
        const v = props.validate;
        return { missing: false, custom: v?.(value) ?? null };
    })();
    const checkText = check.missing ? requiredText(m, "choice", label, requiredMessage) : check.custom;
    const [dirty, setDirty] = useState(false);
    const [shown, setShown] = useState(null); // vérification affichée, figée jusqu'à la prochaine sortie (D-132)
    const isInvalid = Boolean(error) || Boolean(shown && (shown.missing || shown.custom));
    const validation = {
        isInvalid,
        validationErrors: error ? [error] : shown?.custom ? [shown.custom] : [],
        validationDetails: isInvalid ? { ...VALID, valid: false, valueMissing: !error && Boolean(shown?.missing), customError: Boolean(error || shown?.custom) } : VALID,
    };
    // Le champ natif porte la vérification : l'envoi du formulaire déclenche l'événement `invalid`.
    useEffect(() => {
        inputRef.current?.setCustomValidity(error ?? checkText ?? "");
    }, [error, checkText]);
    /* ---------- Actions ---------- */
    const choose = async (i) => {
        const row = rows[i];
        if (!row || !enabled(i))
            return;
        if (row.kind === "create") {
            // « Créer … » ne choisit rien : l'app ouvre son écran de création (D-487).
            closeList();
            createAction?.onAction(row.text);
            return;
        }
        let item;
        if (row.kind === "add") {
            item = onCreate ? await onCreate(row.text) : { id: `${row.text}#${++createdSeq}`, label: row.text };
            known.current.set(item.id, item);
        }
        else
            item = row.item;
        setDirty(true);
        if (multiple) {
            setIds(ids.includes(item.id) ? ids.filter((x) => x !== item.id) : [...ids, item.id]);
            setText("");
            setTyped(false);
            setArmed(null);
            if (loadItems)
                request("");
            // La liste reste ouverte (D-144).
        }
        else {
            setIds([item.id]);
            setText(item.label);
            setTyped(false);
            closeList();
        }
        inputRef.current?.focus();
    };
    const remove = (index) => {
        setDirty(true);
        setIds(ids.filter((_, i) => i !== index));
        setArmed(null);
        inputRef.current?.focus();
    };
    const restoreText = () => {
        setText(multiple ? "" : selectedLabel);
        setTyped(false);
    };
    const move = (dir) => {
        const n = rows.length;
        if (!n)
            return;
        let i = hl;
        for (let step = 0; step < n; step++) {
            i = i < 0 ? (dir > 0 ? 0 : n - 1) : (i + dir + n) % n;
            if (enabled(i)) {
                setHl(i);
                return;
            }
        }
    };
    const onKeyDown = (e) => {
        const atStart = e.currentTarget.selectionStart === 0 && e.currentTarget.selectionEnd === 0;
        if (e.key === "ArrowDown" || e.key === "ArrowUp") {
            e.preventDefault();
            if (!open)
                openList();
            else
                move(e.key === "ArrowDown" ? 1 : -1);
        }
        else if (e.key === "Enter") {
            if (open && hl >= 0) {
                e.preventDefault();
                void choose(hl);
            }
        }
        else if (e.key === "Escape") {
            if (open) {
                e.preventDefault();
                closeList();
            }
            else if (!textControlled && (typed || text !== (multiple ? "" : selectedLabel))) {
                e.preventDefault();
                restoreText();
            }
        }
        else if (multiple && ids.length && (e.key === "Backspace" || e.key === "Delete") && (armed !== null || (!text && e.key === "Backspace"))) {
            e.preventDefault();
            if (armed !== null)
                remove(armed);
            else
                setArmed(ids.length - 1);
        }
        else if (multiple && ids.length && e.key === "ArrowLeft" && (armed !== null || atStart)) {
            e.preventDefault();
            setArmed(armed === null ? ids.length - 1 : Math.max(0, armed - 1));
        }
        else if (multiple && armed !== null && e.key === "ArrowRight") {
            e.preventDefault();
            setArmed(armed < ids.length - 1 ? armed + 1 : null);
        }
        else if (e.key === "Tab") {
            closeList();
        }
        else
            setArmed(null);
    };
    const onBlur = () => {
        setTimeout(() => {
            const active = document.activeElement;
            if (rootRef.current?.contains(active) || listRef.current?.contains(active))
                return;
            setFocused(false);
            closeList();
            setArmed(null);
            // La valeur ne change jamais sans un choix (D-147) ; un texte piloté par l'app reste tel quel (D-482).
            if (textControlled)
                setTyped(false);
            else
                restoreText();
            if (dirty)
                setShown(check);
        }, 0);
    };
    const checkRef = useRef(check);
    checkRef.current = check;
    // Envoi du formulaire : l'erreur s'affiche ; le premier champ en erreur reçoit le focus (D-132).
    useEffect(() => {
        const input = inputRef.current;
        if (!input)
            return;
        const onInvalid = (e) => {
            e.preventDefault();
            setShown(checkRef.current);
            if (input.form?.querySelector(":invalid") === input)
                input.focus();
        };
        input.addEventListener("invalid", onInvalid);
        return () => input.removeEventListener("invalid", onInvalid);
    }, []);
    /* ---------- Rendu ---------- */
    const hasIcon = rows.some((r) => r.kind === "item" && r.item.icon);
    const activeId = open && hl >= 0 ? `${listId}-${hl}` : undefined;
    const loading = open && (loadItems ? remote.status === "loading" : localWait);
    const describedBy = [description && !isInvalid ? helpId : null, isInvalid ? errId : null].filter(Boolean).join(" ") || undefined;
    const [hovered, setHovered] = useState(false);
    return (_jsxs("div", { ref: rootRef, className: fieldRoot(width), "data-disabled": isDisabled || undefined, "data-invalid": isInvalid || undefined, children: [_jsx(LabelContext.Provider, { value: { htmlFor: inputId, id: labelId }, children: _jsx(FieldLabel, { isRequired: isRequired, hidden: hideLabel, children: label }) }), _jsxs("div", { ref: frameRef, "data-focused": focused || undefined, "data-hovered": (hovered && !isDisabled) || undefined, "data-invalid": isInvalid || undefined, onMouseEnter: () => setHovered(true), onMouseLeave: () => setHovered(false), onMouseDown: (e) => {
                    if (e.target === e.currentTarget && !isDisabled) {
                        e.preventDefault();
                        inputRef.current?.focus();
                    }
                }, className: cx(fieldBox({ isReadOnly }), "relative flex min-h-(--row-h) cursor-text items-center gap-1 pl-2.5", isReadOnly ? "pr-8" : "pr-[3px]", multiple && "flex-wrap py-[3px]"), children: [multiple && ids.length > 0 && (_jsx("span", { role: "group", "aria-label": m.chosenItems(label), className: "contents", children: ids.map((id, i) => (_jsxs("span", { className: cx("inline-flex h-[calc(var(--row-h)-10px)] max-w-[200px] shrink-0 items-center gap-0.5 rounded-sm bg-selected text-sm text-fg", isReadOnly ? "px-1.5" : "pl-1.5", armed === i && "outline-1 outline-focus outline-solid"), children: [_jsx("span", { className: "truncate", title: labelOf(id), children: labelOf(id) }), !isReadOnly && (_jsx("button", { type: "button", tabIndex: -1, disabled: isDisabled, "aria-label": m.removeItem(labelOf(id)), onMouseDown: (e) => e.preventDefault(), onClick: () => remove(i), className: cx(buttonReset, "inline-grid size-[18px] place-items-center rounded-[3px] text-fg-2 hover:bg-line-strong hover:text-fg"), children: _jsx(X, { size: 12 }) }))] }, id))) })), _jsx("input", { ref: inputRef, id: inputId, role: "combobox", "aria-expanded": open, "aria-controls": open ? listId : undefined, "aria-autocomplete": "list", "aria-activedescendant": activeId, "aria-describedby": describedBy, "aria-labelledby": labelId, "aria-invalid": isInvalid || undefined, "aria-required": isRequired || undefined, autoComplete: "off", autoFocus: autoFocus, disabled: isDisabled, readOnly: isReadOnly, placeholder: multiple && ids.length ? "" : placeholder, value: text, onChange: (e) => {
                            const v = e.target.value;
                            setText(v);
                            setTyped(true);
                            setArmed(null);
                            setDirty(true);
                            if (!isReadOnly)
                                setOpen(true);
                            request(v);
                        }, onKeyDown: onKeyDown, onFocus: () => setFocused(true), onBlur: onBlur, className: "h-[calc(var(--row-h)-2px)] min-w-[60px] flex-1 border-0 bg-transparent p-0 px-0.5 font-[inherit] text-[length:inherit] text-fg outline-none placeholder:text-fg-3" }), _jsxs("span", { className: "ml-auto flex shrink-0 items-center gap-0.5 self-center", children: [loading && _jsx(Spinner, { label: m.searching }), isReadOnly ? null : (_jsx("button", { type: "button", tabIndex: -1, disabled: isDisabled, "aria-label": m.showChoices, "aria-expanded": open, onMouseDown: (e) => {
                                    e.preventDefault();
                                    inputRef.current?.focus();
                                    if (open)
                                        closeList();
                                    else
                                        openList();
                                }, className: cx(buttonReset, "inline-grid size-6 place-items-center rounded-sm text-fg-2 hover:bg-hover hover:text-fg"), children: _jsx(ChevronDown, {}) }))] }), isReadOnly && _jsx(ReadOnlyLock, {})] }), _jsx(TextContext.Provider, { value: { slots: { description: { id: helpId }, errorMessage: { id: errId } } }, children: _jsx(FieldErrorContext.Provider, { value: validation, children: _jsx(FieldHelp, { description: description, error: error, kind: "choice", label: label, requiredMessage: requiredMessage }) }) }), name && (multiple ? ids : ids.slice(0, 1)).map((id) => _jsx("input", { type: "hidden", name: name, value: id }, id)), _jsx(TopLayer, { anchor: frameRef, children: _jsx(Popover, { triggerRef: frameRef, isOpen: open, onOpenChange: (o) => !o && closeList(), isNonModal: true, placement: "bottom start", offset: 4, containerPadding: 8, className: listPopoverClass.replace("max-h-80", "max-h-[calc(var(--row-h)*8+10px)]"), children: _jsxs("div", { ref: listRef, id: listId, role: "listbox", "aria-label": label, "aria-multiselectable": multiple || undefined, onMouseDown: (e) => e.preventDefault(), children: [rows.map((row, i) => {
                                if (row.kind === "add")
                                    return (_jsxs(Option, { id: `${listId}-${i}`, active: hl === i, onHover: () => setHl(i), onChoose: () => void choose(i), children: [_jsx(Plus, { className: "shrink-0 text-fg-2" }), _jsx("span", { className: "truncate", children: m.addValue(row.text) })] }, "add"));
                                // « Créer … » vient en dernier, après les lignes d'état (D-487).
                                if (row.kind === "create")
                                    return null;
                                const it = row.item;
                                const prev = rows[i - 1];
                                const section = it.section && (prev?.kind !== "item" || prev.item.section !== it.section) ? it.section : null;
                                const sel = ids.includes(it.id);
                                return (_jsxs(Fragment, { children: [section && (_jsx("div", { role: "presentation", className: sectionHeaderClass, children: section })), _jsxs(Option, { id: `${listId}-${i}`, active: hl === i, selected: sel, disabled: it.isDisabled ?? false, onHover: () => !it.isDisabled && setHl(i), onChoose: () => void choose(i), children: [hasIcon && _jsx("span", { className: "inline-flex size-4 shrink-0 text-fg-2", children: it.icon }), _jsx("span", { className: "min-w-0 shrink truncate", children: highlight(it.label, query) }), it.description && _jsx("span", { className: "min-w-0 flex-1 shrink-[2] truncate text-sm text-fg-3", children: highlight(it.description, query) }), _jsx(Check, { className: cx("ml-auto shrink-0 text-fg", !sel && "invisible") })] })] }, it.id));
                            }), loadItems && remote.status === "short" && _jsx(Info, { children: m.typeMoreChars(MIN_CHARS) }), loadItems && remote.status === "loading" && (_jsxs(Info, { role: "status", children: [_jsx(Spinner, { decorative: true }), m.searchingRow] })), loadItems && remote.status === "error" && (_jsxs(Info, { role: "alert", children: [m.resultsUnavailable, _jsx("button", { type: "button", onClick: () => load(query), className: cx(buttonReset, "ml-auto rounded-sm px-1 text-accent-text hover:underline"), children: m.retry })] })), hidden > 0 && _jsx(Info, { children: m.moreResults(hidden) }), localWait && (_jsxs(Info, { role: "status", children: [_jsx(Spinner, { decorative: true }), m.searchingRow] })), localError && (_jsxs(Info, { role: "alert", children: [_jsx("span", { className: "min-w-0 truncate", title: localError, children: localError }), onRetry && (_jsx("button", { type: "button", onClick: onRetry, className: cx(buttonReset, "ml-auto shrink-0 rounded-sm px-1 text-accent-text hover:underline"), children: m.retry }))] })), rows.every((r) => r.kind === "create") && !localWait && !localError && (!loadItems || remote.status === "done") && _jsx(Info, { children: emptyMessage ?? m.noResults }), rows.map((row, i) => row.kind === "create" && (_jsxs(Option, { id: `${listId}-${i}`, active: hl === i, onHover: () => setHl(i), onChoose: () => void choose(i), children: [_jsx(Plus, { className: "shrink-0 text-fg-2" }), _jsx("span", { className: "truncate", children: createAction?.label(row.text) })] }, "create")))] }) }) })] }));
}
function Info({ role, children }) {
    return (_jsx("div", { role: role, className: "flex h-(--row-h) items-center gap-2 px-2.5 text-sm text-fg-3", children: children }));
}
function Option({ id, active, selected = false, disabled = false, onHover, onChoose, children, }) {
    return (_jsx("div", { id: id, role: "option", "aria-selected": selected, "aria-disabled": disabled || undefined, onMouseMove: onHover, onClick: disabled ? undefined : onChoose, "data-focused": active || undefined, "data-disabled": disabled || undefined, className: cx(optionClass, "text-fg"), children: children }));
}
