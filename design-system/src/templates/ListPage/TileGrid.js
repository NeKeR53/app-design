import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { GridList, GridListItem } from "react-aria-components/GridList";
import { Checkbox } from "react-aria-components/Checkbox";
import { cx, insetFocusRing } from "../../lib/cx";
import { ErrorBanner, highlight, LoadError, NoResults, ReloadBar } from "../../lib/results";
import { Check, File, FileArchive, FileImage, FileText } from "../../icons";
import { useRowMenu } from "../../components/DropdownMenu/DropdownMenu";
import { Badge } from "../../components/Badge/Badge";
import { ItemActions } from "../../components/List/List";
import { Skeleton as Bar, SkeletonGroup } from "../../components/Skeleton/Skeleton";
import { OverflowTooltip } from "../../components/Tooltip/OverflowTooltip";
const IMAGE = /^(png|jpe?g|gif|webp|avif|svg|heic|bmp|tiff?)$/;
const TEXT = /^(pdf|docx?|odt|rtf|txt|md|pages)$/;
const ARCHIVE = /^(zip|rar|7z|tar|gz|tgz|bz2)$/;
/** Icône du type de fichier : texte, image, archive, ou fichier. */
function typeIcon(type) {
    const t = (type ?? "").toLowerCase().replace(/^\./, "");
    if (IMAGE.test(t))
        return _jsx(FileImage, {});
    if (TEXT.test(t))
        return _jsx(FileText, {});
    if (ARCHIVE.test(t))
        return _jsx(FileArchive, {});
    return _jsx(File, {});
}
/** Aperçu 4:3 : l'image recadrée par le haut, ou l'icône du type et son nom en capitales. */
export function TilePreview({ thumbnail, size = "tile" }) {
    const type = thumbnail?.type?.replace(/^\./, "").slice(0, 5).toUpperCase();
    if (thumbnail?.src)
        return _jsx("img", { src: thumbnail.src, alt: "", decoding: "async", loading: "lazy", draggable: false, className: "block size-full object-cover object-top" });
    // Ni image ni type (une photo qui manque) : l'aperçu reste vide, sans icône trompeuse.
    if (!type)
        return null;
    if (size === "row")
        return _jsx("span", { className: "inline-grid size-full place-items-center text-fg-3 [&>svg]:size-5", children: typeIcon(type) });
    return (_jsxs("span", { className: "flex size-full flex-col items-center justify-center gap-1.5 text-fg-3", children: [_jsx("span", { className: "[&>svg]:size-8", children: typeIcon(type) }), type && _jsx("span", { className: "text-xs font-medium tracking-wide", children: type })] }));
}
export function TileGrid({ label, items, selectionMode = "single", selectedKeys, onSelectionChange, onAction, itemActions, isLoading, hasError, onRetry, updatedAt, searchTerms, onClearSearch }) {
    const terms = searchTerms?.filter(Boolean) ?? [];
    const firstLoad = isLoading && items.length === 0;
    const empty = !isLoading && !hasError && items.length === 0 && terms.length > 0;
    // Clic droit ou appui long : le menu « … » de la vignette (D-066).
    const { rowMenuProps } = useRowMenu();
    const renderTile = (it) => (_jsxs(GridListItem, { id: it.id, textValue: it.title, className: cx("group/item relative flex min-w-0 cursor-default flex-col overflow-hidden rounded-lg border border-line bg-surface outline-none", "data-hovered:border-line-strong data-selected:border-line-strong data-selected:bg-row-selected", insetFocusRing), children: [_jsx("span", { "aria-hidden": true, "data-tile-preview": "", className: "relative block aspect-[4/3] overflow-hidden border-b border-line bg-surface-side", children: _jsx(TilePreview, { thumbnail: it.thumbnail }) }), selectionMode === "multiple" && (_jsx("span", { className: "absolute top-2 left-2", children: _jsx(Checkbox, { slot: "selection", className: "group/cb invisible inline-grid size-4 shrink-0 place-items-center rounded-sm border-[1.5px] border-fg-3 bg-surface text-accent-fg group-data-hovered/item:visible group-data-focus-visible/item:visible data-selected:visible data-selected:border-accent data-selected:bg-accent pointer-coarse:visible", children: ({ isSelected }) => isSelected && _jsx(Check, { size: 12 }) }) })), itemActions && (_jsx("span", { className: "absolute top-1.5 right-1.5 rounded-md bg-surface", children: _jsx(ItemActions, { actions: itemActions(it).slice(0, 2) }) })), _jsxs("span", { className: "flex min-w-0 flex-col gap-0.5 px-3 pt-2 pb-2.5", children: [_jsx(OverflowTooltip, { text: it.title, textClass: "min-w-0 truncate font-medium text-fg", children: highlight(it.title, terms) }), it.subtitle && (_jsx(OverflowTooltip, { text: it.subtitle, textClass: "min-w-0 truncate text-sm text-fg-2", children: highlight(it.subtitle, terms) })), (it.meta || it.status) && (_jsxs("span", { className: "mt-1 flex min-h-5 min-w-0 items-center gap-2 text-sm", children: [it.meta && _jsx("span", { className: "min-w-0 flex-1 truncate text-fg-2 tabular-nums", children: it.meta }), it.status && (_jsx("span", { className: "ml-auto shrink-0", children: _jsx(Badge, { tone: it.status.tone, children: it.status.label }) }))] }))] })] }, it.id));
    return (_jsxs("div", { className: "socle-box relative flex min-h-0 flex-1 flex-col font-sans text-md text-fg", ...rowMenuProps, children: [isLoading && items.length > 0 && _jsx(ReloadBar, {}), hasError && items.length > 0 && _jsx(ErrorBanner, { onRetry: onRetry, updatedAt: updatedAt }), hasError && items.length === 0 ? (_jsx(LoadError, { onRetry: onRetry })) : firstLoad ? (_jsx(TileSkeleton, {})) : empty ? (_jsx(NoResults, { terms: terms, onClearSearch: onClearSearch })) : (_jsx(GridList, { "aria-label": label, "aria-busy": isLoading || undefined, layout: "grid", selectionMode: selectionMode, selectionBehavior: "replace", ...(selectedKeys ? { selectedKeys } : {}), ...(onSelectionChange ? { onSelectionChange: (k) => onSelectionChange(k === "all" ? new Set(items.map((i) => i.id)) : k) } : {}), ...(onAction ? { onAction: (k) => onAction(String(k)) } : {}), "data-tile-grid": "", className: "grid min-h-0 flex-1 auto-rows-max grid-cols-[repeat(auto-fill,minmax(200px,1fr))] content-start gap-3 overflow-auto p-1.5 outline-none socle-focus-scroll", children: items.map(renderTile) }))] }));
}
function TileSkeleton() {
    return (_jsx(SkeletonGroup, { delay: 0, children: _jsx("div", { className: "grid grid-cols-[repeat(auto-fill,minmax(200px,1fr))] gap-3 p-1.5", children: Array.from({ length: 8 }, (_, i) => (_jsxs("div", { className: "flex flex-col overflow-hidden rounded-lg border border-line", children: [_jsx("span", { className: "block aspect-[4/3] bg-surface-side" }), _jsxs("span", { className: "flex flex-col gap-2 px-3 py-3", children: [_jsx(Bar, { width: `${50 + ((i * 7) % 30)}%` }), _jsx(Bar, { width: `${30 + ((i * 3) % 15)}%` })] })] }, i))) }) }));
}
