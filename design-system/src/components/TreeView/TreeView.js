import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
/*
 * Arbre de nœuds dépliables, dans le contenu d'une page. Spec : TreeView.spec.md (D-260 à D-268).
 * Repose sur React Aria `Tree` (clavier, sélection, recherche par frappe) et `useDragAndDrop`.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Button, Tree, TreeItem, TreeItemContent, TreeLoadMoreItem } from "react-aria-components/Tree";
import { DropIndicator, useDragAndDrop } from "react-aria-components/useDragAndDrop";
import { ActionBar } from "../../patterns/ActionBar/ActionBar";
import { EmptyState } from "../EmptyState/EmptyState";
import { Spinner } from "../Spinner/Spinner";
import { useRowMenu } from "../DropdownMenu/DropdownMenu";
import { Link } from "../Link/Link";
import { OverflowTooltip } from "../Tooltip/OverflowTooltip";
import { ChevronDown, ChevronRight } from "../../icons";
import { buttonReset, cx } from "../../lib/cx";
import { useMessages } from "../../provider/SocleProvider";
const ERROR_SUFFIX = "::error";
const INDENT = 16;
const PAD = 4;
/** Arbre de nœuds dépliables : sélection, clavier, actions de nœud, chargement à la demande, glisser-déposer. */
export function TreeView({ "aria-label": ariaLabel, nodes, selectionMode = "single", selectedIds, defaultSelectedIds, onSelectionChange, expandedIds, defaultExpandedIds, onExpandedChange, onAction, actions, onActionError, onActionDone, loadChildren, onMove, emptyState, }) {
    const m = useMessages();
    const [ownExpanded, setOwnExpanded] = useState(() => new Set(defaultExpandedIds));
    const expanded = useMemo(() => (expandedIds ? new Set(expandedIds) : ownExpanded), [expandedIds, ownExpanded]);
    const [ownSelected, setOwnSelected] = useState(() => new Set(defaultSelectedIds));
    const selected = useMemo(() => (selectedIds ? new Set(selectedIds) : ownSelected), [selectedIds, ownSelected]);
    const [loaded, setLoaded] = useState(() => new Map());
    const [status, setStatus] = useState(() => new Map());
    const controllers = useRef(new Map());
    const dragged = useRef(new Set());
    const box = useRef(null);
    const shift = useRef(false);
    const anchor = useRef(null);
    const kidsOf = useCallback((n) => n.children ?? loaded.get(n.id), [loaded]);
    /** Un nœud qui peut avoir des enfants : dossier, même vide (D-267, D-268). */
    const isParent = useCallback((n) => n.children !== undefined || Boolean(n.hasChildren), []);
    // Index de tous les nœuds connus : nœud, niveau, ancêtres.
    const index = useMemo(() => {
        const map = new Map();
        const walk = (list, level, ancestors) => {
            for (const n of list) {
                map.set(n.id, { node: n, level, ancestors });
                const kids = kidsOf(n);
                if (kids)
                    walk(kids, level + 1, [...ancestors, n.id]);
            }
        };
        walk(nodes, 1, []);
        return map;
    }, [nodes, kidsOf]);
    const load = useCallback((n) => {
        if (!loadChildren || n.children || loaded.has(n.id) || controllers.current.has(n.id))
            return;
        const ctrl = new AbortController();
        controllers.current.set(n.id, ctrl);
        setStatus((s) => new Map(s).set(n.id, "loading"));
        loadChildren(n, ctrl.signal).then((kids) => {
            if (ctrl.signal.aborted)
                return;
            controllers.current.delete(n.id);
            setLoaded((l) => new Map(l).set(n.id, kids));
            setStatus((s) => {
                const next = new Map(s);
                next.delete(n.id);
                return next;
            });
        }, () => {
            if (ctrl.signal.aborted)
                return;
            controllers.current.delete(n.id);
            setStatus((s) => new Map(s).set(n.id, "error"));
        });
    }, [loadChildren, loaded]);
    const cancel = (id) => {
        const ctrl = controllers.current.get(id);
        if (!ctrl)
            return;
        ctrl.abort();
        controllers.current.delete(id);
        setStatus((s) => {
            const next = new Map(s);
            next.delete(id);
            return next;
        });
    };
    // Un nœud déplié d'emblée dont les enfants manquent les demande aussitôt (D-266).
    useEffect(() => {
        for (const id of expanded) {
            const entry = index.get(id);
            if (entry?.node.hasChildren && !kidsOf(entry.node) && !status.has(id))
                load(entry.node);
        }
    }, [expanded, index, kidsOf, status, load]);
    useEffect(() => {
        const all = controllers.current;
        return () => {
            for (const c of all.values())
                c.abort();
        };
    }, []);
    const commitExpanded = (next) => {
        for (const id of expanded)
            if (!next.has(id))
                cancel(id);
        if (!expandedIds)
            setOwnExpanded(next);
        onExpandedChange?.([...next]);
    };
    const toggle = (id) => {
        const next = new Set(expanded);
        if (next.has(id))
            next.delete(id);
        else
            next.add(id);
        commitExpanded(next);
    };
    const retry = (id) => {
        const entry = index.get(id);
        if (!entry)
            return;
        setStatus((s) => {
            const next = new Map(s);
            next.delete(id);
            return next;
        });
        load(entry.node);
    };
    const onSelect = (keys) => {
        const ids = keys === "all" ? [...index.keys()] : [...keys].map(String);
        // Les lignes d'erreur ne se sélectionnent pas.
        let next = new Set(ids.filter((id) => !id.endsWith(ERROR_SUFFIX) && index.has(id)));
        const added = [...next].filter((id) => !selected.has(id));
        if (selectionMode === "multiple" && shift.current && anchor.current) {
            // Plage (Maj) : React Aria saute les nœuds parents ; on prend toutes les lignes visibles
            // entre l'ancre et le nœud atteint, dans l'ordre affiché (D-263).
            const rows = [...(box.current?.querySelectorAll('[role="row"][data-key]') ?? [])].map((r) => r.dataset.key ?? "");
            const ends = [anchor.current, ...added].map((id) => rows.indexOf(id)).filter((i) => i >= 0);
            if (ends.length > 1) {
                const range = rows.slice(Math.min(...ends), Math.max(...ends) + 1).filter((id) => index.has(id) && !index.get(id).node.isDisabled);
                next = new Set([...next, ...range]);
            }
        }
        else if (added.length === 1) {
            anchor.current = added[0];
        }
        else if (selectionMode !== "multiple" && next.size === 1) {
            anchor.current = [...next][0];
        }
        if (!selectedIds)
            setOwnSelected(next);
        onSelectionChange?.([...next]);
    };
    const onTreeAction = (key) => {
        const id = String(key);
        if (id.endsWith(ERROR_SUFFIX))
            return retry(id.slice(0, -ERROR_SUFFIX.length));
        const entry = index.get(id);
        if (!entry || entry.node.isDisabled)
            return;
        if (onAction)
            onAction(entry.node);
        else if (isParent(entry.node))
            toggle(id);
    };
    /* ---------- Glisser-déposer (D-267) ---------- */
    const { dragAndDropHooks } = useDragAndDrop({
        isDisabled: !onMove,
        getItems: (keys) => [...keys].map((k) => ({ "text/plain": index.get(String(k))?.node.label ?? String(k) })),
        onDragStart: (e) => {
            dragged.current = new Set([...e.keys].map(String));
        },
        onDragEnd: () => {
            dragged.current = new Set();
        },
        getDropOperation: (target) => {
            if (target.type !== "item")
                return "cancel";
            const id = String(target.key);
            const entry = index.get(id);
            if (!entry || entry.node.isDisabled)
                return "cancel";
            // Jamais dans le nœud glissé ni dans ses descendants.
            if (dragged.current.has(id) || entry.ancestors.some((a) => dragged.current.has(a)))
                return "cancel";
            if (target.dropPosition === "on" && !isParent(entry.node))
                return "cancel";
            return "move";
        },
        onMove: (e) => {
            const position = e.target.dropPosition === "on" ? "inside" : e.target.dropPosition;
            onMove?.([...e.keys].map(String), { id: String(e.target.key), position });
        },
        renderDropIndicator: (target) => {
            const level = target.type === "item" ? (index.get(String(target.key))?.level ?? 1) : 1;
            return (_jsx(DropIndicator, { target: target, className: "relative h-0 outline-none data-drop-target:before:absolute data-drop-target:before:-top-px data-drop-target:before:right-1 data-drop-target:before:left-(--drop-left) data-drop-target:before:h-0.5 data-drop-target:before:rounded-full data-drop-target:before:bg-accent data-drop-target:before:content-['']", style: { ["--drop-left"]: `${PAD + (level - 1) * INDENT + 20}px` } }));
        },
    });
    /** Clic droit, appui long sur tactile, Maj+F10 ou touche Menu : menu « … » de la ligne (D-265, D-066, D-007). */
    const { rowMenuProps, onKey: onRowMenuKey } = useRowMenu("[data-tree-actions] [aria-haspopup]");
    const onKeyDown = (e) => {
        // Flèche droite sur un nœud déplié : premier enfant (motif tree de l'ARIA, D-264).
        const target = e.target;
        if (e.key === "ArrowRight" && target.getAttribute("role") === "row" && target.getAttribute("aria-expanded") === "true") {
            const level = Number(target.getAttribute("aria-level"));
            const next = target.nextElementSibling;
            if (next instanceof HTMLElement && next.getAttribute("role") === "row" && Number(next.getAttribute("aria-level")) > level) {
                e.preventDefault();
                e.stopPropagation();
                next.focus();
            }
            return;
        }
        onRowMenuKey(e);
    };
    /**
     * React Aria ne propose la première cible qu'à l'image suivante (requestAnimationFrame) ; jusque-là
     * le focus reste sur « Déplacer ». Une seconde Entrée trop tôt relançait le glisser et levait
     * « Cannot begin dragging while already dragging ». Pendant un déplacement, la poignée ignore
     * Entrée et Espace (D-267).
     */
    const pressOnDraggingHandle = (e) => {
        if (dragged.current.size === 0 || (e.key !== "Enter" && e.key !== " "))
            return false;
        if (!e.target.hasAttribute("data-tree-drag"))
            return false;
        e.preventDefault();
        e.stopPropagation();
        return true;
    };
    /* ---------- Rendu ---------- */
    const renderNode = (n) => {
        const kids = kidsOf(n);
        const parent = isParent(n);
        const open = expanded.has(n.id);
        const st = status.get(n.id);
        const nodeActions = actions?.(n) ?? [];
        return (_jsxs(TreeItem, { id: n.id, textValue: n.label, hasChildItems: parent, ...(n.isDisabled ? { isDisabled: true } : {}), className: cx("group/row relative flex h-(--row-h) cursor-default items-center gap-1 rounded-md pr-1 text-fg outline-none select-none pointer-coarse:h-11", "data-hovered:bg-hover data-selected:bg-row-selected data-selected:data-hovered:bg-row-selected", "data-focus-visible:outline-1 data-focus-visible:-outline-offset-1 outline-focus data-focus-visible:outline-solid", "data-disabled:opacity-40 data-dragging:opacity-50", "data-drop-target:bg-selected data-drop-target:outline-2 data-drop-target:-outline-offset-2 data-drop-target:outline-accent data-drop-target:outline-solid"), style: ({ level }) => ({ paddingInlineStart: `${PAD + (level - 1) * INDENT}px` }), ...(st === "loading" ? { "aria-busy": true } : {}), children: [_jsx(TreeItemContent, { children: ({ isExpanded, level }) => (_jsxs(_Fragment, { children: [_jsx(Guides, { level: level }), onMove && !n.isDisabled && (_jsx(Button, { slot: "drag", "data-tree-drag": "", excludeFromTabOrder: true, "aria-label": m.moveItem(n.label), className: cx(buttonReset, "sr-only focus-visible:not-sr-only"), children: "\u283F" })), parent ? (_jsx(Button, { slot: "chevron", excludeFromTabOrder: true, "aria-label": isExpanded ? m.collapse : m.expand, className: cx(buttonReset, "inline-grid size-4 shrink-0 place-items-center rounded-sm text-fg-3 data-hovered:bg-selected data-hovered:text-fg"), children: isExpanded ? _jsx(ChevronDown, { size: 14 }) : _jsx(ChevronRight, { size: 14 }) })) : (_jsx("span", { "aria-hidden": true, className: "size-4 shrink-0" })), (n.icon || n.openIcon) && (_jsx("span", { "aria-hidden": true, className: "inline-grid size-(--icon) shrink-0 place-items-center text-fg-2 [&>svg]:size-(--icon)", children: isExpanded && n.openIcon ? n.openIcon : n.icon })), _jsx("span", { className: "ml-1 flex min-w-0 flex-1", children: _jsx(OverflowTooltip, { text: n.label }) }), (n.meta || nodeActions.length > 0) && (_jsxs("span", { className: "grid shrink-0 items-center justify-items-end", children: [n.meta && (_jsx("span", { className: cx("[grid-area:1/1] px-1 text-sm text-fg-3 tabular-nums group-data-selected/row:text-fg-2", nodeActions.length > 0 && "group-data-focus-visible/row:invisible group-data-hovered/row:invisible group-data-selected/row:invisible group-has-[[aria-haspopup][aria-expanded=true]]/row:invisible"), children: n.meta })), nodeActions.length > 0 && (_jsx("span", { "data-tree-actions": "", className: "invisible [grid-area:1/1] group-data-focus-visible/row:visible group-data-focus-within/row:visible group-data-hovered/row:visible group-data-selected/row:visible group-has-[[aria-haspopup][aria-expanded=true]]/row:visible pointer-coarse:visible", children: _jsx(ActionBar, { zone: "row", actions: nodeActions, subject: n.label, ...(onActionError ? { onError: (a, err) => onActionError(a, n, err) } : {}), ...(onActionDone ? { onDone: (a) => onActionDone(a, n) } : {}) }) }))] }))] })) }), kids?.map(renderNode), parent && !kids?.length && (_jsxs(TreeLoadMoreItem, { isLoading: open && !kids && st === "loading", className: "relative flex h-(--row-h) items-center gap-2 text-sm text-fg-3", children: [_jsx(StatusIndent, { level: (index.get(n.id)?.level ?? 1) + 1 }), _jsx(Spinner, { decorative: true }), m.loading] })), open && !kids && st === "error" && (_jsx(TreeItem, { id: `${n.id}${ERROR_SUFFIX}`, textValue: m.childrenLoadFailed, className: "relative flex h-(--row-h) cursor-default items-center gap-1 rounded-md pr-2 text-sm text-fg-2 outline-none data-focus-visible:outline-1 data-focus-visible:-outline-offset-1 outline-focus data-focus-visible:outline-solid", style: ({ level }) => ({ paddingInlineStart: `${PAD + (level - 1) * INDENT + 20}px` }), children: _jsx(TreeItemContent, { children: ({ level }) => (_jsxs(_Fragment, { children: [_jsx(Guides, { level: level }), _jsx("span", { children: m.childrenLoadFailed }), _jsx("span", { "aria-hidden": true, children: "\u00B7" }), _jsx(Link, { onPress: () => retry(n.id), children: m.retry })] })) }) }))] }, n.id));
    };
    const disabledKeys = useMemo(() => [...index.values()].filter((e) => e.node.isDisabled).map((e) => e.node.id), [index]);
    return (_jsx("div", { ref: box, className: "socle-box flex min-h-0 flex-1 flex-col font-sans text-md text-fg", ...rowMenuProps, onFocusCapture: (e) => {
            // Focus posé tout droit sur un bouton « Déplacer » depuis l'extérieur de l'arbre (curseur
            // d'un lecteur d'écran, `focus()`) : React Aria ne retient pas sa ligne et renvoie le focus
            // sur la première ligne ; Entrée plie alors cette ligne au lieu de commencer le déplacement.
            // On fait d'abord retenir la ligne, puis on rend le focus au bouton (D-267).
            const target = e.target;
            if (!target.hasAttribute("data-tree-drag"))
                return;
            if (e.relatedTarget instanceof Node && box.current?.contains(e.relatedTarget))
                return;
            const row = target.closest('[role="row"]');
            if (!row)
                return;
            e.stopPropagation();
            row.focus();
            target.focus();
        }, onKeyDownCapture: (e) => {
            shift.current = e.shiftKey;
            if (pressOnDraggingHandle(e))
                return;
            onKeyDown(e);
        }, onKeyUpCapture: pressOnDraggingHandle, onPointerDownCapture: (e) => {
            shift.current = e.shiftKey;
            rowMenuProps.onPointerDownCapture(e);
        }, children: _jsx(Tree, { "aria-label": ariaLabel, selectionMode: selectionMode, selectionBehavior: "replace", selectedKeys: [...selected], onSelectionChange: onSelect, expandedKeys: [...expanded], onExpandedChange: (keys) => commitExpanded(new Set([...keys].map(String))), onAction: onTreeAction, disabledKeys: disabledKeys, ...(onMove ? { dragAndDropHooks } : {}), renderEmptyState: () => _jsx(EmptyState, { size: "compact", title: emptyState?.title ?? m.noItems, ...(emptyState?.description ? { description: emptyState.description } : {}) }), className: "min-h-0 flex-1 overflow-auto p-1 outline-none", children: nodes.map(renderNode) }) }));
}
/** Traits de niveau : un trait vertical par niveau parent, aligné sur son chevron, sans coude (D-262). */
function Guides({ level }) {
    if (level <= 1)
        return null;
    return (_jsx("span", { "aria-hidden": true, className: "pointer-events-none absolute inset-y-0 left-0", children: Array.from({ length: level - 1 }, (_, i) => (_jsx("span", { className: "absolute inset-y-0 border-l border-tree-line", style: { left: `${PAD + i * INDENT + 8}px` } }, i))) }));
}
/** Retrait et traits d'une ligne d'état (chargement). */
function StatusIndent({ level }) {
    return (_jsxs(_Fragment, { children: [_jsx(Guides, { level: level }), _jsx("span", { "aria-hidden": true, className: "shrink-0", style: { width: `${PAD + (level - 1) * INDENT + 16}px` } })] }));
}
