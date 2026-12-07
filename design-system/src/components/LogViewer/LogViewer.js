import { jsx as _jsx, Fragment as _Fragment, jsxs as _jsxs } from "react/jsx-runtime";
/*
 * Journal en lignes, virtualisé. Spec : LogViewer.spec.md. Décisions : D-281, D-285 à D-289.
 * Repris d'Alfred (src/ui/components/LogViewer.tsx), avec les composants de Socle et sans le canal propre à son SDK.
 */
import { useCallback, useEffect, useId, useImperativeHandle, useLayoutEffect, useMemo, useRef, useState, } from "react";
import { parseAnsi } from "../../lib/ansi";
import { copyText } from "../../lib/clipboard";
import { cx, nativeInsetFocusRing } from "../../lib/cx";
import { Toolbar } from "react-aria-components/Toolbar";
import { ArrowDownToLine, Check, ChevronDown, ChevronUp, Clock, Copy, ListX, WrapText } from "../../icons";
import { useMessages } from "../../provider/SocleProvider";
import { ActionBar } from "../../patterns/ActionBar/ActionBar";
import { Button } from "../Button/Button";
import { EmptyState } from "../EmptyState/EmptyState";
import { IconButton } from "../IconButton/IconButton";
import { List } from "../List/List";
import { DropdownMenu } from "../DropdownMenu/DropdownMenu";
import { SearchInput } from "../SearchInput/SearchInput";
import { Badge } from "../Badge/Badge";
import { detectLevel, findLines, LineStore } from "./logLines";
const ERROR_LIST_LIMIT = 200;
const OVERSCAN = 24;
const DEFAULT_ROW = 18;
/** Hauteur supposée tant que la zone n'est pas mesurée. */
const DEFAULT_VIEWPORT = 480;
/** Au-delà, la ligne est coupée à l'affichage ; la recherche et la copie gardent tout. */
const DISPLAY_LIMIT = 10_000;
/** Couleurs ANSI en tokens (D-281) : jamais de couleur en dur. */
const FG = [
    "text-(--ansi-0)", "text-(--ansi-1)", "text-(--ansi-2)", "text-(--ansi-3)", "text-(--ansi-4)", "text-(--ansi-5)", "text-(--ansi-6)", "text-(--ansi-7)",
    "text-(--ansi-8)", "text-(--ansi-9)", "text-(--ansi-10)", "text-(--ansi-11)", "text-(--ansi-12)", "text-(--ansi-13)", "text-(--ansi-14)", "text-(--ansi-15)",
];
const BG = [
    "bg-(--ansi-0)", "bg-(--ansi-1)", "bg-(--ansi-2)", "bg-(--ansi-3)", "bg-(--ansi-4)", "bg-(--ansi-5)", "bg-(--ansi-6)", "bg-(--ansi-7)",
    "bg-(--ansi-8)", "bg-(--ansi-9)", "bg-(--ansi-10)", "bg-(--ansi-11)", "bg-(--ansi-12)", "bg-(--ansi-13)", "bg-(--ansi-14)", "bg-(--ansi-15)",
];
/** Gauche et droite dans un champ texte de la barre : le curseur bouge, la Toolbar ne prend pas la main. */
function keepArrowsInTextField(event) {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight")
        return;
    const target = event.target;
    const text = target.isContentEditable ||
        target.tagName === "TEXTAREA" ||
        (target instanceof HTMLInputElement && !["button", "checkbox", "radio", "range", "color", "file", "submit", "reset", "image"].includes(target.type));
    if (text)
        event.stopPropagation();
}
function pad(value, size = 2) {
    return String(value).padStart(size, "0");
}
/** HH:MM:SS.mmm, à l'heure locale. */
function formatTime(time) {
    const d = new Date(time);
    return `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}.${pad(d.getMilliseconds(), 3)}`;
}
function styleClass(style) {
    let fg = style.fg;
    let bg = style.bg;
    if (style.inverse) {
        [fg, bg] = [bg ?? 15, fg ?? 0];
    }
    return (cx(fg !== undefined && FG[style.bold && fg < 8 ? fg + 8 : fg], bg !== undefined && BG[bg], bg !== undefined && fg === undefined && "text-surface", style.bold && "font-bold", style.dim && "opacity-70", style.italic && "italic", style.underline && "underline", style.strike && "line-through") || undefined);
}
/** Morceaux stylés d'une ligne, les occurrences de la recherche entourées de `<mark>`. */
function renderSegments(segments, query) {
    const plain = segments.map((segment) => segment.text).join("");
    const ranges = [];
    if (query) {
        const haystack = plain.toLocaleLowerCase();
        let from = haystack.indexOf(query);
        while (from >= 0) {
            ranges.push([from, from + query.length]);
            from = haystack.indexOf(query, from + query.length);
        }
    }
    const nodes = [];
    let offset = 0;
    let range = 0;
    for (const segment of segments) {
        const className = styleClass(segment.format);
        const end = offset + segment.text.length;
        if (!ranges.length) {
            nodes.push(className ? _jsx("span", { className: className, children: segment.text }, offset) : segment.text);
            offset = end;
            continue;
        }
        let cursor = offset;
        const parts = [];
        while (cursor < end) {
            while (range < ranges.length && ranges[range][1] <= cursor)
                range += 1;
            const current = ranges[range];
            if (current && current[0] <= cursor) {
                const stop = Math.min(end, current[1]);
                parts.push(_jsx("mark", { className: "rounded-[2px] bg-[color-mix(in_srgb,var(--warning)_35%,transparent)] text-inherit", children: segment.text.slice(cursor - offset, stop - offset) }, cursor));
                cursor = stop;
            }
            else {
                const stop = Math.min(end, current ? current[0] : end);
                parts.push(segment.text.slice(cursor - offset, stop - offset));
                cursor = stop;
            }
        }
        nodes.push(_jsx("span", { className: className, children: parts }, offset));
        offset = end;
    }
    return nodes;
}
function LineText({ raw, query, cut }) {
    const long = raw.length > DISPLAY_LIMIT;
    const segments = useMemo(() => parseAnsi(long ? raw.slice(0, DISPLAY_LIMIT) : raw), [raw, long]);
    return (_jsxs(_Fragment, { children: [renderSegments(segments, query), long ? _jsx("span", { className: "text-fg-3 italic", children: cut }) : null] }));
}
/** Position d'une valeur dans un tableau trié, -1 si absente. */
function positionOf(sorted, value) {
    let low = 0;
    let high = sorted.length - 1;
    while (low <= high) {
        const middle = (low + high) >> 1;
        const at = sorted[middle];
        if (at === value)
            return middle;
        if (at < value)
            low = middle + 1;
        else
            high = middle - 1;
    }
    return -1;
}
/**
 * Journal très long en liste virtualisée (D-285) : couleurs ANSI lues sans HTML, filtre de niveau (D-286), liste des
 * erreurs (D-287), suivi de la fin (D-288), recherche, retour à la ligne, horodatage et copie (D-289).
 */
export function LogViewer({ label, lines, live = false, levels = false, wrap: initialWrap = false, timestamps: initialTimestamps = true, maxLines = 500_000, loading = false, empty: emptyState, tools, actions, fill = false, ref, }) {
    const m = useMessages();
    // --- Lignes : le magasin est alimenté pendant le rendu (tableau) ou par la poignée (flux).
    const storeRef = useRef(null);
    storeRef.current ??= new LineStore(maxLines);
    const store = storeRef.current;
    store.max = maxLines;
    const fed = useRef(undefined);
    const [appended, setAppended] = useState(0);
    const replaced = useRef(0);
    if (lines && fed.current !== lines) {
        store.replace(lines);
        fed.current = lines;
        replaced.current += 1;
    }
    const version = appended + replaced.current * 1_000_000;
    useImperativeHandle(ref, () => ({
        append: (data) => {
            store.append(data);
            setAppended((value) => value + 1);
        },
        clear: () => {
            store.reset();
            setAppended((value) => value + 1);
        },
        text: () => store.lines.map((_, index) => store.text(index)).join("\n"),
    }), [store]);
    const total = store.lines.length;
    // --- Niveaux (D-286) : niveau donné par l'app, sinon lu dans le texte. Calculé à chaque version du journal.
    const [level, setLevel] = useState("all");
    const [errorsOpen, setErrorsOpen] = useState(false);
    const levelInfo = useMemo(() => {
        void version;
        if (!levels)
            return null;
        const of = new Array(store.lines.length);
        const errors = [];
        const alerts = [];
        store.lines.forEach((line, index) => {
            const value = line.level ? (line.level === "info" ? undefined : line.level) : detectLevel(store.text(index));
            of[index] = value;
            if (!value)
                return;
            alerts.push(index);
            if (value === "error")
                errors.push(index);
        });
        return { of, errors, alerts, warnings: alerts.length - errors.length };
    }, [levels, store, version]);
    /** Lignes affichées (indices du magasin) quand un filtre s'applique ; `null` : toutes. */
    const view = levelInfo && level !== "all" ? (level === "error" ? levelInfo.errors : levelInfo.alerts) : null;
    const shownCount = view ? view.length : total;
    const lineAt = useCallback((position) => (view ? view[position] : position), [view]);
    // --- Affichage.
    const [wrap, setWrap] = useState(initialWrap);
    const hasTimes = useMemo(() => {
        void version;
        return store.lines.some((line) => line.time !== undefined);
    }, [store, version]);
    const [showTimes, setShowTimes] = useState(initialTimestamps);
    const timesShown = showTimes && hasTimes;
    // --- Mesures de la zone qui défile.
    const viewport = useRef(null);
    const windowRef = useRef(null);
    const [scrollTop, setScrollTop] = useState(0);
    const [size, setSize] = useState({ height: 0, width: 0 });
    const [rowHeight, setRowHeight] = useState(DEFAULT_ROW);
    const heights = useRef(new Float64Array(0));
    const [measured, setMeasured] = useState(0);
    useLayoutEffect(() => {
        const element = viewport.current;
        if (!element)
            return;
        const update = () => setSize({ height: element.clientHeight, width: element.clientWidth });
        update();
        if (typeof ResizeObserver === "undefined")
            return;
        const observer = new ResizeObserver(update);
        observer.observe(element);
        return () => observer.disconnect();
    }, []);
    // Une ligne mesurée donne la hauteur de toutes les lignes sans retour à la ligne (police, densité).
    useLayoutEffect(() => {
        const row = windowRef.current?.querySelector("[data-index]");
        if (wrap || !row)
            return;
        const height = row.getBoundingClientRect().height;
        if (height > 0 && Math.abs(height - rowHeight) > 0.25)
            setRowHeight(height);
    });
    // Avec retour à la ligne, chaque ligne a sa hauteur : elle est mesurée une fois affichée.
    useLayoutEffect(() => {
        heights.current = new Float64Array(0);
        setMeasured((value) => value + 1);
    }, [wrap, size.width, timesShown, store.dropped, view]);
    if (wrap && heights.current.length < shownCount) {
        const grown = new Float64Array(Math.max(shownCount, heights.current.length * 2, 1024));
        grown.set(heights.current);
        heights.current = grown;
    }
    const offsets = useMemo(() => {
        void measured;
        if (!wrap)
            return null;
        const result = new Float64Array(shownCount + 1);
        for (let index = 0; index < shownCount; index += 1)
            result[index + 1] = result[index] + (heights.current[index] || rowHeight);
        return result;
    }, [wrap, shownCount, rowHeight, measured]);
    const offsetOf = useCallback((index) => (offsets ? offsets[index] : index * rowHeight), [offsets, rowHeight]);
    const indexAt = useCallback((y) => {
        if (!offsets)
            return Math.floor(y / rowHeight);
        let low = 0;
        let high = shownCount;
        while (low < high) {
            const middle = (low + high) >> 1;
            if (offsets[middle + 1] <= y)
                low = middle + 1;
            else
                high = middle;
        }
        return low;
    }, [offsets, rowHeight, shownCount]);
    const contentHeight = offsetOf(shownCount);
    const viewHeight = size.height || DEFAULT_VIEWPORT;
    const first = Math.max(0, Math.min(shownCount, indexAt(scrollTop)) - OVERSCAN);
    const last = Math.min(shownCount, indexAt(scrollTop + viewHeight) + 1 + OVERSCAN);
    // --- Suivi de la fin (D-288) : actif au départ, suspendu dès qu'on remonte, repris en bas ou par « Revenir à la fin ».
    const [follow, setFollowState] = useState(true);
    const [pausedAt, setPausedAt] = useState(0);
    const followRef = useRef(true);
    const setFollow = useCallback((next) => {
        if (followRef.current === next)
            return;
        followRef.current = next;
        setFollowState(next);
        setPausedAt(store.dropped + store.lines.length);
    }, [store]);
    /** Ligne à centrer ; recentrée tant que les hauteurs mesurées la déplacent. */
    const reveal = useRef(undefined);
    const remeasured = useRef(false);
    const center = useCallback((index) => {
        const element = viewport.current;
        if (!element)
            return;
        const top = Math.max(0, offsetOf(index) - viewHeight / 2 + rowHeight / 2);
        element.scrollTop = top;
        setScrollTop(element.scrollTop || top);
    }, [offsetOf, rowHeight, viewHeight]);
    useLayoutEffect(() => {
        const element = viewport.current;
        remeasured.current = false;
        if (!element || !wrap)
            return;
        let changed = false;
        let above = 0;
        const anchor = indexAt(element.scrollTop);
        for (const row of element.querySelectorAll("[data-index]")) {
            const index = Number(row.dataset.index);
            const height = row.getBoundingClientRect().height;
            if (!(height > 0) || Math.abs((heights.current[index] || rowHeight) - height) < 0.5) {
                if (height > 0)
                    heights.current[index] = height;
                continue;
            }
            if (index < anchor)
                above += height - (heights.current[index] || rowHeight);
            heights.current[index] = height;
            changed = true;
        }
        if (!changed)
            return;
        // Hors suivi, la ligne lue ne bouge pas quand celles du dessus prennent leur vraie hauteur.
        if (!followRef.current && above && reveal.current === undefined)
            element.scrollTop += above;
        remeasured.current = true;
        setMeasured((value) => value + 1);
    });
    const following = follow && live;
    useLayoutEffect(() => {
        const element = viewport.current;
        if (!element)
            return;
        if (following) {
            element.scrollTop = element.scrollHeight;
            if (element.scrollTop !== scrollTop)
                setScrollTop(element.scrollTop);
        }
        else if (reveal.current !== undefined) {
            center(reveal.current);
            if (!remeasured.current)
                reveal.current = undefined;
        }
    });
    const onScroll = () => {
        const element = viewport.current;
        if (!element)
            return;
        setScrollTop(element.scrollTop);
        if (!live)
            return;
        const atBottom = element.scrollHeight - element.scrollTop - element.clientHeight < 4;
        setFollow(atBottom);
    };
    // --- Recherche (D-289) : les lignes qui contiennent le texte, sans tenir compte de la casse.
    const [query, setQuery] = useState("");
    const needle = query.toLocaleLowerCase();
    const found = useMemo(() => {
        void version;
        return findLines(store, needle);
    }, [store, needle, version]);
    /** Résultats en positions affichées : un filtre de niveau écarte ceux qu'il cache. */
    const matches = useMemo(() => (view ? found.map((line) => positionOf(view, line)).filter((position) => position >= 0) : found), [found, view]);
    const [matchPos, setMatchPos] = useState(-1);
    const currentLine = matchPos >= 0 ? matches[matchPos] : undefined;
    const goTo = useCallback((position) => {
        const line = matches[position];
        if (line === undefined)
            return;
        setMatchPos(position);
        setFollow(false);
        reveal.current = line;
        center(line);
    }, [center, matches, setFollow]);
    // Une nouvelle recherche mène au plus récent résultat quand le journal suit la fin, sinon au premier sous la lecture.
    const lastNeedle = useRef("");
    useEffect(() => {
        if (needle === lastNeedle.current)
            return;
        lastNeedle.current = needle;
        if (!needle) {
            setMatchPos(-1);
            return;
        }
        if (!matches.length) {
            setMatchPos(-1);
            return;
        }
        const top = indexAt(scrollTop);
        const below = matches.findIndex((line) => line >= top);
        goTo((followRef.current && live) || below < 0 ? matches.length - 1 : below);
    }, [needle, matches, indexAt, scrollTop, goTo, live]);
    const move = (direction) => {
        if (!matches.length)
            return;
        const from = matchPos < 0 ? (direction > 0 ? -1 : 0) : matchPos;
        goTo((from + direction + matches.length) % matches.length);
    };
    const onKeyDown = (event) => {
        const inSearch = event.target.getAttribute("role") === "combobox" || event.target.tagName === "INPUT";
        if (event.key === "F3" || (event.key === "Enter" && inSearch)) {
            event.preventDefault();
            move(event.shiftKey ? -1 : 1);
        }
    };
    /** Texte des lignes affichées, filtre de niveau compris. */
    const displayedText = () => (view ? view.map((index) => store.text(index)) : store.lines.map((_, index) => store.text(index))).join("\n");
    // --- Liste des erreurs (D-287) : un clic montre la ligne dans tout le journal.
    const [revealed, setRevealed] = useState();
    const revealLine = (index) => {
        setLevel("all");
        setMatchPos(-1);
        setFollow(false);
        setRevealed(index);
        reveal.current = index;
    };
    // --- Copie (D-289) : la sélection faite dans le journal, sinon les lignes affichées.
    const [hasSelection, setHasSelection] = useState(false);
    useEffect(() => {
        const update = () => {
            const selection = document.getSelection();
            const element = viewport.current;
            setHasSelection(Boolean(selection && !selection.isCollapsed && element && selection.anchorNode && element.contains(selection.anchorNode)));
        };
        document.addEventListener("selectionchange", update);
        return () => document.removeEventListener("selectionchange", update);
    }, []);
    const [copied, setCopied] = useState("idle");
    const copyTimer = useRef(undefined);
    useEffect(() => () => clearTimeout(copyTimer.current), []);
    const copy = async () => {
        const selection = document.getSelection();
        const text = hasSelection && selection ? selection.toString() : displayedText();
        try {
            await copyText(text);
            setCopied("copied");
        }
        catch {
            setCopied("failed");
        }
        clearTimeout(copyTimer.current);
        copyTimer.current = setTimeout(() => setCopied("idle"), 1600);
    };
    const copyLabel = copied === "copied" ? m.copied : copied === "failed" ? m.copyFailed : hasSelection ? m.copySelection : m.copyLog;
    // --- Rendu.
    const searchId = useId();
    const newLines = follow ? 0 : Math.max(0, store.dropped + total - pausedAt);
    const digits = String(store.dropped + total).length;
    const rows = [];
    for (let index = first; index < last; index += 1) {
        const at = lineAt(index);
        const line = store.lines[at];
        if (!line)
            continue;
        const lineLevel = levelInfo?.of[at];
        const current = index === currentLine || (!view && at === revealed && currentLine === undefined);
        const match = !current && needle && matches.length > 0 && store.text(at).toLocaleLowerCase().includes(needle);
        rows.push(_jsxs("div", { "data-index": index, className: cx("flex pr-3", wrap ? "break-all whitespace-pre-wrap" : "whitespace-pre", current ? "bg-selected" : match && "bg-field"), children: [_jsx("span", { "aria-hidden": "true", className: cx("w-(--log-gutter) flex-none border-0 border-l-[3px] border-solid pr-[1ch] text-right text-fg-3 select-none", lineLevel === "error" ? "border-danger" : lineLevel === "warning" ? "border-warning" : "border-transparent"), children: store.dropped + at + 1 }), timesShown ? (_jsx("span", { "aria-hidden": "true", className: "w-[13ch] flex-none text-fg-3 select-none", children: line.time !== undefined ? formatTime(line.time) : "" })) : null, _jsxs("span", { className: "min-w-0", children: [lineLevel ? _jsxs("span", { className: "sr-only", children: [lineLevel === "error" ? m.toneDanger : m.toneWarning, " : "] }) : null, _jsx(LineText, { raw: line.raw, query: needle, cut: m.lineCut })] })] }, store.dropped + at));
    }
    const isEmpty = total === 0;
    const viewEmpty = shownCount === 0;
    const pageView = { text: displayedText, level, empty: viewEmpty };
    const pageActions = actions?.(pageView) ?? [];
    const levelName = { all: m.levelAll, warning: m.levelWarning, error: m.levelError }[level];
    return (_jsxs("section", { "aria-label": label, onKeyDown: onKeyDown, className: cx("socle-box flex min-w-0 flex-col overflow-hidden rounded-md border border-solid border-line bg-surface font-sans text-md text-fg", fill ? "min-h-0 flex-1" : "h-[min(560px,max(280px,calc(100dvh-240px)))]"), children: [_jsx("div", { className: "contents", onKeyDownCapture: keepArrowsInTextField, children: _jsxs(Toolbar, { "aria-label": m.logTools, className: "flex flex-none flex-wrap items-center gap-1.5 border-b border-solid border-line px-2 py-1.5", children: [tools, levelInfo ? (_jsx(DropdownMenu, { label: m.logLevel(levelName), trigger: _jsx(Button, { size: "sm", children: m.logLevel(levelName) }), children: _jsxs(DropdownMenu.Section, { selectionMode: "single", selectedKeys: [level], onSelectionChange: (keys) => {
                                    const next = [...keys][0];
                                    if (!next)
                                        return;
                                    setLevel(next);
                                    setMatchPos(-1);
                                    setRevealed(undefined);
                                }, children: [_jsx(DropdownMenu.Item, { id: "all", label: `${m.levelAllLines} (${total.toLocaleString()})` }), _jsx(DropdownMenu.Item, { id: "warning", label: `${m.levelWarnings} (${levelInfo.alerts.length.toLocaleString()})` }), _jsx(DropdownMenu.Item, { id: "error", label: `${m.levelErrors} (${levelInfo.errors.length.toLocaleString()})` })] }) })) : null, _jsx(SearchInput, { label: m.logSearch, onChange: (criteria) => setQuery(criteria.text) }), _jsx("span", { id: searchId, "aria-live": "polite", className: "min-w-16 text-sm whitespace-nowrap text-fg-3 tabular-nums", children: needle ? (matches.length ? m.matchOf(Math.max(matchPos, 0) + 1, matches.length) : m.noMatchingLine) : "" }), _jsx(IconButton, { icon: _jsx(ChevronUp, {}), label: m.previousMatch, shortcut: "Shift+F3", isDisabled: !matches.length, onPress: () => move(-1) }), _jsx(IconButton, { icon: _jsx(ChevronDown, {}), label: m.nextMatch, shortcut: "F3", isDisabled: !matches.length, onPress: () => move(1) }), _jsx("span", { className: "flex-1" }), live ? (_jsx(IconButton, { icon: _jsx(ArrowDownToLine, {}), label: m.followEnd, isSelected: follow, onChange: (next) => {
                                reveal.current = undefined;
                                setFollow(next);
                            } })) : null, _jsx(IconButton, { icon: _jsx(WrapText, {}), label: m.wrapLines, isSelected: wrap, onChange: setWrap }), hasTimes ? _jsx(IconButton, { icon: _jsx(Clock, {}), label: m.showTimestamps, isSelected: showTimes, onChange: setShowTimes }) : null, levelInfo ? _jsx(IconButton, { icon: _jsx(ListX, {}), label: m.errorList, isSelected: errorsOpen, onChange: setErrorsOpen }) : null, _jsx(IconButton, { icon: copied === "copied" ? _jsx(Check, {}) : _jsx(Copy, {}), label: copyLabel, isDisabled: viewEmpty, onPress: () => void copy() }), _jsx("span", { className: "sr-only", "aria-live": "polite", children: copied === "idle" ? "" : copyLabel }), pageActions.length ? _jsx(ActionBar, { actions: pageActions, zone: "toolbar", subject: label }) : null] }) }), isEmpty ? (_jsx("div", { className: "grid min-h-0 flex-1 place-items-center", children: emptyState ?? _jsx(EmptyState, { size: "compact", title: loading ? m.loadingLog : live ? m.waitingLines : m.emptyLog }) })) : null, _jsxs("div", { className: cx("min-h-0 flex-1 flex-col tablet:flex-row", isEmpty ? "hidden" : "flex"), children: [viewEmpty && !isEmpty ? (_jsx("div", { className: "grid min-h-0 flex-1 place-items-center", children: _jsx(EmptyState, { size: "compact", title: m.noLineAtLevel }) })) : null, _jsx("div", { ref: viewport, role: "log", "aria-live": "off", "aria-label": `${label}, ${m.lineCount(total)}`, tabIndex: 0, onScroll: onScroll, onWheel: (event) => {
                            reveal.current = undefined;
                            if (event.deltaY < 0 && live)
                                setFollow(false);
                        }, onKeyDown: (event) => {
                            reveal.current = undefined;
                            if (["ArrowUp", "PageUp", "Home"].includes(event.key))
                                setFollow(false);
                            else if (event.key === "End" && !event.ctrlKey && live) {
                                event.preventDefault();
                                setFollow(true);
                            }
                        }, style: { "--log-gutter": `${digits + 2}ch` }, className: cx("min-h-0 min-w-0 flex-1 overflow-auto py-1 font-mono text-[12.5px] leading-[18px]", nativeInsetFocusRing, viewEmpty && "hidden"), children: _jsx("div", { className: "relative", style: { height: contentHeight, minWidth: "100%" }, children: _jsx("div", { ref: windowRef, className: cx(wrap ? "w-full" : "w-max min-w-full"), style: { transform: `translateY(${offsetOf(first)}px)` }, children: rows }) }) }), levelInfo && errorsOpen ? (_jsxs("aside", { "aria-label": m.logErrors, className: "flex max-h-[40%] min-h-0 flex-none flex-col border-t border-solid border-line tablet:max-h-none tablet:w-[260px] tablet:border-t-0 tablet:border-l", children: [_jsx("h2", { className: "m-0 px-3 pt-2 pb-1 text-sm font-medium text-fg-3", children: m.errorsTitle(levelInfo.errors.length) }), levelInfo.errors.length ? (_jsx(List, { label: m.logErrors, selectionMode: "none", items: levelInfo.errors.slice(0, ERROR_LIST_LIMIT).map((index) => ({
                                    id: String(index),
                                    title: store.text(index).trim() || " ",
                                    subtitle: m.lineNumber(store.dropped + index + 1),
                                })), onAction: (id) => revealLine(Number(id)) })) : (_jsx(EmptyState, { size: "compact", title: m.noErrors })), levelInfo.errors.length > ERROR_LIST_LIMIT ? _jsx("p", { className: "m-0 px-3 py-2 text-sm text-fg-3", children: m.errorListLimit(ERROR_LIST_LIMIT) }) : null] })) : null] }), _jsxs("div", { className: "flex min-h-7 flex-none flex-wrap items-center gap-x-3 border-t border-solid border-line bg-surface-side px-3 py-0.5 text-sm text-fg-2 tabular-nums", children: [_jsxs("span", { children: [m.lineCount(total), store.dropped ? ` (${m.droppedLines(store.dropped)})` : ""] }), levelInfo?.errors.length ? _jsx("span", { className: "text-danger", children: m.errorCount(levelInfo.errors.length) }) : null, levelInfo?.warnings ? _jsx("span", { className: "text-warning", children: m.warningCount(levelInfo.warnings) }) : null, live ? _jsx(Badge, { tone: "success", children: m.logLive }) : null, live && !follow ? (_jsxs("span", { className: "ml-auto flex items-center gap-2", children: [_jsx("span", { "aria-live": "polite", children: m.followPaused(newLines) }), _jsx(Button, { size: "sm", variant: "subtle", icon: _jsx(ArrowDownToLine, {}), onPress: () => {
                                    setFollow(true);
                                    viewport.current?.focus({ preventScroll: true });
                                }, children: m.backToEnd })] })) : null] })] }));
}
