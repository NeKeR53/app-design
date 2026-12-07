import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
/*
 * Messages en file d'attente (D-373, D-443). Spec : MessageQueue.spec.md.
 * `list` (défaut) : en tête du cadre de ChatComposer, une ligne de 24 px par message : poignée (glisser, ou flèches
 * haut et bas), aperçu sur une ligne, Modifier, Retirer, « Envoyer maintenant ».
 * `stack` : pile repliée au-dessus du cadre ; au survol ou au focus, elle se déplie en cartes qu'on glisse entières,
 * qu'on modifie sur place, qu'on envoie (↑) ou qu'on retire (×). L'ordre affiché suit le glissement ; l'app reçoit
 * l'ordre final au relâchement.
 */
import { useEffect, useId, useRef, useState } from "react";
import { Button } from "react-aria-components/Button";
import { buttonReset, cx, focusRing } from "../../lib/cx";
import { useReorder } from "../../lib/reorder";
import { useMessages } from "../../provider/SocleProvider";
import { ArrowUp, Clock, ExternalArrow, GripVertical, Pencil, X } from "../../icons";
import { Tooltip } from "../Tooltip/Tooltip";
import { MentionText } from "../MentionInput/MentionInput";
/** Bouton d'action d'une ligne : 24 px, icône de 14 px, info-bulle. */
function RowAction({ icon, label, onPress, isDisabled }) {
    return (_jsx(Tooltip, { content: label, placement: "top", children: _jsx(Button, { "aria-label": label, "aria-describedby": "", onPress: onPress, isDisabled: isDisabled ?? false, className: cx(buttonReset, "inline-grid size-6 shrink-0 cursor-default place-items-center rounded-md text-fg-2 transition-colors duration-[var(--dur-fast)] ease-standard", "data-hovered:bg-hover data-hovered:text-fg data-pressed:bg-selected data-disabled:opacity-40 data-disabled:data-hovered:bg-transparent", focusRing), children: icon }) }));
}
export function MessageQueue(props) {
    return props.variant === "stack" ? _jsx(QueueStack, { ...props }) : _jsx(QueueList, { ...props });
}
function QueueList({ items, onReorder, onEdit, onRemove, onSendNow, isDisabled = false }) {
    const m = useMessages();
    const hintId = useId();
    const [status, setStatus] = useState("");
    const { scope, ordered, draggedId, startDrag, move } = useReorder(items, onReorder, (id, order) => setStatus(m.queueMoved(order.findIndex((i) => i.id === id) + 1, order.length)));
    if (!items.length)
        return null;
    const sortable = Boolean(onReorder) && items.length > 1 && !isDisabled;
    return (_jsxs("section", { "aria-label": m.queueLabel(items.length), "aria-describedby": hintId, className: "socle-box -mt-0.5 mb-0.5 border-b border-line pr-1 pb-0.75 font-sans", children: [_jsx("span", { id: hintId, hidden: true, children: m.queueWaiting }), _jsx("ol", { className: "m-0 list-none p-0", children: ordered.map((item, index) => (_jsxs("li", { "data-sortable-id": item.id, "data-sortable-scope": scope, className: cx("flex h-6 min-w-0 items-center gap-1 rounded-md pl-1 text-fg-2 hover:bg-surface-side", draggedId === item.id && "opacity-40"), children: [sortable ? (_jsx("button", { type: "button", "aria-label": m.queueMove(index + 1), "aria-describedby": `${hintId}-move`, className: "socle-btn inline-grid size-5 shrink-0 cursor-grab touch-none place-items-center rounded-md text-fg-2 hover:text-fg focus-visible:outline-1 focus-visible:-outline-offset-1 outline-focus focus-visible:outline-solid", onPointerDown: (event) => {
                                const row = event.currentTarget.closest("li");
                                if (row)
                                    startDrag(event, item.id, row);
                            }, onKeyDown: (event) => {
                                if (event.key !== "ArrowUp" && event.key !== "ArrowDown")
                                    return;
                                event.preventDefault();
                                move(item.id, event.key === "ArrowUp" ? -1 : 1);
                            }, children: _jsx(GripVertical, { size: 12 }) })) : (_jsx(Clock, { size: 12, className: "mx-1 shrink-0" })), _jsx("span", { className: "min-w-0 flex-1 truncate text-sm text-fg", "data-queue-text": "", children: _jsx(MentionText, { text: item.text, references: item.references ?? [] }) }), _jsxs("span", { className: "flex shrink-0 items-center", children: [onEdit && _jsx(RowAction, { icon: _jsx(Pencil, { size: 14 }), label: m.queueEdit(index + 1), isDisabled: isDisabled || item.isEditable === false, onPress: () => onEdit(item.id) }), onRemove && _jsx(RowAction, { icon: _jsx(X, { size: 14 }), label: m.queueRemove(index + 1), isDisabled: isDisabled, onPress: () => onRemove(item.id) }), onSendNow && _jsx(RowAction, { icon: _jsx(ExternalArrow, { size: 14 }), label: m.queueSendNow(index + 1), isDisabled: isDisabled, onPress: () => onSendNow(item.id) })] })] }, item.id))) }), _jsx("span", { id: `${hintId}-move`, hidden: true, children: m.queueMoveHint }), _jsx("span", { role: "status", className: "sr-only", children: status })] }));
}
/** Action d'une carte : 22 px, icône de 14 px, sans fond au repos ni pastille (D-443). */
function CardAction({ icon, label, onPress, isDisabled }) {
    return (_jsx(Tooltip, { content: label, placement: "top", children: _jsx(Button, { "aria-label": label, "aria-describedby": "", onPress: onPress, isDisabled: isDisabled, className: cx(buttonReset, "inline-grid size-5.5 shrink-0 cursor-default place-items-center rounded-md text-fg-3 transition-colors duration-[var(--dur-fast)] ease-standard", "data-hovered:bg-hover data-hovered:text-fg data-pressed:bg-selected data-disabled:opacity-40 data-disabled:data-hovered:bg-transparent", focusRing), children: icon }) }));
}
/** Le focus est dans la pile, et il vient du clavier (`:focus-visible`). */
function keyboardFocusIn(section) {
    const active = document.activeElement;
    return Boolean(active && section.contains(active) && active.matches(":focus-visible"));
}
/** Après la sortie du pointeur, la pile attend un peu avant de se replier : un passage rapide ne la fait pas clignoter. */
const FOLD_DELAY = 150;
const card = "flex min-h-8 min-w-0 items-center gap-1.5 rounded-md border bg-surface-raised py-1 pr-1 pl-2.5 text-sm text-fg shadow-sm";
function QueueStack({ items, onReorder, onEdit, onRemove, onSendNow, onChangeText, isDisabled = false }) {
    const m = useMessages();
    const hintId = useId();
    const [status, setStatus] = useState("");
    const [hovered, setHovered] = useState(false);
    const [focused, setFocused] = useState(false);
    const [editing, setEditing] = useState();
    const [draft, setDraft] = useState("");
    const fold = useRef(undefined);
    const dragged = useRef(false);
    const { scope, ordered, draggedId, startDrag, move } = useReorder(items, onReorder, (id, order) => setStatus(m.queueMoved(order.findIndex((i) => i.id === id) + 1, order.length)));
    useEffect(() => () => clearTimeout(fold.current), []);
    // Le message modifié n'existe plus (parti, retiré) : la modification s'arrête.
    useEffect(() => {
        if (editing && !items.some((i) => i.id === editing))
            setEditing(undefined);
    }, [editing, items]);
    if (!items.length)
        return null;
    const sortable = Boolean(onReorder) && items.length > 1 && !isDisabled;
    // Dépliée au survol ou au focus ; jamais repliée pendant un glisser ou une modification.
    const open = hovered || focused || Boolean(draggedId) || Boolean(editing);
    const next = ordered[0];
    const rest = ordered.length - 1;
    const canEdit = (item) => !isDisabled && item.isEditable !== false && Boolean(onChangeText || onEdit);
    const beginEdit = (item) => {
        if (!canEdit(item))
            return;
        if (!onChangeText) {
            onEdit?.(item.id);
            return;
        }
        setDraft(item.text);
        setEditing(item.id);
    };
    const endEdit = (keep) => {
        const id = editing;
        setEditing(undefined);
        const text = draft.trim();
        if (keep && id && text && text !== items.find((i) => i.id === id)?.text)
            onChangeText?.(id, text);
    };
    const onCardKey = (event, item) => {
        if (event.target !== event.currentTarget)
            return;
        if (event.altKey && (event.key === "ArrowUp" || event.key === "ArrowDown")) {
            event.preventDefault();
            if (sortable)
                move(item.id, event.key === "ArrowUp" ? -1 : 1);
        }
        else if (event.key === "Enter") {
            event.preventDefault();
            beginEdit(item);
        }
    };
    const onCardPointer = (event, id) => {
        dragged.current = false;
        if (!sortable || editing || event.target.closest("button,textarea"))
            return;
        const start = { x: event.clientX, y: event.clientY };
        const watch = (pointer) => {
            if ((pointer.clientX - start.x) ** 2 + (pointer.clientY - start.y) ** 2 >= 16)
                dragged.current = true;
        };
        window.addEventListener("pointermove", watch);
        window.addEventListener("pointerup", () => window.removeEventListener("pointermove", watch), { once: true });
        startDrag(event, id, event.currentTarget);
    };
    return (_jsxs("section", { "aria-label": m.queueLabel(items.length), "aria-describedby": hintId, "data-open": open || undefined, className: "socle-box relative min-w-0 pt-2 font-sans", onPointerEnter: () => {
            clearTimeout(fold.current);
            setHovered(true);
        }, onPointerLeave: (event) => {
            const section = event.currentTarget;
            clearTimeout(fold.current);
            fold.current = setTimeout(() => {
                setHovered(false);
                // Un élément retiré (carte envoyée, retirée) ne rend pas toujours le focus : on relit où il est.
                setFocused(keyboardFocusIn(section));
            }, FOLD_DELAY);
        }, 
        // Seul le focus clavier garde la pile dépliée : après un clic, elle se replie quand la souris part.
        onFocus: (event) => setFocused(keyboardFocusIn(event.currentTarget)), onBlur: (event) => {
            if (!event.currentTarget.contains(event.relatedTarget))
                setFocused(false);
        }, children: [_jsx("span", { id: hintId, hidden: true, children: m.queueWaiting }), _jsxs("div", { "aria-hidden": "true", "data-queue-stack": "", className: cx("relative transition-opacity duration-[var(--dur-fast)] ease-standard", open && "opacity-0"), children: [rest > 1 && _jsx("div", { className: "absolute inset-x-3 -top-2 h-8 rounded-md border border-line bg-surface-raised" }), rest > 0 && _jsx("div", { className: "absolute inset-x-1.5 -top-1 h-8 rounded-md border border-line bg-surface-raised" }), _jsxs("div", { className: cx(card, "relative h-8 border-line pr-2.5"), children: [_jsx(Clock, { size: 12, className: "shrink-0 text-fg-3" }), _jsx("span", { className: "min-w-0 flex-1 truncate", children: _jsx(MentionText, { text: next.text, references: next.references ?? [] }) }), rest > 0 && _jsx("span", { className: "shrink-0 text-xs text-fg-3 tabular-nums", children: m.queueMore(rest) })] })] }), _jsxs("div", { "data-queue-cards": "", className: cx("absolute inset-x-0 bottom-0 z-10 flex flex-col gap-1 transition-[opacity,transform] duration-[var(--dur-fast)] ease-standard", open ? "opacity-100" : "pointer-events-none translate-y-1 opacity-0"), children: [_jsx("div", { className: "px-1 text-xs text-fg-3", children: m.queueLabel(items.length) }), _jsx("ol", { className: "m-0 flex list-none flex-col gap-1 p-0", children: ordered.map((item, index) => {
                            const isEditing = editing === item.id;
                            return (_jsxs("li", { tabIndex: isEditing ? -1 : 0, "aria-label": item.text, "aria-describedby": `${hintId}-card`, "data-sortable-id": item.id, "data-sortable-scope": scope, className: cx(card, "group/card focus-visible:outline-1 focus-visible:-outline-offset-1 outline-focus focus-visible:outline-solid", 
                                // Pas de sélection de texte pendant un glisser ; le champ de modification garde la sienne.
                                isEditing ? "border-accent" : "border-line select-none hover:border-line-strong", sortable && !isEditing && "cursor-grab touch-none", draggedId === item.id && "opacity-40"), onPointerDown: (event) => onCardPointer(event, item.id), onKeyDown: (event) => onCardKey(event, item), children: [isEditing ? (_jsx("textarea", { 
                                        // Modification sur place : le focus y va tout de suite.
                                        autoFocus: true, "aria-label": m.queueEdit(index + 1), value: draft, rows: Math.min(6, Math.max(1, Math.ceil(draft.length / 60))), className: "m-0 min-w-0 flex-1 resize-none border-0 bg-transparent p-0 font-sans text-sm text-fg outline-none", onChange: (event) => setDraft(event.target.value), onFocus: (event) => event.currentTarget.setSelectionRange(draft.length, draft.length), onBlur: () => endEdit(true), onKeyDown: (event) => {
                                            if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
                                                event.preventDefault();
                                                endEdit(true);
                                            }
                                            else if (event.key === "Escape") {
                                                event.preventDefault();
                                                event.stopPropagation();
                                                endEdit(false);
                                            }
                                        } })) : (_jsx("span", { "data-queue-text": "", className: cx("min-w-0 flex-1 truncate", canEdit(item) && "cursor-text"), onClick: () => {
                                            if (!dragged.current)
                                                beginEdit(item);
                                        }, children: _jsx(MentionText, { text: item.text, references: item.references ?? [] }) })), _jsxs("span", { className: cx("flex shrink-0 items-center opacity-0 transition-opacity duration-[var(--dur-fast)] group-hover/card:opacity-100 group-focus-within/card:opacity-100", isEditing && "hidden"), children: [onSendNow && _jsx(CardAction, { icon: _jsx(ArrowUp, { size: 14 }), label: m.queueSendNow(index + 1), isDisabled: isDisabled, onPress: () => onSendNow(item.id) }), onRemove && _jsx(CardAction, { icon: _jsx(X, { size: 14 }), label: m.queueRemove(index + 1), isDisabled: isDisabled, onPress: () => onRemove(item.id) })] })] }, item.id));
                        }) })] }), _jsx("span", { id: `${hintId}-card`, hidden: true, children: sortable ? m.queueCardHint : m.queueCardEditHint }), _jsx("span", { role: "status", className: "sr-only", children: status })] }));
}
