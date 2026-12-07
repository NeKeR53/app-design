import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
/*
 * Gabarit de liste. Spec : ListPage.spec.md. Décisions : D-173 à D-178, D-414 à D-416.
 * L'app décrit sa page par des données ; le gabarit dessine les zones et tous les états.
 */
import { Fragment, useEffect, useMemo, useRef, useState } from "react";
import { Button } from "../../components/Button/Button";
import { EmptyState } from "../../components/EmptyState/EmptyState";
import { FormattedValue, isEmptyValue, isRichValue, useFormatValue, valueLayout, valueSortKey } from "../../components/FormattedValue/FormattedValue";
import { Link } from "../../components/Link/Link";
import { Pagination } from "../../components/Pagination/Pagination";
import { List } from "../../components/List/List";
import { DropdownMenu } from "../../components/DropdownMenu/DropdownMenu";
import { SearchInput } from "../../components/SearchInput/SearchInput";
import { Select } from "../../components/Select/Select";
import { Table } from "../../components/Table/Table";
import { MoreHorizontal } from "../../icons";
import { norm } from "../../lib/results";
import { ActionBar, arrangeActions, useActionRunner } from "../../patterns/ActionBar/ActionBar";
import { useMessages, useStoredState } from "../../provider/SocleProvider";
import { cx } from "../../lib/cx";
import { DropOverlay, useFileDrop } from "../../lib/fileDrop";
import { TileGrid, TilePreview } from "./TileGrid";
export function ListPage({ title, description, actions = [], rows, columns, layout = "table", item, thumbnail, search = true, filters = [], rowActions, selectionMode = "single", selectedId, onSelect, advanceOnRemove = false, selectionActions, allowSelectAll = false, allowColumnChoice = false, allowsUnsort = false, onOpen, pagination, itemName, summary, empty, isForbidden = false, forbidden, onRequestAccess, isLoading = false, hasError = false, updatedAt, onRetry, remote = false, total: totalProp, onStateChange, storageId, onActionError, onActionDone, onDropFiles, isDraggingFiles, dropLabel, }) {
    const m = useMessages();
    const fmt = useFormatValue();
    const key = `listpage:${storageId ?? title}`;
    const { dropProps, showDrop } = useFileDrop({ onDropFiles, isDraggingFiles });
    const mode = pagination?.mode ?? "more";
    // Lignes par page au choix (mode `pages`), mémorisées par page (D-177).
    const sizes = mode === "pages" && pagination?.pageSizes ? (pagination.pageSizes === true ? [25, 50, 100] : [...pagination.pageSizes]) : null;
    const [storedSize, setStoredSize] = useStoredState(`${key}:pageSize`, null);
    const baseSize = pagination?.pageSize ?? 50;
    const pageSize = Math.max(1, sizes ? (storedSize && sizes.includes(storedSize) ? storedSize : sizes.includes(baseSize) ? baseSize : (sizes[0] ?? baseSize)) : baseSize);
    const nf = useMemo(() => new Intl.NumberFormat(m.locale), [m.locale]);
    // Colonnes masquées par l'utilisateur, mémorisées par page (D-007).
    const [hiddenCols, setHiddenCols] = useStoredState(`${key}:hidden`, []);
    // Filtres et tri mémorisés, recherche oubliée (D-177).
    const [storedFilters, setStoredFilters] = useStoredState(`${key}:filters`, {});
    const [sort, setSort] = useStoredState(`${key}:sort`, null);
    const [query, setQuery] = useState("");
    const [searchVersion, setSearchVersion] = useState(0);
    const [page, setPage] = useState(1);
    const [checked, setChecked] = useState(new Set());
    // « Sélectionner les N éléments » : tous les éléments qui correspondent, chargés ou non.
    const [allSelected, setAllSelected] = useState(false);
    const known = new Set(filters.map((f) => f.id));
    const activeFilters = Object.fromEntries(Object.entries(storedFilters).filter(([id, v]) => v && known.has(id)));
    const criteria = query !== "" || Object.keys(activeFilters).length > 0;
    const read = (row, column) => (column.value ? column.value(row) : row[column.id]);
    const byId = new Map(columns.map((c) => [c.id, c]));
    // État signalé à l'app à chaque changement (mode `remote` surtout).
    const state = JSON.stringify({ query, filters: activeFilters, sort, page, ...(sizes ? { pageSize } : {}), ...(remote && allSelected ? { selection: "all" } : {}) });
    // Une recherche ou un filtre change ce que « tous » désigne : la sélection « tout » s'efface.
    const criteriaKey = JSON.stringify({ query, filters: activeFilters });
    useEffect(() => {
        setAllSelected(false);
    }, [criteriaKey]);
    const reported = useRef(state);
    const report = useRef(onStateChange);
    report.current = onStateChange;
    useEffect(() => {
        if (reported.current === state)
            return;
        reported.current = state;
        report.current?.(JSON.parse(state));
    }, [state]);
    const setFilter = (id, value) => {
        setStoredFilters({ ...activeFilters, [id]: value ?? "" });
        setPage(1);
    };
    const clearCriteria = () => {
        setQuery("");
        setSearchVersion((v) => v + 1);
        setStoredFilters({});
        setPage(1);
    };
    // Recherche, filtres et tri locaux (D-174), sauf en mode `remote`.
    const matching = useMemo(() => {
        const all = rows ?? [];
        if (remote)
            return [...all];
        const words = norm(query).split(/\s+/).filter(Boolean);
        const textOf = (row) => typeof search === "object" && search.text ? search.text(row) : columns.map((c) => fmt(read(row, c), c)).join(" ");
        const result = all.filter((row) => {
            for (const f of filters) {
                const wanted = activeFilters[f.id];
                if (!wanted)
                    continue;
                const v = f.value ? f.value(row) : row[f.id];
                const ok = Array.isArray(v) ? v.includes(wanted) : String(v ?? "") === wanted;
                if (!ok)
                    return false;
            }
            if (!words.length)
                return true;
            const text = norm(textOf(row));
            return words.every((w) => text.includes(w));
        });
        const col = sort ? byId.get(sort.column) : undefined;
        if (!col || !sort)
            return result;
        const dir = sort.direction === "descending" ? -1 : 1;
        const collator = new Intl.Collator(m.locale, { numeric: true, sensitivity: "base" });
        return result
            .map((row) => {
            const v = read(row, col);
            return { row, empty: isEmptyValue(v), k: valueSortKey(v, col), t: fmt(v, col) };
        })
            .sort((a, b) => {
            // Valeur vide toujours en dernier (D-172).
            if (a.empty !== b.empty)
                return a.empty ? 1 : -1;
            const c = a.k !== null && b.k !== null ? a.k - b.k : collator.compare(a.t, b.t);
            return c * dir;
        })
            .map((x) => x.row);
    }, [rows, remote, query, criteriaKey, sort, columns, filters, search, fmt, m.locale]);
    const total = remote ? (totalProp ?? matching.length) : matching.length;
    const pages = Math.max(1, Math.ceil(total / pageSize));
    const current = Math.min(page, pages);
    const shown = remote ? matching : mode === "pages" ? matching.slice((current - 1) * pageSize, current * pageSize) : matching.slice(0, current * pageSize);
    // File de tri (D-415) : la ligne sélectionnée quitte `rows` ; la sélection passe à celle qui la suivait à l'écran.
    // L'ordre lu est celui du rendu précédent (tri, filtres, page), gardé tant que des lignes sont là.
    const shownKey = rows === undefined ? null : shown.map((r) => r.id).join("\u0000");
    const lastShown = useRef([]);
    const selectRef = useRef(onSelect);
    selectRef.current = onSelect;
    useEffect(() => {
        if (!advanceOnRemove || selectionMode !== "single" || !selectedId || rows === undefined)
            return;
        if (rows.some((r) => r.id === selectedId))
            return;
        const previous = lastShown.current;
        const at = previous.indexOf(selectedId);
        if (at < 0)
            return;
        const visible = new Map(shown.map((r) => [r.id, r]));
        const next = previous.slice(at + 1).find((id) => visible.has(id)) ?? previous.slice(0, at).reverse().find((id) => visible.has(id));
        selectRef.current?.(next ? (visible.get(next) ?? null) : null);
        // Seul un changement des lignes compte : une recherche ou un tri ne déplace pas la sélection.
    }, [rows]);
    useEffect(() => {
        if (shownKey !== null)
            lastShown.current = shownKey ? shownKey.split("\u0000") : [];
    }, [shownKey]);
    // Les cases cochées restent dans les lignes qui correspondent : une recherche, un filtre ou un
    // rechargement décoche les lignes masquées. Le compte de la barre de sélection est donc toujours
    // celui des lignes que l'action groupée touchera (D-178).
    useEffect(() => {
        const visible = new Set(matching.map((r) => r.id));
        setChecked((prev) => {
            const kept = [...prev].filter((id) => visible.has(id));
            return kept.length === prev.size ? prev : new Set(kept);
        });
    }, [matching]);
    // Pied « pages » : une nouvelle page s'affiche depuis son début. `Pagination` garde le focus (D-359).
    const listRef = useRef(null);
    useEffect(() => {
        listRef.current?.querySelectorAll("*").forEach((el) => {
            if (el.scrollTop > 0)
                el.scrollTop = 0;
        });
    }, [current]);
    const firstLoad = rows === undefined;
    const isEmpty = !firstLoad && !hasError && (rows.length === 0 && (!remote || !criteria));
    const terms = [...query.split(/\s+/).filter(Boolean), ...filters.flatMap((f) => f.options.filter((o) => o.id === activeFilters[f.id]).map((o) => o.label))];
    const { run } = useActionRunner({ onError: onActionError, onDone: onActionDone });
    const toRowActions = (row) => {
        if (!rowActions)
            return [];
        const { icons, menu, danger } = arrangeActions(rowActions(row), "row");
        const out = icons.map((a) => ({ icon: a.icon, label: a.label, onPress: () => void run(a) }));
        if (menu.length + danger.length > 0) {
            const entry = (a) => (_jsx(DropdownMenu.Item, { id: a.id, label: a.label, onAction: () => void run(a), ...(a.icon ? { icon: a.icon } : {}), ...(a.shortcut ? { shortcut: a.shortcut } : {}), ...(a.danger ? { danger: true } : {}), ...(a.isDisabled ? { isDisabled: true } : {}) }, a.id));
            out.push({
                icon: _jsx(MoreHorizontal, {}),
                label: m.moreActions,
                menu: (_jsxs(Fragment, { children: [menu.map(entry), menu.length > 0 && danger.length > 0 && _jsx(DropdownMenu.Separator, {}), danger.map(entry)] })),
            });
        }
        return out;
    };
    const rowById = new Map((rows ?? []).map((r) => [r.id, r]));
    const multiple = selectionMode === "multiple";
    const selectionProps = {
        selectionMode,
        selectedKeys: multiple ? (allSelected ? shown.map((r) => r.id) : [...checked]) : selectedId ? [selectedId] : [],
        onSelectionChange: (keys) => {
            const ids = [...keys].map(String);
            if (multiple) {
                setChecked(new Set(ids));
                setAllSelected(false);
            }
            onSelect?.(ids.length === 1 ? (rowById.get(ids[0]) ?? null) : null);
        },
        ...(onOpen ? { onAction: (id) => { const r = rowById.get(id); if (r)
                onOpen(r); } } : {}),
        isLoading: firstLoad || isLoading,
        hasError,
        ...(onRetry ? { onRetry } : {}),
        ...(updatedAt !== undefined ? { updatedAt } : {}),
        searchTerms: criteria ? terms : [],
        onClearSearch: clearCriteria,
    };
    const cellText = (row, column) => {
        const v = read(row, column);
        if (isEmptyValue(v))
            return null;
        return isRichValue(column.type) ? _jsx(FormattedValue, { value: v, ...column }) : fmt(v, column);
    };
    let list;
    if (layout === "list" || layout === "grid") {
        const pick = (row, id) => {
            const c = id ? byId.get(id) : undefined;
            if (!c)
                return undefined;
            const v = read(row, c);
            return isEmptyValue(v) ? undefined : fmt(v, c);
        };
        const titleId = item?.title ?? columns[0]?.id;
        const items = shown.map((row) => {
            const statusCol = item?.status ? byId.get(item.status) : undefined;
            const sv = statusCol ? read(row, statusCol) : undefined;
            const subtitle = pick(row, item?.subtitle);
            const meta = pick(row, item?.meta);
            const thumb = thumbnail?.(row);
            return {
                id: row.id,
                title: pick(row, titleId) ?? row.id,
                ...(subtitle ? { subtitle } : {}),
                ...(meta ? { meta } : {}),
                ...(statusCol && !isEmptyValue(sv) ? { status: { label: fmt(sv, statusCol), tone: statusCol.statuses?.[String(sv)]?.tone ?? "neutral" } } : {}),
                ...(thumb ? { thumbnail: thumb } : {}),
            };
        });
        const actionsOf = rowActions ? { itemActions: (it) => toRowActions(rowById.get(it.id)) } : {};
        if (layout === "grid") {
            list = _jsx(TileGrid, { label: title, items: items, ...selectionProps, ...actionsOf });
        }
        else {
            const listItems = items.map(({ thumbnail: thumb, ...rest }) => (thumbnail ? { ...rest, visual: _jsx(TilePreview, { thumbnail: thumb, size: "row" }) } : rest));
            list = _jsx(List, { label: title, items: listItems, ...(thumbnail ? { leading: "thumbnail" } : {}), ...selectionProps, ...actionsOf });
        }
    }
    else {
        const tableColumns = columns.map((c, i) => {
            const l = valueLayout(c.type);
            return { id: c.id, label: c.label, align: l.align, sortable: c.sortable ?? true, ...(i > 0 && l.width ? { width: l.width } : {}), ...(c.required ? { required: true } : {}) };
        });
        // Tri : `null` (trois états, `allowsUnsort`) rend l'ordre d'origine.
        const onSort = (d) => {
            setSort(d ? { column: String(d.column), direction: d.direction } : null);
            setPage(1);
        };
        list = (_jsx(Table, { label: title, storageId: key, columns: tableColumns, rows: shown, renderCell: (row, id) => cellText(row, byId.get(id)), ...selectionProps, ...(sort ? { sortDescriptor: sort } : {}), ...(allowsUnsort ? { allowsUnsort: true, onSortChange: onSort } : { onSortChange: onSort }), ...(allowColumnChoice ? { hiddenColumns: hiddenCols } : {}), ...(rowActions ? { rowActions: toRowActions } : {}) }));
    }
    const searchLabel = typeof search === "object" && search.label ? search.label : title.toLocaleLowerCase(m.locale);
    const checkedRows = allSelected ? matching : [...checked].map((id) => rowById.get(id)).filter((r) => Boolean(r));
    const clearChecked = () => {
        setChecked(new Set());
        setAllSelected(false);
    };
    // Toute la page cochée et d'autres éléments ailleurs : « Sélectionner les N éléments » (D-345).
    const canSelectAll = allowSelectAll && multiple && !allSelected && shown.length > 0 && total > shown.length && shown.every((r) => checked.has(r.id));
    const countText = allSelected ? m.allSelectedCount(nf.format(total)) : m.selectedCount(nf.format(checkedRows.length));
    // Menu « Colonnes » : une case par colonne ; la première et les `required` restent cochées (D-346).
    const columnsMenu = allowColumnChoice && layout === "table" ? (_jsx("span", { className: "ml-auto", children: _jsx(DropdownMenu, { label: m.columns, placement: "bottom end", trigger: _jsx(Button, { variant: "subtle", size: "sm", children: m.columns }), children: _jsx(DropdownMenu.Section, { selectionMode: "multiple", selectedKeys: columns.filter((c, i) => i === 0 || c.required || !hiddenCols.includes(c.id)).map((c) => c.id), onSelectionChange: (keys) => setHiddenCols(columns.filter((c, i) => i > 0 && !c.required && !keys.has(c.id)).map((c) => c.id)), children: columns.map((c, i) => (_jsx(DropdownMenu.Item, { id: c.id, label: c.label, ...(i === 0 || c.required ? { isDisabled: true } : {}) }, c.id))) }) }) })) : null;
    const toolbar = multiple && checkedRows.length > 0 ? (_jsxs("div", { role: "toolbar", "aria-label": countText, className: "flex min-h-(--row-h) flex-wrap items-center gap-2 rounded-md bg-field pr-0.5 pl-(--pad)", children: [_jsx("span", { className: "text-sm font-medium text-fg", "aria-live": "polite", children: countText }), canSelectAll && (_jsx("span", { className: "text-sm", children: _jsx(Link, { onPress: () => setAllSelected(true), children: m.selectAllMatching(nf.format(total)) }) })), _jsx(Button, { variant: "subtle", size: "sm", onPress: clearChecked, children: allSelected ? m.clearAllSelection : m.clearSelection }), _jsx("span", { className: "ml-auto", children: _jsx(ActionBar, { zone: "toolbar", actions: selectionActions ? selectionActions(checkedRows, allSelected ? "all" : "rows") : [], ...(onActionError ? { onError: onActionError } : {}), onDone: (a) => {
                        clearChecked();
                        onActionDone?.(a);
                    } }) })] })) : search || filters.length || columnsMenu ? (_jsxs("div", { className: "flex flex-wrap items-center gap-2", children: [search && (_jsx(SearchInput, { label: searchLabel, onChange: (c) => {
                    setQuery(c.text);
                    setPage(1);
                } }, searchVersion)), filters.slice(0, 3).map((f) => (_jsx(Select, { label: f.label, hideLabel: true, width: "sm", options: [{ id: "", label: f.allLabel }, ...f.options.map((o) => ({ id: o.id, label: o.label }))], value: activeFilters[f.id] ?? "", onChange: (v) => setFilter(f.id, v) }, f.id))), columnsMenu] })) : null;
    let footer = null;
    if (!firstLoad && shown.length > 0) {
        // Tout est affiché : seulement le compteur (D-175).
        const fits = mode === "pages" ? total <= pageSize : shown.length >= total;
        // Choix des lignes par page (D-348) : utile dès que la liste dépasse la plus petite taille.
        const sizeChoice = sizes && total > Math.min(...sizes) ? (_jsxs("span", { className: "ml-auto flex items-center gap-2", children: [_jsx("span", { "aria-hidden": true, children: m.rowsPerPage }), _jsx(Select, { label: m.rowsPerPage, hideLabel: true, width: "xs", options: sizes.map((n) => ({ id: String(n), label: nf.format(n) })), value: String(pageSize), onChange: (v) => {
                        if (!v)
                            return;
                        setStoredSize(Number(v));
                        setPage(1);
                    } })] })) : null;
        footer = (_jsxs("div", { className: "flex min-h-(--bar-h) flex-wrap items-center gap-x-3 gap-y-1 border-t border-line px-(--pad) py-1 text-sm text-fg-3 tabular-nums", children: [_jsx("span", { "aria-live": "polite", className: "min-w-0", children: [
                        fits
                            ? itemName
                                ? `${nf.format(total)} ${new Intl.PluralRules(m.locale).select(total) === "one" ? itemName.one : itemName.other}`
                                : m.itemCount(nf.format(total))
                            : mode === "pages"
                                ? m.rangeOf(nf.format((current - 1) * pageSize + 1), nf.format((current - 1) * pageSize + shown.length), nf.format(total))
                                : m.shownOf(nf.format(shown.length), nf.format(total)),
                        // Résumé de l'app (D-455) : des phrases jointes par « · » ; le pied passe à la ligne entre deux phrases, jamais au milieu.
                        ...(summary ?? []).filter((part) => typeof part === "string" && part.trim() !== ""),
                    ].map((part, i, all) => (_jsxs(Fragment, { children: [i > 0 && " ", _jsx("span", { className: "whitespace-nowrap", children: i < all.length - 1 ? `${part} ·` : part })] }, i))) }), !fits && mode === "more" && shown.length < total && (_jsx(Button, { size: "sm", onPress: () => setPage(current + 1), isPending: remote && isLoading, children: m.showMore })), sizeChoice, !fits && mode === "pages" && (_jsx("div", { className: cx("flex", !sizeChoice && "ml-auto"), children: _jsx(Pagination, { page: current, pageCount: pages, onPageChange: setPage }) }))] }));
    }
    return (_jsxs("div", { className: "socle-box relative flex h-full min-h-0 flex-col font-sans text-md text-fg", "data-dragging": showDrop || undefined, ...dropProps, children: [_jsxs("header", { className: "flex flex-wrap items-start gap-3 px-(--pad) pt-(--pad) pb-2", children: [_jsxs("div", { className: "min-w-0 flex-1", children: [_jsx("h1", { className: "m-0 text-lg font-heading", children: title }), description && _jsx("p", { className: "m-0 mt-0.5 text-sm text-fg-2", children: description })] }), actions.length > 0 && !isForbidden && (_jsx(ActionBar, { zone: "header", actions: isEmpty ? actions.map((a) => (a.primary ? { ...a, isHidden: true } : a)) : actions, subject: title, ...(onActionError ? { onError: onActionError } : {}), ...(onActionDone ? { onDone: onActionDone } : {}) }))] }), isForbidden ? (_jsx(EmptyState, { variant: "forbidden", title: forbidden?.title ?? m.forbiddenList, description: forbidden?.description ?? m.forbiddenText, ...(onRequestAccess ? { action: _jsx(Button, { variant: "primary", onPress: onRequestAccess, children: m.requestAccess }) } : {}) })) : isEmpty ? (_jsx(EmptyState, { title: empty.title, ...(empty.description ? { description: empty.description } : {}), ...(empty.icon ? { icon: empty.icon } : {}), action: _jsx(ActionBar, { zone: "empty", actions: actions, ...(onActionError ? { onError: onActionError } : {}), ...(onActionDone ? { onDone: onActionDone } : {}) }) })) : (_jsxs(_Fragment, { children: [!firstLoad && toolbar && _jsx("div", { className: "px-(--pad) py-2", children: toolbar }), _jsx("div", { ref: listRef, className: "flex min-h-0 flex-1 flex-col px-[calc(var(--pad)-6px)]", children: list }), footer] })), showDrop && _jsx(DropOverlay, { marker: "data-list-page-drop", label: dropLabel ?? m.listPageDropHere })] }));
}
