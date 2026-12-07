import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
/*
 * Contenu du panneau de détail d'AppShell. Spec : Drawer.spec.md.
 * Décisions : D-057 à D-061. Interrupteur : composant Toggle (D-136).
 * Forme déclarative : D-180 à D-185. Mode formulaire : D-509. Tout replier : D-510. Enregistrement automatique : D-511.
 */
import { Children, createContext, isValidElement, useContext, useEffect, useId, useMemo, useRef, useState } from "react";
import { AutosaveStatus, useAutosave, AUTOSAVE_DELAY } from "../../lib/autosave";
import { useConfirm } from "../../components/Modal/useConfirm";
import { IconButton } from "../../components/IconButton/IconButton";
import { useReorder } from "../../lib/reorder";
import { ActionBar } from "../ActionBar/ActionBar";
import { Badge } from "../../components/Badge/Badge";
import { Skeleton, SkeletonGroup } from "../../components/Skeleton/Skeleton";
import { EmptyState } from "../../components/EmptyState/EmptyState";
import { CenterMessage, ErrorBanner, ReloadBar, RetryButton } from "../../lib/results";
import { useFieldValue } from "./value";
import { isEmptyValue } from "../../components/FormattedValue/FormattedValue";
import { Button } from "react-aria-components/Button";
import { Button as SocleButton } from "../../components/Button/Button";
import { useMessages, useStoredState } from "../../provider/SocleProvider";
import { buttonReset, cx, focusRing } from "../../lib/cx";
import { ChevronDown, ChevronRight, ChevronsUpDown, GripVertical } from "../../icons";
import { DropdownMenu } from "../../components/DropdownMenu/DropdownMenu";
import { Tooltip } from "../../components/Tooltip/Tooltip";
import { OverflowTooltip } from "../../components/Tooltip/OverflowTooltip";
import { Toggle } from "../../components/Toggle/Toggle";
const IconColumn = createContext(false);
const ActionHandlers = createContext({});
/** État replié des sections, partagé par le panneau pour « Tout replier » (D-510). */
const SectionsState = createContext(null);
/** « Tout replier » apparaît dès 3 sections (D-510). */
const COLLAPSE_ALL_FROM = 3;
/** « Tout replier » rangé dans la ligne de l'en-tête de l'objet, quand il y en a un (D-528). */
const HeaderControls = createContext(null);
export function Drawer(props) {
    const declarative = props.header !== undefined || props.sections !== undefined || "isLoading" in props || "hasError" in props || "isNotFound" in props || "isForbidden" in props;
    const sectionIds = declarative
        ? (props.sections ?? []).map((s) => ({ id: s.id, defaultCollapsed: Boolean(s.defaultCollapsed) }))
        : Children.toArray(props.children)
            .filter((c) => isValidElement(c) && c.type === Section)
            .map((c) => {
            const p = c.props;
            return { id: p.id, defaultCollapsed: Boolean(p.defaultCollapsed) };
        });
    return (_jsx(DrawerFrame, { form: props.form, openSectionId: props.openSectionId, sectionIds: sectionIds, hasHeader: declarative && props.header !== undefined, children: declarative ? _jsx(Declarative, { ...props }) : _jsx(Composed, { ...props }) }));
}
function Composed({ children, emptyMessage }) {
    const m = useMessages();
    if (!children || Children.count(children) === 0)
        return _jsx("p", { className: "m-0 p-8 text-center text-fg-3", children: emptyMessage ?? m.detailEmpty });
    return _jsx("div", { className: "font-sans text-md text-fg", children: children });
}
/** Cadre du panneau : état des sections, « Tout replier », mode formulaire et enregistrement automatique (D-509 à D-511). */
function DrawerFrame({ form, openSectionId, sectionIds, hasHeader, children }) {
    const m = useMessages();
    const confirm = useConfirm();
    const [closed, setClosed] = useStoredState("detail:sections", {});
    const rootRef = useRef(null);
    const isOpen = (s) => !(closed[s.id] ?? s.defaultCollapsed);
    const anyOpen = sectionIds.some(isOpen);
    const toggleAll = () => setClosed({ ...closed, ...Object.fromEntries(sectionIds.map((s) => [s.id, anyOpen])) });
    // Lien vers une section : elle s'ouvre et vient à l'écran (D-510).
    const closedRef = useRef(closed);
    closedRef.current = closed;
    useEffect(() => {
        if (!openSectionId)
            return;
        if (closedRef.current[openSectionId] !== false)
            setClosed({ ...closedRef.current, [openSectionId]: false });
        requestAnimationFrame(() => rootRef.current?.querySelectorAll("[data-section-id]").forEach((el) => {
            if (el.dataset.sectionId === openSectionId)
                el.scrollIntoView({ block: "start" });
        }));
    }, [openSectionId, setClosed]);
    const auto = form?.autosave;
    const saver = useAutosave(() => auto?.onSave(), rootRef, auto?.delay ?? AUTOSAVE_DELAY);
    const collapseAll = sectionIds.length >= COLLAPSE_ALL_FROM ? _jsx(IconButton, { icon: _jsx(ChevronsUpDown, {}), label: anyOpen ? m.collapseAll : m.expandAll, onPress: toggleAll }) : null;
    // Avec un en-tête d'objet, « Tout replier » va dans sa ligne, à droite du titre : pas de ligne à part (D-528).
    const inTop = hasHeader ? null : collapseAll;
    const top = inTop || auto ? (_jsxs("div", { className: "flex min-h-8 items-center justify-end gap-2 px-(--pad) pt-1.5", children: [auto && _jsx(AutosaveStatus, { state: saver.state, onRetry: () => void saver.retry() }), inTop] })) : null;
    const state = (_jsx(SectionsState.Provider, { value: { closed, setClosed }, children: _jsx(HeaderControls.Provider, { value: hasHeader ? collapseAll : null, children: children }) }));
    if (!form)
        return (_jsxs("div", { ref: rootRef, children: [top, state] }));
    const cancel = async () => {
        if (!form.onCancel)
            return;
        if (form.isDirty && !(await confirm({ title: m.discardTitle, message: m.discardMessage, confirmLabel: m.discard, tone: "danger" })))
            return;
        form.onCancel();
    };
    const onKeyDown = (e) => {
        if (e.defaultPrevented)
            return;
        if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
            e.preventDefault();
            if (!auto)
                rootRef.current?.requestSubmit();
            else
                void saver.retry();
        }
        else if (e.key === "Escape" && form.onCancel) {
            e.preventDefault();
            e.stopPropagation();
            void cancel();
        }
    };
    return (_jsxs("form", { ref: rootRef, noValidate: Boolean(auto), onSubmit: (e) => {
            e.preventDefault();
            void form.onSubmit();
        }, onKeyDown: onKeyDown, ...(auto ? { onInputCapture: saver.schedule, onChangeCapture: saver.schedule } : {}), "aria-busy": form.isSaving || undefined, className: "flex min-h-full flex-col", children: [top, _jsx("div", { className: "flex-1", children: state }), !auto && (_jsxs("footer", { className: "sticky bottom-0 z-10 flex items-center justify-end gap-2 border-t border-line bg-surface px-(--pad) py-2.5", children: [form.onCancel && (_jsx(SocleButton, { size: "sm", onPress: () => void cancel(), isDisabled: Boolean(form.isSaving), children: form.cancelLabel ?? m.cancel })), _jsx(SocleButton, { size: "sm", type: "submit", variant: "primary", isPending: Boolean(form.isSaving), children: form.submitLabel })] }))] }));
}
/* ---------- Forme déclarative (D-180 à D-184) ---------- */
function Declarative({ header, sections, isLoading, hasError, onRetry, isNotFound, isForbidden, forbidden, onRequestAccess, emptyMessage, onActionDone, onActionError, reorderable = false, orderKey }) {
    const m = useMessages();
    // Ordre des sections choisi par l'utilisateur (D-399) : les sections connues dans cet ordre, les nouvelles à leur place.
    const [order, setOrder] = useStoredState(`detail:order:${orderKey ?? "default"}`, []);
    const sorted = useMemo(() => {
        const list = [...(sections ?? [])];
        if (!reorderable || !order.length)
            return list;
        const rank = new Map(order.map((id, index) => [id, index]));
        return list
            .map((section, index) => ({ section, index }))
            .sort((a, b) => (rank.get(a.section.id) ?? a.index + order.length) - (rank.get(b.section.id) ?? b.index + order.length))
            .map(({ section }) => section);
    }, [sections, order, reorderable]);
    const [moved, setMoved] = useState("");
    const { scope, ordered, draggedId, startDrag, move } = useReorder(sorted, reorderable ? (ids) => setOrder(ids) : undefined, (id, list) => {
        const section = list.find((s) => s.id === id);
        if (section)
            setMoved(m.sectionMoved(section.title, list.findIndex((s) => s.id === id) + 1, list.length));
    });
    // Accès refusé : passe avant tout autre état, sans montrer de donnée (D-351).
    if (isForbidden)
        return (_jsx("div", { className: "font-sans", children: _jsx(EmptyState, { size: "compact", variant: "forbidden", title: forbidden?.title ?? m.forbiddenItem, description: forbidden?.description ?? m.forbiddenText, ...(onRequestAccess ? { action: _jsx(SocleButton, { size: "sm", onPress: onRequestAccess, children: m.requestAccess }) } : {}) }) }));
    const hasData = header !== undefined || sections !== undefined;
    if (hasError && !hasData)
        return _jsx(CenterMessage, { alert: true, title: m.detailLoadErrorTitle, text: m.detailLoadErrorText, action: _jsx(RetryButton, { onRetry: onRetry }) });
    if (isLoading && !hasData)
        return _jsx(DetailSkeleton, {});
    if (isNotFound)
        return (_jsx("div", { className: "font-sans", children: _jsx(EmptyState, { size: "compact", title: m.detailNotFoundTitle, description: m.detailNotFoundText }) }));
    if (!hasData)
        return _jsx("p", { className: "m-0 p-8 text-center font-sans text-fg-3", children: emptyMessage ?? m.detailEmpty });
    const handlers = { ...(onActionDone ? { onDone: onActionDone } : {}), ...(onActionError ? { onError: onActionError } : {}) };
    return (_jsx(ActionHandlers.Provider, { value: handlers, children: _jsxs("div", { className: "font-sans text-md text-fg", children: [isLoading && _jsx(ReloadBar, {}), header && _jsx(Header, { header: header }), hasError && (_jsx("div", { className: "px-(--pad)", children: _jsx(ErrorBanner, { onRetry: onRetry, message: m.detailNotUpdated }) })), ordered.map((s, index) => (_jsx(DeclarativeSection, { section: s, ...(reorderable && ordered.length > 1
                        ? {
                            sortable: {
                                scope,
                                dragged: draggedId === s.id,
                                handle: (_jsx("button", { type: "button", "aria-label": m.sectionMove(s.title, index + 1, ordered.length), "aria-keyshortcuts": "ArrowUp ArrowDown", className: "socle-btn -mr-1 inline-grid size-5 shrink-0 cursor-grab touch-none place-items-center rounded-sm text-fg-3 opacity-0 group-hover/section:opacity-100 hover:text-fg focus-visible:opacity-100 focus-visible:outline-1 focus-visible:-outline-offset-1 outline-focus focus-visible:outline-solid", onPointerDown: (event) => {
                                        const frame = event.currentTarget.closest("section");
                                        if (frame)
                                            startDrag(event, s.id, frame);
                                    }, onKeyDown: (event) => {
                                        if (event.key !== "ArrowUp" && event.key !== "ArrowDown")
                                            return;
                                        event.preventDefault();
                                        move(s.id, event.key === "ArrowUp" ? -1 : 1);
                                    }, children: _jsx(GripVertical, { size: 14 }) })),
                            },
                        }
                        : {}) }, s.id))), reorderable && (_jsx("span", { role: "status", className: "sr-only", children: moved }))] }) }));
}
function DetailSkeleton() {
    const widths = ["70%", "45%", "85%", "60%", "40%", "75%"];
    return (_jsx(SkeletonGroup, { children: _jsxs("div", { className: "px-(--pad) pt-4 pb-2", children: [_jsx(Skeleton, { width: "70%", height: 14 }), _jsx("div", { className: "mt-4 flex flex-col", children: widths.map((w, i) => (_jsxs("div", { className: "flex h-(--row-h) items-center gap-2", children: [_jsx("span", { className: "w-24 shrink-0", children: _jsx(Skeleton, { width: 72 }) }), _jsx(Skeleton, { width: w })] }, i))) })] }) }));
}
function Header({ header }) {
    const { onDone, onError } = useContext(ActionHandlers);
    const controls = useContext(HeaderControls);
    const { title, subtitle, status, actions } = header;
    return (_jsxs("div", { className: "sticky top-0 z-[2] border-b border-line bg-surface px-(--pad) pt-3 pb-2.5", children: [_jsxs("div", { className: "flex items-start gap-2", children: [_jsx("h2", { className: "m-0 min-w-0 flex-1 text-md leading-snug font-heading break-words", children: _jsx(OverflowTooltip, { text: title, textClass: "line-clamp-2" }) }), actions && actions.length > 0 && (_jsx(ActionBar, { actions: actions, zone: "section", subject: title, ...(onDone ? { onDone } : {}), ...(onError ? { onError } : {}) })), controls] }), (status || subtitle) && (_jsxs("div", { className: "mt-1 flex min-w-0 items-center gap-2 text-sm text-fg-2", children: [status && _jsx(Badge, { ...(status.tone ? { tone: status.tone } : {}), children: status.label }), subtitle && _jsx(OverflowTooltip, { text: subtitle, textClass: "truncate" })] }))] }));
}
function DeclarativeSection({ section, sortable }) {
    const m = useMessages();
    const fieldValue = useFieldValue();
    const { id, title, fields, content, empty, actions, summary, defaultCollapsed } = section;
    const rows = (fields ?? []).filter((f) => !(f.hideEmpty && isEmptyValue(f.value)));
    const hasContent = content !== undefined && content !== null && content !== "" && content !== false;
    return (_jsx(SectionFrame, { id: id, title: title, ...(sortable ? { sortable } : {}), ...(actions ? { actions } : {}), ...(summary !== undefined ? { summary } : {}), ...(defaultCollapsed ? { defaultCollapsed } : {}), after: _jsxs(_Fragment, { children: [hasContent && (typeof content === "string" ? _jsx("p", { className: "m-0 py-1 break-words whitespace-pre-line text-fg", children: content }) : _jsx("div", { className: "py-1", children: content })), rows.length === 0 && !hasContent && _jsx("p", { className: "m-0 py-1 text-fg-3", children: empty ?? m.detailSectionEmpty })] }), children: rows.map((f) => (_jsx(PropertyRow, { ...(f.id ? { id: f.id } : {}), label: f.label, value: isEmptyValue(f.value) ? undefined : fieldValue(f), ...(f.icon ? { icon: f.icon } : {}), ...(f.action ? { action: f.action } : {}), ...(f.details ? { details: f.details } : {}) }, f.id ?? f.label))) }));
}
/* ---------- Section : repliable, état mémorisé (D-061, D-183) ---------- */
function Section(props) {
    return _jsx(SectionFrame, { ...props });
}
/** `after` : contenu libre et texte vide de la forme déclarative, hors de la liste `dl`. */
function SectionFrame({ id, title, footer, summary, actions, defaultCollapsed = false, children, after, sortable }) {
    const [ownClosed, setOwnClosed] = useStoredState("detail:sections", {});
    // Dans un panneau, l'état est partagé (Tout replier, D-510).
    const shared = useContext(SectionsState);
    const closed = shared?.closed ?? ownClosed;
    const setClosed = shared?.setClosed ?? setOwnClosed;
    const { onDone, onError } = useContext(ActionHandlers);
    const open = !(closed[id] ?? defaultCollapsed);
    const headId = useId();
    const bodyId = useId();
    const anyIcon = Children.toArray(children).some((c) => isValidElement(c) && Boolean(c.props.icon));
    const sum = typeof summary === "string" ? { label: summary } : summary;
    return (_jsxs("section", { "aria-labelledby": headId, "data-section-id": id, ...(sortable ? { "data-sortable-id": id, "data-sortable-scope": sortable.scope } : {}), className: cx("group/section border-b border-line px-(--pad) pt-3 pb-2.5 last:border-b-0", sortable?.dragged && "opacity-40"), children: [_jsxs("div", { className: "mb-1 flex h-6 min-w-0 items-center gap-1.5", children: [_jsx("h3", { className: "m-0 flex min-w-0 text-[length:inherit] leading-[inherit] font-[inherit]", children: _jsxs(Button, { id: headId, "aria-expanded": open, "aria-controls": bodyId, onPress: () => setClosed({ ...closed, [id]: open }), className: cx(buttonReset, "flex h-6 min-w-0 items-center gap-1 rounded-sm text-sm text-fg-3 data-hovered:text-fg-2", focusRing), children: [_jsx("span", { className: "truncate", children: title }), _jsx(ChevronDown, { size: 12, className: cx("shrink-0", !open && "-rotate-90") })] }) }), sum && _jsx(Badge, { ...(sum.tone ? { tone: sum.tone } : {}), children: sum.label }), ((actions && actions.length > 0) || sortable) && (_jsxs("span", { className: "ml-auto flex items-center gap-1", children: [actions && actions.length > 0 && (_jsx(ActionBar, { actions: actions, zone: "section", subject: title, ...(onDone ? { onDone } : {}), ...(onError ? { onError } : {}) })), sortable?.handle] }))] }), _jsx("div", { id: bodyId, hidden: !open, children: open && (_jsxs(_Fragment, { children: [Children.count(children) > 0 && (_jsx(IconColumn.Provider, { value: anyIcon, children: _jsx("dl", { className: "m-0", children: children }) })), after, footer && _jsx("div", { className: "pt-1.5 pb-0.5", children: footer })] })) })] }));
}
/* ---------- Ligne de propriété : deux colonnes alignées (D-058) ---------- */
const actionBox = "flex h-[calc(4px+var(--fs-md)*var(--lh))] shrink-0 items-center"; // centré sur la 1re ligne (D-060)
function Action({ action, label }) {
    if (action.type === "link")
        return (_jsx(Button, { onPress: action.onPress, "aria-label": `${action.label} : ${label}`, className: cx(buttonReset, "rounded-sm px-1 text-sm text-accent-text data-hovered:underline", focusRing), children: action.label }));
    if (action.type === "switch")
        return (_jsx(Toggle, { hideLabel: true, isSelected: action.isSelected, onChange: action.onChange, children: label }));
    const button = (_jsx(Tooltip, { content: action.label, children: _jsx(Button, { "aria-label": action.label, ...(action.onPress ? { onPress: action.onPress } : {}), className: cx(buttonReset, "inline-grid size-[22px] place-items-center rounded-sm text-fg-2 data-hovered:bg-hover data-hovered:text-fg [&>svg]:size-3.5", focusRing), children: action.icon }) }));
    return action.menu ? (_jsx(DropdownMenu, { label: action.label, placement: "bottom end", trigger: button, children: action.menu })) : (button);
}
export function PropertyRow({ id, label, value, icon, action, details }) {
    const iconColumn = useContext(IconColumn);
    const [openRows, setOpenRows] = useStoredState("detail:rows", {});
    const key = id ?? label;
    const expanded = Boolean(details) && Boolean(openRows[key]);
    const empty = value === undefined || value === null || value === "";
    // Dans un bouton, dt et dd ne sont pas permis : on garde des span.
    const Term = details ? "span" : "dt";
    const Def = details ? "span" : "dd";
    const cells = (_jsxs(_Fragment, { children: [iconColumn && _jsx("span", { className: "mt-[3px] inline-grid w-4 shrink-0 place-items-start self-start text-fg-2", children: icon }), _jsx(Term, { className: "w-24 shrink-0 self-start pt-0.5 text-fg-2", children: label }), _jsx(Def, { className: cx("m-0 min-w-0 flex-1 self-start pt-0.5 break-words hyphens-auto", empty ? "text-fg-3" : "text-fg"), children: empty ? "—" : typeof value === "string" ? _jsx(OverflowTooltip, { text: value, textClass: "line-clamp-3" }) : value })] }));
    if (details) {
        return (_jsxs("div", { children: [_jsxs(Button, { "aria-expanded": expanded, onPress: () => setOpenRows({ ...openRows, [key]: !expanded }), className: cx(buttonReset, "-mx-2 flex min-h-(--row-h) w-[calc(100%+16px)] cursor-default items-start gap-2 rounded-md px-2 py-1 text-left data-hovered:bg-hover", focusRing), children: [cells, _jsx("span", { className: cx(actionBox, "text-fg-3"), children: _jsx(ChevronRight, { size: 14, className: cx(expanded && "rotate-90") }) })] }), expanded && _jsx("div", { className: "ml-6 pb-1.5 text-sm text-fg-2", children: details })] }));
    }
    return (_jsxs("div", { className: "flex min-h-(--row-h) items-start gap-2 py-1", children: [cells, action && (_jsx("span", { className: actionBox, children: _jsx(Action, { action: action, label: label }) }))] }));
}
Drawer.Section = Section;
Drawer.Row = PropertyRow;
