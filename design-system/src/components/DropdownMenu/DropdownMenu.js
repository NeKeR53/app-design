import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
/*
 * Adapté du starter Tailwind de React Aria (adobe/react-spectrum, starters/tailwind),
 * licence Apache 2.0. Spec : DropdownMenu.spec.md. D-514 : menu long filtrable, compteur par élément.
 * D-523 : menu en rangée d'icônes (`layout="icons"`).
 */
import { Children, Fragment, createContext, isValidElement, useContext, useEffect, useRef, useState, } from "react";
import { createPortal } from "react-dom";
import { Header, Menu as RACMenu, MenuItem as RACMenuItem, MenuSection as RACMenuSection, MenuTrigger, Separator, SubmenuTrigger, } from "react-aria-components/Menu";
import { Text } from "react-aria-components/Text";
import { Autocomplete } from "react-aria-components/Autocomplete";
import { SearchField } from "react-aria-components/SearchField";
import { Input } from "react-aria-components/Input";
import { useFilter } from "react-aria-components/Autocomplete";
import { Popover } from "react-aria-components/Popover";
import { Dialog as AriaDialog, DialogTrigger } from "react-aria-components/Dialog";
import { Tooltip } from "../Tooltip/Tooltip";
import { useMessages, useSocle } from "../../provider/SocleProvider";
import { cx } from "../../lib/cx";
import { ariaShortcut, formatShortcut } from "../../lib/shortcut";
import { Check, ChevronRight } from "../../icons";
import { topLayerOf, PopoverTopLayer, TopLayer } from "../../lib/topLayer";
/* ---------- Contexte : un menu réserve la colonne d'icônes si un de ses éléments en a une (D-047) ---------- */
const IconColumn = createContext(false);
function hasIcon(children) {
    let found = false;
    Children.forEach(children, (child) => {
        if (found || !isValidElement(child))
            return;
        if (child.props.icon)
            found = true;
        else if (child.props.children && typeof child.props.children !== "string")
            found = hasIcon(child.props.children);
    });
    return found;
}
/** Styles partagés avec les listes flottantes de Socle (liste des vues de Tabs). */
export const popoverClass = "min-w-[200px] max-w-[320px] overflow-auto rounded-lg border border-line bg-surface-raised p-1 font-sans text-md text-fg shadow-md outline-none";
export const itemClass = cx("flex h-(--row-h) cursor-default items-center gap-2 rounded-md px-2.5 outline-none select-none", "data-focused:bg-hover data-open:bg-hover data-disabled:opacity-40");
/** À partir de ce nombre d'éléments, le menu a son champ de filtre (D-514). */
const SEARCH_FROM = 8;
/** Nombre d'éléments du menu, sections comprises. */
function countItems(children) {
    let n = 0;
    Children.forEach(children, (child) => {
        if (!isValidElement(child))
            return;
        if (child.type === Item)
            n++;
        else if (child.type === Section || child.type === Fragment)
            n += countItems(child.props.children);
    });
    return n;
}
function isPoint(anchor) {
    return Boolean(anchor) && typeof anchor.x === "number";
}
function MenuBody({ label, title, children, onClose, searchable }) {
    const m = useMessages();
    const { contains } = useFilter({ sensitivity: "base" });
    const search = searchable ?? countItems(children) >= SEARCH_FROM;
    const menu = (_jsx(RACMenu, { "aria-label": label, className: "outline-none", ...(onClose ? { onClose, ...(search ? {} : { autoFocus: "first" }) } : {}), ...(search ? { renderEmptyState: () => _jsx("div", { className: "px-2.5 py-1.5 text-fg-3", children: m.noResults }) } : {}), children: children }));
    return (_jsxs(IconColumn.Provider, { value: hasIcon(children), children: [title && _jsx("div", { className: "truncate px-2.5 pt-1.5 pb-0.5 text-sm text-fg-3", children: title }), search ? (_jsxs(Autocomplete, { filter: contains, children: [_jsx(SearchField, { "aria-label": m.filterMenu, autoFocus: true, className: "sticky top-0 z-10 bg-surface-raised pb-1", children: _jsx(Input, { placeholder: m.filterPlaceholder, className: "h-(--row-h) w-full rounded-md border border-line bg-field px-2.5 font-sans text-md text-fg outline-none placeholder:text-fg-3 focus:border-accent [&::-webkit-search-cancel-button]:hidden" }) }), menu] })) : (menu)] }));
}
export function DropdownMenu({ trigger, label, title, placement = "bottom start", anchor, isOpen, onOpenChange, searchable, layout = "list", children }) {
    const iconItems = layout === "icons" ? iconLayoutItems(children) : null;
    if (iconItems) {
        return (_jsx(IconMenu, { label: label, placement: placement, anchor: anchor, trigger: trigger, isOpen: isOpen, onOpenChange: onOpenChange, items: iconItems }));
    }
    if (anchor) {
        return (_jsx(AnchoredMenu, { label: label, title: title, placement: placement, anchor: anchor, isOpen: isOpen ?? false, onOpenChange: onOpenChange, searchable: searchable, children: children }));
    }
    return (_jsxs(MenuTrigger, { ...(isOpen !== undefined ? { isOpen } : {}), ...(onOpenChange ? { onOpenChange } : {}), children: [trigger, _jsx(PopoverTopLayer, { children: _jsx(Popover, { placement: placement, offset: 4, containerPadding: 8, className: popoverClass, children: _jsx(MenuBody, { label: label, title: title, searchable: searchable, children: children }) }) })] }));
}
/**
 * Usage interne (ligne `selects` de SettingsPage, D-452) : un menu qui s'ouvre toujours du côté demandé, sans se
 * retourner, et qui défile dans la place disponible ; son action de pied reste visible en bas (`MenuFooterItem`).
 * Non exporté par le paquet.
 */
export function PinnedMenu({ trigger, label, placement, children, }) {
    return (_jsxs(MenuTrigger, { children: [trigger, _jsx(PopoverTopLayer, { children: _jsx(Popover, { placement: placement, shouldFlip: false, offset: 4, containerPadding: 8, className: popoverClass, children: _jsx(MenuBody, { label: label, children: children }) }) })] }));
}
/**
 * Usage interne : action de pied d'un `PinnedMenu`, collée en bas de la liste qui défile, sous un trait. Elle reste
 * un élément du menu (flèches, Entrée). Non exportée par le paquet.
 */
export function MenuFooterItem({ label, onAction }) {
    return (_jsx(RACMenuItem, { textValue: label, onAction: onAction, className: cx(itemClass, "sticky bottom-0 z-10 mt-1 bg-surface-raised shadow-[0_-5px_0_0_var(--surface-raised),0_4px_0_0_var(--surface-raised)] before:absolute before:inset-x-1 before:-top-[3px] before:border-t before:border-line"), children: () => _jsx(ItemContent, { label: label }) }));
}
/** DropdownMenu ouvert sans bouton, à un point ou contre un élément (D-327). */
function AnchoredMenu({ label, title, placement, anchor, isOpen, onOpenChange, searchable, children, }) {
    const pointRef = useRef(null);
    const point = isPoint(anchor) ? anchor : null;
    const close = useRef(onOpenChange);
    close.current = onOpenChange;
    // Ouvert à un point : un défilement ou un redimensionnement lui fait perdre son sens ; il se ferme (D-327).
    useEffect(() => {
        if (!isOpen || !point)
            return;
        const shut = (e) => {
            if (e.type === "scroll" && e.target instanceof Element && e.target.closest("[role=menu]"))
                return;
            close.current?.(false);
        };
        window.addEventListener("scroll", shut, true);
        window.addEventListener("resize", shut);
        return () => {
            window.removeEventListener("scroll", shut, true);
            window.removeEventListener("resize", shut);
        };
    }, [isOpen, point]);
    const triggerRef = (point ? pointRef : anchor);
    // Dans un <dialog> modal, le menu va dans ce dialog (D-486) : celui de l'élément visé, ou celui qui est sous le point.
    const layerAnchor = () => (point ? document.elementFromPoint(point.x, point.y) : anchor.current);
    return (_jsxs(_Fragment, { children: [point &&
                isOpen &&
                createPortal(_jsx("span", { ref: pointRef, "aria-hidden": true, className: "pointer-events-none fixed size-0", style: { left: point.x, top: point.y } }), topLayerOf(document.elementFromPoint(point.x, point.y)) ?? document.body), (!point || isOpen) && (_jsx(TopLayer, { anchor: layerAnchor, children: _jsx(Popover, { triggerRef: triggerRef, isOpen: isOpen, onOpenChange: (open) => onOpenChange?.(open), placement: placement, offset: point ? 0 : 4, containerPadding: 8, className: popoverClass, children: _jsx(MenuBody, { label: label, title: title, onClose: () => onOpenChange?.(false), searchable: searchable, children: children }) }) }))] }));
}
/* ---------- Menu en rangée d'icônes (D-523) ---------- */
/** Au plus 6 actions dans une rangée d'icônes (D-523). */
const ICON_MENU_MAX = 6;
/** Éléments d'une rangée d'icônes : des `Item` à icône seulement, 6 au plus ; sinon `null` (la liste). */
function iconLayoutItems(children) {
    const out = [];
    let ok = true;
    Children.forEach(children, (child) => {
        if (!ok || !isValidElement(child))
            return;
        if (child.type === MenuSeparator)
            return;
        if (child.type !== Item || !child.props.icon)
            ok = false;
        else
            out.push(child.props);
    });
    if (!ok || out.length === 0 || out.length > ICON_MENU_MAX)
        return null;
    // L'action destructrice va en dernier (D-049).
    return [...out.filter((i) => !i.danger), ...out.filter((i) => i.danger)];
}
function IconMenu({ label, placement, anchor, trigger, isOpen, onOpenChange, items, }) {
    const [ownOpen, setOwnOpen] = useState(false);
    const open = isOpen ?? ownOpen;
    const setOpen = (v) => {
        if (isOpen === undefined)
            setOwnOpen(v);
        onOpenChange?.(v);
    };
    const pointRef = useRef(null);
    const point = isPoint(anchor) ? anchor : null;
    const row = (_jsx(Popover, { ...(anchor ? { triggerRef: (point ? pointRef : anchor), isOpen: open, onOpenChange: setOpen } : {}), placement: placement, offset: point ? 0 : 4, containerPadding: 8, className: "rounded-lg border border-line bg-surface-raised p-1 shadow-md outline-none", children: _jsx(AriaDialog, { "aria-label": label, className: "outline-none", children: _jsx(IconRow, { label: label, items: items, onDone: () => setOpen(false) }) }) }));
    if (anchor)
        return (_jsxs(_Fragment, { children: [point &&
                    open &&
                    createPortal(_jsx("span", { ref: pointRef, "aria-hidden": true, className: "pointer-events-none fixed size-0", style: { left: point.x, top: point.y } }), document.body), open && _jsx(TopLayer, { anchor: () => (point ? document.elementFromPoint(point.x, point.y) : anchor.current), children: row })] }));
    return (_jsxs(DialogTrigger, { isOpen: open, onOpenChange: setOpen, children: [trigger, _jsx(PopoverTopLayer, { children: row })] }));
}
/** Rangée `menu` horizontale : ← → Début Fin, Entrée ou Espace choisissent ; le focus va à la première action. */
function IconRow({ label, items, onDone }) {
    const [focus, setFocus] = useState(0);
    const refs = useRef([]);
    useEffect(() => {
        refs.current[0]?.focus();
    }, []);
    const move = (i) => {
        const n = (i + items.length) % items.length;
        setFocus(n);
        refs.current[n]?.focus();
    };
    const choose = (item) => {
        if (item.isDisabled || item.disabledReason)
            return;
        onDone();
        item.onAction?.();
    };
    return (_jsx("div", { role: "menu", "aria-label": label, "aria-orientation": "horizontal", className: "flex gap-0.5", onKeyDown: (e) => {
            const k = { ArrowRight: focus + 1, ArrowLeft: focus - 1, Home: 0, End: items.length - 1 }[e.key];
            if (k === undefined)
                return;
            e.preventDefault();
            move(k);
        }, children: items.map((item, i) => (_jsx(Tooltip, { content: item.disabledReason ? `${item.label} : ${item.disabledReason}` : item.label, ...(item.shortcut ? { shortcut: item.shortcut } : {}), children: _jsx("button", { ref: (el) => {
                    refs.current[i] = el;
                }, type: "button", role: "menuitem", "aria-label": item.label, tabIndex: i === focus ? 0 : -1, ...(item.isDisabled || item.disabledReason ? { "aria-disabled": true } : {}), onClick: () => choose(item), className: cx("inline-grid size-(--icon-btn) cursor-default place-items-center rounded-md border-0 bg-transparent outline-none hover:bg-hover focus-visible:bg-hover focus-visible:outline-1 focus-visible:-outline-offset-1 focus-visible:outline-focus aria-disabled:opacity-40", item.danger ? "text-danger" : "text-fg-2 hover:text-fg"), children: item.icon }) }, item.label))) }));
}
/* ---------- Appui long sur tactile (D-007) ---------- */
const LONG_PRESS_MS = 500;
const LONG_PRESS_SLOP = 8;
/**
 * Appui long au doigt ou au stylet : 500 ms sans bouger de plus de 8 px.
 * iOS Safari n'envoie pas `contextmenu` : cet appui long le remplace.
 * `onLongPress` rend `false` s'il n'a rien ouvert ; sinon l'appui en cours est annulé
 * (pas de sélection ni de clic au relâcher).
 */
export function useTouchLongPress(onLongPress) {
    const timer = useRef(undefined);
    const start = useRef(null);
    const swallowClick = useRef(false);
    useEffect(() => () => clearTimeout(timer.current), []);
    const cancel = () => {
        clearTimeout(timer.current);
        start.current = null;
    };
    return {
        onPointerDownCapture: (e) => {
            cancel();
            swallowClick.current = false;
            // Souris exclue ; un appui venu d'un portail (le menu ouvert) ne compte pas.
            if (e.pointerType === "mouse" || e.button !== 0 || !e.currentTarget.contains(e.target))
                return;
            const point = { x: e.clientX, y: e.clientY };
            const target = e.target;
            const { pointerId, pointerType } = e;
            start.current = point;
            timer.current = setTimeout(() => {
                start.current = null;
                if (onLongPress(target, point) === false)
                    return;
                swallowClick.current = true;
                // Annule l'appui React Aria en cours : le relâcher ne sélectionne pas la ligne.
                target.ownerDocument.dispatchEvent(new globalThis.PointerEvent("pointercancel", { bubbles: true, pointerId, pointerType }));
            }, LONG_PRESS_MS);
        },
        onPointerMoveCapture: (e) => {
            const s = start.current;
            if (s && Math.hypot(e.clientX - s.x, e.clientY - s.y) > LONG_PRESS_SLOP)
                cancel();
        },
        onPointerUpCapture: cancel,
        onPointerCancelCapture: cancel,
        onClickCapture: (e) => {
            if (!swallowClick.current)
                return;
            swallowClick.current = false;
            e.preventDefault();
            e.stopPropagation();
        },
    };
}
/** Maj+F10 ou la touche Menu (D-327). */
export const isContextMenuKey = (e) => (e.key === "F10" && e.shiftKey) || e.key === "ContextMenu";
/**
 * Menu « … » d'une ligne (D-066) : clic droit, appui long, et `onKey` pour Maj+F10 ou la touche Menu.
 * Cherche le déclencheur `selector` dans la ligne (`role="row"`) visée et le presse.
 */
export function useRowMenu(selector = "[data-row-menu]") {
    const open = (from) => {
        const row = from instanceof Element ? from.closest('[role="row"]') : null;
        const trigger = row?.querySelector(selector);
        if (!trigger)
            return false;
        // Déjà ouvert (Android envoie aussi `contextmenu` après un appui long) : on ne le referme pas.
        if (trigger.getAttribute("aria-expanded") !== "true")
            trigger.click();
        return true;
    };
    const longPress = useTouchLongPress((target) => open(target));
    return {
        rowMenuProps: {
            ...longPress,
            onContextMenu: (e) => {
                if (open(e.target))
                    e.preventDefault();
            },
        },
        onKey: (e) => {
            if (!isContextMenuKey(e) || !open(e.target))
                return false;
            e.preventDefault();
            e.stopPropagation();
            // Ouvert au clavier, le menu doit avoir le focus (Échap le ferme) : si la ligne l'a
            // repris, on le rend à la première entrée.
            const doc = e.target.ownerDocument;
            requestAnimationFrame(() => {
                if (doc.activeElement?.closest('[role="menu"]'))
                    return;
                doc.querySelector('[role="menu"] [role="menuitem"]:not([aria-disabled="true"])')?.focus();
            });
            return true;
        },
    };
}
/**
 * Branche un menu contextuel sur une zone : le menu s'ouvre au point du clic droit ou de l'appui long,
 * ou sous la zone avec Maj+F10 ou la touche Menu (D-327, D-007).
 */
export function useContextMenu() {
    const [point, setPoint] = useState(null);
    const longPress = useTouchLongPress((_, p) => setPoint(p));
    return {
        targetProps: {
            ...longPress,
            onContextMenu: (e) => {
                e.preventDefault();
                setPoint({ x: e.clientX, y: e.clientY });
            },
            onKeyDown: (e) => {
                if (!isContextMenuKey(e))
                    return;
                e.preventDefault();
                const r = e.currentTarget.getBoundingClientRect();
                setPoint({ x: r.left + 8, y: r.bottom });
            },
        },
        menuProps: { anchor: point ?? { x: 0, y: 0 }, isOpen: point !== null, onOpenChange: (open) => !open && setPoint(null) },
        isOpen: point !== null,
    };
}
/** Clés des éléments inactifs avec une raison, dans `children` : une section de choix ne les coche pas. */
function inactiveKeys(children, keys = new Set()) {
    Children.forEach(children, (child) => {
        if (!isValidElement(child))
            return;
        if (child.props.disabledReason && child.props.id !== undefined)
            keys.add(child.props.id);
        else if (child.props.children && typeof child.props.children !== "string")
            inactiveKeys(child.props.children, keys);
    });
    return keys;
}
function ItemContent({ icon, label, shortcut, isSelected, selectable, hasSubmenu, danger, reason, meta }) {
    const iconColumn = useContext(IconColumn);
    const { isMac } = useSocle();
    const m = useMessages();
    return (_jsxs(_Fragment, { children: [iconColumn && _jsx("span", { className: cx("inline-grid w-4 shrink-0 place-items-center", danger ? "text-danger" : "text-fg-2"), children: icon }), reason ? (_jsxs("span", { className: "flex min-w-0 flex-1 flex-col py-1", children: [_jsx(Text, { slot: "label", className: "truncate", children: label }), _jsx(Text, { slot: "description", className: "text-sm text-fg-3", children: reason })] })) : (_jsx("span", { className: "min-w-0 flex-1 truncate", children: label })), meta !== undefined && meta !== "" && _jsx("span", { className: "ml-2 shrink-0 text-sm text-fg-3 tabular-nums", children: meta }), shortcut && _jsx("kbd", { className: "ml-4 font-sans text-sm text-fg-3", children: formatShortcut(shortcut, isMac, m) }), selectable && _jsx("span", { className: "inline-grid w-4 shrink-0 place-items-center", children: isSelected && _jsx(Check, {}) }), hasSubmenu && _jsx(ChevronRight, { className: "shrink-0 text-fg-3" })] }));
}
function Item({ label, id, onAction, icon, shortcut, danger, isDisabled, disabledReason, meta }) {
    const { isMac } = useSocle();
    const off = Boolean(disabledReason);
    // React Aria ne transmet ni `aria-keyshortcuts` ni `aria-disabled` : on les pose sur l'élément.
    const attrs = shortcut || off
        ? {
            ref: (el) => {
                if (!el)
                    return;
                if (shortcut)
                    el.setAttribute("aria-keyshortcuts", ariaShortcut(shortcut, isMac));
                if (off)
                    el.setAttribute("aria-disabled", "true");
                else
                    el.removeAttribute("aria-disabled");
            },
        }
        : {};
    return (_jsx(RACMenuItem, { textValue: label, className: cx(itemClass, danger && "text-danger", off && "h-auto min-h-(--row-h) opacity-40"), ...(id !== undefined ? { id } : {}), ...(onAction && !off ? { onAction } : {}), ...(isDisabled && !off ? { isDisabled } : {}), ...(off ? { shouldCloseOnSelect: false } : {}), ...attrs, children: ({ isSelected, selectionMode, hasSubmenu }) => (_jsx(ItemContent, { icon: icon, label: label, shortcut: shortcut, isSelected: isSelected, selectable: selectionMode !== "none", hasSubmenu: hasSubmenu, danger: danger, reason: disabledReason, meta: meta })) }));
}
function Section({ title, selectionMode, selectedKeys, onSelectionChange, children }) {
    // Un élément inactif garde son état coché : on annule son changement.
    const blocked = inactiveKeys(children);
    const before = new Set(selectedKeys ?? []);
    const filter = (keys) => {
        if (blocked.size === 0)
            return keys;
        const next = new Set(keys);
        for (const k of blocked) {
            if (before.has(k))
                next.add(k);
            else
                next.delete(k);
        }
        return next;
    };
    return (_jsxs(RACMenuSection, { className: "[&+&]:mt-1", ...(selectionMode ? { selectionMode } : {}), ...(selectedKeys ? { selectedKeys } : {}), ...(onSelectionChange ? { onSelectionChange: (k) => onSelectionChange(filter(k === "all" ? new Set() : k)) } : {}), children: [title && _jsx(Header, { className: "px-2.5 pt-1.5 pb-0.5 text-sm text-fg-3", children: title }), children] }));
}
/* ---------- Séparateur ---------- */
function MenuSeparator() {
    return _jsx(Separator, { className: "mx-1.5 my-1 border-t border-line" });
}
function Submenu({ label, icon, children }) {
    return (_jsxs(SubmenuTrigger, { delay: 200, children: [_jsx(RACMenuItem, { textValue: label, className: itemClass, children: ({ hasSubmenu }) => _jsx(ItemContent, { icon: icon, label: label, hasSubmenu: hasSubmenu }) }), _jsx(PopoverTopLayer, { children: _jsx(Popover, { offset: -2, crossOffset: -5, containerPadding: 8, className: popoverClass, children: _jsx(IconColumn.Provider, { value: hasIcon(children), children: _jsx(RACMenu, { "aria-label": label, className: "outline-none", children: children }) }) }) })] }));
}
DropdownMenu.Item = Item;
DropdownMenu.Section = Section;
DropdownMenu.Separator = MenuSeparator;
DropdownMenu.Submenu = Submenu;
