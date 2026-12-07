import { Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { GridList, GridListHeader, GridListItem, GridListSection } from "react-aria-components/GridList";
import { DropIndicator, useDragAndDrop } from "react-aria-components/useDragAndDrop";
import { ListLayout, Virtualizer } from "react-aria-components/Virtualizer";
import { Button } from "react-aria-components/Button";
import { Checkbox } from "react-aria-components/Checkbox";
import { buttonReset, cx, focusRing, insetFocusRing } from "../../lib/cx";
import { ErrorBanner, highlight, LoadError, NoResults, ReloadBar, RetryButton } from "../../lib/results";
import { Check, GripVertical } from "../../icons";
import { DropdownMenu, useRowMenu } from "../DropdownMenu/DropdownMenu";
import { useMessages } from "../../provider/SocleProvider";
import { Tooltip } from "../Tooltip/Tooltip";
import { Badge } from "../Badge/Badge";
import { Skeleton as Bar, SkeletonGroup } from "../Skeleton/Skeleton";
import { OverflowTooltip } from "../Tooltip/OverflowTooltip";
import { Toggle } from "../Toggle/Toggle";
const VISUAL = {
    icon: "w-4 text-fg-2",
    avatar: "size-8 rounded-full bg-field text-xs font-semibold text-fg overflow-hidden",
    thumbnail: "size-10 rounded-md bg-field text-fg-3 overflow-hidden",
};
/** Seuil de virtualisation (D-475). */
const VIRTUAL_FROM = 100;
function MaybeVirtual({ virtual, estimatedRowHeight, children }) {
    if (!virtual)
        return _jsx(_Fragment, { children: children });
    return (_jsx(Virtualizer, { layout: ListLayout, layoutOptions: { estimatedRowHeight }, children: children }));
}
export function List({ label, items, groups, leading, dividers = true, selectionMode = "single", selectedKeys, onSelectionChange, onAction, itemActions, itemToggle, totalCount, onLoadMore, onMove, isLoading, hasError, onRetry, updatedAt, searchTerms, onClearSearch, }) {
    const m = useMessages();
    const all = groups ? groups.flatMap((g) => g.items) : (items ?? []);
    const terms = searchTerms?.filter(Boolean) ?? [];
    const twoLines = all.some((i) => i.subtitle);
    // Au-delà de VIRTUAL_FROM éléments sans groupes, seuls les éléments visibles existent dans la page (D-475) ; les
    // hauteurs sont estimées puis mesurées. Les listes groupées restent natives : leurs en-têtes restent collés.
    const virtual = !groups && all.length > VIRTUAL_FROM;
    const firstLoad = isLoading && all.length === 0;
    const empty = !isLoading && !hasError && all.length === 0 && terms.length > 0;
    // Clic droit ou appui long sur tactile : le menu « … » de la ligne (D-066, D-007).
    const { rowMenuProps } = useRowMenu();
    // Réordonner (D-517) : glisser-déposer de React Aria, entre les éléments seulement.
    const byId = new Map(all.map((i) => [i.id, i]));
    const { dragAndDropHooks } = useDragAndDrop({
        getItems: (keys) => [...keys].map((k) => ({ "text/plain": byId.get(String(k))?.title ?? String(k) })),
        onReorder: (e) => {
            if (e.target.dropPosition === "on")
                return;
            onMove?.([...e.keys].map(String), { id: String(e.target.key), position: e.target.dropPosition });
        },
        renderDropIndicator: (target) => _jsx(DropIndicator, { target: target, className: "relative h-0 outline-none data-drop-target:before:absolute data-drop-target:before:inset-x-0 data-drop-target:before:-top-px data-drop-target:before:h-0.5 data-drop-target:before:bg-accent" }),
        isDisabled: !onMove,
    });
    const renderItem = (it) => {
        const toggle = itemToggle?.(it);
        return (_jsxs(GridListItem, { id: it.id, textValue: it.title, className: cx(
            // Traits horizontaux, sans rayon (D-068) ; sélection fixe au survol (D-039).
            "group/item flex cursor-default items-center gap-3 outline-none", 
            // Sans trait, la liste est posée dans une section : elle s'aligne sur son contenu, sans retrait (D-400).
            // Le fond du survol déborde de 8 px de chaque côté, aux coins arrondis : le texte ne touche pas son bord (D-542).
            dividers ? "border-b border-line px-3" : "rounded-md px-2", twoLines ? "min-h-(--row2-h) py-1.5" : "min-h-(--row-h)", 
            // Sur tactile, 44 px au moins (List.spec.md, Taille d'écran).
            "pointer-coarse:min-h-11", "data-hovered:bg-hover data-selected:bg-row-selected data-selected:data-hovered:bg-row-selected", insetFocusRing), children: [onMove && (_jsx(Button, { slot: "drag", "aria-label": m.moveItem(it.title), className: cx(buttonReset, "-ml-1.5 inline-grid size-[22px] shrink-0 cursor-grab place-items-center rounded-sm text-fg-3 opacity-0 group-data-focus-visible/item:opacity-100 group-data-hovered/item:opacity-100 data-focus-visible:opacity-100 data-hovered:bg-hover data-hovered:text-fg pointer-coarse:opacity-100 [&>svg]:size-3.5", focusRing), children: _jsx(GripVertical, {}) })), selectionMode === "multiple" && (_jsx(Checkbox, { slot: "selection", className: "group/cb invisible inline-grid size-4 shrink-0 place-items-center rounded-sm border-[1.5px] border-fg-3 bg-surface text-accent-fg group-data-hovered/item:visible group-data-focus-visible/item:visible data-selected:visible data-selected:border-accent data-selected:bg-accent pointer-coarse:visible", children: ({ isSelected }) => isSelected && _jsx(Check, { size: 12 }) })), leading && (_jsx("span", { className: cx("inline-grid shrink-0 place-items-center", VISUAL[leading], !twoLines && leading !== "icon" && "size-6"), children: it.visual })), _jsxs("span", { className: "flex min-w-0 flex-1 flex-col", children: [_jsxs("span", { className: "flex h-lh min-w-0 items-center gap-2", children: [_jsx(OverflowTooltip, { text: it.title, textClass: "min-w-0 flex-1 truncate text-fg", children: highlight(it.title, terms) }), it.meta && (_jsx("span", { className: cx("shrink-0 text-sm text-fg-3 tabular-nums group-data-selected/item:text-fg-2", itemActions && "group-data-focus-visible/item:hidden group-data-hovered/item:hidden group-data-selected/item:hidden group-has-[[aria-haspopup][aria-expanded=true]]/item:hidden"), children: it.meta })), itemActions && _jsx(ItemActions, { actions: itemActions(it).slice(0, 2) })] }), twoLines && (_jsxs("span", { className: "flex min-w-0 items-center gap-2 text-sm", children: [_jsx(OverflowTooltip, { text: it.subtitle ?? "", textClass: "min-w-0 flex-1 truncate text-fg-2", children: highlight(it.subtitle ?? "", terms) }), it.unread ? (_jsx("span", { role: "img", "aria-label": m.unread, className: "size-2 shrink-0 rounded-full bg-highlight" })) : (it.status && _jsx(Badge, { tone: it.status.tone, children: it.status.label }))] }))] }), itemToggle && (_jsx("span", { className: "inline-flex w-[30px] shrink-0 items-center", children: toggle && (_jsx(Toggle, { hideLabel: true, isSelected: toggle.isSelected, onChange: toggle.onChange, ...(toggle.isDisabled ? { isDisabled: true } : {}), children: toggle.label })) }))] }, it.id));
    };
    return (_jsxs("div", { className: "socle-box relative flex min-h-0 flex-1 flex-col font-sans text-md text-fg", ...rowMenuProps, children: [isLoading && all.length > 0 && _jsx(ReloadBar, {}), hasError && all.length > 0 && _jsx(ErrorBanner, { onRetry: onRetry, updatedAt: updatedAt }), hasError && all.length === 0 ? (_jsx(LoadError, { onRetry: onRetry })) : firstLoad ? (_jsx(Skeleton, { twoLines: true })) : empty ? (_jsx(NoResults, { terms: terms, onClearSearch: onClearSearch })) : (_jsx(MaybeVirtual, { virtual: virtual, estimatedRowHeight: twoLines ? 52 : 34, children: _jsx(GridList, { "aria-label": label, "aria-busy": isLoading || undefined, selectionMode: selectionMode, selectionBehavior: "replace", ...(selectedKeys ? { selectedKeys } : {}), ...(onSelectionChange ? { onSelectionChange: (k) => onSelectionChange(k === "all" ? new Set(all.map((i) => i.id)) : k) } : {}), ...(onAction ? { onAction: (k) => onAction(String(k)) } : {}), ...(onMove ? { dragAndDropHooks } : {}), className: cx("min-h-0 flex-1 overflow-auto outline-none data-drop-target:outline-none", !dividers && "-mx-2", virtual && "max-h-dvh"), children: groups
                        ? groups.map((g) => (_jsxs(GridListSection, { id: g.id, "aria-label": g.title, children: [_jsx(GridListHeader, { className: "sticky top-0 z-[1] bg-surface px-3 pt-3 pb-1 text-sm text-fg-3", children: g.title }), g.items.map(renderItem)] }, g.id)))
                        : all.map(renderItem) }) })), totalCount !== undefined && all.length > 0 && (_jsxs("div", { className: "flex items-center gap-3 px-3 py-3 text-sm text-fg-3 tabular-nums", "aria-live": "polite", children: [m.countOf(all.length, totalCount), onLoadMore && all.length < totalCount && _jsx(RetryButton, { onRetry: onLoadMore, children: m.showMore })] }))] }));
}
/** Actions d'un élément, au survol, au focus ou à la sélection (D-066). Usage interne : List, grille de ListPage. */
export function ItemActions({ actions }) {
    return (_jsx("span", { className: "hidden shrink-0 gap-0.5 group-data-focus-visible/item:flex group-data-hovered/item:flex group-data-selected/item:flex group-has-[[aria-haspopup][aria-expanded=true]]/item:flex", children: actions.map((a) => {
            const button = (_jsx(Tooltip, { content: a.label, children: _jsx(Button, { "aria-label": a.label, ...(a.menu ? { "data-row-menu": "" } : {}), ...(a.onPress ? { onPress: a.onPress } : {}), className: cx(buttonReset, "inline-grid size-[22px] place-items-center rounded-sm text-fg-2 data-hovered:bg-selected data-hovered:text-fg [&>svg]:size-3.5", focusRing), children: a.icon }) }));
            return a.menu ? (_jsx(DropdownMenu, { label: a.label, placement: "bottom end", trigger: button, children: a.menu }, a.label)) : (_jsx("span", { children: button }, a.label));
        }) }));
}
function Skeleton({ twoLines }) {
    return (_jsx(SkeletonGroup, { delay: 0, children: Array.from({ length: 6 }, (_, i) => (_jsxs("div", { className: cx("flex flex-col justify-center gap-2 border-b border-line px-3", twoLines ? "min-h-(--row2-h)" : "min-h-(--row-h)"), children: [_jsx(Bar, { width: `${40 + ((i * 7) % 25)}%` }), twoLines && _jsx(Bar, { width: `${24 + ((i * 3) % 10)}%` })] }, i))) }));
}
