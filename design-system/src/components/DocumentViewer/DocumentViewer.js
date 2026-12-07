import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
/*
 * Aperçu d'un document : PDF (pdf.js, fourni par l'app) ou image.
 * Spec : DocumentViewer.spec.md (D-310 à D-316, D-412). Repris de DocumentViewer d'Alfred.
 */
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Toolbar } from "react-aria-components/Toolbar";
import { Download, FitPage, FitWidth, ChevronLeft, ChevronRight, ZoomIn, ZoomOut } from "../../icons";
import { cx, nativeInsetFocusRing } from "../../lib/cx";
import { useMessages } from "../../provider/SocleProvider";
import { ActionBar } from "../../patterns/ActionBar/ActionBar";
import { Button } from "../Button/Button";
import { Separator } from "../Separator/Separator";
import { EmptyState } from "../EmptyState/EmptyState";
import { IconButton } from "../IconButton/IconButton";
import { Skeleton, SkeletonGroup } from "../Skeleton/Skeleton";
import { extensionOf, loadDocument } from "./documentSource";
import { DocumentError, openPdf, renderPdfPage } from "./pdf";
/** Paliers de zoom (D-313). */
export const ZOOM_STEPS = [0.25, 0.5, 0.75, 1, 1.25, 1.5, 2, 3, 4];
const MIN = ZOOM_STEPS[0];
const MAX = ZOOM_STEPS[ZOOM_STEPS.length - 1];
const clamp = (v) => Math.min(MAX, Math.max(MIN, v));
const frame = (height) => cx("socle-box flex min-w-0 flex-col overflow-hidden rounded-lg border border-line bg-surface font-sans text-fg", height === "fill" ? "min-h-0 flex-1" : "h-[min(720px,max(360px,calc(100dvh-200px)))]");
export function DocumentViewer(props) {
    const { label, name, type, loadPdf, onDownload, actions = [], height = "fixed", page, initialZoom } = props;
    const m = useMessages();
    const sourceKey = props.src ?? props.data;
    const [attempt, setAttempt] = useState(0);
    const [shown, setShown] = useState({ state: "loading" });
    const loadPdfRef = useRef(loadPdf);
    loadPdfRef.current = loadPdf;
    useEffect(() => {
        let active = true;
        const urls = [];
        let destroy;
        setShown({ state: "loading" });
        const source = props.data !== undefined ? { data: props.data } : { src: props.src };
        void (async () => {
            let loaded;
            try {
                loaded = await loadDocument(source, { name, type, track: (url) => urls.push(url) });
            }
            catch {
                throw new DocumentError("read");
            }
            if (loaded.format !== "pdf")
                return { state: "ready", loaded };
            const pdf = await openPdf(loadPdfRef.current, loaded.bytes);
            destroy = pdf.destroy;
            return { state: "ready", loaded, pdf: { document: pdf.document, sizes: pdf.sizes } };
        })().then((next) => {
            if (active)
                setShown(next);
            else
                destroy?.();
        }, (cause) => {
            if (active)
                setShown({ state: "failed", kind: cause instanceof DocumentError ? cause.kind : "read" });
        });
        return () => {
            active = false;
            destroy?.();
            for (const url of urls)
                URL.revokeObjectURL(url);
        };
        // `props.src`/`props.data` sont l'identité de la source ; `attempt` relance la lecture.
    }, [sourceKey, name, type, attempt]);
    const fileName = (shown.state === "ready" && shown.loaded.name) || name || label;
    if (shown.state !== "ready" || shown.loaded.format === null) {
        const message = shown.state === "loading" ? (_jsx("div", { className: "flex flex-1 justify-center overflow-hidden bg-surface-side p-4", children: _jsx(SkeletonGroup, { label: m.readingDocument, children: _jsx(Skeleton, { shape: "rect", width: 420, height: 560 }) }) })) : (_jsx("div", { className: "grid flex-1 place-items-center overflow-auto", children: shown.state === "failed" ? (_jsx(EmptyState, { size: "compact", title: m.documentUnreadable, description: { password: m.pdfPassword, invalid: m.pdfInvalid, unavailable: m.pdfUnavailable, read: m.documentReadFailed }[shown.kind], action: _jsx(Button, { size: "sm", onPress: () => setAttempt((a) => a + 1), children: m.retry }) })) : (_jsx(EmptyState, { size: "compact", title: m.unsupportedFormat, description: m.unsupportedFormatText(describeKind(shown.loaded) || m.unknownFormat), ...(onDownload ? { action: _jsx(Button, { size: "sm", icon: _jsx(Download, {}), onPress: onDownload, children: m.download }) } : {}) })) }));
        return (_jsxs("section", { className: frame(height), "aria-label": label, children: [_jsx(Bar, { position: fileName, onDownload: onDownload, actions: actions, subject: label }), message] }));
    }
    return (_jsx(Viewer, { frameClass: frame(height), label: label, name: fileName, loaded: shown.loaded, pdf: shown.pdf, onDownload: onDownload, actions: actions, page: page, initialZoom: initialZoom }, String(attempt)));
}
function describeKind(loaded) {
    const extension = extensionOf(loaded.name);
    return extension ? `.${extension}` : loaded.mime || "";
}
/** Barre d'outils (D-312). */
function Bar({ position, onDownload, actions, subject, zoom, pages, }) {
    const m = useMessages();
    const sep = (_jsx("span", { className: "flex h-4 items-center", children: _jsx(Separator, { orientation: "vertical" }) }));
    const end = onDownload !== undefined || actions.some((a) => !a.isHidden);
    return (_jsxs(Toolbar, { "aria-label": m.documentToolbar, className: "flex h-(--bar-h) shrink-0 items-center gap-0.5 border-b border-line pr-1.5 pl-3 text-sm", children: [_jsx("span", { "aria-live": "polite", className: "mr-auto min-w-0 truncate text-fg-2 tabular-nums", children: position }), pages && (_jsxs(_Fragment, { children: [_jsx(IconButton, { icon: _jsx(ChevronLeft, {}), label: m.previousPage, isDisabled: pages.current <= 1, onPress: () => pages.go(pages.current - 1) }), _jsx(IconButton, { icon: _jsx(ChevronRight, {}), label: m.nextPage, isDisabled: pages.current >= pages.total, onPress: () => pages.go(pages.current + 1) }), sep] })), zoom && (_jsxs(_Fragment, { children: [_jsx(IconButton, { icon: _jsx(ZoomOut, {}), label: m.zoomOut, shortcut: "Mod+-", isDisabled: !zoom.canOut, onPress: zoom.out }), _jsx("span", { className: "min-w-12 text-center text-fg tabular-nums", children: m.zoomPercent(zoom.percent) }), _jsx(IconButton, { icon: _jsx(ZoomIn, {}), label: m.zoomIn, shortcut: "Mod+=", isDisabled: !zoom.canIn, onPress: zoom.in }), _jsx(IconButton, { icon: _jsx(FitWidth, {}), label: m.fitWidth, shortcut: "Mod+0", isSelected: zoom.fit, onChange: zoom.toFit }), _jsx(IconButton, { icon: _jsx(FitPage, {}), label: m.fitPage, isSelected: zoom.fitPage, onChange: zoom.toFitPage }), end && sep] })), onDownload && _jsx(IconButton, { icon: _jsx(Download, {}), label: m.download, onPress: onDownload }), actions.length > 0 && _jsx(ActionBar, { actions: actions, zone: "toolbar", subject: subject })] }));
}
function Viewer({ frameClass, label, name, loaded, pdf, onDownload, actions, page, initialZoom, }) {
    const m = useMessages();
    const scroller = useRef(null);
    const [width, setWidth] = useState(0);
    const [height, setHeight] = useState(0);
    // `fit` : ajuster à la largeur (D-313) ; `page` : page entière, hauteur comprise (D-527).
    const [zoom, setZoom] = useState(initialZoom === "page" ? "page" : "fit");
    const [current, setCurrent] = useState(1);
    const [natural, setNatural] = useState();
    // Largeur utile de la zone, pour « Ajuster à la largeur ».
    useEffect(() => {
        const element = scroller.current;
        if (!element)
            return;
        const measure = () => {
            const style = getComputedStyle(element);
            const padding = Number.parseFloat(style.paddingLeft || "0") + Number.parseFloat(style.paddingRight || "0");
            const paddingY = Number.parseFloat(style.paddingTop || "0") + Number.parseFloat(style.paddingBottom || "0");
            setWidth(Math.max(0, Math.floor(element.clientWidth - padding)));
            setHeight(Math.max(0, Math.floor(element.clientHeight - paddingY)));
        };
        measure();
        if (typeof ResizeObserver === "undefined")
            return;
        let raf = 0;
        const observer = new ResizeObserver(() => {
            cancelAnimationFrame(raf);
            raf = requestAnimationFrame(measure);
        });
        observer.observe(element);
        return () => {
            cancelAnimationFrame(raf);
            observer.disconnect();
        };
    }, []);
    const widest = pdf ? Math.max(...pdf.sizes.map((s) => s.width)) : (natural?.width ?? 0);
    // Une image n'est jamais agrandie pour remplir la largeur ; une page de PDF, si (D-313).
    const fitScale = widest && width ? (loaded.format === "image" ? Math.min(1, width / widest) : width / widest) : 1;
    const tallest = pdf ? Math.max(...pdf.sizes.map((s) => s.height)) : (natural?.height ?? 0);
    // Page entière : la plus petite des deux échelles, pour que la page tienne en largeur et en hauteur (D-527).
    const pageScale = tallest && height ? Math.min(fitScale, height / tallest) : fitScale;
    const scale = zoom === "fit" ? fitScale : zoom === "page" ? pageScale : zoom;
    const scaleRef = useRef(scale);
    scaleRef.current = scale;
    const ready = loaded.format !== "image" || natural !== undefined;
    // Un zoom par bouton garde en haut la page qui y était ; Ctrl+molette garde le point sous le pointeur.
    const anchorPage = useRef(undefined);
    const wheelAnchor = useRef(undefined);
    const changeZoom = (next) => {
        anchorPage.current = pdf ? current : undefined;
        setZoom(next);
    };
    const zoomBy = (direction) => {
        const next = direction > 0 ? ZOOM_STEPS.find((s) => s > scale + 0.01) : [...ZOOM_STEPS].reverse().find((s) => s < scale - 0.01);
        if (next)
            changeZoom(next);
    };
    useEffect(() => {
        const element = scroller.current;
        if (!element)
            return;
        const onWheel = (event) => {
            if (!event.ctrlKey && !event.metaKey)
                return;
            event.preventDefault();
            const previous = scaleRef.current;
            const next = clamp(previous * Math.exp(-event.deltaY * 0.0015));
            if (Math.abs(next - previous) < 0.001)
                return;
            const box = element.getBoundingClientRect();
            wheelAnchor.current = { x: event.clientX - box.left, y: event.clientY - box.top, ratio: next / previous };
            setZoom(next);
        };
        element.addEventListener("wheel", onWheel, { passive: false });
        return () => element.removeEventListener("wheel", onWheel);
    }, []);
    useLayoutEffect(() => {
        const element = scroller.current;
        const wheel = wheelAnchor.current;
        wheelAnchor.current = undefined;
        if (element && wheel) {
            element.scrollLeft = (element.scrollLeft + wheel.x) * wheel.ratio - wheel.x;
            element.scrollTop = (element.scrollTop + wheel.y) * wheel.ratio - wheel.y;
            return;
        }
        const page = anchorPage.current;
        anchorPage.current = undefined;
        if (element && page)
            scrollToPage(element, page);
    }, [scale]);
    // Page courante : celle qui occupe le tiers haut de la zone (D-314).
    const trackPage = () => {
        const element = scroller.current;
        if (!element || !pdf)
            return;
        const limit = element.getBoundingClientRect().top + element.clientHeight / 3;
        let page = 1;
        for (const [index, child] of [...element.children].entries())
            if (child.getBoundingClientRect().top <= limit)
                page = index + 1;
        setCurrent(page);
    };
    const goTo = (page) => {
        const element = scroller.current;
        if (!element || !pdf)
            return;
        const target = Math.min(pdf.sizes.length, Math.max(1, page));
        scrollToPage(element, target);
        setCurrent(target);
    };
    // Page demandée par l'app (D-412) : à l'ouverture, une fois la largeur connue (la place des pages en dépend),
    // puis à chaque nouvelle valeur. La même valeur ne fait pas défiler de nouveau : la lecture en cours est gardée.
    const wantedPage = useRef(undefined);
    useLayoutEffect(() => {
        wantedPage.current = page;
    }, [page]);
    useLayoutEffect(() => {
        const wanted = wantedPage.current;
        if (!pdf || !width || wanted === undefined || !Number.isFinite(wanted))
            return;
        wantedPage.current = undefined;
        goTo(Math.round(wanted));
        // `goTo` lit le dernier rendu : seules la page voulue, la largeur et l'échelle relancent le défilement.
    }, [page, pdf, width, scale]);
    // Ctrl/⌘ + « + », « − », « 0 » dans la visionneuse (D-313).
    const onKeyDown = (event) => {
        if (!(event.ctrlKey || event.metaKey) || event.altKey || !ready)
            return;
        if (event.key === "+" || event.key === "=")
            zoomBy(1);
        else if (event.key === "-" || event.key === "_")
            zoomBy(-1);
        else if (event.key === "0")
            changeZoom("fit");
        else
            return;
        event.preventDefault();
    };
    return (_jsxs("section", { className: frameClass, "aria-label": label, onKeyDown: onKeyDown, children: [_jsx(Bar, { position: pdf ? m.pageOf(current, pdf.sizes.length) : name, onDownload: onDownload, actions: actions, subject: label, ...(pdf ? { pages: { current, total: pdf.sizes.length, go: goTo } } : {}), zoom: {
                    percent: Math.round(scale * 100),
                    canOut: ready && scale > MIN + 0.01,
                    canIn: ready && scale < MAX - 0.01,
                    fit: zoom === "fit",
                    fitPage: zoom === "page",
                    out: () => zoomBy(-1),
                    in: () => zoomBy(1),
                    toFit: () => changeZoom("fit"),
                    toFitPage: () => changeZoom("page"),
                } }), _jsxs("div", { ref: scroller, tabIndex: 0, role: "document", "aria-label": pdf ? m.documentPages(label, pdf.sizes.length) : label, onScroll: pdf ? trackPage : undefined, className: cx("flex min-h-0 flex-1 flex-col items-center-safe gap-3 overflow-auto overscroll-contain bg-surface-side p-4", nativeInsetFocusRing), children: [pdf?.sizes.map((size, index) => (_jsx(PdfPage, { document: pdf.document, number: index + 1, size: size, scale: scale, root: scroller }, index))), loaded.format === "image" && (_jsx("img", { src: loaded.url, alt: label, decoding: "async", className: "h-auto max-w-none shrink-0", style: natural ? { width: Math.round(natural.width * scale) } : { maxWidth: "100%" }, onLoad: (event) => setNatural({ width: event.currentTarget.naturalWidth, height: event.currentTarget.naturalHeight }) }))] })] }));
}
function scrollToPage(element, page) {
    const target = element.children[page - 1];
    if (target)
        element.scrollTop += target.getBoundingClientRect().top - element.getBoundingClientRect().top - 16;
}
/** Une page : sa place est réservée ; elle n'est dessinée qu'à l'approche de la zone visible, puis à chaque zoom (D-314). */
function PdfPage({ document, number, size, scale, root, }) {
    const m = useMessages();
    const holder = useRef(null);
    const [near, setNear] = useState(typeof IntersectionObserver === "undefined");
    useEffect(() => {
        const element = holder.current;
        if (!element || typeof IntersectionObserver === "undefined")
            return;
        const observer = new IntersectionObserver((entries) => setNear(entries.some((e) => e.isIntersecting)), {
            root: root.current,
            rootMargin: "600px 0px",
        });
        observer.observe(element);
        return () => observer.disconnect();
    }, [root]);
    useEffect(() => {
        const element = holder.current;
        if (!near || !element)
            return;
        let live = true;
        const render = renderPdfPage(document, number, scale);
        // Le dessin précédent reste jusqu'au nouveau : pas de clignotement pendant le zoom.
        render.promise.then((canvas) => {
            if (live)
                element.replaceChildren(canvas);
        }, () => undefined);
        return () => {
            live = false;
            render.cancel();
        };
    }, [document, near, number, scale]);
    return (_jsx("div", { ref: holder, role: "img", "aria-label": m.pageNumber(number), "data-page": number, className: "shrink-0 bg-paper shadow-sm [&>canvas]:block [&>canvas]:size-full", style: { width: Math.floor(size.width * scale), height: Math.floor(size.height * scale) } }));
}
