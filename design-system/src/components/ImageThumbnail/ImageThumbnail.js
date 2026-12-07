import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
/*
 * Vignette d'image cliquable et galerie de vignettes (D-383). Spec : ImageThumbnail.spec.md.
 * Un clic ouvre la vue agrandie : une Modal `xl` avec DocumentViewer, et la suite d'images parcourue
 * avec précédente / suivante et ← →. Chargement, erreur et « Réessayer » dans la tuile.
 */
import { useEffect, useRef, useState } from "react";
import { Button as RACButton } from "react-aria-components/Button";
import { ChevronLeft, ChevronRight, ImageOff } from "../../icons";
import { buttonReset, cx, focusRing } from "../../lib/cx";
import { useMessages } from "../../provider/SocleProvider";
import { Button } from "../Button/Button";
import { DocumentViewer } from "../DocumentViewer/DocumentViewer";
import { EmptyState } from "../EmptyState/EmptyState";
import { IconButton } from "../IconButton/IconButton";
import { Modal } from "../Modal/Modal";
import { Skeleton, SkeletonGroup } from "../Skeleton/Skeleton";
import { OverflowTooltip } from "../Tooltip/OverflowTooltip";
const WIDTH = { wide: "w-90", square: "w-40", page: "w-40" };
const RATIO = { wide: "aspect-[4/3]", square: "aspect-square", page: "aspect-[16/10]" };
const FIT = { wide: "object-contain", square: "object-cover", page: "object-cover object-top" };
const TILE = "socle-box relative grid w-full place-items-center overflow-hidden rounded-md border border-line bg-surface-side";
/** Tuile de la vignette : chargement, image (bouton qui agrandit) ou erreur avec « Réessayer ». */
function ImageTile({ image, shape, onOpen }) {
    const m = useMessages();
    const { src, alt, status, onRetry } = image;
    const [failedSrc, setFailedSrc] = useState();
    const [loadedSrc, setLoadedSrc] = useState();
    const [attempt, setAttempt] = useState(0);
    const failed = status === "error" || (!!src && failedSrc === src);
    const loaded = !!src && loadedSrc === src && status !== "loading";
    if (failed) {
        // Une image qui ne s'affiche pas se réessaie toujours ; une lecture de l'app, si elle donne `onRetry`.
        const canRetry = status === "error" ? !!onRetry : true;
        return (_jsx("div", { className: cx(TILE, RATIO[shape]), "data-image-state": "error", children: _jsxs("div", { className: "flex flex-col items-center gap-1.5 p-2 text-center font-sans text-sm text-fg-2", children: [_jsx(ImageOff, { "aria-hidden": true }), _jsx("span", { children: m.imageUnavailable }), canRetry && (_jsx(Button, { size: "sm", "aria-label": m.imageRetry(alt), onPress: () => {
                            setFailedSrc(undefined);
                            setAttempt((value) => value + 1);
                            onRetry?.();
                        }, children: m.retry }))] }) }));
    }
    const img = src && status !== "loading" && (_jsx("img", { ref: (el) => {
            // Image déjà en cache : `load` a pu passer avant le branchement de l'écouteur.
            if (el?.complete && el.naturalWidth > 0 && loadedSrc !== src)
                setLoadedSrc(src);
        }, src: src, alt: alt, decoding: "async", referrerPolicy: "no-referrer", onLoad: () => setLoadedSrc(src), onError: () => setFailedSrc(src), className: cx("block size-full", FIT[shape], !loaded && "opacity-0") }, `${src}:${attempt}`));
    if (!loaded)
        return (_jsxs("div", { className: cx(TILE, RATIO[shape]), "data-image-state": "loading", children: [img, _jsx("span", { className: "absolute inset-0 [&>div]:size-full", children: _jsx(SkeletonGroup, { label: m.imageLoading(alt), children: _jsx(Skeleton, { shape: "rect", width: "100%", height: "100%" }) }) })] }));
    return (_jsx(RACButton, { "aria-label": m.imageEnlarge(alt), onPress: onOpen, "data-image-state": "ready", className: cx(buttonReset, TILE, RATIO[shape], "cursor-zoom-in p-0 transition-colors duration-[var(--dur-fast)] ease-standard data-hovered:border-line-strong", focusRing), children: img }));
}
/** Vignette et sa légende, à la largeur de la forme (jamais plus large que son conteneur). */
function Thumb({ image, shape, onOpen }) {
    const tile = _jsx(ImageTile, { image: image, shape: shape, onOpen: onOpen });
    if (!image.caption)
        return _jsx("div", { className: cx("max-w-full", WIDTH[shape]), children: tile });
    return (_jsxs("figure", { className: cx("socle-box m-0 flex max-w-full flex-col gap-1", WIDTH[shape]), children: [tile, _jsx("figcaption", { className: "flex min-w-0 font-sans text-sm text-fg-2", children: _jsx(OverflowTooltip, { text: image.caption, textClass: "block min-w-0 truncate" }) })] }));
}
/** Le champ ou la zone qui défile en largeur garde ses flèches. */
function keepsArrows(target) {
    if (!(target instanceof HTMLElement))
        return false;
    if (target.closest("input, textarea, select, [contenteditable='true']"))
        return true;
    const zone = target.closest("[role='document']");
    return !!zone && zone.scrollWidth > zone.clientWidth;
}
/** Flèches du clavier dans toute la modale : le focus est d'abord sur le × de l'en-tête. */
function useArrowKeys(active, handler) {
    const ref = useRef(handler);
    ref.current = handler;
    useEffect(() => {
        if (!active)
            return;
        const listener = (event) => ref.current(event);
        document.addEventListener("keydown", listener);
        return () => document.removeEventListener("keydown", listener);
    }, [active]);
}
/** Vue agrandie : Modal `xl`, DocumentViewer, et précédente · « n / N » · suivante dans le pied. */
function ImageViewer({ images, index, onIndex, onClose, onDownload, onView }) {
    const m = useMessages();
    const at = Math.min(Math.max(index, 0), images.length - 1);
    const current = images[at];
    const several = images.length > 1;
    const go = (step) => {
        const next = at + step;
        if (next >= 0 && next < images.length)
            onIndex(next);
    };
    const missing = !current.src && current.status !== "error";
    const onViewRef = useRef(onView);
    onViewRef.current = onView;
    useEffect(() => {
        if (missing)
            onViewRef.current?.(at);
    }, [at, missing]);
    // À une borne, le bouton pressé se désactive : le focus passe à l'autre, sinon Échap ne fermerait plus.
    const nav = useRef(null);
    useEffect(() => {
        const active = document.activeElement;
        const lost = !active || active === document.body || (active instanceof HTMLButtonElement && active.disabled);
        if (!lost || !nav.current)
            return;
        nav.current.querySelector("button:not(:disabled)")?.focus();
    }, [at]);
    useArrowKeys(several, (event) => {
        if (event.defaultPrevented || event.altKey || event.metaKey || event.ctrlKey)
            return;
        if (event.key !== "ArrowLeft" && event.key !== "ArrowRight")
            return;
        if (keepsArrows(event.target))
            return;
        event.preventDefault();
        go(event.key === "ArrowLeft" ? -1 : 1);
    });
    return (_jsx(Modal, { isOpen: true, onOpenChange: (open) => !open && onClose(), title: current.alt, size: "xl", footer: several ? (_jsxs("div", { ref: nav, className: "flex items-center justify-center gap-1", children: [_jsx(IconButton, { icon: _jsx(ChevronLeft, {}), label: m.imagePrevious, onPress: () => go(-1), isDisabled: at === 0 }), _jsx("span", { "aria-live": "polite", className: "min-w-14 text-center font-sans text-sm text-fg-2 tabular-nums", children: m.imagePosition(at + 1, images.length) }), _jsx(IconButton, { icon: _jsx(ChevronRight, {}), label: m.imageNext, onPress: () => go(1), isDisabled: at === images.length - 1 })] })) : undefined, children: _jsx("div", { className: "flex h-full min-h-0 flex-col p-(--dlg-pad)", "data-image-viewer": "", children: current.src && current.status !== "error" ? (_jsx(DocumentViewer, { label: current.alt, name: current.alt, src: current.src, height: "fill", ...(onDownload ? { onDownload: () => onDownload(at) } : {}) }, current.src)) : current.status === "error" ? (_jsx(EmptyState, { size: "compact", title: m.imageUnavailable, description: current.alt, ...(current.onRetry ? { action: _jsx(Button, { size: "sm", "aria-label": m.imageRetry(current.alt), onPress: current.onRetry, children: m.retry }) } : {}) })) : (_jsx(SkeletonGroup, { label: m.imageLoading(current.alt), children: _jsx(Skeleton, { shape: "rect", height: 360 }) })) }) }));
}
/** Vignette d'image : un clic l'agrandit dans une Modal `xl` avec DocumentViewer (D-383). */
export function ImageThumbnail({ shape = "wide", onDownload, ...image }) {
    const [open, setOpen] = useState(false);
    return (_jsxs(_Fragment, { children: [_jsx(Thumb, { image: image, shape: shape, onOpen: () => setOpen(true) }), open && (_jsx(ImageViewer, { images: [image], index: 0, onIndex: () => { }, onClose: () => setOpen(false), onDownload: onDownload ? () => onDownload() : undefined }))] }));
}
/** Galerie : vignettes en groupes, légendes, « + N » pour les plus anciennes ; ← → parcourent un groupe (D-383). */
export function ImageGallery(props) {
    const { label, shape = "square", visible, onDownload, onView } = props;
    const m = useMessages();
    const grouped = !!props.groups;
    const groups = props.groups ?? [{ id: "", label, images: props.images ?? [] }];
    const [open, setOpen] = useState();
    const openGroup = open && groups.find((group) => group.id === open.group);
    const lists = groups
        .filter((group) => group.images.length)
        .map((group) => {
        const count = visible === undefined ? group.images.length : Math.max(0, Math.min(visible, group.images.length));
        const hidden = group.images.length - count;
        return (_jsxs("ul", { "aria-label": group.label, className: "m-0 flex min-w-0 list-none flex-wrap items-start gap-2 p-0", children: [hidden > 0 && (_jsx("li", { className: cx("max-w-full", WIDTH[shape]), children: _jsx(RACButton, { "aria-label": m.imageMoreLabel(hidden, group.label), onPress: () => setOpen({ group: group.id, index: hidden - 1 }), "data-image-more": "", className: cx(buttonReset, TILE, RATIO[shape], "cursor-default p-0 font-sans text-md text-fg-2 transition-colors duration-[var(--dur-fast)] ease-standard data-hovered:border-line-strong data-hovered:text-fg", focusRing), children: m.imageMore(hidden) }) })), group.images.slice(hidden).map((image, position) => (_jsx("li", { className: "max-w-full min-w-0", children: _jsx(Thumb, { image: image, shape: shape, onOpen: () => setOpen({ group: group.id, index: hidden + position }) }) }, image.id)))] }, group.id));
    });
    if (!lists.length)
        return null;
    return (_jsxs(_Fragment, { children: [grouped ? (_jsx("div", { role: "group", "aria-label": label, className: "flex min-w-0 flex-wrap items-start gap-3", children: lists })) : (lists[0]), open && openGroup && openGroup.images.length > 0 && (_jsx(ImageViewer, { images: openGroup.images, index: open.index, onIndex: (index) => setOpen({ group: openGroup.id, index }), onClose: () => setOpen(undefined), onDownload: onDownload ? (index) => openGroup.images[index] && onDownload(openGroup.images[index]) : undefined, onView: onView ? (index) => openGroup.images[index] && onView(openGroup.images[index]) : undefined }))] }));
}
