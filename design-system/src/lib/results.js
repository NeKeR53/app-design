import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
/**
 * États des résultats, communs à Table et List (D-077, D-084 à D-087). Usage interne.
 */
import { useEffect, useState } from "react";
import { Button } from "react-aria-components/Button";
import { AlertTriangle } from "../icons";
import { buttonReset, cx, focusRing } from "./cx";
import { useMessages } from "../provider/SocleProvider";
import { EmptyState } from "../components/EmptyState/EmptyState";
import { toDate, useFormatValue } from "../components/FormattedValue/FormattedValue";
export const norm = (s) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
/** Met en gras, sans changer de couleur, le texte qui correspond à un critère (D-087). */
export function highlight(text, terms) {
    const ts = (terms ?? []).map(norm).filter(Boolean);
    if (!ts.length)
        return text;
    const n = norm(text);
    const marks = [];
    for (const t of ts) {
        let i = 0;
        let k;
        while ((k = n.indexOf(t, i)) >= 0) {
            marks.push([k, k + t.length]);
            i = k + t.length;
        }
    }
    if (!marks.length)
        return text;
    marks.sort((a, b) => a[0] - b[0]);
    const out = [];
    let pos = 0;
    marks.forEach(([a, b], i) => {
        if (a < pos)
            return;
        if (a > pos)
            out.push(text.slice(pos, a));
        out.push(_jsx("b", { className: "font-semibold", children: text.slice(a, b) }, i));
        pos = b;
    });
    if (pos < text.length)
        out.push(text.slice(pos));
    return out;
}
/**
 * Barre de 2 px qui défile en haut de la zone pendant un rechargement (D-084).
 * `sticky` (défaut) : en tête d'une zone qui défile, collée en haut. `overlay` : posée en haut d'un bloc positionné,
 * rognée par son rayon (Card, PageSection encadrée). `flush` : collée en haut d'une zone qui défile, sans prendre de
 * hauteur (Page, DetailPage, D-426). Aucune ne déplace le contenu, sauf `sticky` (2 px, comme avant).
 */
export function ReloadBar({ label, placement = "sticky" }) {
    const m = useMessages();
    const bar = _jsx("span", { className: "socle-reload absolute inset-y-0 w-[30%] bg-accent" });
    const common = { role: "progressbar", "aria-label": label ?? m.loadingResults };
    if (placement === "overlay")
        return (_jsx("div", { className: "pointer-events-none absolute inset-0 z-[3] overflow-hidden rounded-[inherit]", children: _jsx("div", { ...common, "data-reload-bar": "", className: "absolute inset-x-0 top-0 h-0.5 overflow-hidden", children: bar }) }));
    if (placement === "flush")
        return (_jsx("div", { className: "pointer-events-none sticky top-0 z-[3] h-0", children: _jsx("div", { ...common, "data-reload-bar": "", className: "absolute inset-x-0 top-0 h-0.5 overflow-hidden", children: bar }) }));
    return (_jsx("div", { ...common, "data-reload-bar": "", className: "pointer-events-none sticky top-0 z-[3] h-0.5 overflow-hidden", children: bar }));
}
export function RetryButton({ onRetry, children }) {
    const m = useMessages();
    return (_jsx(Button, { ...(onRetry ? { onPress: onRetry } : {}), className: cx(buttonReset, "h-(--row-h) rounded-md bg-field px-3 text-sm text-fg data-hovered:bg-hover", focusRing), children: children ?? m.retry }));
}
/** Bandeau au-dessus des anciens résultats quand une nouvelle recherche échoue (D-085). */
export function ErrorBanner({ onRetry, message, updatedAt }) {
    const m = useMessages();
    const format = useFormatValue();
    const date = updatedAt === undefined ? null : toDate(updatedAt);
    // L'âge se relit chaque minute : « il y a 12 minutes » ne reste pas figé pendant que le service ne répond pas.
    const [, tick] = useState(0);
    useEffect(() => {
        if (!date)
            return;
        const t = setInterval(() => tick((n) => n + 1), 60_000);
        return () => clearInterval(t);
    }, [date === null]);
    return (_jsxs("div", { role: "alert", className: "my-2 flex items-center gap-2 rounded-md bg-field px-3 py-2 text-sm text-fg-2", children: [_jsx("span", { className: "text-warning", children: _jsx(AlertTriangle, { size: 14 }) }), _jsxs("span", { children: [message ?? m.notUpdated, date && _jsxs("span", { "data-results-age": "", children: [" ", m.lastUpdated(format(date, { type: "relative" }))] })] }), _jsx(Button, { ...(onRetry ? { onPress: onRetry } : {}), className: cx(buttonReset, "ml-auto rounded-sm px-1.5 py-0.5 text-sm text-accent-text data-hovered:underline", focusRing), children: m.retry })] }));
}
/** Message centré : erreur au premier chargement, ou aucun résultat (D-085, D-086), dessiné par EmptyState sans icône (D-169). */
export function CenterMessage({ title, text, action, alert }) {
    return (_jsx("div", { role: alert ? "alert" : undefined, children: _jsx(EmptyState, { title: title, ...(text ? { description: text } : {}), ...(action ? { action } : {}) }) }));
}
export function NoResults({ terms, onClearSearch }) {
    const m = useMessages();
    return (_jsx(CenterMessage, { title: _jsxs(_Fragment, { children: [m.noResultsFor, " ", terms.map((t, i) => (_jsxs("span", { children: [i > 0 && ", ", "\u00AB ", t, " \u00BB"] }, t)))] }), text: m.noResultsHint, action: onClearSearch && _jsx(RetryButton, { onRetry: onClearSearch, children: m.clearSearch }) }));
}
export function LoadError({ onRetry }) {
    const m = useMessages();
    return _jsx(CenterMessage, { alert: true, title: m.loadErrorTitle, text: m.loadErrorText, action: _jsx(RetryButton, { onRetry: onRetry }) });
}
