import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
/*
 * Modèle Action et ActionBar. Spec : ActionBar.spec.md (D-110 à D-118, D-220 à D-222, D-499).
 * L'app décrit ses actions par des données ; la zone décide de leur forme.
 */
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Button } from "../../components/Button/Button";
import { IconButton } from "../../components/IconButton/IconButton";
import { DropdownMenu } from "../../components/DropdownMenu/DropdownMenu";
import { Check, CodeIcon, Copy, Folder, MoreHorizontal, RefreshCw } from "../../icons";
import { useConfirmFn } from "../../lib/confirm";
import { useMedia } from "../../lib/media";
import { useMessages, useSocle } from "../../provider/SocleProvider";
const KIND_ICON = { refresh: _jsx(RefreshCw, {}), copy: _jsx(Copy, {}), openFolder: _jsx(Folder, {}), openEditor: _jsx(CodeIcon, {}) };
const COPIED_MS = 2000;
/**
 * Actions normées (D-499) : icône et raccourci par défaut, « Copié » après une copie, F5 et Mod+R pour `refresh`.
 * Usage interne d'ActionBar ; les autres actions passent telles quelles.
 */
function useStandardActions(actions, listenShortcut, run) {
    const m = useMessages();
    const { isMac } = useSocle();
    const [copied, setCopied] = useState(null);
    const timer = useRef(undefined);
    useEffect(() => () => clearTimeout(timer.current), []);
    const out = actions.map((a) => {
        if (!a.kind)
            return a;
        const base = { ...a, icon: a.icon ?? KIND_ICON[a.kind] };
        if (a.kind === "refresh")
            return { ...base, shortcut: a.shortcut ?? "F5" };
        if (a.kind === "copy") {
            const done = copied === a.id;
            return {
                ...base,
                ...(done ? { label: m.copied, icon: _jsx(Check, {}) } : {}),
                onPress: async () => {
                    const raw = a.copyValue;
                    const text = typeof raw === "function" ? await raw() : (raw ?? "");
                    await navigator.clipboard.writeText(text);
                    await a.onPress?.();
                    clearTimeout(timer.current);
                    setCopied(a.id);
                    timer.current = setTimeout(() => setCopied(null), COPIED_MS);
                },
            };
        }
        return base;
    });
    const refresh = out.find((a) => a.kind === "refresh" && !a.isHidden && !a.isDisabled && !a.disabledReason && !a.isRefreshing);
    const refreshRef = useRef(refresh);
    refreshRef.current = refresh;
    const runRef = useRef(run);
    runRef.current = run;
    useEffect(() => {
        if (!listenShortcut)
            return;
        const onKey = (e) => {
            const mod = isMac ? e.metaKey : e.ctrlKey;
            const isRefresh = (e.key === "F5" && !mod && !e.altKey && !e.shiftKey) || (mod && !e.altKey && !e.shiftKey && e.key.toLowerCase() === "r");
            const a = refreshRef.current;
            if (!isRefresh || !a || e.defaultPrevented)
                return;
            e.preventDefault();
            runRef.current(a);
        };
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [listenShortcut, isMac]);
    const refreshing = new Set(out.filter((a) => a.kind === "refresh" && a.isRefreshing).map((a) => a.id));
    return { actions: out, refreshing };
}
const maxIcons = { topbar: 3, header: 3, toolbar: 3, section: 2, row: 1, empty: 0 };
const collapsesWhenNarrow = new Set(["topbar", "header", "toolbar"]);
/** La règle seule, sans rendu (D-111 à D-114, D-117, D-220, D-221). */
export function arrangeActions(actions, zone, options = {}) {
    const shown = actions.filter((a) => !a.isHidden);
    const main = zone === "row" ? undefined : shown.find((a) => a.primary && !a.danger);
    if (zone === "empty")
        return { primary: main, icons: [], menu: [], danger: [] };
    const others = shown.filter((a) => a !== main);
    const danger = others.filter((a) => a.danger);
    const safe = others.filter((a) => !a.danger);
    let primary = main;
    let icons;
    let lead = [];
    if (zone === "topbar") {
        // D-112 : l'action principale à icône reste une icône, en premier.
        // D-220 : sans icône, elle devient un bouton à texte, tout à droite.
        if (main?.icon)
            primary = undefined;
        const max = options.narrow ? 0 : maxIcons.topbar;
        const rest = safe.filter((a) => a.icon).slice(0, main?.icon ? Math.max(0, max - 1) : max);
        const all = main?.icon ? [main, ...rest] : rest;
        // D-221 : quand la place manque, les icônes partent depuis la fin, puis le bouton à texte.
        const fit = options.fit;
        icons = fit ? all.slice(0, Math.max(0, fit.icons)) : all;
        const folded = all.filter((a) => !icons.includes(a));
        if (primary && fit && !fit.primary) {
            lead = [primary, ...folded];
            primary = undefined;
        }
        else
            lead = folded;
    }
    else if (zone === "row") {
        // D-114 : deux contrôles au plus ; deux icônes seulement si la ligne n'a rien d'autre.
        const allIcons = danger.length === 0 && safe.length <= 2 && safe.every((a) => a.icon);
        icons = allIcons ? safe : safe.filter((a) => a.icon).slice(0, 1);
    }
    else {
        const max = options.narrow && collapsesWhenNarrow.has(zone) ? 0 : maxIcons[zone];
        icons = safe.filter((a) => a.icon).slice(0, max);
    }
    const menu = [...lead, ...safe.filter((a) => !icons.includes(a) && !lead.includes(a))];
    return { primary, icons, menu, danger };
}
export function confirmRequest(action, question) {
    if (!action.danger && !action.confirm)
        return null;
    const c = typeof action.confirm === "string" ? { title: action.confirm } : action.confirm;
    return {
        title: c?.title ?? question(action.label),
        ...(c && "message" in c && c.message ? { message: c.message } : {}),
        confirmLabel: (c && "confirmLabel" in c && c.confirmLabel) || action.label,
        danger: Boolean(action.danger),
    };
}
function isThenable(value) {
    return typeof value === "object" && value !== null && typeof value.then === "function";
}
/**
 * Lance une action selon D-115 et D-116 : confirmation, attente pendant la promesse, `onDone` ou `onError`.
 * Usage interne (ActionBar, actions de ligne des gabarits).
 */
export function useActionRunner({ onError, onDone } = {}) {
    const m = useMessages();
    const confirm = useConfirmFn();
    const [pending, setPending] = useState(new Set());
    const running = useRef(new Set());
    const run = async (action) => {
        if (action.isDisabled || action.disabledReason || running.current.has(action.id))
            return;
        const request = confirmRequest(action, m.confirmQuestion);
        if (request && !(await confirm(request)))
            return;
        let result;
        try {
            result = action.onPress?.();
        }
        catch (error) {
            onError?.(action, error);
            return;
        }
        if (!isThenable(result)) {
            onDone?.(action);
            return;
        }
        running.current.add(action.id);
        setPending(new Set(running.current));
        try {
            await result;
            onDone?.(action);
        }
        catch (error) {
            onError?.(action, error);
        }
        finally {
            running.current.delete(action.id);
            setPending(new Set(running.current));
        }
    };
    return { run, pending };
}
/** Barre d'actions dessinée d'après des `Action` : icônes, « … », action principale à droite. */
export function ActionBar({ actions: given, zone, subject, onError, onDone }) {
    const m = useMessages();
    const narrow = useMedia("(max-width: 640px)");
    const runner = useActionRunner({ onError, onDone });
    const standard = useStandardActions(given, zone === "topbar" || zone === "toolbar" || zone === "header", (a) => void runner.run(a));
    const actions = standard.actions;
    const run = runner.run;
    const pending = standard.refreshing.size ? new Set([...runner.pending, ...standard.refreshing]) : runner.pending;
    const group = useRef(null);
    const measure = useRef(null);
    const full = arrangeActions(actions, zone, { narrow });
    const fit = useTopbarFit(zone === "topbar", group, measure, full);
    const { primary, icons, menu, danger } = fit ? arrangeActions(actions, zone, { narrow, fit }) : full;
    if (zone === "empty") {
        return primary ? (_jsx(Button, { variant: "primary", isDisabled: Boolean(primary.isDisabled), ...reasonOf(primary), isPending: pending.has(primary.id), onPress: () => void run(primary), children: primary.label })) : null;
    }
    if (!primary && icons.length + menu.length + danger.length === 0)
        return null;
    const item = (a) => (_jsx(DropdownMenu.Item, { id: a.id, label: a.label, onAction: () => void run(a), ...(a.icon ? { icon: a.icon } : {}), ...(a.shortcut ? { shortcut: a.shortcut } : {}), ...(a.danger ? { danger: true } : {}), ...(a.isDisabled || pending.has(a.id) ? { isDisabled: true } : {}), ...reasonOf(a) }, a.id));
    // Une action du menu « … » en cours : le bouton « … » montre l'attente et ignore les clics (D-116).
    const menuPending = [...menu, ...danger].some((a) => pending.has(a.id));
    return (_jsxs("div", { ref: group, role: "group", "aria-label": subject ? m.actionsOn(subject) : m.rowActions, className: "relative flex shrink-0 items-center gap-0.5", "data-zone": zone, children: [zone === "topbar" && (_jsxs("span", { ref: measure, "aria-hidden": true, inert: true, className: "pointer-events-none invisible absolute top-0 right-0 flex items-center", children: [_jsx(IconButton, { icon: _jsx(MoreHorizontal, {}), label: "" }), full.primary && (_jsx(Button, { variant: "primary", isDisabled: Boolean(full.primary.isDisabled), isPending: pending.has(full.primary.id), children: full.primary.label }))] })), icons.map((a) => (_jsx(IconButton, { icon: a.icon, label: a.label, onPress: () => void run(a), isPending: pending.has(a.id), ...(a.shortcut ? { shortcut: a.shortcut } : {}), ...(a.isDisabled ? { isDisabled: true } : {}), ...reasonOf(a) }, a.id))), menu.length + danger.length > 0 && (_jsxs(DropdownMenu, { label: m.moreActions, placement: "bottom end", trigger: _jsx(IconButton, { icon: _jsx(MoreHorizontal, {}), label: m.moreActions, isPending: menuPending }), children: [menu.map(item), menu.length > 0 && danger.length > 0 && _jsx(DropdownMenu.Separator, {}), danger.map(item)] })), primary && (_jsx("span", { className: zone === "topbar" ? "ml-1.5 inline-flex" : "ml-2 inline-flex", children: _jsx(Button, { variant: zone === "section" ? "secondary" : "primary", size: zone === "section" ? "sm" : "md", isDisabled: Boolean(primary.isDisabled), ...reasonOf(primary), isPending: pending.has(primary.id), onPress: () => void run(primary), children: primary.label }) }))] }));
}
/** `disabledReason` d'une action, à passer au contrôle qui la dessine. */
function reasonOf(a) {
    return a.disabledReason ? { disabledReason: a.disabledReason } : {};
}
/** Écart entre deux boutons de la barre (gap-0.5) et avant le bouton à texte en `topbar` (ml-1.5). */
const GAP = 2;
const TEXT_GAP = 6;
/**
 * Repli selon la place (D-221) : seulement dans la barre du haut d'AppShell, qui marque le slot
 * `data-socle-fit`. La largeur disponible est celle du slot, moins ses autres enfants (la cloche…).
 * Le slot a une largeur qui ne dépend pas de son contenu : le calcul ne boucle pas.
 */
function useTopbarFit(enabled, group, measure, full) {
    const [fit, setFit] = useState(undefined);
    const iconCount = full.icons.length;
    const restCount = full.menu.length + full.danger.length;
    const hasText = Boolean(full.primary);
    useLayoutEffect(() => {
        const el = group.current;
        // Le slot, ou un emplacement `display: contents` qu'il contient (barre publiée par la page, D-498).
        const slot = el?.parentElement?.closest("[data-socle-fit]") ?? null;
        if (!enabled || !el || !slot || !slot.hasAttribute("data-socle-fit")) {
            setFit(undefined);
            return;
        }
        const compute = () => {
            const parts = measure.current?.children;
            const iconW = parts?.[0]?.offsetWidth ?? 0;
            const textW = hasText ? (parts?.[1]?.offsetWidth ?? 0) : 0;
            if (!iconW)
                return;
            const style = getComputedStyle(slot);
            const slotGap = parseFloat(style.columnGap) || 0;
            let avail = slot.clientWidth - (parseFloat(style.paddingLeft) || 0) - (parseFloat(style.paddingRight) || 0);
            for (const child of Array.from(slot.children))
                if (child !== el && !child.contains(el))
                    avail -= child.offsetWidth + slotGap;
            const need = (icons, text) => {
                const inMenu = restCount + (iconCount - icons) + (hasText && !text ? 1 : 0);
                const buttons = icons + (inMenu > 0 ? 1 : 0);
                return buttons * iconW + Math.max(0, buttons - 1) * GAP + (text ? textW + (buttons ? TEXT_GAP : 0) : 0);
            };
            // Largeur minimale du slot : ses autres enfants et « … », tout replié.
            const others = slot.clientWidth - avail;
            const folded = iconCount + restCount + (hasText ? 1 : 0) > 0 ? iconW : 0;
            slot.style.setProperty("--socle-fit-min", `${Math.ceil(others + folded)}px`);
            let icons = iconCount;
            let text = hasText;
            while (icons > 0 && need(icons, text) > avail)
                icons--;
            if (text && need(0, true) > avail)
                text = false;
            setFit((prev) => (prev && prev.icons === icons && prev.primary === text ? prev : { icons, primary: text }));
        };
        compute();
        const ro = new ResizeObserver(compute);
        ro.observe(slot);
        if (measure.current)
            ro.observe(measure.current);
        for (const child of Array.from(slot.children))
            if (child !== el && !child.contains(el))
                ro.observe(child);
        return () => {
            ro.disconnect();
            slot.style.removeProperty("--socle-fit-min");
        };
    }, [enabled, group, measure, iconCount, restCount, hasText]);
    return enabled ? fit : undefined;
}
