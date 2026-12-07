import { jsx as _jsx, Fragment as _Fragment, jsxs as _jsxs } from "react/jsx-runtime";
/*
 * Cadre commun de toutes les apps. Spec : AppShell.spec.md.
 * Décisions : D-003, D-016 à D-021, D-025 à D-027, D-220 à D-222, D-240 à D-242, D-370, D-422, D-498 (D-250 à D-252 retirées par D-253).
 */
import { Children, isValidElement, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { Button } from "react-aria-components/Button";
import { Dialog as AriaDialog } from "react-aria-components/Dialog";
import { Modal, ModalOverlay } from "react-aria-components/Modal";
import { useMessages, useSocle, useStoredState } from "../../provider/SocleProvider";
import { buttonReset, cx, focusRing, nativeFocusRing } from "../../lib/cx";
import { hueStyle } from "../../lib/hue";
import { ChevronLeft, ChevronRight, ListDetail, Maximize, Minimize, MoreHorizontal, PanelLeft, X } from "../../icons";
import { IconButton } from "../../components/IconButton/IconButton";
import { Tabs, useTabPanelProps } from "../../components/Tabs/Tabs";
import { HiddenNavIds, Sidebar } from "../Sidebar/Sidebar";
import { PageBar, PageBarContext, usePageBarHost } from "./PageBar";
const DETAIL_MIN = 240;
/** Largeur que la zone principale garde à côté du panneau de détail (D-241, D-402). */
const MAIN_MIN = 360;
const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"]), [contenteditable="true"]';
/** Éléments atteignables à la tabulation dans `root`, dans l'ordre du document (éléments visibles seulement). */
function tabbables(root) {
    return [...root.querySelectorAll(FOCUSABLE)].filter((el) => el.tabIndex >= 0 && el.getClientRects().length > 0);
}
const OVERLAY_CLOSE_DELAY = 250;
/** Visible à l'écran (pas `display: none`, pas hors du DOM). */
const isShown = (el) => el.isConnected && el.getClientRects().length > 0;
/**
 * Donne le focus à une zone (F6, lien d'évitement) : dernier élément focalisé de la zone, sinon
 * le premier atteignable, sinon la zone elle-même, rendue focalisable le temps du focus.
 */
function focusZone(zone, last, preferZone = false) {
    if (!preferZone) {
        const target = last && zone.contains(last) && isShown(last) ? last : tabbables(zone)[0];
        if (target) {
            target.focus();
            return;
        }
    }
    if (!zone.hasAttribute("tabindex")) {
        zone.setAttribute("tabindex", "-1");
        zone.addEventListener("blur", () => zone.removeAttribute("tabindex"), { once: true });
    }
    zone.focus();
}
function navItems(sidebar) {
    const out = [];
    // Navigation, puis entrées fixes du bas (D-230) : elles peuvent aussi aller dans la barre d'onglets.
    Children.forEach([sidebar.props.children, sidebar.props.footer], (child) => {
        if (isValidElement(child) && child.type === Sidebar.Item)
            out.push(child.props);
    });
    return out;
}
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
export function AppShell(props) {
    // Barre publiée par la page (D-498) : ses valeurs priment sur celles données à AppShell.
    const bar = usePageBarHost();
    const pb = bar.state;
    const { actions, search, contentBar, contentBarActions, sidebar, tabbar, history = true, children } = props;
    const pageTitle = pb ? pb.title : (props.pageTitle ?? "");
    const pageIcon = pb ? (pb.hasIcon ? _jsx("span", { ref: bar.slotRefs.icon, className: "contents" }) : undefined) : props.pageIcon;
    const pageHue = pb ? pb.hue : props.pageHue;
    const views = pb ? pb.views : props.views;
    const activeView = pb ? pb.activeView : props.activeView;
    const onViewChange = pb ? (pb.views ? (id) => bar.host.callbacks.current.onViewChange?.(id) : undefined) : props.onViewChange;
    const onViewClose = pb ? (pb.closableViews ? (id) => bar.host.callbacks.current.onViewClose?.(id) : undefined) : props.onViewClose;
    const detail = pb ? (pb.hasDetail ? _jsx("div", { ref: bar.slotRefs.detail, className: "contents" }) : undefined) : props.detail;
    const detailKind = (pb ? pb.detailWidth : props.detailWidth) ?? "default";
    const detailExpandable = (pb ? pb.detailExpandable : props.detailExpandable) ?? false;
    const isDetailOpen = pb ? pb.isDetailOpen : props.isDetailOpen;
    const onDetailOpenChange = pb ? (open) => bar.host.callbacks.current.onDetailOpenChange?.(open) : props.onDetailOpenChange;
    const { isMac, platform, isFullscreen, windowControls } = useSocle();
    const m = useMessages();
    const isMobile = useMedia("(max-width: 640px)");
    const isTablet = useMedia("(min-width: 641px) and (max-width: 1024px)");
    // Les vues (Tabs) et le contenu (main) sont reliés : rôle `tabpanel` sur main (Tabs.spec.md).
    const viewsId = useId();
    const hasViews = Boolean(views && views.length > 0 && activeView && onViewChange);
    const panelProps = useTabPanelProps(hasViews ? viewsId : undefined);
    // Zones (D-350) : F6 et Maj+F6 passent de la barre à la sidebar, au contenu, au détail.
    const rootRef = useRef(null);
    const mainId = useId();
    // `main` garde l'id que lui donne le lien des vues (tabpanel), sinon le sien.
    const mainDomId = typeof panelProps.id === "string" ? panelProps.id : mainId;
    const lastInZone = useRef(new WeakMap());
    const zones = () => [...(rootRef.current?.querySelectorAll("[data-socle-zone]") ?? [])].filter(isShown);
    const rememberFocus = (e) => {
        if (!(e.target instanceof HTMLElement))
            return;
        const zone = e.target.closest("[data-socle-zone]");
        if (zone && zone !== e.target)
            lastInZone.current.set(zone, e.target);
    };
    const cycleZone = (dir) => {
        const list = zones();
        if (list.length === 0)
            return;
        const active = document.activeElement;
        const i = list.findIndex((z) => z.contains(active));
        const next = list[i < 0 ? (dir > 0 ? 0 : list.length - 1) : (i + dir + list.length) % list.length];
        focusZone(next, lastInZone.current.get(next));
    };
    // Sidebar dépliée par défaut, état mémorisé (D-016).
    const [collapsed, setCollapsed] = useStoredState("shell:sidebar-collapsed", false);
    const [overlay, setOverlay] = useState(false);
    const closeTimer = useRef(undefined);
    // Panneau de détail : colonne mémorisée sur bureau (D-018), largeur réglable (D-025).
    const [detailOpen, setDetailOpen] = useStoredState("shell:detail-open", true);
    const [detailFloat, setDetailFloat] = useState(false);
    // Largeur réglée, mémorisée à part pour chaque largeur de départ (D-240) ; panneau large (D-241).
    const [detailWidth, setDetailWidth] = useStoredState(detailKind === "form" ? "shell:detail-width:form" : "shell:detail-width", null);
    const [wideStored, setWide] = useStoredState("shell:detail-wide", false);
    const [sheet, setSheet] = useState(false);
    const floating = isMobile || isTablet;
    // Ouverture pilotée par l'app (D-398) : elle prime sur l'état mémorisé de la colonne.
    const columnOpen = isDetailOpen ?? detailOpen;
    useEffect(() => {
        // Sur tablette et mobile, une ouverture demandée par l'app ouvre l'overlay ; une fermeture le ferme.
        if (isDetailOpen !== undefined && floating)
            setDetailFloat(isDetailOpen);
    }, [isDetailOpen, floating]);
    const showDetail = Boolean(detail) && (floating ? detailFloat : columnOpen);
    const wide = detailExpandable && !floating && wideStored;
    const toggleSidebar = () => {
        setOverlay(false);
        setCollapsed(!collapsed);
    };
    const toggleDetail = () => {
        const next = floating ? !detailFloat : !columnOpen;
        if (floating)
            setDetailFloat(next);
        else
            setDetailOpen(next);
        onDetailOpenChange?.(next);
    };
    // Raccourcis (D-006) : Mod+B sidebar, Mod+. détail ; Échap ferme ce qui flotte.
    useEffect(() => {
        const onKey = (e) => {
            const mod = isMac ? e.metaKey : e.ctrlKey;
            // F6 / Maj+F6 : zone suivante ou précédente, sauf depuis une fenêtre hors du cadre (D-350).
            if (e.key === "F6" && !mod && !e.altKey) {
                const active = document.activeElement;
                if (active && active !== document.body && !rootRef.current?.contains(active))
                    return;
                e.preventDefault();
                cycleZone(e.shiftKey ? -1 : 1);
                return;
            }
            if (mod && e.key.toLowerCase() === "b" && !isMobile) {
                e.preventDefault();
                toggleSidebar();
            }
            else if (mod && e.key === "." && detail) {
                e.preventDefault();
                toggleDetail();
            }
            else if (e.key === "Escape") {
                if (overlay)
                    setOverlay(false);
                else if (floating && detailFloat) {
                    setDetailFloat(false);
                    onDetailOpenChange?.(false);
                }
            }
        };
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    });
    // Overlay de la sidebar repliée : au survol du bouton, fermeture 250 ms après la sortie (D-017).
    // Tant que le focus clavier est dedans (menu « … » compris), il reste ouvert ;
    // il se ferme quand le focus en sort et que la souris est dehors.
    const overlayHover = useRef(false);
    const overlayFocus = useRef(false);
    const keyboardFocusInside = () => overlayFocus.current && Boolean(document.activeElement?.matches(":focus-visible"));
    const enterOverlay = () => {
        overlayHover.current = true;
        clearTimeout(closeTimer.current);
        if (collapsed && !isMobile)
            setOverlay(true);
    };
    const leaveOverlay = () => {
        overlayHover.current = false;
        clearTimeout(closeTimer.current);
        closeTimer.current = setTimeout(() => {
            if (!keyboardFocusInside())
                setOverlay(false);
        }, OVERLAY_CLOSE_DELAY);
    };
    // Focus et blur React remontent aussi des portails : un menu ouvert depuis l'overlay compte comme dedans.
    const focusOverlay = () => {
        overlayFocus.current = true;
    };
    const blurOverlay = () => {
        overlayFocus.current = false;
        clearTimeout(closeTimer.current);
        closeTimer.current = setTimeout(() => {
            if (!overlayHover.current && !keyboardFocusInside())
                setOverlay(false);
        }, 0);
    };
    useEffect(() => {
        if (!overlay)
            overlayFocus.current = false;
    }, [overlay]);
    useEffect(() => () => clearTimeout(closeTimer.current), []);
    // Barre d'onglets mobile : 4 entrées au plus, puis « Plus » (D-003, D-019).
    const nav = navItems(sidebar);
    const entries = (tabbar ?? (nav.some((n) => n.tabbar) ? nav.filter((n) => n.tabbar) : nav).map((n) => ({ id: n.id, label: n.label, icon: n.icon, ...(n.hue ? { hue: n.hue } : {}) }))).slice(0, 4);
    const hidden = new Set(entries.map((e) => e.id));
    const sidebarVisible = !isMobile && !collapsed;
    const winControls = platform === "windows";
    // Plein écran macOS : les boutons de fenêtre sont cachés, pas de place réservée ; la fenêtre
    // ne se déplace pas, la barre n'est plus une zone de déplacement (D-020).
    const macFullscreen = platform === "macos" && isFullscreen;
    const macControls = platform === "macos" && !isFullscreen;
    // `deep` (Tauri 2.11 et 2.12) : tout clic dans la barre déplace la fenêtre, et le double-clic l'agrandit, sauf sur un
    // élément cliquable (bouton, lien, onglet, champ…), qui bloque. Sans valeur, seul un clic direct sur l'élément
    // marqué comptait : les blocs enfants (titre, actions, onglets) remplissaient la barre et rien ne réagissait (D-458).
    const dragRegion = platform === "web" || macFullscreen ? {} : { "data-tauri-drag-region": "deep" };
    const width = detailWidth ?? undefined;
    return (_jsx(PageBarContext.Provider, { value: bar.host, children: _jsxs("div", { ref: rootRef, onFocus: rememberFocus, className: "relative box-border grid h-dvh max-h-full grid-rows-[var(--bar-h)_minmax(0,1fr)] overflow-hidden bg-surface font-sans text-md text-fg max-tablet:grid-rows-[var(--bar-h)_minmax(0,1fr)_auto]", children: [platform === "web" && (_jsx("a", { href: `#${mainDomId}`, onClick: (e) => {
                        e.preventDefault();
                        const main = document.getElementById(mainDomId);
                        if (main)
                            focusZone(main, undefined, true);
                    }, className: cx("sr-only rounded-md bg-surface font-medium text-fg shadow-lg", "focus:not-sr-only focus:absolute focus:top-1.5 focus:left-1.5 focus:z-[60] focus:px-3 focus:py-1.5", nativeFocusRing), children: m.skipToContent })), _jsxs("header", { "data-socle-zone": "bar", className: "relative flex min-w-0 border-b border-line", ...dragRegion, children: [_jsxs("div", { className: cx("flex shrink-0 items-center gap-0.5 px-2", sidebarVisible && "socle-side box-border w-(--side-w) border-r border-line bg-surface-side", macControls && "pl-[78px]"), children: [!isMobile && (_jsx("span", { onPointerEnter: enterOverlay, onPointerLeave: leaveOverlay, children: _jsx(IconButton, { icon: _jsx(PanelLeft, {}), label: collapsed ? m.expandSidebar : m.collapseSidebar, shortcut: "Mod+B", onPress: toggleSidebar }) })), history && !isMobile && (_jsxs(_Fragment, { children: [sidebarVisible && _jsx("span", { className: "flex-1" }), _jsx(IconButton, { icon: _jsx(ChevronLeft, {}), label: m.back, onPress: () => window.history.back() }), _jsx(IconButton, { icon: _jsx(ChevronRight, {}), label: m.forward, onPress: () => window.history.forward() })] }))] }), _jsxs("div", { className: cx("flex min-w-0 flex-1 items-center gap-2 pl-4 max-tablet:pl-2", winControls ? "pr-[146px]" : "pr-2"), children: [pageIcon && (_jsx("span", { "aria-hidden": true, ...hueStyle(pageHue), className: cx("inline-grid size-4 shrink-0 place-items-center [&>svg]:size-4", pageHue && "socle-hue"), children: pageIcon })), _jsx("h1", { className: "m-0 max-w-[40%] shrink-0 truncate text-md font-heading", children: pageTitle }), views && views.length > 0 && activeView && onViewChange && (_jsxs(_Fragment, { children: [_jsx("span", { "aria-hidden": true, className: "h-4 w-px shrink-0 bg-line max-tablet:hidden" }), _jsx(Tabs, { id: viewsId, pageTitle: pageTitle, items: views, selectedId: activeView, onSelectionChange: onViewChange, ...(onViewClose ? { onClose: onViewClose } : {}) })] })), search && _jsx(BarSearch, { children: search }), _jsxs("div", { "data-socle-fit": "", className: "flex min-w-[var(--socle-fit-min,min-content)] flex-1 basis-0 items-center justify-end gap-3", children: [_jsx("span", { ref: bar.slotRefs.actions, className: "contents" }), actions, detail && detailExpandable && !floating && showDetail && (_jsx(IconButton, { icon: wide ? _jsx(Minimize, {}) : _jsx(Maximize, {}), label: m.expandDetail, isSelected: wide, onChange: setWide })), detail && _jsx(IconButton, { icon: _jsx(ListDetail, {}), label: m.detailPanel, shortcut: "Mod+.", isSelected: showDetail, onChange: toggleDetail })] })] }), winControls && windowControls && _jsx(WindowButtons, { controls: windowControls })] }), _jsxs("div", { className: "relative flex min-h-0 min-w-0", children: [sidebarVisible && _jsx("div", { "data-socle-zone": "side", className: "socle-side box-border w-(--side-w) shrink-0 border-r border-line", children: sidebar }), overlay && collapsed && !isMobile && (_jsx("div", { "data-socle-zone": "side", onPointerEnter: enterOverlay, onPointerLeave: leaveOverlay, onFocus: focusOverlay, onBlur: blurOverlay, className: "socle-side absolute top-0 bottom-0 left-0 z-40 box-border w-(--side-w) border-r border-line shadow-lg", children: sidebar })), _jsxs("main", { ...panelProps, id: mainDomId, "data-socle-zone": "main", className: cx("flex min-w-0 flex-1 flex-col overflow-hidden outline-none", Boolean(detail) && showDetail && !floating && "min-w-[360px]"), children: [contentBar || contentBarActions ? (_jsx("div", { "data-socle-zone": "content-bar", className: "shrink-0 px-(--pad) pt-3", children: _jsxs("div", { role: "toolbar", "aria-label": m.pageTools, className: "flex min-h-9 items-center gap-1 overflow-x-auto rounded-lg bg-field px-1.5 py-1 whitespace-nowrap [scrollbar-width:thin] [&>*]:shrink-0", children: [contentBar, contentBarActions ? (_jsx("div", { "data-socle-zone": "content-bar-actions", className: "ms-auto flex items-center gap-1 [&>*]:shrink-0", children: contentBarActions })) : null] }) })) : null, _jsx("div", { className: "socle-focus-scroll min-h-0 flex-1 overflow-auto", children: children })] }), detail && showDetail && (_jsx(DetailColumn, { floating: floating, fullscreen: isMobile, width: width, form: detailKind === "form", wide: wide, onWidth: setDetailWidth, onClose: () => {
                                setDetailFloat(false);
                                onDetailOpenChange?.(false);
                            }, children: detail }))] }), isMobile && (_jsxs("nav", { "data-socle-zone": "tabbar", "aria-label": m.mainNavigation, className: "flex border-t border-line bg-surface-side px-1.5 py-1", children: [entries.map((e) => {
                            const on = sidebar.props.selectedId === e.id;
                            return (_jsxs(Button, { onPress: () => sidebar.props.onSelectionChange(e.id), "aria-current": on ? "page" : false, className: cx(buttonReset, "flex min-h-11 flex-1 flex-col items-center justify-center gap-0.5 rounded-md text-xs", on ? "text-fg" : "text-fg-2", focusRing), children: [_jsx("span", { ...hueStyle(e.hue), className: cx("inline-grid size-5 place-items-center [&>svg]:size-5", e.hue && "socle-hue"), children: e.icon }), e.label] }, e.id));
                        }), _jsxs(Button, { onPress: () => setSheet(true), className: cx(buttonReset, "flex min-h-11 flex-1 flex-col items-center justify-center gap-0.5 rounded-md text-xs text-fg-2", focusRing), children: [_jsx(MoreHorizontal, { size: 20 }), m.more] })] })), _jsx(ModalOverlay, { isOpen: sheet, onOpenChange: setSheet, isDismissable: true, className: "fixed inset-0 z-50 bg-scrim", children: _jsx(Modal, { className: "socle-side absolute inset-x-0 top-[16%] bottom-0 overflow-hidden rounded-t-[16px] border border-b-0 border-line bg-surface-side shadow-lg", children: _jsxs(AriaDialog, { "aria-label": m.more, className: "flex h-full flex-col outline-none", children: [_jsx("span", { "aria-hidden": true, className: "mx-auto mt-2 block h-1 w-9 shrink-0 rounded-full bg-fg-3 opacity-50" }), _jsx("div", { className: "min-h-0 flex-1", children: _jsx(HiddenNavIds.Provider, { value: hidden, children: sidebar }) })] }) }) })] }) }));
}
/** La page remplit la barre du haut (D-498). */
AppShell.PageBar = PageBar;
/** Tracés des boutons de fenêtre, à la manière de Windows 11 : 10 × 10 px, trait de 1 px (D-422). */
const winGlyph = { width: 10, height: 10, viewBox: "0 0 10 10", fill: "none", stroke: "currentColor", strokeWidth: 1, "aria-hidden": true };
const MinimizeGlyph = () => (_jsx("svg", { ...winGlyph, children: _jsx("path", { d: "M0 5.5h10" }) }));
const MaximizeGlyph = () => (_jsx("svg", { ...winGlyph, children: _jsx("rect", { x: "0.5", y: "0.5", width: "9", height: "9", rx: "1" }) }));
const RestoreGlyph = () => (_jsxs("svg", { ...winGlyph, children: [_jsx("rect", { x: "0.5", y: "2.5", width: "7", height: "7", rx: "1" }), _jsx("path", { d: "M2.5 2.5V1.5a1 1 0 0 1 1-1h5a1 1 0 0 1 1 1v5a1 1 0 0 1-1 1h-1" })] }));
const CloseGlyph = () => (_jsx("svg", { ...winGlyph, children: _jsx("path", { d: "M0.5 0.5l9 9M9.5 0.5l-9 9" }) }));
/**
 * Boutons de fenêtre Windows (D-020, D-422) : réduire, agrandir ou restaurer, fermer, 46 px de large chacun, toute la
 * hauteur de la barre, collés au bord droit, dans les 138 px réservés. Le survol de « Fermer » passe au rouge de Windows.
 * Ce ne sont pas des zones de déplacement. Hors de la tabulation, comme ceux du système (Alt+F4, Win+flèches au clavier).
 */
function WindowButtons({ controls }) {
    const m = useMessages();
    const maximized = controls.isMaximized ?? false;
    const base = cx(buttonReset, "grid h-full w-[46px] place-items-center text-fg outline-none");
    return (_jsxs("div", { "data-socle-window-controls": "", "data-tauri-drag-region": "false", className: "absolute top-0 right-0 bottom-0 flex", children: [_jsx(Button, { excludeFromTabOrder: true, "aria-label": m.minimizeWindow, onPress: controls.onMinimize, className: cx(base, "data-hovered:bg-hover data-pressed:bg-selected"), children: _jsx(MinimizeGlyph, {}) }), _jsx(Button, { excludeFromTabOrder: true, "aria-label": maximized ? m.restoreWindow : m.maximizeWindow, onPress: controls.onToggleMaximize, className: cx(base, "data-hovered:bg-hover data-pressed:bg-selected"), children: maximized ? _jsx(RestoreGlyph, {}) : _jsx(MaximizeGlyph, {}) }), _jsx(Button, { excludeFromTabOrder: true, "aria-label": m.closeWindow, onPress: controls.onClose, className: cx(base, "data-hovered:bg-win-close data-hovered:text-win-close-fg data-pressed:bg-win-close/90 data-pressed:text-win-close-fg"), children: _jsx(CloseGlyph, {}) })] }));
}
/** Panneau de détail : colonne réglable sur bureau, overlay sur tablette, plein écran sur mobile (D-018, D-025). */
function DetailColumn({ floating, fullscreen, width, form, wide, onWidth, onClose, children }) {
    const m = useMessages();
    const ref = useRef(null);
    const titleRef = useRef(null);
    // Overlay (tablette) et plein écran (mobile) : le panneau est modal pour le focus (motif dialog WAI-ARIA).
    // À l'ouverture, le focus va sur le titre du panneau ; à la fermeture (Échap, ×), il revient
    // à l'élément qui l'a ouvert. Sans animation (D-026). Sur bureau, la colonne n'est pas modale.
    useLayoutEffect(() => {
        if (!floating)
            return;
        const panel = ref.current;
        const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
        titleRef.current?.focus();
        return () => {
            // Le focus ne revient que s'il était dans le panneau (ou perdu) : on ne le vole pas ailleurs.
            const active = document.activeElement;
            const lost = !active || active === document.body || Boolean(panel?.contains(active));
            if (lost && opener?.isConnected)
                opener.focus();
        };
    }, [floating]);
    // Tab et Maj+Tab restent dans le panneau tant qu'il flotte.
    const trapTab = (e) => {
        const panel = ref.current;
        if (!floating || e.key !== "Tab" || !panel || !(e.target instanceof Node) || !panel.contains(e.target))
            return;
        const list = tabbables(panel);
        const first = list[0];
        const last = list[list.length - 1];
        if (!first || !last)
            return;
        const active = document.activeElement;
        if (e.shiftKey && (active === first || active === titleRef.current)) {
            e.preventDefault();
            last.focus();
        }
        else if (!e.shiftKey && active === last) {
            e.preventDefault();
            first.focus();
        }
    };
    const current = () => ref.current?.getBoundingClientRect().width ?? DETAIL_MIN;
    // Largeur libre : seule la zone principale (la colonne voisine) garde MAIN_MIN (D-402).
    const maxWidth = () => {
        const main = ref.current?.previousElementSibling;
        return Math.max(DETAIL_MIN, current() + (main ? main.getBoundingClientRect().width - MAIN_MIN : 0));
    };
    const clamp = (w, max = maxWidth()) => Math.round(Math.min(max, Math.max(DETAIL_MIN, w)));
    const [dragging, setDragging] = useState(false);
    const endDrag = useRef(null);
    useEffect(() => () => endDrag.current?.(), []);
    // Le glisser capture le pointeur : un relâché hors de la fenêtre ou au-dessus d'une iframe
    // (une page d'Alfred) n'est plus perdu. Il finit aussi si le bouton n'est plus pressé,
    // si le pointeur est annulé ou si la fenêtre perd le focus (D-402).
    const startDrag = (e) => {
        if (e.button !== 0)
            return;
        e.preventDefault();
        const handle = e.currentTarget;
        const id = e.pointerId;
        const x0 = e.clientX;
        const w0 = current();
        const max = maxWidth();
        const move = (ev) => {
            if (ev.pointerId !== id)
                return;
            if ((ev.buttons & 1) === 0)
                return end();
            onWidth(clamp(w0 + (x0 - ev.clientX), max));
        };
        const end = () => {
            handle.removeEventListener("pointercancel", end);
            handle.removeEventListener("lostpointercapture", end);
            window.removeEventListener("pointermove", move);
            window.removeEventListener("pointerup", end);
            window.removeEventListener("blur", end);
            if (handle.hasPointerCapture?.(id))
                handle.releasePointerCapture(id);
            endDrag.current = null;
            setDragging(false);
        };
        try {
            handle.setPointerCapture(id);
        }
        catch {
            // Pointeur synthétique (tests) : les écouteurs de la fenêtre suffisent.
        }
        handle.addEventListener("pointercancel", end);
        handle.addEventListener("lostpointercapture", end);
        window.addEventListener("pointermove", move);
        window.addEventListener("pointerup", end);
        window.addEventListener("blur", end);
        endDrag.current = end;
        setDragging(true);
    };
    return (_jsxs("aside", { ref: ref, "data-socle-zone": "detail", "aria-label": m.detail, onKeyDown: trapTab, style: !floating && !wide && width ? { width } : undefined, "data-width": wide ? "wide" : form ? "form" : "default", className: cx("box-border flex min-h-0 flex-col border-l border-line bg-surface", 
        // Sa largeur cède avant les 360 px de la zone principale, jusqu'à 240 px (D-402).
        !floating && !wide && cx("relative min-w-[240px] shrink", form ? "w-(--detail-w-form)" : "w-(--detail-w)"), 
        // Large : 960 px au plus ; il rétrécit pour laisser 360 px au contenu (D-241).
        !floating && wide && "relative w-[960px] min-w-(--detail-w) shrink", floating && !fullscreen && cx("absolute top-0 right-0 bottom-0 z-40 max-w-full shadow-lg", form ? "w-(--detail-w-form)" : "w-(--detail-w)"), fullscreen && "absolute inset-0 z-40 border-l-0"), children: [!floating && !wide && (_jsx("div", { role: "separator", "aria-orientation": "vertical", "aria-label": m.detailWidth, "aria-valuemin": DETAIL_MIN, "aria-valuemax": Math.round(maxWidth()), "aria-valuenow": Math.round(width ?? current()), tabIndex: 0, onPointerDown: startDrag, onDoubleClick: () => onWidth(null), onKeyDown: (e) => {
                    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight")
                        return;
                    e.preventDefault();
                    onWidth(clamp(current() + (e.key === "ArrowLeft" ? 16 : -16)));
                }, className: cx("absolute top-0 bottom-0 -left-[3px] z-10 w-1.5 cursor-col-resize outline-none hover:bg-line focus-visible:bg-focus", dragging && "bg-line") })), dragging && _jsx("div", { "data-socle-drag-veil": "", "aria-hidden": true, className: "fixed inset-0 z-50 cursor-col-resize" }), floating && (_jsxs("div", { className: "flex h-(--bar-h) shrink-0 items-center border-b border-line pr-2 pl-4 font-heading", children: [_jsx("span", { ref: titleRef, tabIndex: -1, className: "flex-1 outline-none", children: m.detail }), _jsx(IconButton, { icon: _jsx(X, {}), label: m.closeDetail, onPress: onClose })] })), _jsx("div", { className: "socle-focus-scroll min-h-0 flex-1 overflow-auto", children: children })] }));
}
/**
 * Recherche de la barre (D-531). La place libre entre les onglets et les actions lui est réservée. Quand cette place
 * contient le centre de la barre, la recherche y est posée en CSS pur (`left: 50%`, translation de -50 %) : centrée au
 * pixel près sur la fenêtre, elle ne bouge pas pendant le repli du menu. Sinon, elle reste au centre de la place libre.
 * La mesure ne fait que choisir entre ces deux positions ; elle ne déplace jamais la recherche pendant une animation.
 */
function BarSearch({ children }) {
    const slot = useRef(null);
    const box = useRef(null);
    const [centred, setCentred] = useState(true);
    useLayoutEffect(() => {
        const area = slot.current;
        const field = box.current;
        const bar = area?.closest("header");
        if (!area || !field || !bar)
            return;
        // Les actions sont calées à droite de leur zone : la place libre va jusqu'au début de leur contenu.
        const actions = area.nextElementSibling;
        const range = document.createRange();
        const place = () => {
            const a = area.getBoundingClientRect();
            const b = bar.getBoundingClientRect();
            let right = a.right;
            // `Range.getBoundingClientRect` manque dans certains environnements (jsdom) : la place libre s'arrête alors à la zone.
            if (actions && typeof range.getBoundingClientRect === "function") {
                range.selectNodeContents(actions);
                const content = range.getBoundingClientRect();
                if (content.width > 0)
                    right = content.left - 8;
            }
            const half = field.offsetWidth / 2;
            const middle = b.left + b.width / 2;
            setCentred(a.left <= middle - half && right >= middle + half);
        };
        place();
        if (typeof ResizeObserver === "undefined")
            return;
        const observer = new ResizeObserver(place);
        observer.observe(bar);
        observer.observe(area);
        if (actions)
            observer.observe(actions);
        return () => observer.disconnect();
    }, []);
    return (_jsx("div", { ref: slot, className: "flex min-w-40 flex-1 basis-0 justify-center max-tablet:hidden", children: _jsx("div", { ref: box, className: cx("flex min-w-0 max-w-full [&_[role=search]]:max-w-full", centred && "absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"), children: children }) }));
}
