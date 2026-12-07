import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
/*
 * Barre de recherche : la barre seule, qui transmet ses critères à l'app (D-077).
 * Spec : SearchInput.spec.md. Décisions : D-071 à D-083 ; D-493 (texte piloté par l'app).
 */
import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { Popover } from "react-aria-components/Popover";
import { useMessages, useSocle } from "../../provider/SocleProvider";
import { buttonReset, cx } from "../../lib/cx";
import { fieldFocusBorder } from "../Field/Field";
import { ariaShortcut, formatShortcut } from "../../lib/shortcut";
import { TruncatedText } from "../../lib/truncated";
import { Search, X } from "../../icons";
import { popoverClass } from "../DropdownMenu/DropdownMenu";
import { Spinner } from "../Spinner/Spinner";
import { TopLayer } from "../../lib/topLayer";
/** Délai et longueur minimale (D-080). */
const MIN_CHARS = 2;
const DELAY = 300;
let tagSeq = 0;
/** Texte transmis à l'app : vide en dessous de 2 caractères (D-080). */
const criteriaText = (t) => (t.trim().length >= MIN_CHARS ? t.trim() : "");
export function SearchInput({ label, onChange, tagMode = false, tags: tagsProp, onTagsChange, suggestions, value, defaultValue, inputRef: inputRefProp, onBlur, }) {
    const { isMac } = useSocle();
    const m = useMessages();
    const listId = useId();
    const fieldRef = useRef(null);
    const inputRef = useRef(null);
    // Le champ garde sa référence (Mod+F, focus après un retrait) et la partage avec l'app (D-493).
    const setInputRef = useCallback((el) => {
        inputRef.current = el;
        if (typeof inputRefProp === "function")
            inputRefProp(el);
        else if (inputRefProp)
            inputRefProp.current = el;
    }, [inputRefProp]);
    const chipsRef = useRef(null);
    const [text, setText] = useState(() => value ?? defaultValue ?? "");
    const [ownTags, setOwnTags] = useState([]);
    const tags = tagsProp ?? ownTags;
    const setTags = (t) => (onTagsChange ? onTagsChange(t) : setOwnTags(t));
    const [armed, setArmed] = useState(false);
    const [focused, setFocused] = useState(false);
    const [expanded, setExpanded] = useState(false);
    const [keep, setKeep] = useState(2);
    const [open, setOpen] = useState(false);
    const [hl, setHl] = useState(0);
    const [sugg, setSugg] = useState({ status: "idle" });
    /* ---------- Envoi des critères (D-079, D-080) ---------- */
    // Le texte de départ (`value` ou `defaultValue`) est connu de l'app : il compte comme déjà envoyé.
    const lastSent = useRef({ text: criteriaText(text), tags: tags.map((x) => x.label) });
    const sendTimer = useRef(undefined);
    const sendPending = useRef(false);
    const emit = useCallback((t, tg) => {
        sendPending.current = false;
        const c = { text: criteriaText(t), tags: tg.map((x) => x.label) };
        if (JSON.stringify(c) === JSON.stringify(lastSent.current))
            return; // jamais deux fois les mêmes critères
        lastSent.current = c;
        onChange(c);
    }, [onChange]);
    const emitNow = (t, tg) => {
        clearTimeout(sendTimer.current);
        emit(t, tg);
    };
    const emitLater = (t, tg) => {
        clearTimeout(sendTimer.current);
        sendPending.current = true;
        sendTimer.current = setTimeout(() => emit(t, tg), DELAY);
    };
    /* ---------- Suggestions, éventuellement par API (D-074, D-077, D-081, D-082) ---------- */
    const abort = useRef(null);
    const suggTimer = useRef(undefined);
    const load = useCallback((v) => {
        if (!suggestions)
            return;
        abort.current?.abort();
        const ctrl = new AbortController();
        abort.current = ctrl;
        setSugg({ status: "loading" });
        Promise.resolve()
            .then(() => suggestions(v, ctrl.signal))
            .then((items) => {
            if (!ctrl.signal.aborted)
                setSugg({ status: "done", items: items.slice(0, 5) }); // seule la dernière réponse compte
        })
            .catch(() => {
            if (!ctrl.signal.aborted)
                setSugg({ status: "error" });
        });
    }, [suggestions]);
    const requestSuggestions = (v) => {
        clearTimeout(suggTimer.current);
        abort.current?.abort();
        if (!suggestions || v.trim().length < MIN_CHARS) {
            setOpen(false);
            setSugg({ status: "idle" });
            return;
        }
        setOpen(true);
        setHl(0);
        setSugg({ status: "loading" });
        suggTimer.current = setTimeout(() => load(v.trim()), DELAY);
    };
    /* ---------- Texte piloté par l'app (D-493) ---------- */
    // Une nouvelle `value` remplace le texte, sans rappeler `onChange` ; l'écho du dernier texte envoyé est ignoré,
    // pour ne pas effacer ce que l'utilisateur tape (espace final, lettre de plus).
    const seenValue = useRef(value);
    useLayoutEffect(() => {
        if (value === undefined || value === seenValue.current)
            return;
        seenValue.current = value;
        if (value === lastSent.current.text)
            return;
        clearTimeout(sendTimer.current);
        sendPending.current = false;
        clearTimeout(suggTimer.current);
        abort.current?.abort();
        setText(value);
        setArmed(false);
        setOpen(false);
        setSugg({ status: "idle" });
        lastSent.current = { ...lastSent.current, text: criteriaText(value) };
    }, [value]);
    useEffect(() => () => {
        clearTimeout(sendTimer.current);
        clearTimeout(suggTimer.current);
        abort.current?.abort();
    }, []);
    /* ---------- Mod+F (D-083) ---------- */
    useEffect(() => {
        const onKey = (e) => {
            if ((isMac ? e.metaKey : e.ctrlKey) && !e.altKey && !e.shiftKey && e.key.toLowerCase() === "f") {
                e.preventDefault();
                inputRef.current?.focus();
                inputRef.current?.select();
            }
        };
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [isMac]);
    /* ---------- « +n » : les étiquettes ne sont jamais coupées (D-078) ---------- */
    // 3 étiquettes visibles au focus, 2 sinon ; puis une de moins tant que la rangée déborde.
    useLayoutEffect(() => setKeep(focused ? 3 : 2), [tags.length, focused]);
    useLayoutEffect(() => {
        const el = chipsRef.current;
        if (!expanded && el && keep > 1 && el.scrollWidth > el.clientWidth + 1)
            setKeep(keep - 1);
    });
    /* ---------- Actions ---------- */
    const options = sugg.status === "done" ? sugg.items : [];
    const optionCount = text.trim() ? 1 + options.length : 0; // 0 : « Rechercher « texte » »
    const addTag = (labelText) => {
        const l = labelText.trim();
        if (!l)
            return;
        const next = tags.some((t) => t.label === l) ? tags : [...tags, { id: `t${++tagSeq}`, label: l }];
        setTags(next);
        setText("");
        setArmed(false);
        setOpen(false);
        emitNow("", next);
    };
    const choose = (index) => {
        const chosen = index === 0 ? text : options[index - 1]?.label;
        if (chosen === undefined)
            return;
        if (tagMode)
            addTag(chosen);
        else {
            setText(chosen);
            setOpen(false);
            emitNow(chosen, tags);
        }
    };
    const removeTag = (id) => {
        const next = tags.filter((t) => t.id !== id);
        setTags(next);
        emitNow(text, next);
        inputRef.current?.focus();
    };
    const clearAll = () => {
        setTags([]);
        setText("");
        setOpen(false);
        emitNow("", []);
        inputRef.current?.focus();
    };
    const onKeyDown = (e) => {
        if (e.key === "ArrowDown" && open && optionCount) {
            e.preventDefault();
            setHl((h) => Math.min(optionCount - 1, h + 1));
        }
        else if (e.key === "ArrowUp" && open && optionCount) {
            e.preventDefault();
            setHl((h) => Math.max(0, h - 1));
        }
        else if (e.key === "Enter") {
            e.preventDefault();
            if (open && optionCount && (tagMode || hl > 0))
                choose(hl);
            else if (tagMode)
                addTag(text);
            else {
                setOpen(false);
                emitNow(text, tags);
            }
        }
        else if (e.key === "Backspace" && !text && tags.length) {
            e.preventDefault();
            if (armed) {
                const next = tags.slice(0, -1);
                setTags(next);
                setArmed(false);
                emitNow(text, next);
            }
            else
                setArmed(true);
        }
        else if (e.key === "Escape") {
            e.preventDefault();
            if (open)
                setOpen(false);
            else if (text) {
                setText("");
                emitNow("", tags);
            }
            else
                inputRef.current?.blur();
        }
        else
            setArmed(false);
    };
    const filled = Boolean(text || tags.length);
    const shown = expanded || keep >= tags.length ? tags : tags.slice(tags.length - keep);
    const more = tags.length - shown.length;
    const activeId = open && optionCount ? `${listId}-${hl}` : undefined;
    return (_jsxs("div", { ref: fieldRef, role: "search", onMouseDown: (e) => {
            if (e.target === e.currentTarget || e.target.dataset.fieldBg !== undefined) {
                e.preventDefault();
                inputRef.current?.focus();
            }
        }, className: cx(
        // Largeur fixe de 320 px ; toute la largeur sur mobile (D-078). Bord fin (D-073).
        "socle-box relative flex min-h-(--row-h) w-80 max-tablet:w-full cursor-text items-center gap-1 rounded-md border border-line-strong bg-surface pr-1 pl-2.5 font-sans text-md text-fg-3", "hover:border-fg-3", 
        // Focus : le bord du cadre prend la couleur `--focus`, sans anneau autour (D-549) ; le champ natif n'en a pas.
        "outline-none", fieldFocusBorder("focus-within"), expanded && "flex-wrap py-[3px]"), children: [_jsx(Search, { className: "mr-1 shrink-0" }), tagMode && tags.length > 0 && (_jsxs("span", { ref: chipsRef, role: "group", "aria-label": m.searchCriteria, className: cx("flex min-w-0 items-center gap-1", expanded ? "contents" : "overflow-hidden"), children: [more > 0 && (_jsxs("button", { type: "button", title: tags.slice(0, more).map((t) => t.label).join(", "), "aria-label": m.moreCriteria(more), onMouseDown: (e) => {
                            e.preventDefault();
                            setExpanded(true);
                            inputRef.current?.focus();
                        }, className: cx(buttonReset, "inline-flex h-[calc(var(--row-h)-10px)] shrink-0 items-center rounded-sm bg-selected px-1.5 text-sm text-fg-2 outline-none focus-visible:bg-line-strong focus-visible:text-fg"), children: ["+", more] })), shown.map((t, i) => (_jsxs("span", { className: cx("inline-flex h-[calc(var(--row-h)-10px)] max-w-40 shrink-0 items-center gap-0.5 rounded-sm bg-selected pl-1.5 text-sm text-fg", armed && i === shown.length - 1 && "outline-1 outline-focus outline-solid"), children: [_jsx(TruncatedText, { text: t.label, textClass: "truncate", highlighted: armed && i === shown.length - 1 }), _jsx("button", { type: "button", tabIndex: -1, "aria-label": m.removeCriterion(t.label), onMouseDown: (e) => e.preventDefault(), onClick: () => removeTag(t.id), className: cx(buttonReset, "inline-grid size-[18px] place-items-center rounded-[3px] text-fg-2 hover:bg-line-strong hover:text-fg"), children: _jsx(X, { size: 12 }) })] }, t.id)))] })), _jsx("input", { ref: setInputRef, role: "combobox", "aria-label": m.searchIn(label), "aria-expanded": open, "aria-controls": open ? listId : undefined, "aria-autocomplete": suggestions ? "list" : "none", "aria-activedescendant": activeId, "aria-keyshortcuts": ariaShortcut("Mod+F", isMac), placeholder: tags.length ? "" : m.searchIn(label), value: text, onChange: (e) => {
                    setText(e.target.value);
                    setArmed(false);
                    requestSuggestions(e.target.value);
                    emitLater(e.target.value, tags);
                }, onKeyDown: onKeyDown, onFocus: () => setFocused(true), onBlur: () => {
                    setFocused(false);
                    setArmed(false);
                    setExpanded(false);
                    setOpen(false);
                    if (onBlur) {
                        // L'app enregistre souvent à la sortie : elle reçoit d'abord les critères en attente (D-493).
                        if (sendPending.current)
                            emitNow(text, tags);
                        onBlur();
                    }
                }, className: "h-[calc(var(--row-h)-2px)] min-w-20 flex-1 border-0 bg-transparent p-0 px-0.5 font-[inherit] text-[length:inherit] text-fg outline-none placeholder:text-fg-3" }), suggestions && (_jsx("span", { role: "status", className: "sr-only", children: sugg.status === "loading" && open ? m.searching : "" })), sugg.status === "loading" && open && _jsx(Spinner, { decorative: true }), !filled && !focused && (_jsx("kbd", { className: "mr-1 shrink-0 rounded-sm border border-line-strong px-1.5 font-sans text-xs leading-4 text-fg-3", children: formatShortcut("Mod+F", isMac, m) })), filled && (_jsx("button", { type: "button", "aria-label": m.clearAll, onMouseDown: (e) => e.preventDefault(), onClick: clearAll, className: cx(buttonReset, "inline-grid size-[22px] shrink-0 place-items-center rounded-sm text-fg-2 outline-none hover:bg-selected hover:text-fg focus-visible:bg-selected focus-visible:text-fg"), children: _jsx(X, { size: 14 }) })), _jsx(TopLayer, { anchor: fieldRef, children: _jsx(Popover, { triggerRef: fieldRef, isOpen: open && optionCount > 0, onOpenChange: setOpen, isNonModal: true, placement: "bottom start", offset: 4, containerPadding: 8, className: cx(popoverClass, "w-80"), children: _jsxs("div", { id: listId, role: "listbox", "aria-label": m.suggestions, onMouseDown: (e) => e.preventDefault(), children: [_jsxs(Option, { id: `${listId}-0`, active: hl === 0, onHover: () => setHl(0), onChoose: () => choose(0), children: [_jsx(Search, { className: "shrink-0 text-fg-2" }), _jsx("span", { className: "truncate", children: m.searchFor(text.trim()) })] }), suggestions && (_jsxs(_Fragment, { children: [sugg.status !== "done" || options.length > 0 ? _jsx("div", { className: "px-2.5 pt-1.5 pb-0.5 text-sm text-fg-3", children: m.elements }) : null, sugg.status === "loading" && (_jsxs("div", { className: "flex h-(--row-h) items-center gap-2 px-2.5 text-sm text-fg-3", children: [_jsx(Spinner, { decorative: true }), m.searchingRow] })), sugg.status === "error" && (_jsxs("div", { role: "alert", className: "flex h-(--row-h) items-center gap-2 px-2.5 text-sm text-fg-3", children: [m.suggestionsUnavailable, _jsx("button", { type: "button", onClick: () => load(text.trim()), className: cx(buttonReset, "ml-auto rounded-sm px-1 text-accent-text hover:underline"), children: m.retry })] })), sugg.status === "done" && options.length === 0 && _jsx("div", { className: "flex h-(--row-h) items-center px-2.5 text-sm text-fg-3", children: m.noElements }), options.map((o, i) => (_jsx(Option, { id: `${listId}-${i + 1}`, active: hl === i + 1, onHover: () => setHl(i + 1), onChoose: () => choose(i + 1), children: _jsx("span", { className: "truncate", children: o.label }) }, o.id)))] }))] }) }) })] }));
}
function Option({ id, active, onHover, onChoose, children }) {
    return (_jsx("div", { id: id, role: "option", "aria-selected": active, onMouseMove: onHover, onClick: onChoose, className: cx("flex h-(--row-h) cursor-default items-center gap-2 rounded-md px-2.5 text-fg", active && "bg-hover"), children: children }));
}
