import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
/*
 * Actions d'un message. Spec : MessageActions.spec.md. Décision : D-375.
 * Reprises de l'app de référence : Copier, Citer (passage sélectionné, sinon tout le message), Relancer,
 * Repartir d'ici ; « Modifier » en place vient de la seconde app de référence. Boutons de 24 px, icônes de 12 px.
 */
import { useContext, useEffect, useRef, useState } from "react";
import { Button } from "react-aria-components/Button";
import { Toolbar } from "react-aria-components/Toolbar";
import { Tooltip as RACTooltip, TooltipTrigger } from "react-aria-components/Tooltip";
import { Check, Copy, ExternalArrow, Pencil, RotateCcw, Shuffle, TextQuote, X } from "../../icons";
import { copyText } from "../../lib/clipboard";
import { buttonReset, cx, focusRing } from "../../lib/cx";
import { useMessages } from "../../provider/SocleProvider";
import { TOOLTIP_CLASS, TOOLTIP_DELAY } from "../Tooltip/Tooltip";
import { MessageContext } from "./ChatMessage";
import { TooltipTopLayer } from "../../lib/topLayer";
/** Durée du retour « Copié » (comme D-304). */
export const COPY_FEEDBACK_MS = 2000;
/** Bouton d'action : 24 px, icône de 12 px, info-bulle au-dessus, ouverte de force pendant un retour. */
function ActionButton({ icon, label, onPress, isDisabled, forceTooltip = false, buttonRef, onPressStart, }) {
    const [open, setOpen] = useState(false);
    return (_jsxs(TooltipTrigger, { delay: TOOLTIP_DELAY, closeDelay: 0, isOpen: open || forceTooltip, onOpenChange: setOpen, children: [_jsx(Button, { ref: buttonRef, "aria-label": label, "aria-describedby": "", onPress: onPress, isDisabled: isDisabled ?? false, ...(onPressStart ? { onPressStart } : {}), className: cx(buttonReset, "inline-grid size-6 shrink-0 cursor-default place-items-center rounded-sm text-fg-3", "transition-colors duration-[var(--dur-fast)] ease-standard data-hovered:bg-hover data-hovered:text-fg data-pressed:bg-selected", "data-disabled:opacity-40 data-disabled:data-hovered:bg-transparent", focusRing), children: icon }), _jsx(TooltipTopLayer, { children: _jsx(RACTooltip, { placement: "top", offset: 6, containerPadding: 8, className: TOOLTIP_CLASS, children: label }) })] }));
}
export function MessageActions({ content, onQuote, onRetry, onFork, onEdit, onSendNow, onRemove, isDisabled = false, }) {
    const m = useMessages();
    const message = useContext(MessageContext);
    const [copy, setCopy] = useState("idle");
    const timer = useRef(undefined);
    const editButton = useRef(null);
    // Le passage sélectionné est relevé avant que l'appui ne déplace le focus.
    const passage = useRef("");
    useEffect(() => () => clearTimeout(timer.current), []);
    const readSelection = () => {
        const selection = window.getSelection();
        const node = selection?.anchorNode;
        const inside = node && message?.entry.current?.contains(node);
        passage.current = inside ? (selection?.toString().trim() ?? "") : "";
    };
    const copyLabel = copy === "copied" ? m.messageCopied : copy === "failed" ? m.copyFailed : m.messageCopy;
    const size = 12;
    return (_jsxs(Toolbar, { "aria-label": m.messageActions, className: "flex items-center gap-0", children: [_jsx(ActionButton, { icon: copy === "copied" ? _jsx(Check, { size: size }) : _jsx(Copy, { size: size }), label: copyLabel, forceTooltip: copy !== "idle", onPress: () => {
                    clearTimeout(timer.current);
                    copyText(content).then(() => setCopy("copied"), () => setCopy("failed"));
                    timer.current = setTimeout(() => setCopy("idle"), COPY_FEEDBACK_MS);
                } }), onQuote && (_jsx(ActionButton, { icon: _jsx(TextQuote, { size: size }), label: m.messageQuote, onPressStart: readSelection, onPress: () => {
                    if (!passage.current)
                        readSelection();
                    onQuote(passage.current || content);
                    passage.current = "";
                } })), onRetry && _jsx(ActionButton, { icon: _jsx(RotateCcw, { size: size }), label: m.messageRetry, isDisabled: isDisabled, onPress: onRetry }), onFork && _jsx(ActionButton, { icon: _jsx(Shuffle, { size: size }), label: m.messageFork, isDisabled: isDisabled, onPress: onFork }), onEdit && message && (_jsx(ActionButton, { icon: _jsx(Pencil, { size: size }), label: m.messageEdit, isDisabled: isDisabled, buttonRef: editButton, onPress: () => message.startEdit({
                    text: content,
                    width: Math.ceil(message.body.current?.getBoundingClientRect().width ?? 0),
                    submit: onEdit,
                    done: () => requestAnimationFrame(() => editButton.current?.focus()),
                }) })), onSendNow && _jsx(ActionButton, { icon: _jsx(ExternalArrow, { size: size }), label: m.messageSendNow, onPress: onSendNow }), onRemove && _jsx(ActionButton, { icon: _jsx(X, { size: size }), label: m.messageRemove, onPress: onRemove }), _jsx("span", { role: "status", className: "sr-only", children: copy === "copied" ? m.messageCopied : copy === "failed" ? m.copyFailed : "" })] }));
}
