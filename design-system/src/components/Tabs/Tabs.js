import { jsx as _jsx, Fragment as _Fragment, jsxs as _jsxs } from "react/jsx-runtime";
/*
 * Adapté du starter Tailwind de React Aria (adobe/react-spectrum, starters/tailwind),
 * licence Apache 2.0. Spec : Tabs.spec.md. D-512 : onglets dans le contenu, compteur et menu par onglet.
 */
import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, } from "react";
import { Tab, TabList, Tabs as RACTabs } from "react-aria-components/Tabs";
import { Button } from "react-aria-components/Button";
import { Dialog as AriaDialog, DialogTrigger } from "react-aria-components/Dialog";
import { GridList, GridListItem } from "react-aria-components/GridList";
import { Popover } from "react-aria-components/Popover";
import { useMessages, useSocle } from "../../provider/SocleProvider";
import { buttonReset, cx, focusRing, insetFocusRing } from "../../lib/cx";
import { Check, ChevronDown, X } from "../../icons";
import { IconButton } from "../IconButton/IconButton";
import { DropdownMenu, isContextMenuKey, itemClass, popoverClass } from "../DropdownMenu/DropdownMenu";
import { OverflowTooltip } from "../Tooltip/OverflowTooltip";
import { PopoverTopLayer } from "../../lib/topLayer";
const links = new Map();
const listeners = new Set();
function publish(key, link) {
    const old = links.get(key);
    if (old?.tab === link?.tab && old?.panel === link?.panel)
        return;
    if (link)
        links.set(key, link);
    else
        links.delete(key);
    listeners.forEach((l) => l());
}
function subscribe(l) {
    listeners.add(l);
    return () => {
        listeners.delete(l);
    };
}
/**
 * Attributs de la zone de contenu de la vue active (rôle `tabpanel`, nommée par l'onglet
 * actif), à poser sur l'élément qui l'affiche. Sans `tabs`, ne rend rien.
 */
export function useTabPanelProps(tabs) {
    const link = useSyncExternalStore(subscribe, () => (tabs ? links.get(tabs) : undefined), () => undefined);
    if (!tabs)
        return {};
    return { role: "tabpanel", ...(link ? { id: link.panel, "aria-labelledby": link.tab } : {}) };
}
/** Zone de contenu de la vue active, quand l'app n'a pas d'élément à elle où poser `useTabPanelProps`. */
export function TabPanel({ tabs, children, ...rest }) {
    return (_jsx("div", { ...rest, ...useTabPanelProps(tabs), children: children }));
}
/** Onglet : rayon 8 px (D-040), fond plein fixe quand il est actif (D-038, D-039). */
const tabClass = cx(
// socle-tab : onglet actif souligné si le thème le demande (tabs « underline », D-337).
"socle-tab group relative flex h-[calc(var(--row-h)-4px)] max-w-[200px] shrink-0 cursor-default items-center rounded-md pl-2.5 text-md text-fg-2 select-none", "data-hovered:bg-hover data-hovered:text-fg", "data-selected:bg-selected data-selected:text-fg data-selected:data-hovered:bg-selected", insetFocusRing);
/** Onglet dans le contenu (D-512) : souligné de 2 px à l'accent quand il est actif, sans fond. */
const contentTabClass = cx("group relative flex h-(--row-h) max-w-[240px] shrink-0 cursor-default items-center border-b-2 border-transparent pl-1 text-md text-fg-2 select-none", "data-hovered:text-fg data-selected:border-accent data-selected:font-medium data-selected:text-fg", insetFocusRing);
/** Chevron qui ouvre le menu d'un onglet (D-512) : hors de l'ordre de tabulation, comme le ×. */
function TabMenu({ tab }) {
    const ref = useRef(null);
    const [open, setOpen] = useState(false);
    if (!tab.menu)
        return null;
    return (_jsxs(_Fragment, { children: [_jsx("button", { ref: ref, type: "button", tabIndex: -1, "data-tab-menu": "", "aria-label": tab.menu.label, "aria-haspopup": "menu", "aria-expanded": open, onPointerDown: (e) => e.stopPropagation(), onMouseDown: (e) => e.preventDefault(), onClick: (e) => {
                    e.stopPropagation();
                    setOpen(true);
                }, className: cx(buttonReset, "ml-0.5 inline-grid size-5 shrink-0 place-items-center rounded-sm text-fg-3 hover:bg-field hover:text-fg aria-expanded:bg-field"), children: _jsx(ChevronDown, { size: 12 }) }), _jsx(DropdownMenu, { label: tab.menu.label, title: tab.label, anchor: ref, isOpen: open, onOpenChange: setOpen, children: tab.menu.items })] }));
}
export function Tabs({ items, selectedId, onSelectionChange, onClose, pageTitle, id, placement = "bar" }) {
    const inContent = placement === "content";
    const { isMac } = useSocle();
    const m = useMessages();
    const listRef = useRef(null);
    const [overflow, setOverflow] = useState(false);
    // Débordement : la rangée défile et le chevron apparaît (D-027).
    useEffect(() => {
        const el = listRef.current;
        if (!el)
            return;
        const update = () => setOverflow(el.scrollWidth > el.clientWidth + 1);
        update();
        const ro = new ResizeObserver(update);
        ro.observe(el);
        return () => ro.disconnect();
    }, [items.length]);
    // Publie l'onglet actif pour TabPanel : son id et le contenu qu'il contrôle.
    // React Aria rend les onglets après un premier passage : on suit le DOM de la liste.
    useLayoutEffect(() => {
        const el = listRef.current;
        if (!id || !el)
            return;
        const sync = () => {
            const tab = el.querySelector('[role="tab"][aria-selected="true"]');
            const panel = tab?.getAttribute("aria-controls");
            publish(id, tab?.id && panel ? { tab: tab.id, panel } : undefined);
        };
        sync();
        const mo = new MutationObserver(sync);
        mo.observe(el, { subtree: true, childList: true, attributes: true, attributeFilter: ["aria-selected", "aria-controls", "id"] });
        return () => {
            mo.disconnect();
            publish(id, undefined);
        };
    }, [id]);
    // L'onglet actif reste toujours visible (D-027).
    useEffect(() => {
        listRef.current?.querySelector('[role="tab"][aria-selected="true"]')?.scrollIntoView({ block: "nearest", inline: "nearest" });
    }, [selectedId]);
    // Mod+1 à 9 : vue de même rang (D-021). Pas pour des onglets dans le contenu (D-512).
    useEffect(() => {
        if (inContent)
            return;
        const onKey = (e) => {
            if (!(isMac ? e.metaKey : e.ctrlKey) || e.altKey || e.shiftKey || !/^[1-9]$/.test(e.key))
                return;
            const item = items[Number(e.key) - 1];
            if (item) {
                e.preventDefault();
                onSelectionChange(item.id);
            }
        };
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [items, isMac, onSelectionChange, inContent]);
    // React Aria garde en cache le rendu des onglets : le × lit toujours l'état le plus récent.
    const latest = useRef({ items, selectedId, onSelectionChange, onClose });
    latest.current = { items, selectedId, onSelectionChange, onClose };
    // Fermeture de la vue active : l'app décide d'abord (`onClose`) ; la voisine (à gauche, sinon
    // à droite) ne s'active qu'une fois l'onglet retiré de `items`, même après une confirmation.
    const closing = useRef(null);
    const close = (id) => {
        const { items, selectedId, onClose } = latest.current;
        const i = items.findIndex((t) => t.id === id);
        const item = items[i];
        if (!item?.closable || !onClose)
            return;
        if (id === selectedId)
            closing.current = { id, neighbours: [...items.slice(0, i).reverse(), ...items.slice(i + 1)].map((t) => t.id) };
        if (onClose(id) === false && closing.current?.id === id)
            closing.current = null;
    };
    useEffect(() => {
        const pending = closing.current;
        if (!pending)
            return;
        // L'app a déjà choisi une autre vue : rien à faire.
        if (selectedId !== pending.id) {
            closing.current = null;
            return;
        }
        // Onglet encore là : fermeture en attente (confirmation) ou refusée.
        if (items.some((t) => t.id === pending.id))
            return;
        closing.current = null;
        const next = pending.neighbours.find((n) => items.some((t) => t.id === n));
        if (next)
            onSelectionChange(next);
    }, [items, selectedId, onSelectionChange]);
    const tabIdFromEvent = (e) => e.target.closest('[role="tab"]')?.querySelector("[data-tab-id]")?.dataset.tabId;
    const onKeyDown = (e) => {
        // Maj+F10, touche Menu : le menu de l'onglet (D-512).
        if (isContextMenuKey(e)) {
            const trigger = e.target.closest('[role="tab"]')?.querySelector("[data-tab-menu]");
            if (trigger) {
                e.preventDefault();
                trigger.click();
            }
            return;
        }
        if (e.key !== "Delete" && e.key !== "Backspace")
            return;
        const id = tabIdFromEvent(e);
        if (id) {
            e.preventDefault();
            close(id);
        }
    };
    const onContextMenu = (e) => {
        const trigger = e.target.closest('[role="tab"]')?.querySelector("[data-tab-menu]");
        if (!trigger)
            return;
        e.preventDefault();
        trigger.click();
    };
    const onAuxClick = (e) => {
        if (e.button !== 1)
            return;
        const id = tabIdFromEvent(e);
        if (id)
            close(id);
    };
    const current = items.find((t) => t.id === selectedId);
    const viewList = (trigger, placement) => (_jsx(ViewList, { trigger: trigger, placement: placement, items: items, selectedId: selectedId, onSelect: onSelectionChange, onClose: close }));
    return (_jsxs("div", { className: cx("flex min-w-0 items-center gap-1", inContent && "border-b border-line"), children: [_jsx(RACTabs, { selectedKey: selectedId, onSelectionChange: (k) => onSelectionChange(String(k)), keyboardActivation: "automatic", className: cx("flex min-w-0", !inContent && "max-tablet:hidden"), children: _jsx("div", { className: "flex min-w-0", onKeyDownCapture: onKeyDown, onAuxClick: onAuxClick, onContextMenu: onContextMenu, children: _jsx(TabList, { ref: listRef, "aria-label": inContent ? pageTitle : m.viewsOf(pageTitle), items: items, dependencies: [items], className: cx("flex min-w-0 items-center overflow-x-auto [scrollbar-width:none]", inContent ? "-mb-px gap-3" : "gap-0.5"), children: (t) => (_jsxs(Tab, { id: t.id, className: cx(inContent ? contentTabClass : tabClass, t.closable || t.isDirty || t.menu ? "pr-1" : inContent ? "pr-1" : "pr-2.5"), children: [_jsxs("span", { "data-tab-id": t.id, className: "contents", children: [_jsx(OverflowTooltip, { text: t.label }), t.meta !== undefined && t.meta !== "" && _jsx("span", { className: "ml-1.5 shrink-0 text-sm text-fg-3 tabular-nums", children: t.meta }), t.isDirty && _jsxs("span", { className: "sr-only", children: [" (", m.modified, ")"] })] }), _jsx(TabMenu, { tab: t }), t.isDirty && (_jsx("span", { "aria-hidden": true, "data-dirty": "", className: cx("ml-0.5 inline-grid size-5 shrink-0 place-items-center", t.closable && "group-data-hovered:hidden group-data-focus-visible:hidden"), children: _jsx("span", { className: "size-1.5 rounded-full bg-fg-2" }) })), t.closable && (_jsx("button", { type: "button", tabIndex: -1, "aria-label": m.closeView(t.label), onPointerDown: (e) => e.stopPropagation(), onMouseDown: (e) => e.preventDefault(), onClick: (e) => {
                                        e.stopPropagation();
                                        close(t.id);
                                    }, className: cx(buttonReset, "ml-0.5 size-5 shrink-0 place-items-center rounded-sm text-fg-2 hover:bg-field hover:text-fg", 
                                    // × au survol, au focus et sur l'onglet actif ; place réservée (D-041).
                                    // Vue modifiée : le point tient la place ; le × revient au survol et au focus (D-349).
                                    t.isDirty
                                        ? "hidden group-data-hovered:inline-grid group-data-focus-visible:inline-grid"
                                        : "invisible inline-grid group-data-hovered:visible group-data-focus-visible:visible group-data-selected:visible"), children: _jsx(X, { size: 12 }) }))] })) }) }) }), overflow && (_jsx("span", { className: "max-tablet:hidden", children: viewList(_jsx(IconButton, { icon: _jsx(ChevronDown, {}), label: m.allViews }), "bottom end") })), _jsx("span", { className: cx("hidden min-w-0", !inContent && "max-tablet:inline-flex"), children: viewList(_jsxs(Button, { "aria-label": m.currentView(current?.label ?? ""), className: cx(buttonReset, "flex min-w-0 items-center gap-1.5 rounded-md px-1.5 py-1 font-medium text-fg", focusRing), children: [_jsx("span", { className: "truncate", children: current?.label }), _jsx(ChevronDown, { size: 12, className: "shrink-0 text-fg-3" })] }), "bottom start") })] }));
}
/** Liste de toutes les vues, avec le × des vues fermables (D-027). */
function ViewList({ trigger, placement, items, selectedId, onSelect, onClose }) {
    const [listOpen, setListOpen] = useState(false);
    const m = useMessages();
    const close = onClose;
    const onSelectionChange = onSelect;
    return (_jsxs(DialogTrigger, { isOpen: listOpen, onOpenChange: setListOpen, children: [trigger, _jsx(PopoverTopLayer, { children: _jsx(Popover, { placement: placement, offset: 4, containerPadding: 8, className: popoverClass, children: _jsx(AriaDialog, { "aria-label": m.allViews, className: "outline-none", children: _jsx("div", { onKeyDownCapture: (e) => {
                                if (e.key !== "Delete" && e.key !== "Backspace")
                                    return;
                                const id = e.target.closest('[role="row"]')?.querySelector("[data-view-id]")?.dataset.viewId;
                                if (id) {
                                    e.preventDefault();
                                    close(id);
                                }
                            }, children: _jsx(GridList, { "aria-label": m.allViews, items: items, selectionMode: "single", selectionBehavior: "replace", disallowEmptySelection: true, selectedKeys: [selectedId], onSelectionChange: (keys) => {
                                    const id = keys === "all" ? undefined : [...keys][0];
                                    if (id !== undefined)
                                        onSelectionChange(String(id));
                                    setListOpen(false);
                                }, className: "outline-none", children: (t) => (_jsx(GridListItem, { id: t.id, textValue: t.label, className: cx(itemClass, "group pr-1 data-hovered:bg-hover data-focus-visible:bg-hover"), children: ({ isSelected }) => (_jsxs(_Fragment, { children: [_jsxs("span", { "data-view-id": t.id, className: "min-w-0 flex-1 truncate", children: [t.label, t.isDirty && _jsxs("span", { className: "sr-only", children: [" (", m.modified, ")"] })] }), t.isDirty && _jsx("span", { "aria-hidden": true, "data-dirty": "", className: "size-1.5 shrink-0 rounded-full bg-fg-2" }), _jsx("span", { className: "inline-grid w-4 shrink-0 place-items-center", children: isSelected && _jsx(Check, {}) }), t.closable && (_jsx(Button, { "aria-label": m.closeView(t.label), onPress: () => close(t.id), className: cx(buttonReset, "inline-grid size-5 shrink-0 place-items-center rounded-sm text-fg-2 data-hovered:bg-selected data-hovered:text-fg", focusRing), children: _jsx(X, { size: 12 }) }))] })) })) }) }) }) }) })] }));
}
