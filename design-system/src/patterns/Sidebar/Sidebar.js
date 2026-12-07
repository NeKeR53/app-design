import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
/*
 * Adapté du starter Tailwind de React Aria (adobe/react-spectrum, starters/tailwind),
 * licence Apache 2.0. Spec : Sidebar.spec.md (v1 et v2 ; pied : D-230 à D-232).
 */
import { Children, createContext, isValidElement, memo, useContext, useEffect, useMemo, useRef, useState } from "react";
import { Button, Tree, TreeItem, TreeItemContent } from "react-aria-components/Tree";
import { useMessages, useStoredState } from "../../provider/SocleProvider";
import { buttonReset, cx, focusRing } from "../../lib/cx";
import { hueStyle } from "../../lib/hue";
import { AlertTriangle, ChevronDown, ChevronRight, ChevronsUpDown, ExternalArrow, Folder, Lock, MoreHorizontal, Pencil, Settings } from "../../icons";
import { IconButton } from "../../components/IconButton/IconButton";
import { DropdownMenu, useRowMenu } from "../../components/DropdownMenu/DropdownMenu";
import { Tooltip } from "../../components/Tooltip/Tooltip";
import { Avatar } from "../../components/Avatar/Avatar";
import { HintTooltip, OverflowTooltip } from "../../components/Tooltip/OverflowTooltip";
import { InlineEdit } from "../../components/InlineEdit/InlineEdit";
/* ---------- Contexte ---------- */
/** Entrées masquées dans la feuille « Plus » d'AppShell : déjà dans la barre d'onglets (D-019). */
export const HiddenNavIds = createContext(new Set());
const SidebarCtx = createContext(null);
const useSidebar = () => useContext(SidebarCtx);
/** Position dans l'arbre visuel : profondeur et dernier enfant (pour le coude, D-042). */
const Depth = createContext({ depth: 0, last: false });
function walk(children, fn, parents = []) {
    Children.forEach(children, (child) => {
        if (!isValidElement(child))
            return;
        fn(child, parents);
        if (child.props.children && typeof child.props.children !== "string")
            walk(child.props.children, fn, child.props.id ? [...parents, child.props.id] : parents);
    });
}
const SECTION_MARK = Symbol("SidebarSection");
/**
 * `aria-current="page"` sur la ligne de la page courante (Sidebar.spec.md, Accessibilité).
 * TreeItem ne transmet pas cet attribut : on le pose sur l'élément du DOM, à chaque rendu.
 */
function useCurrentPageRef(id) {
    const isCurrent = useContext(SidebarCtx)?.selectedId === id;
    return (el) => {
        if (!el)
            return;
        if (isCurrent)
            el.setAttribute("aria-current", "page");
        else
            el.removeAttribute("aria-current");
    };
}
/* ---------- Sidebar ---------- */
export function Sidebar({ selectedId, onSelectionChange, account, footer, workspace, children }) {
    const m = useMessages();
    // Clic droit, appui long sur tactile, Maj+F10 ou touche Menu : menu « … » de l'élément (D-007, D-053).
    const { rowMenuProps, onKey: onRowMenuKey } = useRowMenu();
    // Ce que l'utilisateur a déplié ou replié est mémorisé (D-007, D-043, D-056) ;
    // les sections sont dépliées par défaut, les éléments repliés, sauf `defaultExpanded` (D-420).
    const [open, setOpen] = useStoredState("sidebar:open", {});
    const [more, setMore] = useStoredState("sidebar:show-all", {});
    const { sections, ancestors, expandable, preferred } = useMemo(() => {
        const sections = new Set();
        const expandable = new Set();
        // Éléments ouverts dépliés par l'app (`defaultExpanded`, D-420), relus à chaque rendu, jamais mémorisés.
        const preferred = new Set();
        let ancestors = [];
        walk([children, footer], (el, parents) => {
            const id = el.props.id;
            if (!id)
                return;
            if (el.type[SECTION_MARK])
                sections.add(id);
            else if (el.props.children && typeof el.props.children !== "string")
                expandable.add(id);
            if (el.props.defaultExpanded)
                preferred.add(id);
            if (id === selectedId)
                ancestors = parents;
        });
        return { sections, ancestors, expandable, preferred };
    }, [children, footer, selectedId]);
    const byDefault = (id) => sections.has(id) || ancestors.includes(id) || preferred.has(id);
    const isExpanded = (id) => open[id] ?? byDefault(id);
    const expandedKeys = useMemo(() => new Set([...sections, ...expandable].filter((id) => open[id] ?? (sections.has(id) || ancestors.includes(id) || preferred.has(id)))), [sections, expandable, open, ancestors, preferred]);
    const ctx = {
        selectedId,
        isExpanded,
        toggle: (id) => setOpen({ ...open, [id]: !isExpanded(id) }),
        showAll: (id) => more[id] ?? false,
        setShowAll: (id, v) => setMore({ ...more, [id]: v }),
        containsSelected: (c) => {
            let found = false;
            walk(c, (el) => {
                if (el.props.id === selectedId)
                    found = true;
            });
            return found;
        },
    };
    const onSelect = (keys) => {
        if (keys === "all")
            return;
        const key = [...keys][0];
        if (key === undefined)
            return;
        const id = String(key);
        // Lignes techniques : titre de section, « Afficher plus », ligne résumé.
        if (sections.has(id))
            return ctx.toggle(id);
        if (id.endsWith("::more"))
            return ctx.setShowAll(id.slice(0, -6), !ctx.showAll(id.slice(0, -6)));
        if (id.endsWith("::summary"))
            return ctx.toggle(id.slice(0, -9));
        // Un clic sur l'élément sélectionné ne fait rien (D-039).
        if (id !== selectedId)
            onSelectionChange(id);
    };
    // « toggle » : la sélection ne suit pas le focus. Les flèches déplacent le focus,
    // Entrée, Espace ou un clic sélectionnent (Sidebar.spec.md, Clavier).
    // `disallowEmptySelection` : recliquer l'élément sélectionné ne le désélectionne pas (D-039).
    const treeProps = {
        selectionMode: "single",
        selectionBehavior: "toggle",
        disallowEmptySelection: true,
        selectedKeys: [selectedId],
        onSelectionChange: onSelect,
        expandedKeys,
        onExpandedChange: (keys) => {
            const next = { ...open };
            for (const id of [...sections, ...expandable]) {
                const now = keys.has(id);
                if (now !== isExpanded(id))
                    next[id] = now;
            }
            setOpen(next);
        },
    };
    // Les entrées fixes masquées (déjà dans la barre d'onglets mobile, D-019) ne laissent pas d'arbre vide.
    const hidden = useContext(HiddenNavIds);
    let hasFooter = false;
    Children.forEach(footer, (c) => {
        if (isValidElement(c) && !(c.props.id && hidden.has(c.props.id)))
            hasFooter = true;
    });
    return (_jsx(SidebarCtx.Provider, { value: ctx, children: _jsxs("nav", { "aria-label": m.mainNavigation, className: "socle-side flex h-full min-h-0 flex-col bg-surface-side font-sans text-md text-fg", ...rowMenuProps, onKeyDownCapture: (e) => onRowMenuKey(e), children: [_jsx(Tree, { ...treeProps, "aria-label": m.mainNavigation, className: "min-h-0 flex-1 overflow-auto p-1.5 outline-none", children: children }), _jsxs("div", { className: "flex flex-col gap-0.5 border-t border-line px-1.5 py-2", children: [hasFooter && (_jsx(Tree, { ...treeProps, "aria-label": m.footerNavigation, className: "outline-none", children: footer })), workspace, account] })] }) }));
}
/* ---------- Lignes ---------- */
const rowBase = cx(
// socle-nav-item : barre de l'entrée active si le thème le demande (navIndicator « bar », D-337).
"socle-nav-item group relative flex cursor-default items-center rounded-md text-fg-2 outline-none select-none", "data-hovered:bg-hover data-hovered:text-fg", 
// Sélection : fond fixe au survol (D-039).
"data-selected:bg-selected data-selected:text-fg data-selected:data-hovered:bg-selected", 
// Texte de l'entrée active : --side-selected-fg (D-337), repris par tout ce qui est en --fg dans la ligne.
"data-selected:[--fg:var(--side-selected-fg)]", 
// Écart entre deux lignes (D-395) : 2 px transparents en haut et en bas, dans la hauteur de la ligne ;
// le fond s'arrête au bord intérieur. Deux fonds voisins (survol, sélection) restent séparés de 4 px.
"border-y-2 border-transparent bg-clip-padding", 
// Anneau de focus posé sur le bord du fond, dans la ligne : il ne touche jamais la ligne voisine (D-395).
// Pas `focusRing` suivi d'un décalage : son `-outline-offset-1` l'emporterait.
"outline-focus data-focus-visible:outline-1 data-focus-visible:outline-solid data-focus-visible:-outline-offset-4");
/**
 * Trait et coude qui relient un enfant à son parent (D-042).
 * `depth` et `last` arrivent en props : React Aria rend `TreeItemContent` depuis sa collection, hors du
 * `Depth.Provider` posé par `withDepth`. Seule la ligne (`Item`, `TwoLine`) lit le contexte, au bon endroit (D-420).
 */
function Connector({ depth, last }) {
    // Le trait couvre aussi l'écart transparent des lignes (D-395) : il reste continu d'un enfant à l'autre.
    if (depth === 0)
        return null;
    return (_jsx("span", { "aria-hidden": true, className: "pointer-events-none absolute -top-0.5 left-4 h-[calc(100%+4px)] w-3", children: last ? (_jsx("span", { className: "absolute top-0 left-0 h-1/2 w-2 rounded-bl-[8px] border-b border-l border-tree-line" })) : (_jsxs(_Fragment, { children: [_jsx("span", { className: "absolute top-0 left-0 h-full border-l border-tree-line" }), _jsx("span", { className: "absolute top-1/2 left-0 w-2 border-t border-tree-line" })] })) }));
}
function withDepth(children, depth) {
    const list = Children.toArray(children).filter(isValidElement);
    return list.map((child, i) => (_jsx(Depth.Provider, { value: { depth, last: i === list.length - 1 }, children: child }, child.props.id ?? i)));
}
/** Visibles aussi tant que leur menu est ouvert : il reste ancré à son bouton (appui long, Maj+F10). */
function Actions({ actions }) {
    const shown = actions.slice(0, 2);
    // Le dernier menu (en général « … ») s'ouvre aussi au clic droit, à l'appui long et à Maj+F10.
    const rowMenu = shown.map((a) => Boolean(a.menu)).lastIndexOf(true);
    return (_jsx("span", { className: "hidden items-center gap-0.5 group-data-focus-visible:flex group-data-hovered:flex group-has-[[aria-haspopup][aria-expanded=true]]:flex", children: shown.map((a, i) => a.menu ? (_jsx(DropdownMenu, { label: a.label, placement: "bottom end", trigger: _jsx(SmallAction, { action: a, rowMenu: i === rowMenu }), children: a.menu }, a.label)) : (_jsx(SmallAction, { action: a }, a.label))) }));
}
/** Action imbriquée : 22 px, rayon 4 px (D-040, D-053). `shortcut` : raccourci que Socle gère lui-même (F2, D-489). */
function SmallAction({ action, rowMenu, shortcut }) {
    return (_jsx(Tooltip, { content: action.label, ...(shortcut ? { shortcut } : {}), children: _jsx(Button, { "aria-label": action.label, ...(rowMenu ? { "data-row-menu": "" } : {}), ...(action.onPress ? { onPress: action.onPress } : {}), className: cx(buttonReset, "inline-grid size-[22px] place-items-center rounded-sm text-fg-2 data-hovered:bg-selected data-hovered:text-fg", focusRing), children: _jsx("span", { className: "inline-grid size-3.5 place-items-center [&>svg]:size-3.5", children: action.icon }) }) }));
}
const INDICATORS = {
    external: { icon: _jsx(ExternalArrow, { size: 14 }), label: "opensInBrowser" },
    locked: { icon: _jsx(Lock, { size: 14 }), label: "readOnly" },
    // Point gris qui pulse (D-395) : le vert se lisait comme « terminé ». Fixe si le système réduit les animations.
    activity: { icon: _jsx("span", { "data-activity": "", className: "size-2 rounded-full bg-side-fg-3 animate-pulse motion-reduce:animate-none" }), label: "activity" },
};
/* ---------- Sidebar.Item ---------- */
/**
 * Contenu d'une ligne, mémorisé (D-479) : React Aria rend à nouveau toutes les lignes quand la sélection change ;
 * une ligne dont les propriétés ne changent pas garde alors son icône, son libellé, ses info-bulles et ses actions.
 */
const ItemBody = memo(function ItemBody({ depth, last, hue, icon, label, hasKids, isExpanded, indicator, count, actions }) {
    const m = useMessages();
    const ind = indicator ? { icon: INDICATORS[indicator].icon, label: m[INDICATORS[indicator].label] } : null;
    return (_jsxs(_Fragment, { children: [_jsx(Connector, { depth: depth, last: last }), depth === 0 && _jsx("span", { ...hueStyle(hue), className: cx("mr-2 inline-grid w-4 shrink-0 place-items-center", hue && "socle-hue"), children: icon }), _jsx(OverflowTooltip, { text: label, beside: true }), hasKids && (_jsx(Button, { slot: "chevron", "aria-label": isExpanded ? m.collapseItem(label) : m.expandItem(label), className: cx(buttonReset, "ml-1 inline-grid size-4 place-items-center rounded-sm text-fg-3 data-hovered:bg-selected"), children: _jsx(ChevronRight, { size: 12, className: cx("shrink-0", isExpanded && "rotate-90") }) })), _jsx("span", { className: "flex-1" }), ind && (_jsx(HintTooltip, { label: ind.label, frameClass: "mx-1 inline-grid place-items-center text-fg-3 group-data-selected:text-fg-2", children: ind.icon })), count !== undefined && !ind && (_jsx("span", { className: cx("px-1 text-sm text-fg-3 tabular-nums group-data-selected:text-fg-2", Boolean(actions?.length) && "group-data-focus-visible:hidden group-data-hovered:hidden group-has-[[aria-haspopup][aria-expanded=true]]:hidden"), children: count > 99 ? "99+" : count })), actions?.length ? _jsx(Actions, { actions: actions }) : null] }));
});
function Item({ id, icon, hue, label, count, indicator, actions, children }) {
    const { depth, last } = useContext(Depth);
    const hidden = useContext(HiddenNavIds);
    const currentRef = useCurrentPageRef(id);
    if (hidden.has(id))
        return null;
    const hasKids = Boolean(children);
    return (_jsxs(TreeItem, { ref: currentRef, id: id, textValue: label, className: cx(rowBase, "h-(--row-h)", depth > 0 ? "pl-8" : "pl-2", "pr-1"), children: [_jsx(TreeItemContent, { children: ({ isExpanded }) => (_jsx(ItemBody, { depth: depth, last: last, hue: hue, icon: icon, label: label, hasKids: hasKids, isExpanded: isExpanded, indicator: indicator, count: count, actions: actions })) }), hasKids && withDepth(children, depth + 1)] }));
}
/* ---------- Sidebar.TreeItem ---------- */
/** Le champ de renommage garde ses touches et ses clics : ni la navigation de l'arbre, ni la sélection de la ligne (D-489). */
const keepInside = (e) => e.stopPropagation();
/** Touches de navigation gardées par le champ de renommage (D-489). */
const NAV_KEYS = new Set(["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Home", "End", "PageUp", "PageDown"]);
/** Lignes qui écoutent déjà F2 : l'écoute est posée une fois par élément du DOM. */
const withF2 = new WeakSet();
function TwoLine({ id, title, subtitle, meta, status, unread, indicator, actions, quickActions, onRename, renameMaxLength, children }) {
    const m = useMessages();
    const { depth, last } = useContext(Depth);
    const ctx = useSidebar();
    const currentRef = useCurrentPageRef(id);
    const kids = Children.toArray(children).filter(isValidElement);
    const unreadKids = kids.filter((k) => k.props.unread).length;
    const showSummary = kids.length > 0 && !ctx.isExpanded(id);
    // Renommage sur place (D-489) : F2 sur la ligne ou le bouton « Renommer ».
    const [renaming, setRenaming] = useState(false);
    // Ligne à qui rendre le focus après Entrée ou Échap ; lue dans le DOM au moment de fermer le champ.
    const focusBack = useRef(null);
    const editorRef = useRef(null);
    const canRename = Boolean(onRename);
    const canRenameRef = useRef(canRename);
    canRenameRef.current = canRename;
    const rowRef = (el) => {
        currentRef(el);
        if (!el || withF2.has(el))
            return;
        // F2 sur la ligne elle-même (pas sur ses boutons) : React Aria ne transmet pas `onKeyDown` à la ligne.
        withF2.add(el);
        el.addEventListener("keydown", (e) => {
            if (e.key !== "F2" || e.target !== el || !canRenameRef.current)
                return;
            e.preventDefault();
            setRenaming(true);
        });
    };
    // Pendant la saisie, les flèches et Origine / Fin déplacent le curseur du champ : la ligne de React Aria les prend
    // en phase de capture (passage aux boutons de la ligne, repli). Arrêtées avant React, leur effet natif reste.
    useEffect(() => {
        if (!renaming)
            return;
        const onKey = (e) => {
            if (NAV_KEYS.has(e.key) && e.target instanceof Node && editorRef.current?.contains(e.target))
                e.stopPropagation();
        };
        window.addEventListener("keydown", onKey, true);
        return () => window.removeEventListener("keydown", onKey, true);
    }, [renaming]);
    // Après Entrée ou Échap, le focus revient sur la ligne ; après un clic ailleurs, il reste où il est (D-489).
    useEffect(() => {
        const row = focusBack.current;
        if (renaming || !row)
            return;
        focusBack.current = null;
        row.focus();
    }, [renaming]);
    const rename = canRename ? { icon: _jsx(Pencil, {}), label: m.renameItem(title), onPress: () => setRenaming(true) } : null;
    // Deux boutons au plus : « Renommer » compte parmi eux, avant les actions rapides (D-053, D-381, D-489).
    const quick = quickActions?.slice(0, (actions ? 1 : 2) - (rename ? 1 : 0)) ?? [];
    const hasButtons = Boolean(actions || rename || quick.length);
    const row = (_jsxs(TreeItem, { ref: rowRef, id: id, textValue: title, className: cx(rowBase, "box-border min-h-(--row2-h) py-1", depth > 0 ? "pl-8" : "pl-2", "pr-2"), children: [_jsx(TreeItemContent, { children: ({ isExpanded }) => (_jsxs(_Fragment, { children: [_jsx(Connector, { depth: depth, last: last }), _jsxs("span", { className: "flex min-w-0 flex-1 flex-col", children: [renaming && onRename ? (_jsx("span", { ref: editorRef, className: "block min-w-0", onKeyDown: keepInside, onKeyUp: keepInside, onPointerDown: keepInside, onPointerUp: keepInside, onMouseDown: keepInside, onClick: keepInside, onFocus: (e) => {
                                        if (e.target instanceof HTMLInputElement && !e.target.dataset.renamed) {
                                            e.target.dataset.renamed = "";
                                            e.target.select();
                                        }
                                    }, children: _jsx(InlineEdit, { value: title, label: m.renameField(title), isRequired: true, isEditing: true, ...(renameMaxLength !== undefined ? { maxLength: renameMaxLength } : {}), onSave: onRename, onEditingChange: (editing) => {
                                            if (editing)
                                                return;
                                            const active = document.activeElement;
                                            focusBack.current = !active || active === document.body ? editorRef.current?.closest("[role=row]") ?? null : null;
                                            setRenaming(false);
                                        } }) })) : (_jsxs("span", { className: "flex h-lh min-w-0 items-center gap-1.5", children: [_jsx(OverflowTooltip, { text: title, textClass: "min-w-0 truncate text-fg", beside: true }), kids.length > 0 && (_jsx(Button, { slot: "chevron", "aria-label": isExpanded ? m.collapseItem(title) : m.expandItem(title), className: cx(buttonReset, "inline-grid size-4 shrink-0 place-items-center rounded-sm text-fg-3 data-hovered:bg-selected"), children: _jsx(ChevronRight, { size: 12, className: cx(isExpanded && "rotate-90") }) })), _jsx("span", { className: "flex-1" }), (indicator || unread || status) && (_jsxs("span", { className: cx("flex shrink-0 items-center gap-1.5", hasButtons &&
                                                "group-data-focus-visible:hidden group-data-hovered:hidden group-has-[[aria-haspopup][aria-expanded=true]]:hidden"), children: [indicator && (_jsx(HintTooltip, { label: m[INDICATORS[indicator].label], frameClass: "inline-grid place-items-center", children: INDICATORS[indicator].icon })), unread && status !== "success" && _jsx("span", { role: "img", "aria-label": m.unread, className: "size-2 shrink-0 rounded-full bg-highlight" }), status === "success" && _jsx("span", { role: "img", "aria-label": m.succeeded, className: "size-2 shrink-0 rounded-full bg-success" }), status === "warning" && (_jsx("span", { role: "img", "aria-label": m.toDo, className: "text-warning", children: _jsx(AlertTriangle, { size: 14 }) }))] })), hasButtons && (_jsxs("span", { className: "-mr-1 hidden gap-0.5 group-data-focus-visible:inline-flex group-data-hovered:inline-flex group-has-[[aria-haspopup][aria-expanded=true]]:inline-flex", children: [rename && _jsx(SmallAction, { action: rename, shortcut: "F2" }), quick.map((a) => _jsx(SmallAction, { action: a }, a.label)), actions && (_jsx(DropdownMenu, { label: m.actionsOn(title), placement: "bottom end", trigger: _jsx(SmallAction, { action: { icon: _jsx(MoreHorizontal, {}), label: m.actionsOn(title) }, rowMenu: true }), children: actions }))] }))] })), (subtitle || meta) && (_jsxs("span", { className: "flex min-w-0 items-center gap-1.5 text-sm", children: [_jsx("span", { className: "min-w-0 flex-1 truncate text-fg-2", children: subtitle }), meta && _jsx("span", { className: "shrink-0 text-xs text-fg-3 group-data-selected:text-fg-2", children: meta })] }))] })] })) }), kids.length > 0 && withDepth(children, depth + 1)] }));
    if (!showSummary)
        return row;
    // Ligne résumé sous un parent replié (D-043) ; un clic la déplie.
    const label = m.childCount(kids.length);
    return (_jsxs(_Fragment, { children: [row, _jsx(TreeItem, { id: `${id}::summary`, textValue: label, className: cx(rowBase, "h-6 pl-8 text-sm text-fg-3"), children: _jsxs(TreeItemContent, { children: [_jsx(Connector, { depth: depth + 1, last: true }), label, unreadKids > 0 && (_jsxs("span", { className: "text-side-highlight", children: ["\u00A0\u00B7 ", m.unreadCount(unreadKids)] }))] }) })] }));
}
/* ---------- Sidebar.Section ---------- */
function Section({ id, title, limit = 5, actions, children }) {
    const m = useMessages();
    const ctx = useSidebar();
    const list = Children.toArray(children).filter(isValidElement);
    // L'élément sélectionné reste toujours visible (D-045).
    const all = ctx.showAll(id) || list.slice(limit).some((c) => ctx.containsSelected(c));
    const shown = all ? list : list.slice(0, limit);
    const rest = list.length - limit;
    return (_jsxs(TreeItem, { id: id, textValue: title, className: cx("group mt-2.5 flex h-7 cursor-default items-center rounded-md px-2 text-sm text-fg-3 outline-none data-hovered:text-fg-2", focusRing), children: [_jsx(TreeItemContent, { children: ({ isExpanded }) => (_jsxs(_Fragment, { children: [_jsxs("span", { className: "flex items-center gap-1", children: [title, _jsx(ChevronDown, { size: 12, className: cx(!isExpanded && "-rotate-90") })] }), actions?.length ? (_jsxs(_Fragment, { children: [_jsx("span", { className: "flex-1" }), _jsx(Actions, { actions: actions })] })) : null] })) }), withDepth(shown, 0), rest > 0 && !list.slice(limit).some((c) => ctx.containsSelected(c)) && (_jsx(TreeItem, { id: `${id}::more`, textValue: ctx.showAll(id) ? m.showLess : m.showMoreCount(rest), className: cx(rowBase, "h-7 px-2 text-sm text-fg-3"), children: _jsx(TreeItemContent, { children: ctx.showAll(id) ? m.showLess : m.showMoreCount(rest) }) }))] }));
}
Section[SECTION_MARK] = true;
/* ---------- Sidebar.Account ---------- */
function Account({ name, detail, avatar, onSettings, menu }) {
    const m = useMessages();
    const who = (_jsxs(_Fragment, { children: [avatar ? (_jsx("span", { className: "inline-grid size-6 shrink-0 place-items-center overflow-hidden rounded-full bg-selected text-xs font-semibold text-fg", children: avatar })) : (_jsx("span", { "aria-hidden": true, className: "contents [--avatar-bg:var(--selected)]", children: _jsx(Avatar, { name: name, size: "sm" }) })), _jsx("span", { className: "min-w-0 truncate text-fg", children: name }), detail && _jsxs("span", { className: "shrink-0 text-sm text-fg-3", children: ["\u00B7 ", detail] })] }));
    return (_jsxs("div", { className: "flex items-center gap-1", children: [menu ? (_jsx(DropdownMenu, { label: m.account, placement: "top start", trigger: _jsxs(Button, { className: cx(buttonReset, "flex h-(--row-h) min-w-0 flex-1 cursor-default items-center gap-1 rounded-md px-1 text-left data-hovered:bg-hover", focusRing), children: [who, _jsx(ChevronsUpDown, { size: 12, className: "shrink-0 text-fg-3" })] }), children: menu })) : (_jsx("span", { className: "flex h-(--row-h) min-w-0 flex-1 items-center gap-1 px-1", children: who })), _jsx("span", { className: "flex w-6 shrink-0 justify-center", children: _jsx(IconButton, { icon: _jsx(Settings, {}), label: m.settings, shortcut: "Mod+,", onPress: onSettings, tooltipPlacement: "top" }) })] }));
}
/* ---------- Sidebar.Workspace (D-231, D-369) ---------- */
/**
 * Lettre du repère d'un espace : la première lettre ou le premier chiffre de son nom.
 * @deprecated Depuis 1.1.0 : `Sidebar.Workspace` n'a plus de repère (D-369). Retrait prévu en 2.0.0.
 */
export function workspaceInitial(name) {
    const ch = Array.from(name).find((c) => /[\p{L}\p{N}]/u.test(c));
    return (ch ?? "·").toLocaleUpperCase();
}
function Workspace({ workspaces, currentId, onChange, actions, isDisabled, icon }) {
    const m = useMessages();
    const current = workspaces.find((w) => w.id === currentId) ?? workspaces[0];
    if (!current)
        return null;
    // Une icône de dossier, dans une case de 24 px comme l'avatar du compte : les trois lignes du pied s'alignent
    // (entrée fixe : icône, espace : icône, compte : avatar). Jamais d'avatar pour l'espace (D-369, D-379).
    const who = (_jsxs(_Fragment, { children: [_jsx("span", { "aria-hidden": true, className: "inline-grid size-6 shrink-0 place-items-center text-fg-2 [&>svg]:size-4", children: icon ?? _jsx(Folder, {}) }), _jsx(OverflowTooltip, { text: current.name })] }));
    // Un seul espace et aucune action : simple étiquette (comme le compte, D-046).
    if (workspaces.length < 2 && !actions) {
        return (_jsxs("span", { className: "flex h-(--row-h) min-w-0 items-center gap-1 px-1 text-fg", children: [_jsx("span", { className: "sr-only", children: m.workspaceLabel }), who] }));
    }
    return (_jsxs(DropdownMenu, { label: m.workspaces, placement: "top start", trigger: _jsxs(Button, { "aria-label": m.workspaceSwitch(current.name), ...(isDisabled ? { isDisabled } : {}), className: cx(buttonReset, "flex h-(--row-h) w-full min-w-0 cursor-default items-center gap-1 rounded-md px-1 text-left text-fg data-disabled:opacity-40 data-hovered:bg-hover data-pressed:bg-hover", focusRing), children: [who, _jsx("span", { className: "flex-1" }), _jsx("span", { "aria-hidden": true, className: "inline-grid w-4 shrink-0 place-items-center text-fg-3", children: _jsx(ChevronsUpDown, { size: 12 }) })] }), children: [_jsx(DropdownMenu.Section, { title: m.workspaces, selectionMode: "single", selectedKeys: [current.id], onSelectionChange: (keys) => {
                    const id = [...keys][0];
                    if (id !== undefined && String(id) !== current.id)
                        onChange(String(id));
                }, children: workspaces.map((w) => (_jsx(DropdownMenu.Item, { id: w.id, label: w.name }, w.id))) }), actions && _jsx(DropdownMenu.Separator, {}), actions] }));
}
Sidebar.Item = Item;
Sidebar.TreeItem = TwoLine;
Sidebar.Section = Section;
Sidebar.Account = Account;
Sidebar.Workspace = Workspace;
