import { jsx as _jsx, Fragment as _Fragment, jsxs as _jsxs } from "react/jsx-runtime";
/*
 * Champ de texte à pastilles de références (D-372). Spec : MentionInput.spec.md.
 * Élément éditable : chaque suggestion choisie devient une pastille non éditable, avec ×, posée à la position du
 * curseur. Le texte et les pastilles sont relus du DOM à chaque frappe ; la valeur reçue ne redessine le champ que
 * si elle en diffère. Les déclencheurs (`@`, `/`, `#`) et leurs suggestions viennent de l'app.
 */
import { useEffect, useId, useImperativeHandle, useLayoutEffect, useRef, useState, } from "react";
import { createPortal } from "react-dom";
import { cx } from "../../lib/cx";
import { topLayerOf } from "../../lib/topLayer";
import { useMessages } from "../../provider/SocleProvider";
import { Spinner } from "../Spinner/Spinner";
import { editorSelection, editorSignature, findMentionQuery, mentionKey, orderedMentions, PILL_CLASS, pointAtOffset, readEditor, renderEditor, replaceMentionRange, setEditorSelection, } from "./mentions";
/** Pause de frappe avant de chercher les suggestions. */
export const MENTION_DEBOUNCE = 150;
/** Hauteur maximale de la liste des suggestions. */
const LIST_MAX_HEIGHT = 224;
const LIST_WIDTH = 320;
/** Suggestions de la recherche en cours, après 150 ms sans frappe ; une recherche dépassée est annulée. */
function useSuggestions(query) {
    const key = query ? `${query.trigger.char}\n${query.query}` : "";
    const [state, setState] = useState({ key: "", items: NO_ITEMS, status: "ready" });
    const latest = useRef(query);
    latest.current = query;
    useEffect(() => {
        const current = latest.current;
        if (!current)
            return;
        const controller = new AbortController();
        const char = current.trigger.char;
        setState((s) => ({ key, items: s.key.startsWith(`${char}\n`) ? s.items : NO_ITEMS, status: "loading" }));
        const timer = setTimeout(() => {
            current.trigger.load(current.query, controller.signal).then((items) => !controller.signal.aborted && setState({ key, items, status: "ready" }), () => !controller.signal.aborted && setState({ key, items: [], status: "error" }));
        }, MENTION_DEBOUNCE);
        return () => {
            clearTimeout(timer);
            controller.abort();
        };
    }, [key]);
    if (state.key === key)
        return state;
    // Avant la fin de la pause : les suggestions du même déclencheur restent affichées, sans clignoter.
    const sameTrigger = query !== undefined && state.key.startsWith(`${query.trigger.char}\n`);
    return { key, items: sameTrigger ? state.items : NO_ITEMS, status: "loading" };
}
const NO_ITEMS = [];
const VARIANTS = {
    plain: "min-h-7 max-h-60 flex-1 p-1 text-lg leading-5",
    field: "min-h-(--row-h) max-h-60 w-full rounded-md border border-line-strong bg-surface px-2.5 py-1.5 text-md leading-(--lh) transition-colors duration-[var(--dur-fast)] ease-standard hover:border-fg-3 outline-none focus:border-focus focus:hover:border-focus forced-colors:focus:border-[Highlight]",
};
export function MentionInput({ label, value, references = [], onChange, triggers = [], placeholder, isDisabled = false, variant = "field", onKeyDown, onPaste, ref, }) {
    const m = useMessages();
    const input = useRef(null);
    const known = useRef(new Map());
    const pendingKey = useRef(undefined);
    const pendingOffset = useRef(undefined);
    const lastSelection = useRef(undefined);
    const listId = useId();
    const [cursor, setCursor] = useState(0);
    const [dismissed, setDismissed] = useState(true);
    const [active, setActive] = useState(0);
    const query = !isDisabled && !dismissed ? findMentionQuery(value, cursor, triggers) : undefined;
    const suggestions = useSuggestions(query);
    const items = suggestions.items;
    const loading = suggestions.status === "loading";
    const visible = Boolean(query);
    const activeItem = visible ? items[active] : undefined;
    // La valeur reçue redessine le champ seulement si elle diffère de ce qu'il montre (la frappe ne redessine rien).
    useLayoutEffect(() => {
        const root = input.current;
        if (!root)
            return;
        const current = readEditor(root, known.current);
        known.current = new Map(references.map((r) => [r.key, r]));
        if (editorSignature(current.text, current.references) === editorSignature(value, references))
            return;
        const selection = document.activeElement === root ? editorSelection(root) : undefined;
        renderEditor(root, value, references, m.removeItem, !isDisabled);
        if (pendingKey.current) {
            const pill = Array.from(root.querySelectorAll("[data-mention-key]")).find((el) => el.dataset.mentionKey === pendingKey.current);
            if (pill && document.activeElement === root) {
                const range = document.createRange();
                range.setStartAfter(pill);
                range.collapse(true);
                const selected = window.getSelection();
                selected?.removeAllRanges();
                selected?.addRange(range);
            }
            pendingKey.current = undefined;
        }
        else if (pendingOffset.current !== undefined || selection) {
            if (document.activeElement === root)
                setEditorSelection(root, pendingOffset.current ?? selection?.end ?? 0);
            pendingOffset.current = undefined;
        }
    }, [value, references, m.removeItem, isDisabled]);
    // La liste revient en tête à chaque nouvelle recherche.
    useEffect(() => setActive(0), [suggestions.key, items]);
    const focusEnd = () => {
        const root = input.current;
        if (!root)
            return;
        root.focus();
    };
    useImperativeHandle(ref, () => ({
        focus: focusEnd,
        insertText: (inserted) => {
            const root = input.current;
            if (!root || isDisabled)
                return;
            const saved = document.activeElement === root ? editorSelection(root) : (lastSelection.current ?? { start: value.length, end: value.length });
            root.focus();
            const start = Math.min(saved.start, value.length);
            const end = Math.min(saved.end, value.length);
            const before = value.slice(0, start);
            const text = triggers.some((t) => t.char === inserted) && before && !/\s$/.test(before) ? ` ${inserted}` : inserted;
            pendingOffset.current = start + text.length;
            onChange(value.slice(0, start) + text + value.slice(end), replaceMentionRange(references, start, end, text.length));
            setCursor(start + text.length);
            setDismissed(false);
        },
    }), [value, references, onChange, isDisabled, triggers]);
    const updateFromDom = () => {
        const root = input.current;
        if (!root)
            return;
        const next = readEditor(root, known.current);
        // Champ vidé : le navigateur laisse parfois un <br>, qui masquerait le texte d'attente.
        if (!next.text && !next.references.length && root.childNodes.length)
            root.replaceChildren();
        onChange(next.text, next.references);
        setCursor(editorSelection(root).end);
        setDismissed(false);
    };
    const choose = (item) => {
        if (!query)
            return;
        const reference = { key: mentionKey(), trigger: query.trigger.char, id: item.id, label: item.label, offset: query.start };
        pendingKey.current = reference.key;
        onChange(value.slice(0, query.start) + value.slice(query.end), [...replaceMentionRange(references, query.start, query.end), reference]);
        setCursor(query.start);
        setDismissed(true);
        input.current?.focus();
    };
    const handleKeyDown = (event) => {
        if (event.nativeEvent.isComposing)
            return;
        if (visible) {
            if (event.key === "Escape") {
                event.preventDefault();
                event.stopPropagation();
                setDismissed(true);
                return;
            }
            if ((event.key === "ArrowDown" || event.key === "ArrowUp") && items.length) {
                event.preventDefault();
                setActive((i) => (i + (event.key === "ArrowDown" ? 1 : -1) + items.length) % items.length);
                return;
            }
            // Entrée ou Tab insère la suggestion active ; pendant la recherche, Entrée attend.
            if ((event.key === "Enter" && !event.shiftKey) || (event.key === "Tab" && !event.shiftKey)) {
                if (activeItem) {
                    event.preventDefault();
                    choose(activeItem);
                    return;
                }
                if (event.key === "Enter" && loading) {
                    event.preventDefault();
                    return;
                }
                setDismissed(true);
            }
        }
        onKeyDown?.(event);
        // Un retour à la ligne est toujours un <br> : le texte se relit de la même façon dans tous les navigateurs.
        if (event.key === "Enter" && !event.defaultPrevented) {
            event.preventDefault();
            document.execCommand("insertLineBreak");
        }
    };
    const trackCursor = () => {
        const root = input.current;
        if (root)
            setCursor(editorSelection(root).end);
    };
    return (_jsxs(_Fragment, { children: [_jsx("div", { ref: input, role: "textbox", "aria-label": label, "aria-multiline": "true", "aria-disabled": isDisabled || undefined, "aria-placeholder": placeholder, "aria-autocomplete": triggers.length ? "list" : undefined, "aria-haspopup": triggers.length ? "listbox" : undefined, "aria-expanded": triggers.length ? visible : undefined, "aria-controls": visible ? listId : undefined, "aria-activedescendant": activeItem ? `${listId}-${active}` : undefined, contentEditable: !isDisabled, suppressContentEditableWarning: true, "data-placeholder": placeholder, "data-slot": "mention-input", tabIndex: isDisabled ? -1 : 0, className: cx("socle-box block min-w-0 cursor-text overflow-y-auto font-sans whitespace-pre-wrap text-fg outline-none [overflow-wrap:anywhere]", "empty:before:pointer-events-none empty:before:text-fg-3 empty:before:content-[attr(data-placeholder)]", VARIANTS[variant], isDisabled && "cursor-not-allowed opacity-40"), onInput: updateFromDom, onClick: (event) => {
                    const remove = event.target.closest("[data-mention-remove]");
                    const key = remove?.dataset.mentionRemove;
                    if (key) {
                        event.preventDefault();
                        const reference = references.find((r) => r.key === key);
                        pendingOffset.current = reference?.offset ?? value.length;
                        onChange(value, references.filter((r) => r.key !== key));
                        input.current?.focus();
                        return;
                    }
                    trackCursor();
                    setDismissed(false);
                }, onFocus: trackCursor, onBlur: (event) => {
                    lastSelection.current = editorSelection(event.currentTarget);
                    setDismissed(true);
                }, onKeyUp: (event) => {
                    if (event.key !== "Escape")
                        trackCursor();
                }, onPointerUp: trackCursor, onPaste: (event) => {
                    onPaste?.(event);
                    if (event.defaultPrevented)
                        return;
                    // Collage forcé en texte brut : aucune mise en forme venue d'ailleurs.
                    event.preventDefault();
                    const text = event.clipboardData.getData("text/plain");
                    if (text)
                        document.execCommand("insertText", false, text);
                }, onKeyDown: handleKeyDown }), visible && query && (_jsx(SuggestionList, { id: listId, anchor: input, query: query, items: items, active: active, status: suggestions.status, onHover: setActive, onChoose: choose }))] }));
}
/** Liste des suggestions, au-dessus du curseur ; le focus reste dans le champ (`aria-activedescendant`). */
function SuggestionList({ id, anchor, query, items, active, status, onHover, onChoose, }) {
    const m = useMessages();
    const [position, setPosition] = useState({ position: "fixed", visibility: "hidden" });
    const list = useRef(null);
    const start = query.start;
    useLayoutEffect(() => {
        const place = () => {
            const root = anchor.current;
            if (!root)
                return;
            const field = root.getBoundingClientRect();
            let caret;
            try {
                const point = pointAtOffset(root, start);
                const range = document.createRange();
                range.setStart(point.node, point.offset);
                range.collapse(true);
                const rect = range.getBoundingClientRect();
                if (rect.height)
                    caret = rect;
            }
            catch {
                caret = undefined;
            }
            const left = caret?.left ?? field.left;
            const top = caret?.top ?? field.top;
            const width = Math.min(LIST_WIDTH, window.innerWidth - 16);
            setPosition({
                position: "fixed",
                left: Math.max(8, Math.min(left, window.innerWidth - width - 8)),
                bottom: window.innerHeight - top + 4,
                width,
                maxHeight: Math.min(LIST_MAX_HEIGHT, Math.max(64, top - 12)),
            });
        };
        place();
        window.addEventListener("resize", place);
        window.addEventListener("scroll", place, true);
        return () => {
            window.removeEventListener("resize", place);
            window.removeEventListener("scroll", place, true);
        };
    }, [anchor, start]);
    useEffect(() => {
        list.current?.querySelector(`[id="${CSS.escape(`${id}-${active}`)}"]`)?.scrollIntoView?.({ block: "nearest" });
    }, [active, id]);
    const message = status === "error" ? m.mentionError : !items.length ? (status === "loading" ? m.mentionSearching : m.mentionEmpty) : "";
    return createPortal(_jsxs("div", { ref: list, style: position, "data-mention-list": "", className: "socle-box z-50 overflow-auto rounded-lg border border-line bg-surface-raised p-1 font-sans text-md text-fg shadow-md", children: [_jsx("div", { id: id, role: "listbox", "aria-label": m.mentionSuggestions(query.trigger.label), "aria-busy": status === "loading" || undefined, children: items.map((item, index) => (_jsxs("div", { id: `${id}-${index}`, role: "option", "aria-selected": index === active, className: cx("flex h-(--row-h) cursor-default items-center gap-2 rounded-md px-2.5 select-none", index === active && "bg-hover"), onMouseDown: (event) => {
                        // Le champ garde le focus : le clic choisit sans fermer la saisie.
                        event.preventDefault();
                        onChoose(item);
                    }, onMouseEnter: () => onHover(index), children: [item.icon && _jsx("span", { className: "inline-grid w-4 shrink-0 place-items-center text-fg-2", children: item.icon }), _jsx("span", { className: "min-w-0 truncate", children: item.label }), item.description && _jsx("span", { className: "ml-auto max-w-[50%] min-w-0 shrink-0 truncate pl-2 text-sm text-fg-3", children: item.description })] }, item.id))) }), message && (_jsxs("div", { role: "status", className: "flex items-center gap-2 px-2.5 py-2 text-sm text-fg-2", children: [status === "loading" && _jsx(Spinner, { decorative: true }), message] }))] }), 
    // Dans un <dialog> modal, la liste va dans ce dialog, au-dessus de lui (D-486).
    topLayerOf(anchor.current) ?? document.body);
}
/** Texte en lecture seule, ses pastilles posées à leur position (file d'attente, message envoyé). */
export function MentionText({ text, references = [] }) {
    return (_jsx(_Fragment, { children: orderedMentions(text, references).map((part, index) => "text" in part ? (_jsx("span", { children: part.text }, index)) : (_jsx("span", { className: cx(PILL_CLASS, "pr-1.5"), children: _jsx("span", { className: "min-w-0 truncate", children: `${part.reference.trigger}${part.reference.label}` }) }, part.reference.key))) }));
}
