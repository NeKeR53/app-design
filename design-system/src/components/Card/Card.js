import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { Button as RACButton } from "react-aria-components/Button";
import { Link as RACLink } from "react-aria-components/Link";
import { buttonReset, cx } from "../../lib/cx";
import { hueStyle } from "../../lib/hue";
import { useMessages } from "../../provider/SocleProvider";
import { Sparkline } from "../Chart/Chart";
import { ArrowDown, ArrowUp, Minus } from "../../icons";
import { ActionBar } from "../../patterns/ActionBar/ActionBar";
import { ReloadBar } from "../../lib/results";
import { Skeleton } from "../Skeleton/Skeleton";
const TONE = {
    positive: "text-success",
    negative: "text-danger",
    neutral: "text-fg-3",
};
const TREND_OF_TONE = { positive: "up", negative: "down", neutral: "flat" };
const TREND_ICON = { up: ArrowUp, down: ArrowDown, flat: Minus };
/**
 * Surface, trait fin, rayon 12 px, sans ombre (D-001, D-040). Cliquable : survol `--hover`, anneau `--focus` autour de la carte.
 * Le fondu ne vaut que pendant le survol (D-424) : au repos, un changement de thème passe le fond d'un coup, en même
 * temps que les textes ; un fond en fondu sous des textes déjà changés passait sous le contraste minimal.
 */
const ROOT = cx("socle-box relative flex min-w-0 flex-col gap-2 rounded-lg border border-line bg-surface p-(--pad) font-sans text-md text-fg", "has-[[data-card-target][data-hovered]]:transition-colors has-[[data-card-target][data-hovered]]:duration-[var(--dur-fast)] has-[[data-card-target][data-hovered]]:ease-standard", "has-[[data-card-target][data-hovered]]:bg-hover", "has-[[data-card-target][data-pressed]]:bg-selected", 
// Choisie : bord `--accent` doublé vers l'intérieur (2 px en tout), jamais rogné par une zone qui défile (D-539).
"data-selected:border-accent data-selected:shadow-[inset_0_0_0_1px_var(--accent)]", "forced-colors:data-selected:outline-2 forced-colors:data-selected:outline-solid forced-colors:data-selected:outline-[color:Highlight] forced-colors:data-selected:-outline-offset-2", "has-[[data-card-target][data-focus-visible]]:outline-1 has-[[data-card-target][data-focus-visible]]:outline-solid has-[[data-card-target][data-focus-visible]]:outline-focus has-[[data-card-target][data-focus-visible]]:-outline-offset-1");
/** La cible couvre toute la carte par un pseudo-élément ; le texte garde l'aspect d'un titre. */
const TARGET = cx(buttonReset, "cursor-pointer text-left text-inherit no-underline outline-none", "after:absolute after:inset-0 after:rounded-lg after:content-['']");
/** Action sans icône ni rôle principal : en zone `row`, elle va dans « … ». */
function menuOnly(action) {
    const copy = { ...action };
    delete copy.icon;
    delete copy.primary;
    return copy;
}
function Delta({ delta }) {
    const m = useMessages();
    const tone = delta.tone ?? "neutral";
    const Icon = TREND_ICON[delta.trend ?? TREND_OF_TONE[tone]];
    return (_jsxs("span", { "data-tone": tone, className: cx("inline-flex items-center gap-1 text-sm", TONE[tone]), children: [_jsx(Icon, { size: 14 }), _jsx("span", { children: delta.text }), tone !== "neutral" && _jsxs("span", { className: "sr-only", children: [" (", m.cardDeltaTone(tone), ")"] })] }));
}
export function Card(props) {
    const m = useMessages();
    const { headingLevel = 3, href, onPress, actions, isSelected = false } = props;
    const metric = props.variant === "metric";
    const icon = props.variant === "metric" ? undefined : props.icon;
    const corner = props.variant === "metric" ? undefined : props.corner;
    const bottomCorner = props.variant === "metric" ? undefined : props.bottomCorner;
    const hue = props.variant === "metric" ? undefined : props.hue;
    const meta = props.variant === "metric" ? undefined : props.meta;
    const name = metric ? props.label : props.title;
    const clickable = Boolean(href || onPress) && Boolean(name);
    const Heading = `h${headingLevel}`;
    const target = !clickable ? (name) : href ? (_jsx(RACLink, { href: href, ...(onPress ? { onPress } : {}), ...(isSelected ? { "aria-current": true } : {}), "data-card-target": "", className: TARGET, children: name })) : (_jsx(RACButton, { ...(onPress ? { onPress } : {}), ...(isSelected ? { "aria-current": true } : {}), "data-card-target": "", className: TARGET, children: name }));
    const heading = name ? (_jsx(Heading, { className: cx("m-0 min-w-0 leading-snug", metric ? "text-sm font-normal text-fg-3" : "text-md font-heading text-fg"), children: target })) : null;
    // Carte cliquable : les actions passent toutes dans « … », hors du lien (icônes retirées : zone `row`, aucune icône visible).
    const menu = clickable && actions && actions.length > 0 ? (_jsx("div", { className: "relative z-10 -my-1 -mr-1 shrink-0", children: _jsx(ActionBar, { zone: "row", actions: actions.map(menuOnly), ...(name ? { subject: name } : {}) }) })) : null;
    const loading = metric && props.isLoading === true;
    const refreshing = metric && !loading && props.isRefreshing === true;
    return (_jsxs("div", { className: ROOT, ...(clickable ? { "data-clickable": "" } : {}), ...(isSelected ? { "data-selected": "" } : {}), ...(loading || refreshing ? { "aria-busy": true } : {}), children: [refreshing && _jsx(ReloadBar, { placement: "overlay", label: m.refreshing }), (heading || menu || corner) && (_jsxs("div", { className: "flex min-w-0 items-start justify-between gap-2", children: [icon && heading ? (_jsxs("div", { className: "flex min-w-0 items-center gap-2", children: [_jsx("span", { "aria-hidden": true, ...hueStyle(hue), className: cx("inline-grid size-4 shrink-0 place-items-center [&>svg]:size-4", hue && "socle-hue"), children: icon }), heading] })) : (heading), corner || menu ? (_jsxs("div", { className: "relative z-10 -my-1 flex shrink-0 items-center gap-1", children: [corner, menu] })) : null] })), meta !== undefined && meta !== null && (_jsx("div", { "data-card-meta": "", className: "flex min-h-[22px] min-w-0 items-center gap-2 overflow-hidden text-sm whitespace-nowrap text-fg-2 [&>svg]:shrink-0 [&>svg]:text-fg-3", children: meta })), metric ? (loading ? (_jsx("div", { role: "status", "aria-label": m.loading, "data-card-value-loading": "", className: "flex h-[1.25em] items-center text-2xl", children: _jsx(Skeleton, { width: "45%", height: "0.8em" }) })) : (_jsxs(_Fragment, { children: [_jsx("div", { className: "text-2xl leading-tight font-semibold text-fg tabular-nums", children: props.value }), props.delta && _jsx(Delta, { delta: props.delta }), props.trend && props.trend.length > 1 && _jsx(Sparkline, { values: props.trend, label: props.trendLabel ?? props.label })] }))) : ((props.children !== undefined || bottomCorner) &&
                (bottomCorner ? (_jsxs("div", { className: "flex min-w-0 items-end justify-between gap-2", children: [_jsx("div", { className: "min-w-0", children: props.children }), _jsx("div", { className: "relative z-10 flex shrink-0 flex-wrap items-center justify-end gap-1", children: bottomCorner })] })) : (_jsx("div", { className: "min-w-0", children: props.children })))), !clickable && actions && actions.length > 0 && (_jsx("div", { className: "mt-1 flex justify-end", children: _jsx(ActionBar, { zone: "section", actions: actions, ...(name ? { subject: name } : {}) }) }))] }));
}
