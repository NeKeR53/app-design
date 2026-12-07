import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
/*
 * Adapté du starter Tailwind de React Aria (adobe/react-spectrum, starters/tailwind),
 * licence Apache 2.0. Spec : Table.spec.md. Décisions : D-062 à D-067, D-084 à D-087, D-270 à D-276, D-439, D-440, D-500, D-506.
 */
import { useLayoutEffect, useRef, useState } from "react";
import { Cell, Column, ColumnResizer, ResizableTableContainer, Row, Table as RACTable, TableBody, TableHeader } from "react-aria-components/Table";
import { TableLayout, Virtualizer } from "react-aria-components/Virtualizer";
import { Button } from "react-aria-components/Button";
import { Checkbox } from "react-aria-components/Checkbox";
import { useMessages, useStoredState } from "../../provider/SocleProvider";
import { buttonReset, cx, focusRing, insetFocusRing } from "../../lib/cx";
import { ErrorBanner, highlight, LoadError, NoResults, ReloadBar } from "../../lib/results";
import { ArrowDown, ArrowUp, Check, ChevronDown, ChevronRight, Minus } from "../../icons";
import { Spinner } from "../Spinner/Spinner";
import { DropdownMenu, useRowMenu } from "../DropdownMenu/DropdownMenu";
import { Tooltip } from "../Tooltip/Tooltip";
import { InGridContext } from "../Badge/Badge";
import { Skeleton as Bar, SkeletonGroup } from "../Skeleton/Skeleton";
import { OverflowTooltip } from "../Tooltip/OverflowTooltip";
const GROUP_PREFIX = "\u0000group:";
const isGroup = (item) => "group" in item && String(item.id).startsWith(GROUP_PREFIX);
const MIN_W = 80;
const MAX_W = 480;
/** Largeur minimale absolue d'une colonne étroite déclarée (D-274). */
const NARROW_W = 32;
const checkboxClass = cx("group/cb inline-grid size-4 cursor-default place-items-center rounded-sm border-[1.5px] border-fg-3 bg-surface text-accent-fg", "data-selected:border-accent data-selected:bg-accent data-indeterminate:border-accent data-indeterminate:bg-accent", focusRing);
function Box({ isSelected, isIndeterminate }) {
    return isIndeterminate ? _jsx(Minus, { size: 12 }) : isSelected ? _jsx(Check, { size: 12 }) : null;
}
export function Table({ label, columns: allColumns, rows, renderCell, rowIcon, selectionMode = "single", selectedKeys, onSelectionChange, sortDescriptor, onSortChange, allowsUnsort = false, hiddenColumns, onAction, rowActions, cellMenu, cellTone, storageId, isLoading, hasError, onRetry, updatedAt, searchTerms, onClearSearch, density = "default", groupBy, defaultCollapsedGroups, collapsedGroups, onCollapsedGroupsChange, rowDescription, rowDescriptionPlacement = "below", expandedIds, defaultExpandedIds, onExpandedChange, loadChildren, width: tableWidth = "fill", }) {
    const m = useMessages();
    const content = tableWidth === "content";
    const key = storageId ?? label;
    // Colonnes masquées par l'app ou l'utilisateur ; la principale et les `required` restent (D-346).
    const hidden = new Set(hiddenColumns ?? []);
    const columns = allColumns.filter((c, i) => i === 0 || c.required || !hidden.has(c.id));
    // Des colonnes qui grandissent (D-477) : la première ne prend plus toute la place restante.
    const anyGrow = columns.some((c, i) => i > 0 && c.grow);
    // Largeurs mémorisées par tableau (D-067) ; un double-clic sur la poignée rend la largeur par défaut.
    const [widths, setWidths] = useStoredState(`table:${key}:widths`, {});
    const [version, setVersion] = useState(0);
    // Tri mémorisé par tableau (D-007) ; l'app trie ses données (souvent par son API).
    const [storedSort, setStoredSort] = useStoredState(`table:${key}:sort`, null);
    const sort = sortDescriptor ?? storedSort ?? undefined;
    const multiple = selectionMode === "multiple";
    const [checkedCount, setCheckedCount] = useState(0);
    const withActions = Boolean(rowActions);
    const compact = density === "compact";
    // Groupes repliés, mémorisés par tableau (D-272, D-007).
    const [storedCollapsed, setStoredCollapsed] = useStoredState(`table:${key}:collapsed`, defaultCollapsedGroups ?? []);
    // Contrôlés par l'app si elle les fournit (D-554).
    const collapsed = collapsedGroups ?? storedCollapsed;
    const toggleGroup = (g) => {
        const next = collapsed.includes(g) ? collapsed.filter((x) => x !== g) : [...collapsed, g];
        if (collapsedGroups === undefined)
            setStoredCollapsed(next);
        onCollapsedGroupsChange?.(next);
    };
    const colCount = (multiple ? 1 : 0) + columns.length + (withActions ? 1 : 0);
    // Hauteurs (D-271, D-273) : ligne simple ou double, en-tête ; marge de case resserrée en compact.
    const doubleRows = Boolean(rowDescription) && rowDescriptionPlacement === "below";
    const rowH = doubleRows ? "h-[calc(var(--row-h)+12px)]" : "h-(--row-h)";
    const headH = compact ? "h-7" : "h-(--row-h)";
    // En compact, l'interligne serré garde la ligne à 25 px même avec une pastille de 24 px.
    const padX = compact ? "px-2 py-0 leading-tight [&>*]:align-top" : "px-2.5";
    // Clic droit, appui long sur tactile, Maj+F10 ou touche Menu : le menu « … » de la ligne (D-066, D-007).
    const { rowMenuProps, onKey: onRowMenuKey } = useRowMenu();
    const terms = searchTerms?.filter(Boolean) ?? [];
    // Titre de la ligne, pour nommer ses actions : texte de la colonne principale (la première).
    const rowTitle = (row) => {
        const first = columns[0];
        if (!first)
            return undefined;
        const raw = renderCell ? renderCell(row, first.id) : row[first.id];
        return typeof raw === "string" || typeof raw === "number" ? String(raw) : undefined;
    };
    const firstLoad = isLoading && rows.length === 0;
    // React Aria ne pose `aria-expanded` que dans un arbre : on le pose sur chaque ligne de groupe,
    // à chaque changement des lignes (React Aria les monte dans un second temps).
    const boxRef = useRef(null);
    const grouped = Boolean(groupBy);
    useLayoutEffect(() => {
        const box = boxRef.current;
        if (!box || !grouped)
            return;
        const sync = () => box.querySelectorAll("[data-group]").forEach((el) => {
            const v = String(!el.hasAttribute("data-collapsed"));
            if (el.getAttribute("aria-expanded") !== v)
                el.setAttribute("aria-expanded", v);
        });
        sync();
        const obs = new MutationObserver(sync);
        obs.observe(box, { subtree: true, childList: true, attributes: true, attributeFilter: ["data-collapsed"] });
        return () => obs.disconnect();
    }, [grouped]);
    // Lignes enfants (D-506) : arbre aplati selon les lignes dépliées.
    const [innerExpanded, setInnerExpanded] = useState(() => new Set(defaultExpandedIds ?? []));
    const expanded = expandedIds ? new Set(expandedIds) : innerExpanded;
    const [loadedKids, setLoadedKids] = useState(() => new Map());
    const [loadingKids, setLoadingKids] = useState(() => new Set());
    const tree = new Map();
    const withKids = (list) => {
        const out = [];
        const walk = (row, depth, parent) => {
            const kids = row.children ?? loadedKids.get(row.id);
            const expandable = Boolean(kids?.length) || (Boolean(row.hasChildren) && !kids);
            const isOpen = expandable && expanded.has(row.id);
            tree.set(row.id, { depth, parent, expandable, expanded: isOpen, loading: loadingKids.has(row.id) });
            out.push(row);
            if (isOpen && kids)
                for (const k of kids)
                    walk(k, depth + 1, row.id);
        };
        for (const it of list) {
            if (isGroup(it))
                out.push(it);
            else
                walk(it, 0, undefined);
        }
        return out;
    };
    const items = withKids(groupBy ? groupRows(rows, groupBy, collapsed) : rows);
    const isTree = [...tree.values()].some((t) => t.expandable || t.depth > 0);
    const setExpanded = (next) => {
        if (!expandedIds)
            setInnerExpanded(next);
        onExpandedChange?.(next);
    };
    const toggleRow = (row, open) => {
        if (expanded.has(row.id) === open)
            return;
        const next = new Set(expanded);
        if (!open) {
            next.delete(row.id);
            setExpanded(next);
            return;
        }
        next.add(row.id);
        setExpanded(next);
        const t = row;
        if (t.children || !t.hasChildren || !loadChildren || loadedKids.has(row.id))
            return;
        setLoadingKids((set) => new Set(set).add(row.id));
        loadChildren(row)
            .then((kids) => setLoadedKids((map) => new Map(map).set(row.id, kids)))
            .catch(() => {
            const back = new Set(next);
            back.delete(row.id);
            setExpanded(back);
        })
            .finally(() => setLoadingKids((set) => {
            const n = new Set(set);
            n.delete(row.id);
            return n;
        }));
    };
    const rowById = new Map();
    for (const it of items)
        if (!isGroup(it))
            rowById.set(it.id, it);
    // React Aria ne pose ni `aria-level` ni `aria-expanded` sur les lignes d'un tableau : on les pose, et le rôle
    // `treegrid`, à chaque changement des lignes (D-506).
    useLayoutEffect(() => {
        const box = boxRef.current;
        if (!box || !isTree)
            return;
        const sync = () => {
            box.querySelector('[role="grid"]')?.setAttribute("role", "treegrid");
            box.querySelectorAll("[data-tree-level]").forEach((el) => {
                if (el.getAttribute("aria-level") !== el.dataset.treeLevel)
                    el.setAttribute("aria-level", el.dataset.treeLevel ?? "1");
                const exp = el.dataset.treeExpanded;
                if (exp === undefined)
                    el.removeAttribute("aria-expanded");
                else if (el.getAttribute("aria-expanded") !== exp)
                    el.setAttribute("aria-expanded", exp);
            });
        };
        sync();
        const obs = new MutationObserver(sync);
        obs.observe(box, { subtree: true, childList: true, attributes: true, attributeFilter: ["data-tree-level", "data-tree-expanded", "role"] });
        return () => obs.disconnect();
    }, [isTree]);
    // Au-delà de VIRTUAL_FROM lignes, seules les lignes visibles existent dans la page (D-474) : React Aria les place
    // en cases positionnées. En dessous, le tableau reste un <table> natif, inchangé.
    const virtual = items.length > VIRTUAL_FROM;
    const [rowPx, setRowPx] = useState(32);
    useLayoutEffect(() => {
        if (!virtual || !boxRef.current)
            return;
        const px = Number.parseFloat(getComputedStyle(boxRef.current).getPropertyValue("--row-h"));
        if (Number.isFinite(px) && px > 0)
            setRowPx(px);
    }, [virtual, compact]);
    // Case virtuelle : centrée à la verticale comme une case de <table>, sans la largeur nulle du mode natif.
    const vCell = virtual ? "flex items-center" : "max-w-0";
    const groupKeys = groupBy ? items.filter(isGroup).map((g) => g.id) : [];
    // Espace replie aussi la ligne de groupe ; Entrée passe par `onAction` de la ligne (D-272).
    const onKeyDown = (e) => {
        if (onRowMenuKey(e))
            return;
        // Arbre (D-506) : sur la ligne, → déplie puis entre dans les cases ; ← replie, puis remonte au parent.
        const target = e.target;
        if (isTree && (e.key === "ArrowRight" || e.key === "ArrowLeft") && target.getAttribute("role") === "row") {
            const id = target.dataset.treeId;
            const row = id === undefined ? undefined : rowById.get(id);
            const meta = id === undefined ? undefined : tree.get(id);
            if (!row || !meta)
                return;
            const rtl = getComputedStyle(target).direction === "rtl";
            const forward = (e.key === "ArrowRight") !== rtl;
            if (forward && meta.expandable && !meta.expanded)
                toggleRow(row, true);
            else if (!forward && meta.expanded)
                toggleRow(row, false);
            else if (!forward && meta.parent !== undefined) {
                const parentId = meta.parent;
                boxRef.current?.querySelectorAll("[data-tree-id]").forEach((el) => {
                    if (el.dataset.treeId === parentId)
                        el.focus();
                });
            }
            else
                return;
            e.preventDefault();
            e.stopPropagation();
            return;
        }
        if (e.key !== " " || !groupBy)
            return;
        const g = e.target.closest("[data-group]")?.dataset.group;
        if (g !== undefined) {
            e.preventDefault();
            e.stopPropagation();
            toggleGroup(g);
        }
    };
    const empty = !isLoading && !hasError && rows.length === 0 && terms.length > 0;
    return (_jsx("div", { ref: boxRef, className: cx("socle-box relative flex min-h-0 flex-1 flex-col font-sans text-md text-fg", compact && "[--row-h:25px]"), ...rowMenuProps, onKeyDownCapture: onKeyDown, children: _jsxs(InGridContext.Provider, { value: true, children: [isLoading && rows.length > 0 && _jsx(ReloadBar, {}), hasError && rows.length > 0 && _jsx(ErrorBanner, { onRetry: onRetry, updatedAt: updatedAt }), hasError && rows.length === 0 ? (_jsx(LoadError, { onRetry: onRetry })) : (_jsx(ResizableTableContainer, { 
                    // Virtualisé dans une page qui défile elle-même : le tableau garde au plus la hauteur de la fenêtre et défile
                    // seul, sinon toutes ses lignes seraient « visibles » et rendues (D-474).
                    className: cx("socle-focus-scroll relative min-h-0 flex-1 overflow-auto", 
                    // Barre de défilement sous l'en-tête fixe, jamais à côté (D-551) : la piste commence à sa hauteur.
                    "[&::-webkit-scrollbar]:size-2.5 [&::-webkit-scrollbar-corner]:bg-transparent", "[&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:border-2 [&::-webkit-scrollbar-thumb]:border-solid [&::-webkit-scrollbar-thumb]:border-transparent [&::-webkit-scrollbar-thumb]:bg-line-strong [&::-webkit-scrollbar-thumb]:bg-clip-padding", compact ? "[&::-webkit-scrollbar-track]:mt-7" : "[&::-webkit-scrollbar-track]:mt-(--row-h)", virtual && "max-h-dvh"), onResizeEnd: (map) => {
                        const next = { ...widths };
                        // La première colonne se règle dès qu'elle a une largeur propre : `content`, ou colonnes `grow` (D-530).
                        const resizable = new Set((content || anyGrow ? columns : columns.slice(1)).map((c) => c.id));
                        map.forEach((v, k) => {
                            if (typeof v === "number" && resizable.has(String(k)))
                                next[String(k)] = Math.round(v);
                        });
                        setWidths(next);
                    }, children: _jsx(MaybeVirtual, { virtual: virtual, rowHeight: rowPx + (doubleRows ? 12 : 0), headingHeight: compact ? 28 : rowPx, children: _jsxs(RACTable, { "aria-label": label, "aria-busy": isLoading || undefined, selectionMode: selectionMode, selectionBehavior: "replace", ...(selectedKeys ? { selectedKeys } : {}), onSelectionChange: (keys) => {
                                const set = keys === "all" ? new Set(rows.map((r) => r.id)) : keys;
                                setCheckedCount(set.size);
                                onSelectionChange?.(set);
                            }, ...(sort ? { sortDescriptor: sort } : {}), onSortChange: (d) => {
                                // Tri à trois états : un clic sur la colonne triée en décroissant rend l'ordre d'origine (D-347).
                                const next = allowsUnsort && sort && sort.column === d.column && sort.direction === "descending" ? null : d;
                                setStoredSort(next);
                                onSortChange?.(next);
                            }, ...(groupKeys.length ? { disabledKeys: groupKeys, disabledBehavior: "selection" } : {}), ...(onAction ? { onRowAction: (k) => !String(k).startsWith(GROUP_PREFIX) && onAction(String(k)) } : {}), className: cx(content ? "w-max" : "w-full", "border-separate border-spacing-0 outline-none", multiple && checkedCount > 1 && "socle-has-checked"), children: [_jsxs(TableHeader, { className: "socle-table-head sticky top-0 z-[2] bg-field", children: [multiple && (_jsx(Column, { width: 40, minWidth: 40, className: cx(headH, "border-b border-line px-3 text-start", virtual && "flex items-center bg-field"), children: _jsx(Checkbox, { slot: "selection", "aria-label": m.selectAll, className: checkboxClass, children: ({ isSelected, isIndeterminate }) => _jsx(Box, { isSelected: isSelected, isIndeterminate: isIndeterminate }) }) })), columns.map((col, i) => (_jsx(Column, { id: col.id, isRowHeader: i === 0, allowsSorting: Boolean(col.sortable), ...(i === 0
                                                ? anyGrow || content
                                                    ? { defaultWidth: widths[col.id] ?? col.width ?? FIRST_W, minWidth: 160 }
                                                    : { minWidth: 160 }
                                                : col.grow && !content
                                                    ? { defaultWidth: widths[col.id] ?? "1fr", minWidth: Math.max(NARROW_W, col.width ?? MIN_W) }
                                                    : { defaultWidth: widths[col.id] ?? col.width ?? 140, minWidth: Math.max(NARROW_W, Math.min(MIN_W, col.width ?? MIN_W)), maxWidth: MAX_W }), className: cx("group/col relative cursor-default border-b border-line text-sm font-medium text-fg-2 outline-none data-hovered:text-fg", 
                                            // En-tête virtuel : le <thead> n'a plus de hauteur, chaque colonne porte le fond (D-474).
                                            virtual && "flex items-center bg-field", headH, padX, col.align === "end" ? "text-end" : "text-start", insetFocusRing), children: ({ allowsSorting, sortDirection }) => (_jsxs("span", { className: cx("flex min-w-0 items-center gap-1", col.align === "end" && "justify-end"), children: [_jsx(OverflowTooltip, { text: col.label }), allowsSorting && _jsx("span", { className: "inline-grid w-3 place-items-center", children: sortDirection === "ascending" ? _jsx(ArrowUp, { size: 12 }) : sortDirection === "descending" ? _jsx(ArrowDown, { size: 12 }) : null }), (i > 0 || content || anyGrow) && (_jsx("span", { className: "absolute top-1.5 right-0 bottom-1.5", onDoubleClick: () => {
                                                            const next = { ...widths };
                                                            delete next[col.id];
                                                            setWidths(next);
                                                            setVersion((v) => v + 1);
                                                        }, children: _jsx(ColumnResizer, { "aria-label": m.columnWidth(col.label), className: cx("block h-full w-1.5 cursor-col-resize border-r border-line outline-none data-hovered:border-fg-3 data-resizing:border-accent", focusRing) }) }))] })) }, col.id))), withActions && _jsx(Column, { width: 72, minWidth: 72, "aria-label": m.rowActions, className: cx(headH, "border-b border-line", virtual && "flex items-center bg-field") })] }), _jsx(TableBody, { items: firstLoad ? [] : items, 
                                    // Les cellules se redessinent quand la recherche ou le rendu change, même avec les mêmes lignes (D-087).
                                    dependencies: [terms.join("\u0000"), renderCell, rowActions, cellMenu, cellTone, [...expanded].join("\u0000"), [...loadingKids].join("\u0000"), loadedKids], renderEmptyState: () => firstLoad ? _jsx(Skeleton, { cols: columns.length }) : empty ? _jsx(NoResults, { terms: terms, onClearSearch: onClearSearch }) : null, children: (item) => {
                                        if (isGroup(item))
                                            return _jsx(GroupRow, { item: item, virtual: virtual, colCount: colCount, isCollapsed: collapsed.includes(item.group), onToggle: () => toggleGroup(item.group), countLabel: m.groupCount });
                                        const row = item;
                                        const description = rowDescription?.(row);
                                        const meta = isTree ? tree.get(row.id) : undefined;
                                        return (_jsxs(Row, { id: row.id, ...(meta
                                                ? {
                                                    "data-tree-id": row.id,
                                                    "data-tree-level": String(meta.depth + 1),
                                                    ...(meta.expandable ? { "data-tree-expanded": String(meta.expanded) } : {}),
                                                    ...(meta.loading ? { "aria-busy": true } : {}),
                                                }
                                                : {}), className: cx("group/row cursor-default outline-none", 
                                            // Ligne virtuelle : React Aria place les cases ; la ligne prend leur hauteur pour porter l'anneau de focus.
                                            virtual && "relative h-full", "data-hovered:[&>*]:bg-hover data-selected:[&>*]:bg-row-selected data-selected:data-hovered:[&>*]:bg-row-selected", insetFocusRing), children: [multiple && (_jsx(Cell, { className: cx(rowH, "border-b border-line px-3", virtual && "flex items-center", insetFocusRing), children: _jsx(Checkbox, { slot: "selection", className: cx(checkboxClass, "invisible group-data-hovered/row:visible group-data-focus-visible/row:visible data-selected:visible [.socle-has-checked_&]:visible pointer-coarse:visible"), children: ({ isSelected, isIndeterminate }) => _jsx(Box, { isSelected: isSelected, isIndeterminate: isIndeterminate }) }) })), columns.map((col, i) => {
                                                    const raw = renderCell ? renderCell(row, col.id) : row[col.id];
                                                    const isEmpty = raw === undefined || raw === null || raw === "";
                                                    // Texte coupé : texte complet dans l'info-bulle Socle (Table.spec.md, Contenu).
                                                    const text = isEmpty ? "—" : typeof raw === "string" ? _jsx(OverflowTooltip, { text: raw, textClass: "block min-w-0 truncate", children: highlight(raw, terms) }) : raw;
                                                    // Ligne double : précision sous le nom, dans la colonne principale (D-273).
                                                    const content = i === 0 && rowDescription && !doubleRows ? (_jsxs("span", { className: "flex min-w-0 items-baseline gap-2", children: [_jsx("span", { className: "flex min-w-0 flex-[0_1_auto]", children: text }), description ? _jsx(OverflowTooltip, { text: description, textClass: "block min-w-0 flex-[1_1_0%] truncate text-sm text-fg-3" }) : null] })) : i === 0 && rowDescription ? (_jsxs("span", { className: "flex min-w-0 flex-col leading-tight", children: [_jsx("span", { className: "min-w-0", children: text }), description ? _jsx(OverflowTooltip, { text: description, textClass: "block min-w-0 truncate text-sm text-fg-3" }) : null] })) : (text);
                                                    // Case d'une matrice : toute la case ouvre son menu (D-439) ; une case en écart prend son ton (D-440).
                                                    const menu = i > 0 ? cellMenu?.(row, col.id) : undefined;
                                                    const tone = i > 0 ? cellTone?.(row, col.id) : undefined;
                                                    if (menu || tone)
                                                        return (_jsx(Cell, { className: cx(vCell, "border-b border-line p-0.5 whitespace-nowrap", rowH, i === 0 ? "text-fg" : "text-fg-2", col.align === "end" && "text-end tabular-nums", !menu && insetFocusRing), children: menu ? (_jsx(CellMenu, { menu: menu, align: col.align, tone: tone, children: content })) : (_jsx("span", { className: cx(cellBox, tone && TONE_CELL[tone], col.align === "end" && "justify-end"), children: _jsx("span", { className: "min-w-0 truncate", children: content }) })) }, col.id));
                                                    return (_jsx(Cell, { className: cx(vCell, "truncate border-b border-line whitespace-nowrap", virtual && col.align === "end" && "justify-end", rowH, padX, i === 0 ? "text-fg" : "text-fg-2", isEmpty && "text-fg-3", col.align === "end" && "text-end tabular-nums", 
                                                        // Cellule atteinte aux flèches : anneau Socle, pas celui du navigateur (D-425).
                                                        insetFocusRing), children: i === 0 && meta ? (_jsxs("span", { className: "flex min-w-0 flex-1 items-center gap-1", style: { paddingInlineStart: meta.depth * 16 }, children: [_jsx("span", { "aria-hidden": true, onPointerDown: (e) => e.stopPropagation(), onClick: (e) => {
                                                                        e.stopPropagation();
                                                                        if (meta.expandable)
                                                                            toggleRow(row, !meta.expanded);
                                                                    }, className: "inline-grid size-4 shrink-0 place-items-center text-fg-3", children: meta.loading ? _jsx(Spinner, { size: "sm", decorative: true }) : meta.expandable ? meta.expanded ? _jsx(ChevronDown, { size: 12 }) : _jsx(ChevronRight, { size: 12 }) : null }), rowIcon ? _jsx("span", { className: "inline-grid shrink-0 text-fg-2", children: rowIcon(row) }) : null, _jsx("span", { className: "min-w-0 flex-1", children: content })] })) : i === 0 && rowIcon ? (_jsxs("span", { className: "flex min-w-0 flex-1 items-center gap-2", children: [_jsx("span", { className: "inline-grid shrink-0 text-fg-2", children: rowIcon(row) }), _jsx("span", { className: "min-w-0 flex-1", children: content })] })) : virtual ? (_jsx("span", { className: "block min-w-0 truncate", children: content })) : (content) }, col.id));
                                                }), withActions && (_jsx(Cell, { className: cx(rowH, "border-b border-line pr-2", virtual && "flex items-center justify-end", insetFocusRing), children: _jsx(RowActions, { actions: rowActions(row).slice(0, 2), rowTitle: rowTitle(row) }) }))] }));
                                    } })] }) }) }, version))] }) }));
}
/** Largeur par défaut de la première colonne quand d'autres colonnes grandissent (D-477). */
const FIRST_W = 240;
/** Seuil de virtualisation (D-474) : au-delà, seules les lignes visibles sont rendues. */
const VIRTUAL_FROM = 100;
/** Virtualisation React Aria (D-474) : hauteurs fixes de ligne et d'en-tête, lues sur les jetons de densité. */
function MaybeVirtual({ virtual, rowHeight, headingHeight, children }) {
    if (!virtual)
        return _jsx(_Fragment, { children: children });
    return (_jsx(Virtualizer, { layout: TableLayout, layoutOptions: { rowHeight, headingHeight }, children: children }));
}
/** Lignes de l'app rangées sous leurs lignes de groupe, dans l'ordre de première apparition (D-272). */
function groupRows(rows, groupBy, collapsed) {
    const groups = new Map();
    for (const r of rows) {
        const g = groupBy(r);
        const list = groups.get(g);
        if (list)
            list.push(r);
        else
            groups.set(g, [r]);
    }
    const out = [];
    groups.forEach((list, g) => {
        out.push({ id: GROUP_PREFIX + g, group: g, count: list.length });
        if (!collapsed.includes(g))
            out.push(...list);
    });
    return out;
}
/** Ligne de groupe : chevron, nom en gras, « · n lignes », sans fond ; clic, Entrée ou Espace replient (D-272). */
function GroupRow({ item, virtual, colCount, isCollapsed, onToggle, countLabel }) {
    return (_jsx(Row, { id: item.id, textValue: item.group, onAction: onToggle, "data-group": item.group, "data-collapsed": isCollapsed || undefined, className: cx("group/grow cursor-default outline-none data-hovered:[&>*]:bg-hover", virtual && "relative h-full", insetFocusRing), children: _jsx(Cell, { colSpan: colCount, className: cx("h-(--row-h) border-b border-line bg-field px-2 align-middle", virtual && "flex items-center"), children: _jsxs("span", { className: "flex min-w-0 items-center gap-1.5 text-sm font-medium text-fg-2", children: [_jsx("span", { "aria-hidden": true, className: cx("inline-grid shrink-0 text-fg-3", isCollapsed && "-rotate-90"), children: _jsx(ChevronDown, { size: 14 }) }), _jsx("span", { className: "min-w-0 truncate", children: item.group }), _jsxs("span", { className: "sr-only", children: ["\u00B7 ", countLabel(item.count)] })] }) }) }));
}
/**
 * Actions au survol, au focus et sur la ligne sélectionnée (D-066) ; visibles aussi tant que leur menu est ouvert.
 * Transparentes plutôt que masquées au repos : un bouton masqué perd le focus que les flèches lui donnent (D-462).
 * Leur nom reprend la ligne : « Archiver Rapport trimestriel », « Plus d'actions pour Rapport trimestriel ».
 */
function RowActions({ actions, rowTitle }) {
    const m = useMessages();
    const name = (label) => (!rowTitle ? label : label === m.moreActions ? m.moreActionsFor(rowTitle) : m.rowAction(label, rowTitle));
    return (_jsx("span", { className: cx("pointer-events-none flex justify-end gap-0.5 opacity-0", 
        // `:hover` et `:focus-visible` plutôt que l'état de React Aria : une ligne sans sélection ni action ne les reçoit pas.
        "group-hover/row:pointer-events-auto group-hover/row:opacity-100", "group-data-hovered/row:pointer-events-auto group-data-hovered/row:opacity-100", "group-has-[:focus-visible]/row:pointer-events-auto group-has-[:focus-visible]/row:opacity-100", "group-data-focus-visible/row:pointer-events-auto group-data-focus-visible/row:opacity-100", "group-data-selected/row:pointer-events-auto group-data-selected/row:opacity-100", "group-has-[[aria-haspopup][aria-expanded=true]]/row:pointer-events-auto group-has-[[aria-haspopup][aria-expanded=true]]/row:opacity-100"), children: actions.map((a) => {
            const button = (_jsx(Tooltip, { content: a.label, children: _jsx(Button, { "aria-label": name(a.label), ...(a.menu ? { "data-row-menu": "" } : {}), ...(a.onPress ? { onPress: a.onPress } : {}), className: cx(buttonReset, "inline-grid size-6 place-items-center rounded-sm text-fg-2 data-hovered:bg-selected data-hovered:text-fg [&>svg]:size-3.5", focusRing), children: a.icon }) }));
            return a.menu ? (_jsx(DropdownMenu, { label: a.label, placement: "bottom end", trigger: button, children: a.menu }, a.label)) : (_jsx("span", { children: button }, a.label));
        }) }));
}
/** Boîte d'une case à menu ou teintée : toute la hauteur de la case, trait transparent par défaut. */
const cellBox = "flex h-full min-w-0 items-center rounded-md border border-transparent px-1.5";
/** Ton d'une case en écart, comme l'Usine de OneApp : fond à 10 %, trait à 60 % (avertissement) ou 55 % (danger) (D-440). */
const TONE_CELL = {
    warning: "border-warning/60 bg-warning/10",
    danger: "border-danger/55 bg-danger/10",
};
/**
 * Case qui ouvre son menu (D-439) : la case entière est le bouton, sans fond propre au survol (la ligne se teinte) ;
 * fond `--selected` tant que le menu est ouvert. Le menu s'ouvre sous la case. Entrée ou Espace l'ouvrent : les
 * flèches gardent la navigation du tableau.
 */
function CellMenu({ menu, align, tone, children }) {
    const ref = useRef(null);
    const [isOpen, setOpen] = useState(false);
    return (_jsxs(_Fragment, { children: [_jsx(Button, { ref: ref, "aria-haspopup": "menu", "aria-expanded": isOpen, onPress: () => setOpen(true), className: cx(buttonReset, cellBox, "w-full text-start", 
                // Case teintée : son ton reste, le trait se renforce menu ouvert (D-440). Sinon, fond sélectionné (D-439).
                tone ? TONE_CELL[tone] : "aria-expanded:bg-selected", tone === "warning" && "aria-expanded:border-warning", tone === "danger" && "aria-expanded:border-danger", align === "end" && "justify-end", insetFocusRing), children: _jsx("span", { className: "min-w-0 truncate", children: children }) }), _jsx(DropdownMenu, { label: menu.label, ...(menu.title ? { title: menu.title } : {}), placement: "bottom start", anchor: ref, isOpen: isOpen, onOpenChange: setOpen, children: menu.items })] }));
}
/** 6 lignes squelettes au premier chargement (D-084). */
function Skeleton({ cols }) {
    return (_jsx(SkeletonGroup, { delay: 0, children: Array.from({ length: 6 }, (_, i) => (_jsx("div", { className: "flex h-(--row-h) items-center gap-6 border-b border-line px-2.5", children: Array.from({ length: Math.min(cols, 4) }, (_, j) => (_jsx(Bar, { width: j === 0 ? `${38 + ((i * 7) % 20)}%` : "12%" }, j))) }, i))) }));
}
