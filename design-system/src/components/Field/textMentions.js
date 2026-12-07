import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
/*
 * Mentions dans un champ de texte (D-488) : TextInput et TextArea avec l'option `mentions`.
 * La valeur reste un texte ; une mention s'y écrit « @Nom ». Taper @ en début de mot ouvre les suggestions
 * sous le champ : motif combobox (aria-expanded, aria-controls, aria-activedescendant), le focus reste dans le champ.
 * Les personnes citables viennent de l'app (`items`), déjà chargées ; Socle les filtre sur le texte tapé après @.
 * Spec : TextInput.spec.md et TextArea.spec.md, « Mentions ».
 */
import { useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Popover } from "react-aria-components/Popover";
import { useMessages } from "../../provider/SocleProvider";
import { cx } from "../../lib/cx";
import { TopLayer } from "../../lib/topLayer";
import { Spinner } from "../Spinner/Spinner";
import { listPopoverClass, optionClass } from "./Field";
/** Suggestions affichées au plus. */
export const TEXT_MENTION_LIMIT = 8;
/** @ en début de mot, suivi du texte tapé jusqu'au curseur ; une adresse e-mail n'ouvre rien. */
const MENTION_AT = /(^|[\s([{])@([\p{L}\p{N}._-]*)$/u;
const PUNCTUATION_AFTER = /^[.,;:!?\])}]/;
/** Mention en cours de saisie au curseur, ou rien. */
export function activeTextMention(value, caret) {
    const at = Math.max(0, Math.min(caret, value.length));
    const match = value.slice(0, at).match(MENTION_AT);
    if (!match)
        return undefined;
    const query = match[2] ?? "";
    return { start: at - query.length - 1, end: at, query };
}
/** Remplace « @texte tapé » par « @Nom », suivi d'une espace sauf devant une espace ou une ponctuation ; renvoie le texte et le curseur. */
export function insertTextMention(value, mention, label) {
    const token = `@${label}`;
    const after = value.slice(mention.end);
    const space = !after || !(/^\s/.test(after) || PUNCTUATION_AFTER.test(after)) ? " " : "";
    return { value: `${value.slice(0, mention.start)}${token}${space}${after}`, caret: mention.start + token.length + space.length };
}
const norm = (s) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
/**
 * Branche les mentions sur un champ : props de l'élément saisi, gestionnaire de touches pour le TextField
 * (avant celui de l'app), et liste des suggestions. Sans `mentions`, rien ne change.
 */
export function useTextMentions({ mentions, label, value, setValue, onKeyDown, multiline, fieldRef, }) {
    const m = useMessages();
    const listId = useId();
    const [caret, setCaret] = useState(null); // null : champ sans focus ou sélection étendue
    const [closedAt, setClosedAt] = useState(null); // Échap ou choix : fermé jusqu'au prochain mouvement
    const pendingCaret = useRef(null);
    const spot = `${caret}|${value}`;
    const mention = mentions && caret !== null && closedAt !== spot ? activeTextMention(value, caret) : undefined;
    const isLoading = mentions?.isLoading ?? false;
    const matches = useMemo(() => {
        if (!mention || !mentions)
            return [];
        const q = norm(mention.query);
        return mentions.items.filter((it) => norm(`${it.label} ${it.description ?? ""}`).includes(q)).slice(0, TEXT_MENTION_LIMIT);
    }, [mention, mentions]);
    const open = Boolean(mention);
    const [activeState, setActiveState] = useState({ key: "", i: 0 });
    const listKey = `${mention?.start}|${mention?.query}|${matches.length}`;
    const active = activeState.key === listKey ? activeState.i : 0;
    const setActive = (i) => setActiveState({ key: listKey, i });
    const activeItem = open ? matches[active] : undefined;
    // Après un choix : le curseur suit la mention insérée.
    useLayoutEffect(() => {
        const el = fieldRef.current;
        const at = pendingCaret.current;
        if (el === null || at === null)
            return;
        pendingCaret.current = null;
        el.focus();
        el.setSelectionRange(at, at);
        setCaret(at);
    }, [value, fieldRef]);
    if (!mentions)
        return { inputProps: {}, onKeyDown, list: null };
    const sync = (e) => {
        const el = e.currentTarget;
        setCaret(el.selectionStart === el.selectionEnd ? el.selectionStart : null);
    };
    const choose = (item) => {
        if (!mention)
            return;
        const next = insertTextMention(value, mention, item.label);
        pendingCaret.current = next.caret;
        setClosedAt(`${next.caret}|${next.value}`);
        setValue(next.value);
    };
    const keyDown = (e) => {
        const plain = !e.shiftKey && !e.ctrlKey && !e.metaKey && !e.altKey;
        if (open && !e.nativeEvent.isComposing) {
            if (e.key === "Escape") {
                // Ferme la liste seulement : ni la modale ni le <dialog> ne se ferment.
                e.preventDefault();
                setClosedAt(spot);
                return;
            }
            if ((e.key === "ArrowDown" || e.key === "ArrowUp") && matches.length) {
                e.preventDefault();
                setActive((active + (e.key === "ArrowDown" ? 1 : -1) + matches.length) % matches.length);
                return;
            }
            if ((e.key === "Enter" || e.key === "Tab") && plain) {
                if (activeItem) {
                    e.preventDefault();
                    choose(activeItem);
                    return;
                }
                if (e.key === "Enter" && isLoading) {
                    e.preventDefault();
                    return;
                }
                setClosedAt(spot);
            }
        }
        if (onKeyDown)
            onKeyDown(e);
        else
            e.continuePropagation();
    };
    const inputProps = {
        // Une ligne : combobox ; plusieurs lignes : zone de texte, un combobox ne pouvant pas être multiligne.
        ...(multiline ? { "aria-haspopup": "listbox" } : { role: "combobox" }),
        "aria-autocomplete": "list",
        "aria-expanded": open,
        "aria-controls": open ? listId : undefined,
        "aria-activedescendant": activeItem ? `${listId}-${active}` : undefined,
        onInput: sync,
        onSelect: sync,
        onBlur: () => setCaret(null),
    };
    const list = (_jsx(TopLayer, { anchor: fieldRef, children: _jsxs(Popover, { triggerRef: fieldRef, isOpen: open, onOpenChange: (o) => !o && setClosedAt(spot), isNonModal: true, placement: "bottom start", offset: 4, containerPadding: 8, className: listPopoverClass.replace("max-h-80", "max-h-[calc(var(--row-h)*8+10px)]"), children: [_jsx("div", { id: listId, role: "listbox", "aria-label": m.mentionSuggestions(label), "aria-busy": isLoading || undefined, onMouseDown: (e) => e.preventDefault(), children: matches.map((item, i) => (_jsxs("div", { id: `${listId}-${i}`, role: "option", "aria-selected": i === active, "data-focused": i === active || undefined, onMouseMove: () => i !== active && setActive(i), onClick: () => choose(item), className: cx(optionClass, "text-fg"), children: [item.icon && _jsx("span", { className: "inline-flex size-4 shrink-0 text-fg-2", children: item.icon }), _jsx("span", { className: "min-w-0 shrink truncate", children: item.label }), item.description && _jsx("span", { className: "ml-auto min-w-0 shrink-[2] truncate pl-2 text-sm text-fg-3", children: item.description })] }, item.id))) }), !matches.length && (_jsxs("div", { role: "status", className: "flex h-(--row-h) items-center gap-2 px-2.5 text-sm text-fg-3", children: [isLoading && _jsx(Spinner, { decorative: true }), isLoading ? m.mentionSearching : m.mentionEmpty] }))] }) }));
    return { inputProps, onKeyDown: keyDown, list };
}
