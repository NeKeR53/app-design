import { jsx as _jsx, Fragment as _Fragment, jsxs as _jsxs } from "react/jsx-runtime";
/*
 * Travail de l'agent : une ligne par outil, groupe repliable. Spec : AgentActivity.spec.md. Décisions : D-376, D-384.
 * Repris des activités de l'app de référence : icône par type, verbe et objet, roue pendant l'exécution,
 * « Échec » en rouge, sortie de l'outil en lecture seule (2 à 12 lignes). Groupe au-delà de 3 (Chat-v1, Q7 A).
 * D-384 (AgentActivity-v2) : objet en lien (`onObjectPress`), pièces sous la sortie (`attachments`), état « Arrêté » (`stopped`).
 * D-471 (AgentActivity-v4) : groupe replié, aucun outil ne se voit, même en échec ; le résumé en rouge les compte.
 * D-444 (AgentOrchestration-v1) : `kind="delegate"`, travail confié à un autre agent ; D-446 : `ActivityGroup exchange`.
 */
import { Children, useId, useState } from "react";
import { Button } from "react-aria-components/Button";
import { BookOpen, Bot, Brain, ChevronDown, Folder, Pencil, Search, Square, SquareTerminal, Wrench } from "../../icons";
import { buttonReset, cx, focusRing, nativeFocusRing } from "../../lib/cx";
import { useMessages } from "../../provider/SocleProvider";
import { Button as SocleButton } from "../Button/Button";
import { IconButton } from "../IconButton/IconButton";
import { Link } from "../Link/Link";
import { AgentRow, agentName } from "./AgentRow";
/** Au-delà de ce nombre d'outils, ils se groupent derrière un résumé (Q7 A). */
export const GROUP_ABOVE = 3;
const ICONS = {
    command: SquareTerminal,
    edit: Pencil,
    search: Search,
    read: BookOpen,
    list: Folder,
    think: Brain,
    delegate: Bot,
    other: Wrench,
};
/** Icônes de la ligne repliée : un type par outil appelé, dans l'ordre du premier appel, 6 au plus (D-394). */
const SUMMARY_ICONS = 6;
/** Ligne : 28 px de haut au moins, texte `--fs-sm` en `--fg-2`, icône de 15 px. */
const line = "flex min-h-7 min-w-0 items-center gap-2 py-0.5 text-sm text-fg-2";
function Label({ kind = "other", verb, object, status = "done", onObjectPress, linked }) {
    const m = useMessages();
    const Icon = ICONS[kind];
    const title = object ? `${verb} ${object}` : verb;
    return (_jsxs(_Fragment, { children: [_jsx(Icon, { size: 15 }), _jsxs("span", { className: "min-w-0 truncate", title: title, children: [verb, object && (_jsxs(_Fragment, { children: [" ", _jsx("span", { className: "font-mono", children: linked && onObjectPress ? _jsx(Link, { onPress: onObjectPress, children: object }) : object })] }))] }), status === "error" ? (_jsx("span", { className: "shrink-0 font-medium text-danger", children: m.activityFailed })) : status === "stopped" ? (_jsx("span", { className: "shrink-0 font-medium text-fg-3", children: m.activityStopped })) : (_jsx("span", { className: "sr-only", children: status === "running" ? m.activityRunning : m.activityDone }))] }));
}
/** Sortie d'un outil : zone de texte en lecture seule, de 2 à 12 lignes, puis les pièces (D-384). */
function Output({ text, attachments, title, id }) {
    const m = useMessages();
    const rows = text ? Math.min(12, Math.max(2, text.split("\n").length)) : 0;
    return (_jsxs("div", { id: id, className: "mt-1 mb-3 flex flex-col gap-2", children: [text && (_jsx("textarea", { readOnly: true, "aria-label": m.activityDetail(title), rows: rows, value: text, className: cx("socle-box block max-h-[320px] w-full resize-none overflow-auto rounded-md border-0 bg-surface-side p-3 font-mono text-sm leading-[1.6] whitespace-pre-wrap text-fg [overflow-wrap:anywhere] [scrollbar-gutter:stable]", nativeFocusRing) })), attachments && (_jsx("div", { role: "group", "aria-label": m.activityAttachments(title), "data-activity-attachments": "", className: "flex min-w-0 flex-wrap gap-2", children: attachments }))] }));
}
const chevron = (open) => _jsx(ChevronDown, { size: 12, className: cx("shrink-0 text-fg-3", !open && "-rotate-90") });
/** Un outil appelé par l'agent, sur une ligne ; avec `detail` ou `attachments`, la ligne s'ouvre sur sa sortie. */
export function AgentActivity(props) {
    if (props.kind === "delegate")
        return _jsx(DelegateActivity, { ...props });
    return _jsx(ToolActivity, { ...props });
}
/** État d'une délégation, après le nom : seuls « Échec » et « Arrêté » se voient (comme un outil). */
function StatusText({ status = "done" }) {
    const m = useMessages();
    if (status === "error")
        return _jsx("span", { className: "font-medium text-danger", children: m.activityFailed });
    if (status === "stopped")
        return _jsx("span", { className: "font-medium text-fg-3", children: m.activityStopped });
    return _jsx("span", { className: "sr-only", children: status === "running" ? m.activityRunning : m.activityDone });
}
/**
 * Délégation : « Confié à **nom** », robot, repliée. Dépliée : la sortie éventuelle, les faits (mission, cible, modèle)
 * et « Ouvrir l'agent » (D-444). Pas de roue pendant le travail de l'agent (D-391).
 */
function DelegateActivity({ verb, object, status = "done", detail, facts, onOpenAgent, attachments }) {
    const m = useMessages();
    const text = detail?.trim() ? detail : undefined;
    const title = object ? `${verb} ${object}` : verb;
    const failedOrStopped = status === "error" || status === "stopped";
    const body = text || facts?.length || onOpenAgent || attachments ? (_jsxs(_Fragment, { children: [text && _jsx("p", { className: "m-0 whitespace-pre-wrap [overflow-wrap:anywhere]", children: text }), facts && facts.length > 0 && (_jsx("dl", { className: "m-0 grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-1", children: facts.map((f) => (_jsxs("div", { className: "contents", children: [_jsx("dt", { className: "text-fg-2", children: f.label }), _jsx("dd", { className: "m-0 min-w-0 [overflow-wrap:anywhere]", children: f.value })] }, f.label))) })), attachments && (_jsx("div", { role: "group", "aria-label": m.activityAttachments(title), className: "flex min-w-0 flex-wrap gap-2", children: attachments })), onOpenAgent && (_jsx("div", { className: "flex flex-wrap items-center gap-2", children: _jsx(SocleButton, { size: "sm", onPress: onOpenAgent, children: m.agentOpen }) }))] })) : undefined;
    return (_jsx(AgentRow, { data: { "data-activity": status, "data-activity-kind": "delegate" }, title: title, label: _jsxs(_Fragment, { children: [verb, object && (_jsxs(_Fragment, { children: [" ", _jsx("span", { className: agentName, children: object })] })), failedOrStopped ? " · " : null, _jsx(StatusText, { status: status })] }), children: body }));
}
/** Outil : ligne d'outil, repliable sur sa sortie. */
function ToolActivity(props) {
    const m = useMessages();
    const { verb, object, detail, attachments, onObjectPress } = props;
    const [open, setOpen] = useState(false);
    const panel = useId();
    const title = object ? `${verb} ${object}` : verb;
    const text = detail?.trim() ? detail : undefined;
    const openable = Boolean(text || attachments);
    const linked = Boolean(object && onObjectPress);
    const label = _jsx(Label, { ...props, linked: linked });
    const toggle = { "aria-expanded": open, ...(open ? { "aria-controls": panel } : {}), onPress: () => setOpen(!open) };
    if (!openable || linked)
        return (_jsxs("div", { "data-activity": props.status ?? "done", className: "min-w-0 font-sans", children: [_jsxs("div", { className: line, children: [label, openable && (_jsx(Button, { ...toggle, "aria-label": m.activityToggle(title), className: cx(buttonReset, "-ms-1 inline-grid size-6 shrink-0 cursor-default place-items-center rounded-sm text-fg-3 data-hovered:bg-hover data-hovered:text-fg", focusRing), children: chevron(open) }))] }), open && _jsx(Output, { id: panel, text: text, attachments: attachments, title: title })] }));
    return (_jsxs("div", { "data-activity": props.status ?? "done", className: "min-w-0 font-sans", children: [_jsxs(Button, { ...toggle, className: cx(buttonReset, line, "-mx-0.5 max-w-full cursor-default rounded-sm px-0.5 text-start data-hovered:text-fg", focusRing), children: [label, chevron(open)] }), open && _jsx(Output, { id: panel, text: text, attachments: attachments, title: title })] }));
}
/**
 * Suite d'outils. Jusqu'à 3, une ligne chacun ; au-delà, un résumé repliable
 * (« 5 outils exécutés · 1 en cours · 1 en échec · 1 arrêté »), déplié tant qu'un outil tourne.
 * Replié, aucun outil ne se voit, même en échec : le résumé, en rouge, compte les échecs (D-471).
 */
export function ActivityGroup(props) {
    if (props.exchange)
        return _jsx(ExchangeGroup, { ...props, exchange: props.exchange });
    return _jsx(ToolGroup, { ...props });
}
/**
 * Échange direct entre deux agents : « Échange **A ⇄ B** · N messages », déplié par défaut, messages en retrait ;
 * « Arrêter l'échange » au bout, hors du bouton qui replie (D-446, D-437).
 */
function ExchangeGroup({ exchange, children, defaultExpanded = true }) {
    const m = useMessages();
    const [a, b] = exchange.agents;
    const messages = Children.toArray(children);
    const count = exchange.count ?? messages.length;
    const title = `${m.agentExchange} ${a} ⇄ ${b} · ${m.agentExchangeCount(count)}`;
    return (_jsx(AgentRow, { data: { "data-activity-exchange": "" }, title: title, defaultOpen: defaultExpanded, bare: true, label: _jsxs(_Fragment, { children: [m.agentExchange, " ", _jsx("span", { className: agentName, children: a }), " ", _jsx("span", { "aria-hidden": "true", children: "\u21C4" }), _jsxs("span", { className: "sr-only", children: [" ", m.agentExchangeAnd, " "] }), " ", _jsx("span", { className: agentName, children: b }), " \u00B7 ", m.agentExchangeCount(count)] }), end: exchange.onStop && _jsx(IconButton, { icon: _jsx(Square, { size: 14 }), label: m.agentExchangeStop(a, b), onPress: exchange.onStop }), children: messages.length > 0 ? (_jsx("ol", { "aria-label": title, className: "m-0 -mt-1 list-none p-0", children: messages.map((child, i) => (_jsx("li", { children: child }, i))) })) : null }));
}
function ToolGroup({ items = [], defaultExpanded, groupAbove = GROUP_ABOVE }) {
    const m = useMessages();
    const panel = useId();
    const [choice, setChoice] = useState(defaultExpanded);
    const running = items.filter((i) => i.status === "running").length;
    const failed = items.filter((i) => i.status === "error").length;
    const stopped = items.filter((i) => i.status === "stopped").length;
    if (items.length <= groupAbove)
        return (_jsx("div", { className: "min-w-0", children: items.map(({ id, ...item }) => (_jsx(AgentActivity, { ...item }, id))) }));
    const open = choice ?? running > 0;
    const summary = m.activityGroup(items.length, running, failed, stopped);
    return (_jsxs("div", { "data-activity-group": "", className: "min-w-0 font-sans", children: [_jsxs(Button, { "aria-expanded": open, ...(open ? { "aria-controls": panel } : {}), onPress: () => setChoice(!open), className: cx(buttonReset, line, "-mx-0.5 max-w-full cursor-default rounded-sm px-0.5 text-start data-hovered:text-fg", focusRing), children: [_jsx("span", { "aria-hidden": "true", "data-activity-kinds": "", className: "inline-flex shrink-0 items-center gap-1", children: [...new Set(items.map((i) => i.kind ?? "other"))].slice(0, SUMMARY_ICONS).map((kind) => {
                            const Icon = ICONS[kind];
                            return _jsx(Icon, { size: 15 }, kind);
                        }) }), _jsx("span", { className: cx("min-w-0 truncate", failed > 0 && !open && "text-danger"), children: summary }), _jsx(ChevronDown, { size: 12, className: cx("shrink-0 text-fg-3", !open && "-rotate-90") })] }), open && (_jsx("ol", { id: panel, "aria-label": summary, className: "relative m-0 max-h-[280px] list-none overflow-y-auto overscroll-contain p-0 ps-1", children: items.map(({ id, ...item }) => (_jsx("li", { children: _jsx(AgentActivity, { ...item }) }, id))) }))] }));
}
