import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
/*
 * Page composée, bloc titré et grille de blocs. Spec : Page.spec.md. Décisions : D-213 à D-218, D-403, D-418, D-426.
 */
import { useId } from "react";
import { cx } from "../../lib/cx";
import { useMessages } from "../../provider/SocleProvider";
import { ActionBar } from "../../patterns/ActionBar/ActionBar";
import { Button } from "../../components/Button/Button";
import { EmptyState } from "../../components/EmptyState/EmptyState";
import { Skeleton, SkeletonGroup } from "../../components/Skeleton/Skeleton";
import { DropOverlay, useFileDrop } from "../../lib/fileDrop";
import { ReloadBar } from "../../lib/results";
/** Colonne commune aux zones d'une page : marges `--pad`, 760 px centrée en `text` (D-214). Usage interne. */
export function PageColumn({ width, layout, children }) {
    return _jsx("div", { className: cx("mx-auto box-border w-full px-(--pad)", width === "text" && "max-w-[calc(760px+2*var(--pad))]", layout), children: children });
}
/** Squelettes de deux blocs (D-165). Usage interne. */
export function PageSkeleton({ label, divided }) {
    const block = (w) => (_jsxs("div", { className: cx("flex flex-col gap-2.5", divided ? "py-5 [&+&]:border-t [&+&]:border-line" : ""), children: [_jsx(Skeleton, { width: w, height: 14 }), _jsx(Skeleton, {}), _jsx(Skeleton, { width: "75%" })] }));
    return (_jsx(SkeletonGroup, { ...(label ? { label } : {}), children: _jsxs("div", { className: cx("flex flex-col", divided ? "" : "gap-6 py-(--pad)"), children: [block("28%"), block("36%")] }) }));
}
/** Message d'échec centré avec « Réessayer » (D-085, D-215). Usage interne. */
export function PageError({ onRetry, compact }) {
    const m = useMessages();
    return (_jsx("div", { role: "alert", children: _jsx(EmptyState, { size: compact ? "compact" : "default", title: compact ? m.sectionLoadError : m.pageLoadErrorTitle, ...(compact ? {} : { description: m.pageLoadErrorText }), action: _jsx(Button, { size: compact ? "sm" : "md", ...(onRetry ? { onPress: onRetry } : {}), children: m.retry }) }) }));
}
export function PageEmptyState({ empty, compact }) {
    return (_jsx(EmptyState, { size: compact ? "compact" : "default", title: empty.title, ...(empty.description ? { description: empty.description } : {}), ...(empty.icon && !compact ? { icon: empty.icon } : {}), ...(empty.action ? { action: _jsx(ActionBar, { actions: [{ ...empty.action, primary: true }], zone: "empty" }) } : {}) }));
}
/** Bloc titré de Page et DetailPage (D-213). Ne se replie pas. Encadré et pied collé en bas : D-423. */
export function PageSection({ title, description, actions, state = "ready", onRetry, empty, framed = false, footer, isRefreshing = false, children, }) {
    const id = useId();
    const m = useMessages();
    const refreshing = isRefreshing && state === "ready";
    const body = state === "loading" ? (_jsx(SkeletonGroup, { children: _jsxs("div", { className: "flex flex-col gap-2.5 py-1", children: [_jsx(Skeleton, {}), _jsx(Skeleton, { width: "60%" })] }) })) : state === "error" ? (_jsx(PageError, { compact: true, onRetry: onRetry })) : empty ? (_jsx(PageEmptyState, { empty: empty, compact: true })) : (children);
    // Le pied ne montre que des données prêtes : il disparaît avec le contenu (chargement, erreur, vide).
    const hasFooter = footer != null && footer !== false && state === "ready" && !empty;
    return (_jsxs("section", { "aria-labelledby": id, ...(framed ? { "data-framed": "" } : {}), ...(refreshing ? { "aria-busy": true } : {}), className: cx("socle-page-section relative min-w-0", framed && "socle-box rounded-lg border border-line bg-surface p-(--pad)", (framed || hasFooter) && "flex flex-col"), children: [refreshing && framed && _jsx(ReloadBar, { placement: "overlay", label: m.refreshing }), _jsxs("div", { className: cx("relative flex items-start gap-3", framed ? "mb-2" : "mb-2.5"), children: [refreshing && !framed && (_jsx("div", { className: "pointer-events-none absolute inset-x-0 top-full mt-1", children: _jsx(ReloadBar, { placement: "flush", label: m.refreshing }) })), _jsxs("div", { className: "min-w-0 flex-1", children: [_jsx("h2", { id: id, className: cx("m-0 leading-snug font-heading text-fg", framed ? "text-md" : "text-lg"), children: title }), description && _jsx("p", { className: "m-0 mt-0.5 text-sm text-fg-2", children: description })] }), actions && actions.length > 0 && state === "ready" && _jsx(ActionBar, { actions: actions, zone: "section", subject: title })] }), framed || hasFooter ? _jsx("div", { className: "min-w-0", children: body }) : body, hasFooter && (_jsx("div", { "data-section-footer": "", className: cx("mt-auto min-w-0", children != null && children !== false && "pt-3"), children: footer }))] }));
}
/*
 * Seuils mesurés sur la largeur de la grille (container query), pas sur la fenêtre : le panneau de détail réduit la
 * zone principale. n colonnes de 240 px et leurs écarts de 24 px : 504 px pour 2, 768 px pour 3, 1032 px pour 4.
 * 4 colonnes passent à 2, jamais à 3 : quatre cartes font deux lignes de deux, pas trois et une (D-403).
 */
const GRID_COLUMNS = {
    2: "@min-[504px]:grid-cols-2",
    3: "@min-[504px]:grid-cols-2 @min-[768px]:grid-cols-3",
    4: "@min-[504px]:grid-cols-2 @min-[1032px]:grid-cols-4",
    fill: "grid-cols-[repeat(auto-fill,minmax(min(340px,100%),1fr))]",
};
/** Blocs côte à côte dans une page composée, à l'écart des blocs de `Page` (24 px, D-213, D-403). */
export function PageGrid({ columns = 2, children }) {
    return (_jsx("div", { className: "socle-page-grid @container min-w-0", children: _jsx("div", { "data-page-grid": columns, className: cx("grid [&>*]:min-w-0", columns === "fill" ? "content-start gap-3" : "grid-cols-1 gap-6", GRID_COLUMNS[columns]), children: children }) }));
}
/** Barre d'outils d'une ligne : contenu libre à gauche, actions en zone `toolbar` à droite (D-217). Usage interne (Page, ChatPage). */
export function PageToolbar({ width, appearance = "bar", toolbar, actions, actionsLabel, onActionError, onActionDone, }) {
    const row = (_jsxs(_Fragment, { children: [_jsx("div", { "data-page-toolbar": true, 
                // Le contrôle atteint au clavier défile jusqu'à la vue, anneau compris (D-425) : le navigateur
                // ne fait pas défiler un contrôle à moitié visible.
                onFocus: (e) => e.target.scrollIntoView?.({ block: "nearest", inline: "nearest" }), className: "socle-focus-room flex min-w-0 flex-1 items-center gap-2 overflow-x-auto whitespace-nowrap [scrollbar-width:thin] [&>*]:shrink-0", children: toolbar }), actions && actions.length > 0 && (_jsx(ActionBar, { actions: actions, zone: "toolbar", ...(actionsLabel ? { subject: actionsLabel } : {}), ...(onActionError ? { onError: onActionError } : {}), ...(onActionDone ? { onDone: onActionDone } : {}) }))] }));
    return (_jsx("div", { role: "toolbar", ...(actionsLabel ? { "aria-label": actionsLabel } : {}), className: cx("shrink-0", appearance === "bar" ? "border-b border-line" : "pt-3"), children: appearance === "bar" ? (_jsx(PageColumn, { width: width, layout: "flex items-center gap-2 py-2.5", children: row })) : (_jsx(PageColumn, { width: width, children: _jsx("div", { className: "flex items-center gap-2 rounded-lg bg-field px-1.5 py-1", children: row }) })) }));
}
/** Page composée : barre d'outils, contenu, pied (D-217) ; dépôt de fichiers sur toute la page (D-418). */
export function Page({ toolbar, toolbarAppearance = "bar", actions, actionsLabel, onActionError, onActionDone, footer, width = "full", fill = false, state = "ready", onRetry, loadingLabel, isRefreshing = false, onDropFiles, isDraggingFiles = false, dropLabel, children, }) {
    const refreshing = isRefreshing && state === "ready";
    const m = useMessages();
    const hasBar = toolbar !== undefined || (actions && actions.length > 0);
    const { dropProps, showDrop } = useFileDrop({ onDropFiles, isDraggingFiles });
    const content = state === "loading" ? _jsx(PageSkeleton, { label: loadingLabel }) : state === "error" ? _jsx(PageError, { onRetry: onRetry }) : children;
    return (_jsxs("div", { className: "socle-page relative flex h-full min-h-0 flex-col bg-surface font-sans text-md text-fg", "data-dragging": showDrop || undefined, ...dropProps, children: [hasBar && (_jsx(PageToolbar, { width: width, appearance: toolbarAppearance, toolbar: toolbar, actions: actions, actionsLabel: actionsLabel, onActionError: onActionError, onActionDone: onActionDone })), _jsxs("div", { "data-page-content": true, ...(refreshing ? { "aria-busy": true } : {}), className: cx("min-h-0 flex-1", fill && state === "ready" ? "flex flex-col overflow-hidden" : "socle-focus-scroll overflow-auto"), children: [refreshing && _jsx(ReloadBar, { placement: "flush", label: m.refreshing }), _jsx(PageColumn, { width: width, layout: cx(fill && state === "ready" ? "flex min-h-0 flex-1 flex-col pt-(--pad) [&>*]:min-h-0 [&>*]:flex-1" : "flex flex-col gap-6 py-(--pad)"), children: content })] }), footer !== undefined && (_jsx("footer", { className: "shrink-0 border-t border-line text-sm text-fg-3 tabular-nums", children: _jsx(PageColumn, { width: width, layout: "py-2", children: footer }) })), showDrop && _jsx(DropOverlay, { marker: "data-page-drop", label: dropLabel ?? m.pageDropHere })] }));
}
Page.Section = PageSection;
Page.Grid = PageGrid;
