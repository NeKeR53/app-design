import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
/*
 * Centre de notifications : cloche de la barre du haut, compteur et panneau.
 * Spec : NotificationCenter.spec.md. Il lit la file passée à `SocleProvider`.
 */
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Dialog as AriaDialog, DialogTrigger, Heading } from "react-aria-components/Dialog";
import { GridList, GridListHeader, GridListItem, GridListSection } from "react-aria-components/GridList";
import { Modal } from "react-aria-components/Modal";
import { Popover } from "react-aria-components/Popover";
import { cx, focusRing } from "../../lib/cx";
import { useMessages, useNotifications } from "../../provider/SocleProvider";
import { Bell, ChevronLeft, X } from "../../icons";
import { Button } from "../../components/Button/Button";
import { IconButton } from "../../components/IconButton/IconButton";
import { SrOnly, ToneIcon, toneLabel } from "../../components/Toast/Toast";
import { groupByDay } from "../../components/Toast/notifications";
const EMPTY = [];
const noop = () => () => { };
function useMedia(query) {
    const [match, setMatch] = useState(() => typeof window !== "undefined" && window.matchMedia(query).matches);
    useEffect(() => {
        const m = window.matchMedia(query);
        const on = () => setMatch(m.matches);
        on();
        m.addEventListener("change", on);
        return () => m.removeEventListener("change", on);
    }, [query]);
    return match;
}
function useItems(n) {
    return useSyncExternalStore(n ? n.subscribe : noop, n ? n.getItems : () => EMPTY, n ? n.getItems : () => EMPTY);
}
/** Pastille du nombre de non-lus, « 9+ » au-delà de 9 (D-157). */
export function unreadBadge(n) {
    return n > 9 ? "9+" : String(n);
}
const time = (at) => new Date(at).toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" });
const date = (at) => new Date(at).toLocaleDateString(undefined, { day: "numeric", month: "long" });
export function NotificationCenter() {
    const m = useMessages();
    const notifications = useNotifications();
    const items = useItems(notifications);
    const isMobile = useMedia("(max-width: 640px)");
    const [isOpen, setOpen] = useState(false);
    // Lignes non lues à l'ouverture : leur point reste jusqu'à la fermeture (D-157).
    const unreadAtOpen = useRef(new Set());
    const unread = items.filter((i) => !i.read).length;
    const onOpenChange = (open) => {
        if (open && notifications) {
            unreadAtOpen.current = new Set(items.filter((i) => !i.read).map((i) => i.id));
            notifications.markAllRead();
        }
        if (!open)
            unreadAtOpen.current = new Set();
        setOpen(open);
    };
    const bell = (_jsx(IconButton, { label: unread ? m.notificationsUnread(unread) : m.notifications, icon: _jsxs("span", { className: "relative inline-grid", children: [_jsx(Bell, {}), unread ? (_jsx("span", { "aria-hidden": "true", "data-testid": "notification-count", className: "absolute -top-1.5 -right-2 h-[15px] min-w-[15px] rounded-full bg-accent px-1 text-center text-[10px] leading-[15px] font-semibold text-accent-fg shadow-[0_0_0_2px_var(--surface)]", children: unreadBadge(unread) })) : null] }) }));
    const panel = (_jsx(AriaDialog, { "aria-label": m.notifications, className: "flex max-h-[inherit] min-h-0 flex-col outline-none max-tablet:h-full", children: ({ close }) => (_jsxs(_Fragment, { children: [_jsxs("div", { className: "flex items-center gap-2 border-b border-line py-2 pr-2 pl-3.5 max-tablet:pl-2", children: [isMobile ? _jsx(IconButton, { icon: _jsx(ChevronLeft, {}), label: m.closeNotificationCenter, onPress: close }) : null, _jsx(Heading, { slot: "title", className: "m-0 flex-1 text-md font-heading", children: m.notifications }), items.length ? (_jsx(Button, { variant: "subtle", size: "sm", onPress: () => notifications?.clear(), children: m.clearAll })) : null] }), _jsx(Rows, { items: items, unreadAtOpen: unreadAtOpen.current, onOpenItem: (item) => {
                        item.onOpen?.();
                        close();
                    }, onRemove: (id) => notifications?.remove(id) })] })) }));
    return (_jsxs(DialogTrigger, { isOpen: isOpen, onOpenChange: onOpenChange, children: [bell, isMobile ? (_jsx(Modal, { className: "fixed inset-0 z-50 flex flex-col bg-surface-raised font-sans text-md text-fg outline-none", children: panel })) : (_jsx(Popover, { placement: "bottom end", offset: 4, containerPadding: 8, className: "flex w-[380px] max-w-[calc(100vw-16px)] flex-col overflow-hidden rounded-lg border border-line bg-surface-raised font-sans text-md text-fg shadow-md outline-none", children: panel }))] }));
}
function Rows({ items, unreadAtOpen, onOpenItem, onRemove, }) {
    const m = useMessages();
    const groups = groupByDay(items, { today: m.today, yesterday: m.yesterday, date });
    const byId = new Map(items.map((i) => [i.id, i]));
    return (_jsx(GridList, { "aria-label": m.notifications, autoFocus: "first", onAction: (key) => {
            const item = byId.get(String(key));
            if (item?.onOpen)
                onOpenItem(item);
        }, className: "min-h-0 flex-1 overflow-auto px-1 pt-1 pb-1.5 outline-none", renderEmptyState: () => (_jsxs("div", { className: "px-4 py-8 text-center text-fg-2", children: [_jsx("span", { className: "mb-1.5 inline-grid text-fg-3", children: _jsx(Bell, { size: 24 }) }), _jsx("span", { className: "block font-medium text-fg", children: m.noNotifications }), _jsx("span", { className: "text-sm", children: m.noNotificationsHint })] })), children: groups.map((g) => (_jsxs(GridListSection, { id: g.id, "aria-label": g.title, children: [_jsx(GridListHeader, { className: "px-2.5 pt-2 pb-1 text-xs font-medium text-fg-3", children: g.title }), g.items.map((item) => {
                    const isUnread = unreadAtOpen.has(item.id);
                    return (_jsxs(GridListItem, { id: item.id, textValue: item.title, className: cx("group relative grid cursor-default grid-cols-[auto_minmax(0,1fr)_auto] gap-x-2.5 rounded-md py-2 pr-2 pl-2.5", "data-hovered:bg-hover data-focused:bg-hover", focusRing), children: [isUnread ? _jsx("span", { "aria-hidden": "true", "data-unread": true, className: "absolute top-[15px] left-0.5 size-1.5 rounded-full bg-highlight" }) : null, _jsx(ToneIcon, { tone: item.tone }), _jsxs("div", { className: "min-w-0", children: [_jsxs("span", { className: "block font-medium break-words", children: [_jsx(SrOnly, { children: `${toneLabel(m, item.tone)}${isUnread ? `, ${m.unreadNotification}` : ""} : ` }), item.title] }), item.description ? _jsx("span", { className: "block text-sm whitespace-pre-line text-fg-2 break-words", children: item.description }) : null, _jsxs("span", { className: "mt-0.5 block text-xs text-fg-3", children: [time(item.at), item.source ? ` · ${item.source}` : ""] })] }), _jsx("span", { className: "opacity-0 group-focus-within:opacity-100 group-data-focused:opacity-100 group-data-hovered:opacity-100 pointer-coarse:opacity-100", children: _jsx(IconButton, { icon: _jsx(X, { size: 14 }), label: m.removeNotification, tooltipPlacement: "start", onPress: () => onRemove(item.id) }) })] }, item.id));
                })] }, g.id))) }));
}
