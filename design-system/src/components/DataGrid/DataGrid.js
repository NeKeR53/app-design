import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
/*
 * Grille éditable façon tableur. Spec : DataGrid.spec.md. Décisions : D-502 à D-508.
 * Le socle garde la case active, la plage, l'édition, le presse-papiers et l'historique ; l'app garde les données
 * et reçoit chaque geste en un seul lot de changements (`onChange`).
 */
import { useEffect, useRef, useState, } from "react";
import { useMessages, useStoredState } from "../../provider/SocleProvider";
import { cx } from "../../lib/cx";
import { copyText } from "../../lib/clipboard";
import { Check, ChevronDown, ChevronRight } from "../../icons";
import { DropdownMenu, isContextMenuKey } from "../DropdownMenu/DropdownMenu";
import { Spinner } from "../Spinner/Spinner";
import { InGridContext } from "../Badge/Badge";
const PAGE = 10;
const cellKey = (rowId, columnId) => `${rowId}\u0000${columnId}`;
const isEmptyValue = (v) => v === null || v === "";
const colType = (col) => col.type ?? "text";
const TRUE_WORDS = new Set(["vrai", "true", "1", "x", "oui", "yes"]);
const FALSE_WORDS = new Set(["faux", "false", "0", "", "non", "no"]);
/** Texte collé ou saisi vers une valeur ; `undefined` si refusé. */
function parseValue(col, text) {
    const t = text.trim();
    switch (colType(col)) {
        case "number": {
            if (t === "")
                return null;
            const n = Number(t.replace(/[\s  ]/g, "").replace(",", "."));
            return Number.isFinite(n) ? n : undefined;
        }
        case "checkbox": {
            const w = t.toLowerCase();
            return TRUE_WORDS.has(w) ? true : FALSE_WORDS.has(w) ? false : undefined;
        }
        case "select": {
            if (t === "")
                return null;
            const w = t.toLowerCase();
            return col.options?.find((o) => o.id === t || o.label.toLowerCase() === w)?.id;
        }
        default:
            return text;
    }
}
/** TSV du presse-papiers : guillemets à la manière des tableurs, dernière ligne vide ignorée. */
export function parseTsv(text) {
    const rows = [];
    let row = [];
    let field = "";
    let quoted = false;
    for (let i = 0; i < text.length; i++) {
        const ch = text[i];
        if (quoted) {
            if (ch === '"' && text[i + 1] === '"') {
                field += '"';
                i++;
            }
            else if (ch === '"')
                quoted = false;
            else
                field += ch;
        }
        else if (ch === '"' && field === "")
            quoted = true;
        else if (ch === "\t") {
            row.push(field);
            field = "";
        }
        else if (ch === "\n" || ch === "\r") {
            if (ch === "\r" && text[i + 1] === "\n")
                i++;
            row.push(field);
            rows.push(row);
            row = [];
            field = "";
        }
        else
            field += ch;
    }
    if (field !== "" || row.length > 0) {
        row.push(field);
        rows.push(row);
    }
    return rows;
}
const tsvField = (s) => (/[\t\n\r"]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s);
/** Lignes visibles : groupes, puis arbre aplati selon les lignes dépliées. */
function flatten(rows, expanded, loaded, loading, groupBy, collapsedGroups) {
    const out = [];
    const walk = (list, depth) => {
        for (const row of list) {
            const kids = row.children ?? loaded.get(row.id);
            const expandable = Boolean(kids?.length) || (Boolean(row.hasChildren) && !kids);
            const isOpen = expandable && expanded.has(row.id);
            out.push({ kind: "row", row, depth, expandable, expanded: isOpen, loading: loading.has(row.id) });
            if (isOpen && kids)
                walk(kids, depth + 1);
        }
    };
    if (!groupBy) {
        walk(rows, 0);
        return out;
    }
    const groups = new Map();
    for (const r of rows) {
        const g = groupBy(r);
        const list = groups.get(g);
        if (list)
            list.push(r);
        else
            groups.set(g, [r]);
    }
    groups.forEach((list, name) => {
        const collapsed = collapsedGroups.includes(name);
        out.push({ kind: "group", name, count: list.length, collapsed });
        if (!collapsed)
            walk(list, 0);
    });
    return out;
}
const TONE = { warning: "bg-warning/10", danger: "bg-danger/10" };
export function DataGrid({ label, columns, rows, getValue, onChange, isCellReadOnly, validate, renderCell, rangeMenu, expandedIds, defaultExpandedIds, onExpandedChange, loadChildren, density = "default", groupBy, cellTone, storageId, }) {
    const m = useMessages();
    const locale = m.locale;
    const gridRef = useRef(null);
    /* ---------- Lignes visibles ---------- */
    const [innerExpanded, setInnerExpanded] = useState(() => new Set(defaultExpandedIds ?? []));
    const expanded = expandedIds ? new Set(expandedIds) : innerExpanded;
    const [loaded, setLoaded] = useState(() => new Map());
    const [loading, setLoading] = useState(() => new Set());
    const [collapsedGroups, setCollapsedGroups] = useStoredState(`datagrid:${storageId ?? label}:collapsed`, []);
    const items = flatten(rows, expanded, loaded, loading, groupBy, collapsedGroups);
    const isTree = items.some((it) => it.kind === "row" && (it.expandable || it.depth > 0));
    /* ---------- Case active, plage, saisie ---------- */
    const [active, setActive] = useState({ r: 0, c: 0 });
    const [anchor, setAnchor] = useState({ r: 0, c: 0 });
    const [editing, setEditingState] = useState(null);
    const editingRef = useRef(null);
    const setEditing = (e) => {
        editingRef.current = e;
        setEditingState(e);
    };
    const [notice, setNotice] = useState(null);
    const [overlay, setOverlay] = useState(() => new Map());
    const undoStack = useRef([]);
    const redoStack = useRef([]);
    const wantFocus = useRef(false);
    const dragging = useRef(false);
    const [menuPoint, setMenuPoint] = useState(null);
    const editAnchor = useRef(null);
    const lastRow = items.length - 1;
    const lastCol = columns.length - 1;
    const clampPos = (p) => ({ r: Math.max(0, Math.min(lastRow, p.r)), c: Math.max(0, Math.min(lastCol, p.c)) });
    const act = clampPos(active);
    const anc = clampPos(anchor);
    const r0 = Math.min(act.r, anc.r);
    const r1 = Math.max(act.r, anc.r);
    const c0 = Math.min(act.c, anc.c);
    const c1 = Math.max(act.c, anc.c);
    const single = r0 === r1 && c0 === c1;
    // La case active garde le focus du document : flèches, clic, fin de saisie (D-503).
    useEffect(() => {
        if (!wantFocus.current || editing)
            return;
        wantFocus.current = false;
        const el = gridRef.current?.querySelector('[data-active="true"]');
        el?.focus({ preventScroll: true });
        el?.scrollIntoView?.({ block: "nearest", inline: "nearest" });
    });
    useEffect(() => {
        const up = () => {
            dragging.current = false;
        };
        window.addEventListener("mouseup", up);
        return () => window.removeEventListener("mouseup", up);
    }, []);
    /* ---------- Valeurs ---------- */
    const rowAt = (r) => {
        const it = items[r];
        return it?.kind === "row" ? it.row : undefined;
    };
    const valueOf = (row, col) => {
        const k = cellKey(row.id, col.id);
        if (overlay.has(k))
            return overlay.get(k) ?? null;
        const v = getValue ? getValue(row, col.id) : row[col.id];
        return v === undefined ? null : v;
    };
    const readOnly = (row, col) => Boolean(col.readOnly) || Boolean(isCellReadOnly?.(row, col.id));
    const refuse = (row, col, v) => col.required && isEmptyValue(v) ? m.requiredField : validate?.(v, row, col.id);
    const numberFormat = new Intl.NumberFormat(locale);
    const plainNumber = new Intl.NumberFormat(locale, { useGrouping: false, maximumFractionDigits: 20 });
    /** Texte d'une valeur : copie, et brouillon d'une saisie (F2). */
    const asText = (col, v) => {
        if (v === null)
            return "";
        if (typeof v === "boolean")
            return v ? m.gridTrue : m.gridFalse;
        if (typeof v === "number")
            return plainNumber.format(v);
        if (colType(col) === "select")
            return col.options?.find((o) => o.id === v)?.label ?? v;
        return v;
    };
    /* ---------- Lots, historique (D-507) ---------- */
    const commit = (changes, record = true) => {
        const real = changes.filter((ch) => ch.value !== ch.previous);
        if (real.length === 0)
            return;
        if (record) {
            undoStack.current.push(real);
            redoStack.current = [];
        }
        const result = onChange(real);
        if (!result || typeof result.then !== "function")
            return;
        setOverlay((prev) => {
            const next = new Map(prev);
            for (const ch of real)
                next.set(cellKey(ch.rowId, ch.columnId), ch.value);
            return next;
        });
        const settle = () => setOverlay((prev) => {
            const next = new Map(prev);
            for (const ch of real) {
                const k = cellKey(ch.rowId, ch.columnId);
                if (next.get(k) === ch.value)
                    next.delete(k);
            }
            return next;
        });
        result.then(settle, () => {
            settle();
            undoStack.current = undoStack.current.filter((b) => b !== real);
            redoStack.current = redoStack.current.filter((b) => b !== real);
            setNotice(m.gridNotSaved);
        });
    };
    const undo = () => {
        const batch = undoStack.current.pop();
        if (!batch)
            return;
        redoStack.current.push(batch);
        commit(batch.map((ch) => ({ ...ch, value: ch.previous, previous: ch.value })), false);
    };
    const redo = () => {
        const batch = redoStack.current.pop();
        if (!batch)
            return;
        undoStack.current.push(batch);
        commit(batch, false);
    };
    /** Cases de la plage, lignes de groupe exclues. */
    const rangeCells = () => {
        const out = [];
        for (let r = r0; r <= r1; r++) {
            const row = rowAt(r);
            if (!row)
                continue;
            for (let c = c0; c <= c1; c++) {
                const col = columns[c];
                if (col)
                    out.push({ row, col });
            }
        }
        return out;
    };
    const report = (skipped) => setNotice(skipped > 0 ? m.gridSkipped(skipped) : null);
    /* ---------- Gestes ---------- */
    const moveTo = (p, extend = false) => {
        const next = clampPos(p);
        wantFocus.current = true;
        setActive(next);
        if (!extend)
            setAnchor(next);
    };
    const clearRange = () => {
        let skipped = 0;
        const changes = [];
        for (const { row, col } of rangeCells()) {
            const value = colType(col) === "checkbox" ? false : null;
            const previous = valueOf(row, col);
            if (previous === value)
                continue;
            if (readOnly(row, col) || refuse(row, col, value))
                skipped++;
            else
                changes.push({ rowId: row.id, columnId: col.id, value, previous });
        }
        commit(changes);
        report(skipped);
    };
    /** Espace sur une plage : toutes les cases à cocher prennent la même valeur, en un lot (D-505). */
    const toggleRange = () => {
        const cells = rangeCells().filter(({ row, col }) => colType(col) === "checkbox" && !readOnly(row, col));
        if (cells.length === 0)
            return;
        const value = !cells.every(({ row, col }) => valueOf(row, col) === true);
        commit(cells.map(({ row, col }) => ({ rowId: row.id, columnId: col.id, value, previous: valueOf(row, col) })));
    };
    const toggleCell = (row, col) => {
        if (readOnly(row, col))
            return;
        const previous = valueOf(row, col);
        commit([{ rowId: row.id, columnId: col.id, value: previous !== true, previous }]);
    };
    const copyRange = () => Array.from({ length: r1 - r0 + 1 }, (_, i) => rowAt(r0 + i))
        .filter((row) => Boolean(row))
        .map((row) => columns.slice(c0, c1 + 1).map((col) => tsvField(asText(col, valueOf(row, col)))).join("\t"))
        .join("\n");
    /** Collage (D-504) : un seul texte remplit la plage ; sinon le bloc part du coin de la plage. */
    const paste = (text) => {
        const matrix = parseTsv(text);
        if (matrix.length === 0)
            return;
        const fill = matrix.length === 1 && matrix[0]?.length === 1 && !single;
        const height = fill ? r1 - r0 + 1 : matrix.length;
        const width = fill ? c1 - c0 + 1 : Math.max(...matrix.map((l) => l.length));
        let skipped = 0;
        const changes = [];
        for (let i = 0; i < height; i++) {
            for (let j = 0; j < width; j++) {
                const raw = fill ? matrix[0]?.[0] : matrix[i]?.[j];
                if (raw === undefined)
                    continue;
                const row = rowAt(r0 + i);
                const col = columns[c0 + j];
                if (!row || !col || readOnly(row, col)) {
                    skipped++;
                    continue;
                }
                const value = parseValue(col, raw);
                if (value === undefined || refuse(row, col, value)) {
                    skipped++;
                    continue;
                }
                changes.push({ rowId: row.id, columnId: col.id, value, previous: valueOf(row, col) });
            }
        }
        commit(changes);
        report(skipped);
        wantFocus.current = true;
        setAnchor({ r: r0, c: c0 });
        setActive(clampPos({ r: r0 + height - 1, c: c0 + width - 1 }));
    };
    /* ---------- Dépliage (D-506) ---------- */
    const setExpanded = (next) => {
        if (!expandedIds)
            setInnerExpanded(next);
        onExpandedChange?.(next);
    };
    const toggleExpand = (row) => {
        const next = new Set(expanded);
        if (next.has(row.id)) {
            next.delete(row.id);
            setExpanded(next);
            return;
        }
        next.add(row.id);
        setExpanded(next);
        if (row.children || !row.hasChildren || !loadChildren || loaded.has(row.id))
            return;
        setLoading((s) => new Set(s).add(row.id));
        loadChildren(row)
            .then((kids) => setLoaded((map) => new Map(map).set(row.id, kids)))
            .catch(() => {
            const back = new Set(next);
            back.delete(row.id);
            setExpanded(back);
            setNotice(m.loadErrorTitle);
        })
            .finally(() => setLoading((s) => {
            const n = new Set(s);
            n.delete(row.id);
            return n;
        }));
    };
    const toggleGroup = (name) => setCollapsedGroups(collapsedGroups.includes(name) ? collapsedGroups.filter((g) => g !== name) : [...collapsedGroups, name]);
    /* ---------- Saisie (D-503) ---------- */
    const startEdit = (p, draft) => {
        const row = rowAt(p.r);
        const col = columns[p.c];
        if (!row || !col || readOnly(row, col))
            return;
        const type = colType(col);
        if (type === "checkbox")
            return;
        editAnchor.current = gridRef.current?.querySelector(`[data-cell="${p.r}:${p.c}"]`) ?? null;
        setNotice(null);
        setEditing({ r: p.r, c: p.c, draft: type === "select" ? "" : (draft ?? asText(col, valueOf(row, col))) });
    };
    /** Fin de saisie : faux si la valeur est refusée (la case reste en saisie). */
    const commitEdit = (move, refocus = true) => {
        const ed = editingRef.current;
        if (!ed)
            return true;
        const row = rowAt(ed.r);
        const col = columns[ed.c];
        if (!row || !col) {
            setEditing(null);
            return true;
        }
        const value = parseValue(col, ed.draft);
        const error = value === undefined ? m.gridNumberExpected : refuse(row, col, value);
        if (error !== undefined || value === undefined) {
            setEditing({ ...ed, error: error ?? m.gridNumberExpected });
            return false;
        }
        setEditing(null);
        commit([{ rowId: row.id, columnId: col.id, value, previous: valueOf(row, col) }]);
        if (refocus)
            moveTo(move ? { r: ed.r + move.r, c: ed.c + move.c } : { r: ed.r, c: ed.c });
        return true;
    };
    const cancelEdit = () => {
        const ed = editingRef.current;
        setEditing(null);
        if (ed)
            moveTo({ r: ed.r, c: ed.c });
    };
    const chooseOption = (id) => {
        const ed = editingRef.current;
        const row = ed ? rowAt(ed.r) : undefined;
        const col = ed ? columns[ed.c] : undefined;
        if (!ed || !row || !col)
            return;
        const error = refuse(row, col, id);
        setEditing(null);
        if (error)
            setNotice(error);
        else
            commit([{ rowId: row.id, columnId: col.id, value: id, previous: valueOf(row, col) }]);
        moveTo({ r: ed.r, c: ed.c });
    };
    /* ---------- Clavier de la grille (D-503) ---------- */
    const onKeyDown = (e) => {
        if (editingRef.current || items.length === 0)
            return;
        const mod = e.ctrlKey || e.metaKey;
        const item = items[act.r];
        const row = rowAt(act.r);
        const col = columns[act.c];
        const handled = () => {
            e.preventDefault();
            e.stopPropagation();
        };
        if (isContextMenuKey(e)) {
            const rect = gridRef.current?.querySelector('[data-active="true"]')?.getBoundingClientRect();
            if (rect)
                setMenuPoint({ x: rect.left + 8, y: rect.bottom });
            return handled();
        }
        const step = { ArrowUp: { r: -1, c: 0 }, ArrowDown: { r: 1, c: 0 }, ArrowLeft: { r: 0, c: -1 }, ArrowRight: { r: 0, c: 1 } };
        const d = step[e.key];
        if (d) {
            const to = mod ? { r: d.r === 0 ? act.r : d.r < 0 ? 0 : lastRow, c: d.c === 0 ? act.c : d.c < 0 ? 0 : lastCol } : { r: act.r + d.r, c: act.c + d.c };
            moveTo(to, e.shiftKey);
            return handled();
        }
        if (mod && !e.altKey) {
            const k = e.key.toLowerCase();
            if (k === "a") {
                wantFocus.current = true;
                setAnchor({ r: 0, c: 0 });
                setActive({ r: lastRow, c: lastCol });
                return handled();
            }
            if (k === "z" && !e.shiftKey) {
                undo();
                return handled();
            }
            if (k === "y" || (k === "z" && e.shiftKey)) {
                redo();
                return handled();
            }
            if (e.key === "Home" || e.key === "End") {
                moveTo(e.key === "Home" ? { r: 0, c: 0 } : { r: lastRow, c: lastCol }, e.shiftKey);
                return handled();
            }
            return; // Copier, couper, coller : événements du presse-papiers.
        }
        switch (e.key) {
            case "Home":
            case "End":
                moveTo({ r: act.r, c: e.key === "Home" ? 0 : lastCol }, e.shiftKey);
                return handled();
            case "PageUp":
            case "PageDown":
                moveTo({ r: act.r + (e.key === "PageUp" ? -PAGE : PAGE), c: act.c }, e.shiftKey);
                return handled();
            case "Escape":
                if (single)
                    return;
                setAnchor(act);
                return handled();
            case "Delete":
            case "Backspace":
                clearRange();
                return handled();
        }
        if (item?.kind === "group") {
            if (e.key === "Enter" || e.key === " ") {
                toggleGroup(item.name);
                return handled();
            }
            return;
        }
        if (!row || !col)
            return;
        const type = colType(col);
        if (e.key === " " && act.c === 0 && item?.kind === "row" && item.expandable && type !== "checkbox") {
            toggleExpand(row);
            return handled();
        }
        if (type === "checkbox" && (e.key === " " || e.key === "Enter")) {
            if (e.key === " ")
                toggleRange();
            else
                toggleCell(row, col);
            return handled();
        }
        if (e.key === "Enter" || e.key === "F2") {
            startEdit(act);
            return handled();
        }
        if (e.key.length === 1 && !e.altKey && type !== "checkbox") {
            startEdit(act, type === "select" ? undefined : e.key);
            return handled();
        }
    };
    const onCopy = (e) => {
        if (editingRef.current)
            return;
        e.preventDefault();
        e.clipboardData.setData("text/plain", copyRange());
    };
    const onCut = (e) => {
        if (editingRef.current)
            return;
        onCopy(e);
        clearRange();
    };
    const onPaste = (e) => {
        if (editingRef.current)
            return;
        e.preventDefault();
        paste(e.clipboardData.getData("text/plain"));
    };
    /* ---------- Souris ---------- */
    const onCellMouseDown = (e, p) => {
        if (e.button !== 0)
            return;
        if (editingRef.current && (editingRef.current.r !== p.r || editingRef.current.c !== p.c) && !commitEdit()) {
            e.preventDefault();
            return;
        }
        if (editingRef.current)
            return;
        dragging.current = true;
        moveTo(p, e.shiftKey);
    };
    const onCellContextMenu = (e, p) => {
        e.preventDefault();
        if (editingRef.current && !commitEdit())
            return;
        if (p.r < r0 || p.r > r1 || p.c < c0 || p.c > c1)
            moveTo(p);
        setMenuPoint({ x: e.clientX, y: e.clientY });
    };
    /* ---------- Rendu ---------- */
    const compact = density === "compact";
    const edgeShadow = (r, c) => {
        if (r < r0 || r > r1 || c < c0 || c > c1)
            return undefined;
        const s = [];
        if (r === r0)
            s.push("inset 0 2px 0 var(--range-c)");
        if (r === r1)
            s.push("inset 0 -2px 0 var(--range-c)");
        if (c === c0)
            s.push("inset 2px 0 0 var(--range-c)");
        if (c === c1)
            s.push("inset -2px 0 0 var(--range-c)");
        if (!single && r === act.r && c === act.c)
            s.push("inset 0 0 0 1px var(--range-c)");
        return s.length ? { boxShadow: s.join(", ") } : undefined;
    };
    const rangeRows = () => Array.from({ length: r1 - r0 + 1 }, (_, i) => rowAt(r0 + i)).filter((row) => Boolean(row));
    const editingCell = editing ? { row: rowAt(editing.r), col: columns[editing.c] } : null;
    const errorId = `${label.replace(/\s+/g, "-")}-grid-error`;
    return (_jsxs("div", { className: cx("socle-box flex min-h-0 flex-1 flex-col font-sans text-md text-fg", compact && "[--row-h:25px]"), children: [_jsxs(InGridContext.Provider, { value: true, children: [_jsx("div", { className: "relative min-h-0 flex-1 overflow-auto", children: _jsxs("table", { ref: gridRef, role: isTree ? "treegrid" : "grid", "aria-label": label, "aria-multiselectable": "true", "aria-rowcount": items.length + 1, "aria-colcount": columns.length, onKeyDown: onKeyDown, onCopy: onCopy, onCut: onCut, onPaste: onPaste, className: "w-full table-fixed border-separate border-spacing-0 select-none [--range-c:var(--fg-3)] focus-within:[--range-c:var(--accent)]", style: { minWidth: columns.reduce((sum, col, i) => sum + (i === 0 ? (col.width ?? 200) : (col.width ?? 140)), 0) }, children: [_jsx("colgroup", { children: columns.map((col, i) => (_jsx("col", { ...(i > 0 || col.width ? { style: { width: col.width ?? 140 } } : {}) }, col.id))) }), _jsx("thead", { className: "sticky top-0 z-[2] bg-surface", children: _jsx("tr", { role: "row", "aria-rowindex": 1, children: columns.map((col, i) => (_jsx("th", { role: "columnheader", "aria-colindex": i + 1, className: cx("h-(--row-h) truncate border-r border-b border-line px-2 text-sm font-medium whitespace-nowrap text-fg-2", (col.align ?? (colType(col) === "number" ? "end" : "start")) === "end" ? "text-end" : "text-start"), children: col.label }, col.id))) }) }), _jsx("tbody", { children: items.map((item, r) => {
                                        if (item.kind === "group") {
                                            const isActive = r === act.r;
                                            return (_jsx("tr", { role: "row", "aria-rowindex": r + 2, "aria-expanded": !item.collapsed, children: _jsx("td", { role: "gridcell", colSpan: columns.length, "data-cell": `${r}:0`, "data-active": isActive || undefined, tabIndex: isActive ? 0 : -1, onMouseDown: (e) => onCellMouseDown(e, { r, c: act.c }), onClick: () => toggleGroup(item.name), style: isActive ? { boxShadow: "inset 0 0 0 2px var(--range-c)" } : undefined, className: "h-(--row-h) cursor-default border-b border-line px-2 pt-2 pb-1 align-bottom outline-none", children: _jsxs("span", { className: "flex min-w-0 items-center gap-1", children: [_jsx("span", { "aria-hidden": true, className: cx("inline-grid shrink-0 text-fg-3", item.collapsed && "-rotate-90"), children: _jsx(ChevronDown, { size: 12 }) }), _jsx("span", { className: "min-w-0 truncate font-semibold text-fg", children: item.name }), _jsxs("span", { className: "shrink-0 text-fg-3", children: ["\u00B7 ", m.groupCount(item.count)] })] }) }) }, `group:${item.name}`));
                                        }
                                        const { row } = item;
                                        return (_jsx("tr", { role: "row", "aria-rowindex": r + 2, ...(isTree ? { "aria-level": item.depth + 1 } : {}), ...(item.expandable ? { "aria-expanded": item.expanded } : {}), ...(item.loading ? { "aria-busy": true } : {}), children: columns.map((col, c) => {
                                                const value = valueOf(row, col);
                                                const type = colType(col);
                                                const isActive = r === act.r && c === act.c;
                                                const inRange = r >= r0 && r <= r1 && c >= c0 && c <= c1;
                                                const ro = readOnly(row, col);
                                                const isEditing = editing?.r === r && editing.c === c && type !== "select";
                                                const tone = cellTone?.(row, col.id);
                                                const end = (col.align ?? (type === "number" ? "end" : "start")) === "end";
                                                const shown = type === "checkbox" ? (_jsx("span", { role: "checkbox", "aria-checked": value === true, "aria-label": col.label, ...(ro ? { "aria-readonly": true } : {}), onClick: (e) => {
                                                        e.stopPropagation();
                                                        toggleCell(row, col);
                                                    }, className: cx("inline-grid size-4 place-items-center rounded-sm border-[1.5px] align-middle", value === true ? "border-accent bg-accent text-accent-fg" : "border-fg-3 bg-surface", ro && "opacity-50"), children: value === true ? _jsx(Check, { size: 12 }) : null })) : renderCell ? (renderCell(row, col.id, value)) : typeof value === "number" ? (numberFormat.format(value)) : (asText(col, value));
                                                return (_jsx("td", { role: "gridcell", "aria-colindex": c + 1, "aria-selected": inRange, ...(ro ? { "aria-readonly": true } : {}), ...(col.required ? { "aria-required": true } : {}), "data-cell": `${r}:${c}`, "data-active": isActive || undefined, tabIndex: isActive ? 0 : -1, onMouseDown: (e) => onCellMouseDown(e, { r, c }), onMouseEnter: () => dragging.current && moveTo({ r, c }, true), onDoubleClick: () => startEdit({ r, c }), onContextMenu: (e) => onCellContextMenu(e, { r, c }), style: edgeShadow(r, c), className: cx("h-(--row-h) cursor-cell truncate border-r border-b border-line whitespace-nowrap outline-none", isEditing ? "p-0" : "px-2", end && "text-end tabular-nums", type === "checkbox" && "text-center", ro ? "text-fg-2" : "text-fg", inRange && !(isActive && !single) ? "bg-accent/10" : tone ? TONE[tone] : undefined), children: isEditing ? (_jsx("input", { 
                                                        // biome-ignore lint/a11y/noAutofocus: la saisie commence dans la case (D-503).
                                                        autoFocus: true, "aria-label": col.label, "aria-invalid": editing?.error ? true : undefined, ...(editing?.error ? { "aria-describedby": errorId } : {}), inputMode: type === "number" ? "decimal" : undefined, value: editing?.draft ?? "", onChange: (e) => setEditing({ r, c, draft: e.target.value }), 
                                                        // F2 et double-clic : le curseur se place à la fin, comme dans un tableur.
                                                        onFocus: (e) => e.currentTarget.setSelectionRange(e.currentTarget.value.length, e.currentTarget.value.length), onBlur: () => editingRef.current && commitEdit(undefined, false), onKeyDown: (e) => {
                                                            e.stopPropagation();
                                                            if (e.key === "Enter") {
                                                                e.preventDefault();
                                                                commitEdit({ r: e.shiftKey ? -1 : 1, c: 0 });
                                                            }
                                                            else if (e.key === "Tab") {
                                                                e.preventDefault();
                                                                commitEdit({ r: 0, c: e.shiftKey ? -1 : 1 });
                                                            }
                                                            else if (e.key === "Escape") {
                                                                e.preventDefault();
                                                                cancelEdit();
                                                            }
                                                        }, className: cx("h-full w-full bg-surface px-2 font-sans text-md text-fg outline-none", end && "text-end") })) : c === 0 && isTree ? (_jsxs("span", { className: "flex min-w-0 items-center gap-1", style: { paddingInlineStart: item.depth * 16 }, children: [_jsx("span", { "aria-hidden": true, onMouseDown: (e) => e.stopPropagation(), onClick: () => item.expandable && toggleExpand(row), className: "inline-grid size-4 shrink-0 place-items-center text-fg-3", children: item.loading ? _jsx(Spinner, { size: "sm", decorative: true }) : item.expandable ? item.expanded ? _jsx(ChevronDown, { size: 12 }) : _jsx(ChevronRight, { size: 12 }) : null }), _jsx("span", { className: "min-w-0 truncate", children: shown })] })) : (shown) }, col.id));
                                            }) }, row.id));
                                    }) })] }) }), editing?.error ? (_jsx("p", { id: errorId, role: "alert", className: "m-0 px-2 py-1 text-sm text-danger", children: editing.error })) : null, _jsx("p", { role: "status", className: cx("m-0 px-2 text-sm text-fg-2", notice ? "py-1" : "sr-only"), children: notice ?? (loading.size > 0 ? m.gridLoadingChildren : "") })] }), editingCell?.col && colType(editingCell.col) === "select" && editingCell.row ? (_jsx(SelectMenu, { anchor: editAnchor, col: editingCell.col, value: valueOf(editingCell.row, editingCell.col), onChoose: chooseOption, onClose: cancelEdit })) : null, _jsxs(DropdownMenu, { label: label, anchor: menuPoint ?? { x: 0, y: 0 }, isOpen: menuPoint !== null, onOpenChange: (open) => {
                    if (open)
                        return;
                    setMenuPoint(null);
                    wantFocus.current = true;
                    setActive({ ...act });
                }, children: [_jsx(DropdownMenu.Item, { label: m.gridCopy, shortcut: "Mod+C", onAction: () => void copyText(copyRange()) }), _jsx(DropdownMenu.Item, { label: m.gridCut, shortcut: "Mod+X", onAction: () => void copyText(copyRange()).then(clearRange, () => setNotice(m.copyFailed)) }), _jsx(DropdownMenu.Item, { label: m.gridPaste, shortcut: "Mod+V", onAction: () => {
                            const read = navigator.clipboard?.readText?.();
                            if (!read)
                                setNotice(m.gridPasteKeyboard);
                            else
                                read.then(paste, () => setNotice(m.gridPasteKeyboard));
                        } }), _jsx(DropdownMenu.Item, { label: m.gridClear, shortcut: "Delete", onAction: clearRange }), rangeMenu ? (_jsxs(_Fragment, { children: [_jsx(DropdownMenu.Separator, {}), rangeMenu({ rows: rangeRows(), columnIds: columns.slice(c0, c1 + 1).map((col) => col.id) })] })) : null] })] }));
}
/** Choix d'une case `select` : menu à coche simple sous la case (D-503). */
function SelectMenu({ anchor, col, value, onChoose, onClose, }) {
    return (_jsx(DropdownMenu, { label: col.label, anchor: anchor, isOpen: true, onOpenChange: (open) => !open && onClose(), children: _jsx(DropdownMenu.Section, { selectionMode: "single", selectedKeys: value === null ? [] : [String(value)], onSelectionChange: (keys) => {
                // Le choix déjà coché, choisi de nouveau, ne vide pas la case.
                const first = [...keys][0];
                if (first === undefined)
                    onClose();
                else
                    onChoose(String(first));
            }, children: (col.options ?? []).map((o) => (_jsx(DropdownMenu.Item, { id: o.id, label: o.label }, o.id))) }) }));
}
