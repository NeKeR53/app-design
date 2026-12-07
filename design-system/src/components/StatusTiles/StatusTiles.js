import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
/*
 * Pastilles d'état : l'état d'un élément d'un coup d'œil, sur une rangée (CI, version, qualité, environnements).
 * Spec : StatusTiles.spec.md. Décision : D-540.
 */
import { cx } from "../../lib/cx";
import { AlertTriangle, Check, Minus, X } from "../../icons";
/** Mot caché qui dit le verdict, pour la lecture d'écran (la couleur ne compte pas). */
const WORD = {
    success: "conforme",
    warning: "à vérifier",
    danger: "en échec",
    neutral: "inconnu",
};
const ICON = { success: Check, warning: AlertTriangle, danger: X, neutral: Minus };
/** Fond teinté à 14 % du ton (comme les pastilles de D-468), icône dans le ton, libellé `--fg` : contraste gardé. */
const TILE_TONE = {
    success: "bg-[color-mix(in_oklch,var(--success)_14%,transparent)] [&>svg]:text-success",
    warning: "bg-[color-mix(in_oklch,var(--warning)_16%,transparent)] [&>svg]:text-warning",
    danger: "bg-[color-mix(in_oklch,var(--danger)_14%,transparent)] [&>svg]:text-danger",
    neutral: "bg-field text-fg-3",
};
/** Segment plein du ton ; en couleurs forcées, un motif par ton (plein, hachuré, bord épais, pointillé). */
const SEGMENT_TONE = {
    success: "bg-[color-mix(in_oklch,var(--success)_80%,var(--surface))] forced-colors:bg-[CanvasText]",
    warning: "bg-[color-mix(in_oklch,var(--warning)_80%,var(--surface))] forced-colors:bg-[repeating-linear-gradient(45deg,CanvasText_0_2px,Canvas_2px_4px)]",
    danger: "bg-[color-mix(in_oklch,var(--danger)_80%,var(--surface))] forced-colors:border-[3px]",
    neutral: "bg-field forced-colors:border-dotted",
    none: "bg-field forced-colors:border-dotted",
};
/** Rangée de pastilles d'état, puis segments d'environnement facultatifs. Statique : un statut se lit, il ne s'ouvre pas. */
export function StatusTiles({ tiles, segments }) {
    const shown = segments ? (segments.items.length ? segments.items : null) : undefined;
    const segmentDetail = shown ? shown.map(({ name, label }) => `${name} : ${label}`).join(", ") : "";
    return (_jsxs("div", { className: "socle-status-tiles flex min-w-0 gap-[5px] font-sans", children: [tiles.map(({ id, label, tone, detail, size = "md", mono, running }) => {
                const Icon = ICON[tone];
                const extra = running ? ` · ${running}` : "";
                return (_jsxs("span", { role: "img", "data-tone": tone, title: detail ? `${detail}${extra}` : undefined, "aria-label": `${label} : ${WORD[tone]}${extra}${detail ? `. ${detail}` : ""}`, className: cx("relative box-border inline-flex h-8 min-w-0 shrink-0 items-center justify-center gap-[5px] rounded-sm px-1.5 text-xs font-semibold whitespace-nowrap text-fg", "forced-colors:border forced-colors:border-solid forced-colors:border-[CanvasText]", size === "sm" ? "basis-[72px]" : "basis-[84px]", TILE_TONE[tone]), children: [_jsx(Icon, { size: 15 }), _jsx("span", { className: cx("min-w-0 truncate", mono && "font-mono"), children: label }), running ? (_jsx("i", { "aria-hidden": true, className: "absolute top-[3px] right-[3px] size-[7px] rounded-full bg-running shadow-[0_0_0_2px_color-mix(in_oklch,var(--running)_25%,transparent)] motion-safe:animate-pulse forced-colors:bg-[Highlight]" })) : null] }, id));
            }), segments ? (_jsx("span", { role: "img", "aria-label": `${segments.label} · ${segmentDetail || "aucun environnement"}`, title: segmentDetail || undefined, className: "flex h-8 min-w-0 flex-1 basis-0 gap-[3px]", children: (shown ?? [{ id: "aucun", name: segments.label, tone: "none", label: "aucun environnement" }]).map(({ id, tone }) => (_jsx("span", { "data-tone": tone, className: cx("box-border min-w-0 flex-1 basis-0 rounded-sm forced-colors:border forced-colors:border-solid forced-colors:border-[CanvasText] forced-colors:forced-color-adjust-none", SEGMENT_TONE[tone]) }, id))) })) : null] }));
}
