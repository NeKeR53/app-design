import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
/*
 * Palette de commandes : une recherche qui mène à une action ou un objet. Spec : CommandPalette.spec.md. Décision : D-522.
 * Moteur : ModalOverlay, Modal et Dialog de React Aria (piège du focus, retour du focus), Autocomplete et ListBox
 * (focus virtuel dans la liste, flèches, Entrée). L'app pose le raccourci (Mod+K) et fournit les commandes.
 */
import { useEffect, useMemo, useRef, useState } from "react";
import { Autocomplete } from "react-aria-components/Autocomplete";
import { Dialog as AriaDialog } from "react-aria-components/Dialog";
import { Header, ListBox, ListBoxItem, ListBoxSection } from "react-aria-components/ListBox";
import { Modal as RACModal, ModalOverlay } from "react-aria-components/Modal";
import { SearchField } from "react-aria-components/SearchField";
import { Input } from "react-aria-components/Input";
import { useMessages, useSocle, useStoredState } from "../../provider/SocleProvider";
import { cx } from "../../lib/cx";
import { highlight, norm } from "../../lib/results";
import { formatShortcut } from "../../lib/shortcut";
import { Search } from "../../icons";
import { Spinner } from "../Spinner/Spinner";
/** Nombre de derniers choix gardés et montrés (D-522). */
const RECENT_MAX = 5;
const SEARCH_DELAY = 200;
const matches = (item, q) => {
    const hay = norm([item.label, item.description ?? "", ...(item.keywords ?? [])].join(" "));
    return norm(q)
        .split(/\s+/)
        .filter(Boolean)
        .every((w) => hay.includes(w));
};
export function CommandPalette({ isOpen, onOpenChange, groups, label, placeholder, historyKey }) {
    const m = useMessages();
    const { isMac } = useSocle();
    const [query, setQuery] = useState("");
    const [remote, setRemote] = useState({});
    const [recent, setRecent] = useStoredState(`palette:${historyKey ?? ""}:recent`, []);
    const latest = useRef(0);
    // Chaque ouverture repart d'un champ vide.
    useEffect(() => {
        if (isOpen) {
            setQuery("");
            setRemote({});
        }
    }, [isOpen]);
    // Recherches de l'app, 200 ms après la frappe ; seule la dernière réponse compte.
    useEffect(() => {
        const asyncGroups = groups.filter((g) => g.search);
        if (!isOpen || asyncGroups.length === 0)
            return;
        const ticket = ++latest.current;
        const ready = asyncGroups.filter((g) => query.trim().length >= (g.minQuery ?? 2));
        setRemote(Object.fromEntries(ready.map((g) => [g.id, { items: [], loading: true, failed: false }])));
        if (ready.length === 0)
            return;
        const t = setTimeout(() => {
            for (const g of ready)
                g.search(query.trim()).then((items) => ticket === latest.current && setRemote((r) => ({ ...r, [g.id]: { items, loading: false, failed: false } })), () => ticket === latest.current && setRemote((r) => ({ ...r, [g.id]: { items: [], loading: false, failed: true } })));
        }, SEARCH_DELAY);
        return () => clearTimeout(t);
    }, [query, isOpen, groups]);
    const q = query.trim();
    const sections = useMemo(() => {
        const out = [];
        const known = new Map(groups.flatMap((g) => g.items ?? []).map((i) => [i.id, i]));
        if (!q && historyKey) {
            const items = recent.map((id) => known.get(id)).filter((i) => Boolean(i));
            if (items.length)
                out.push({ id: "\u0000recent", title: m.recentCommands, items });
        }
        for (const g of groups) {
            if (g.search) {
                const r = remote[g.id];
                if (r)
                    out.push({ id: g.id, title: g.title, items: r.items, loading: r.loading, failed: r.failed });
                continue;
            }
            const items = (g.items ?? []).filter((i) => !q || matches(i, q));
            if (items.length)
                out.push({ id: g.id, title: g.title, items });
        }
        return out;
    }, [groups, remote, q, recent, historyKey, m.recentCommands]);
    const choose = (item) => {
        if (historyKey)
            setRecent([item.id, ...recent.filter((id) => id !== item.id)].slice(0, RECENT_MAX));
        onOpenChange(false);
        item.onAction();
    };
    const byKey = new Map(sections.flatMap((s) => s.items.map((i) => [`${s.id}\u0000${i.id}`, i])));
    const terms = q ? q.split(/\s+/) : [];
    const busy = sections.some((s) => s.loading);
    const nothing = q && !busy && sections.every((s) => s.items.length === 0);
    return (_jsx(ModalOverlay, { isOpen: isOpen, onOpenChange: onOpenChange, isDismissable: true, className: "fixed inset-0 z-50 flex justify-center bg-scrim px-4 pt-[15vh]", children: _jsx(RACModal, { className: "socle-box flex max-h-[min(560px,70vh)] w-[640px] max-w-full flex-col self-start overflow-hidden rounded-lg border border-line bg-surface-raised font-sans text-md text-fg shadow-lg outline-none", children: _jsx(AriaDialog, { "aria-label": label ?? m.commandPalette, className: "flex min-h-0 flex-1 flex-col outline-none", children: _jsxs(Autocomplete, { inputValue: query, onInputChange: setQuery, children: [_jsxs(SearchField, { "aria-label": label ?? m.commandPalette, autoFocus: true, onKeyDown: (e) => { if (e.key === "Escape")
                                onOpenChange(false);
                            else
                                e.continuePropagation(); }, className: "flex shrink-0 items-center gap-2 border-b border-line px-3", children: [_jsx(Search, { className: "shrink-0 text-fg-3" }), _jsx(Input, { placeholder: placeholder ?? m.commandPlaceholder, className: "h-11 min-w-0 flex-1 border-0 bg-transparent font-sans text-md text-fg outline-none placeholder:text-fg-3 [&::-webkit-search-cancel-button]:hidden" }), busy && _jsx(Spinner, { size: "sm", label: m.searching })] }), _jsx(ListBox, { "aria-label": label ?? m.commandPalette, items: sections, onAction: (key) => {
                                const item = byKey.get(String(key));
                                if (item)
                                    choose(item);
                            }, renderEmptyState: () => (nothing ? _jsxs("p", { className: "m-0 px-3 py-4 text-fg-3", children: [m.noResultsFor, " \u00AB ", q, " \u00BB"] }) : null), className: "socle-focus-scroll min-h-0 flex-1 overflow-auto p-1 outline-none", children: (section) => (_jsxs(ListBoxSection, { id: section.id, className: "[&+&]:mt-1", children: [_jsxs(Header, { className: "flex items-center gap-2 px-2.5 pt-1.5 pb-0.5 text-sm text-fg-3", children: [section.title, section.loading && _jsx("span", { children: m.searching }), section.failed && _jsx("span", { className: "text-danger", children: m.searchFailed })] }), section.items.map((item) => (_jsxs(ListBoxItem, { id: `${section.id}\u0000${item.id}`, textValue: item.label, className: cx("flex h-(--row-h) cursor-default items-center gap-2 rounded-md px-2.5 outline-none select-none", "data-focused:bg-hover data-hovered:bg-hover"), children: [item.icon !== undefined && _jsx("span", { className: "inline-grid w-4 shrink-0 place-items-center text-fg-2", children: item.icon }), _jsxs("span", { className: "flex min-w-0 flex-1 items-baseline gap-2", children: [_jsx("span", { className: "min-w-0 shrink truncate", children: highlight(item.label, terms) }), item.description && _jsx("span", { className: "min-w-0 flex-1 truncate text-sm text-fg-3", children: item.description })] }), item.shortcut && _jsx("kbd", { className: "ml-4 shrink-0 font-sans text-sm text-fg-3", children: formatShortcut(item.shortcut, isMac, m) })] }, `${section.id}\u0000${item.id}`)))] })) })] }) }) }) }));
}
