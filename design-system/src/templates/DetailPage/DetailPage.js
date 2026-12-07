import { jsx as _jsx, Fragment as _Fragment, jsxs as _jsxs } from "react/jsx-runtime";
/*
 * Gabarit d'un élément ouvert en entier. Spec : DetailPage.spec.md. Décisions : D-210 à D-216, D-426.
 */
import { Fragment } from "react";
import { Link as RACLink } from "react-aria-components/Link";
import { Button as RACButton } from "react-aria-components/Button";
import { buttonReset, cx, focusRing } from "../../lib/cx";
import { ChevronLeft } from "../../icons";
import { useMessages } from "../../provider/SocleProvider";
import { ActionBar } from "../../patterns/ActionBar/ActionBar";
import { Badge } from "../../components/Badge/Badge";
import { Skeleton, SkeletonGroup } from "../../components/Skeleton/Skeleton";
import { ReloadBar } from "../../lib/results";
import { PageColumn, PageEmptyState, PageError, PageSection, PageSkeleton } from "../Page/Page";
const BACK = "inline-flex items-center gap-0.5 -ml-0.5 mb-1.5 rounded-sm px-0.5 text-sm text-fg-2 no-underline data-hovered:text-fg data-hovered:underline " + focusRing;
function BackLink({ back }) {
    const m = useMessages();
    const inner = (_jsxs(_Fragment, { children: [_jsx(ChevronLeft, { size: 14 }), back.label] }));
    const common = { "aria-label": m.backTo(back.label), ...(back.onPress ? { onPress: back.onPress } : {}) };
    return back.href !== undefined ? (_jsx(RACLink, { href: back.href, ...common, className: BACK, children: inner })) : (_jsx(RACButton, { ...common, className: cx(buttonReset, BACK), children: inner }));
}
/** Élément ouvert : en-tête fixe, sections séparées par des traits (D-210). */
export function DetailPage({ title, back, status, meta, actions, onActionError, onActionDone, width = "text", state = "ready", onRetry, isRefreshing = false, notFound, children, }) {
    const m = useMessages();
    const ready = state === "ready";
    const refreshing = isRefreshing && ready;
    const showTitle = title !== undefined && title !== "";
    const content = state === "loading" ? (_jsx(PageSkeleton, { divided: true })) : state === "error" ? (_jsx("div", { className: "py-(--pad)", children: _jsx(PageError, { onRetry: onRetry }) })) : state === "not-found" ? (_jsx("div", { className: "py-(--pad)", children: _jsx(PageEmptyState, { empty: notFound ?? { title: m.notFoundTitle } }) })) : (children);
    return (_jsxs("div", { className: "socle-detail-page flex h-full min-h-0 flex-col bg-surface font-sans text-md text-fg", children: [_jsx("header", { className: "shrink-0 border-b border-line", children: _jsxs(PageColumn, { width: width, layout: "pt-(--pad) pb-[calc(var(--pad)-2px)]", children: [back && _jsx(BackLink, { back: back }), _jsxs("div", { className: "flex items-start gap-3", children: [_jsx("div", { className: "min-w-0 flex-1", children: showTitle ? (_jsxs(_Fragment, { children: [_jsxs("div", { className: "flex flex-wrap items-center gap-x-2.5 gap-y-1", children: [_jsx("h1", { className: "m-0 text-xl leading-tight font-heading [overflow-wrap:anywhere] text-fg", children: title }), status && ready && _jsx(Badge, { tone: status.tone ?? "neutral", children: status.label })] }), meta && meta.length > 0 && ready && (_jsx("p", { className: "m-0 mt-1 flex flex-wrap items-center text-sm text-fg-2", children: meta.map((item, i) => (_jsxs(Fragment, { children: [i > 0 && (_jsx("span", { "aria-hidden": true, className: "mx-1.5 text-fg-3", children: "\u00B7" })), _jsx("span", { className: "inline-flex items-center gap-1", children: item })] }, i))) }))] })) : state === "loading" ? (_jsx(SkeletonGroup, { children: _jsxs("div", { className: "flex flex-col gap-2 py-1", children: [_jsx(Skeleton, { width: "55%", height: 16 }), _jsx(Skeleton, { width: "35%" })] }) })) : null }), ready && actions && actions.length > 0 && (_jsx(ActionBar, { actions: actions, zone: "header", ...(title ? { subject: title } : {}), ...(onActionError ? { onError: onActionError } : {}), ...(onActionDone ? { onDone: onActionDone } : {}) }))] })] }) }), _jsxs("div", { "data-page-content": true, ...(refreshing ? { "aria-busy": true } : {}), className: "socle-focus-scroll min-h-0 flex-1 overflow-auto", children: [refreshing && _jsx(ReloadBar, { placement: "flush", label: m.refreshing }), _jsx(PageColumn, { width: width, layout: "[&>section]:py-5 [&>section+section]:border-t [&>section+section]:border-line", children: content })] })] }));
}
DetailPage.Section = PageSection;
