import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
/*
 * Message entre deux agents, sur une ligne d'activité. Spec : AgentMessage.spec.md. Décision : D-445.
 * « **émetteur** → destinataire · nature · heure », repliée ; dépliée : le texte, l'état de remise, l'accusé.
 * Une question ou une décision qui attend une réponse est dépliée à l'arrivée, avec le champ « Répondre ».
 */
import { useLayoutEffect, useRef, useState } from "react";
import { Check } from "../../icons";
import { cx, nativeFocusRing } from "../../lib/cx";
import { useMessages } from "../../provider/SocleProvider";
import { Button } from "../Button/Button";
import { AgentNote, AgentRow, agentName } from "./AgentRow";
export function AgentMessage({ from, to, nature = "info", text, time, dateTime, emphasis = "from", delivery, receipt, awaitingReply = false, onReply, isReplyDisabled = false, defaultExpanded, }) {
    const m = useMessages();
    const asks = nature === "question" || nature === "decision";
    const replying = asks && awaitingReply && onReply !== undefined;
    const [open, setOpen] = useState(defaultExpanded ?? replying);
    const button = useRef(null);
    const natureLabel = {
        info: m.agentNatureInfo,
        question: m.agentNatureQuestion,
        answer: m.agentNatureAnswer,
        decision: m.agentNatureDecision,
    }[nature];
    const title = `${from} → ${to} · ${natureLabel}${time ? ` · ${time}` : ""}`;
    return (_jsxs(AgentRow, { data: { "data-agent-message": nature, ...(replying ? { "data-awaiting": "" } : {}) }, title: title, open: open, onOpenChange: setOpen, buttonRef: button, meta: time ? dateTime ? _jsx("time", { dateTime: dateTime, children: time }) : time : undefined, label: _jsxs(_Fragment, { children: [_jsx("span", { className: cx(emphasis === "from" && agentName), children: from }), " ", _jsx("span", { "aria-hidden": "true", children: "\u2192" }), _jsxs("span", { className: "sr-only", children: [" ", m.agentMessageTo, " "] }), " ", _jsx("span", { className: cx(emphasis === "to" && agentName), children: to }), " \u00B7", " ", _jsx("span", { className: cx(nature === "decision" && "font-medium text-warning"), children: natureLabel })] }), children: [_jsx("div", { className: "min-w-0 text-md leading-[1.5] whitespace-pre-wrap [overflow-wrap:anywhere]", children: text }), delivery && _jsx(AgentNote, { children: delivery }), receipt && _jsx(AgentNote, { icon: _jsx(Check, { size: 14 }), children: receipt }), replying && (_jsx(ReplyField, { from: from, isDisabled: isReplyDisabled, onSend: (value) => onReply?.(value), onCancel: () => {
                    setOpen(false);
                    requestAnimationFrame(() => button.current?.focus());
                } }))] }));
}
/** Champ « Répondre » : une ligne qui grandit ; Entrée envoie, Maj+Entrée va à la ligne, Échap replie le message. */
function ReplyField({ from, isDisabled, onSend, onCancel }) {
    const m = useMessages();
    const [value, setValue] = useState("");
    const field = useRef(null);
    useLayoutEffect(() => {
        const el = field.current;
        if (!el)
            return;
        el.style.height = "auto";
        el.style.height = `${el.scrollHeight + 2}px`;
    }, [value]);
    const send = () => {
        const v = value.trim();
        if (!v || isDisabled)
            return;
        onSend(v);
        setValue("");
    };
    return (_jsxs("div", { className: "flex items-end gap-2", children: [_jsx("textarea", { ref: field, "aria-label": m.agentReplyLabel(from), placeholder: m.agentReplyPlaceholder, value: value, rows: 1, readOnly: isDisabled, onChange: (e) => setValue(e.target.value), onKeyDown: (e) => {
                    if (e.nativeEvent.isComposing)
                        return;
                    if (e.key === "Escape") {
                        e.preventDefault();
                        e.stopPropagation();
                        onCancel();
                    }
                    else if (e.key === "Enter" && !e.shiftKey) {
                        e.preventDefault();
                        send();
                    }
                }, className: cx("socle-box block max-h-[40vh] min-w-0 flex-1 resize-none overflow-auto rounded-md border border-line-strong bg-field px-3 py-1.5 font-sans text-md leading-[1.5] text-fg placeholder:text-fg-3", nativeFocusRing) }), _jsx(Button, { size: "sm", onPress: send, isDisabled: isDisabled || !value.trim(), children: m.agentReply })] }));
}
