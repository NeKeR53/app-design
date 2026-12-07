import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
/*
 * Modal : modale avec titre, corps et pied d'actions. Spec : Modal.spec.md.
 * Moteur : ModalOverlay, Modal et Dialog de React Aria (D-008) : piège du focus,
 * retour du focus, page figée et reste de l'app masqué aux lecteurs d'écran.
 * Fenêtre déplaçable (D-516) : non modale, sans fond, dessinée par Socle (le reste de l'app reste utilisable).
 * Modale de travail `xl` (D-521) : barre d'outils sous le titre et panneau de détail à droite.
 */
import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Dialog as AriaDialog } from "react-aria-components/Dialog";
import { Modal as RACModal, ModalOverlay } from "react-aria-components/Modal";
import { cx } from "../../lib/cx";
import { Maximize, Minimize, X } from "../../icons";
import { useMessages, useStoredState } from "../../provider/SocleProvider";
import { IconButton } from "../IconButton/IconButton";
import { captureFocusOrigin, restoreFocusAfterClose } from "./focusFallback";
/* ---------- Pièces partagées avec la confirmation ---------- */
/** Fond : `--scrim`, 32 px de marge ; fondu en 260 ms à l'ouverture, 180 ms à la fermeture (D-014). */
export function overlayClass(size) {
    return cx("fixed inset-0 z-50 flex items-center justify-center bg-scrim p-8", size === "lg" || size === "xl" ? "max-tablet:p-0" : "max-tablet:p-4", "data-entering:animate-[socle-fade_var(--dur-slow)_var(--ease)] data-exiting:animate-[socle-fade_var(--dur-base)_var(--ease)_reverse]");
}
const widths = {
    sm: "w-[400px]",
    md: "w-[560px]",
    lg: "w-[800px]",
    // 75 % de la fenêtre, qui suit son redimensionnement ; jamais moins de 1080 × 720 px si la fenêtre le permet (D-555).
    xl: "w-[max(75vw,min(1080px,100%))] h-[max(75vh,min(720px,100%))]",
};
/** Fenêtre : surface flottante, rayon 12 px (D-040) ; plein écran sur mobile pour `lg` et `xl` (D-121). */
export function modalClass(size) {
    return cx("socle-box flex max-h-full max-w-full flex-col overflow-hidden rounded-lg border border-line bg-surface-raised font-sans text-md text-fg shadow-lg outline-none", widths[size], "max-tablet:w-full", (size === "lg" || size === "xl") && "max-tablet:h-full max-tablet:rounded-none max-tablet:border-0", "data-entering:animate-[socle-pop_var(--dur-slow)_var(--ease)]");
}
/** Rebond quand une fermeture est refusée (D-122). */
export function nudge(el) {
    if (!el)
        return;
    el.classList.remove("socle-nudge");
    void el.offsetWidth; // relance l'animation même sur deux refus rapprochés
    el.classList.add("socle-nudge");
}
/** Trait sous l'en-tête et au-dessus du pied, seulement quand le corps défile (D-123). */
function useScrollEdges(open) {
    const ref = useRef(null);
    const [edges, setEdges] = useState({ top: false, bottom: false });
    const update = useCallback(() => {
        const el = ref.current;
        if (!el)
            return;
        const top = el.scrollTop > 0;
        const bottom = el.scrollTop + el.clientHeight < el.scrollHeight - 1;
        setEdges((e) => (e.top === top && e.bottom === bottom ? e : { top, bottom }));
    }, []);
    useLayoutEffect(() => {
        if (!open)
            return;
        const el = ref.current;
        if (!el)
            return;
        update();
        const ro = new ResizeObserver(update);
        ro.observe(el);
        for (const child of Array.from(el.children))
            ro.observe(child);
        return () => ro.disconnect();
    }, [open, update]);
    return { ref, edges, update };
}
/**
 * Focus de repli (voir `focusFallback`) : note le déclencheur à l'ouverture (pendant le rendu, avant que
 * React Aria ne déplace le focus), puis l'applique après la fermeture. `windowRef` : la fenêtre de la modale.
 */
export function useFocusFallback(isOpen, windowRef, returnFocusTo) {
    const [origin, setOrigin] = useState(() => (isOpen && typeof document !== "undefined" ? captureFocusOrigin() : null));
    const [wasOpen, setWasOpen] = useState(isOpen);
    if (isOpen !== wasOpen) {
        setWasOpen(isOpen);
        if (isOpen)
            setOrigin(captureFocusOrigin());
    }
    const target = useRef(returnFocusTo);
    useLayoutEffect(() => {
        target.current = returnFocusTo;
    });
    const opened = useRef(isOpen);
    useEffect(() => {
        const closing = opened.current && !isOpen;
        opened.current = isOpen;
        if (!closing || !origin)
            return;
        return restoreFocusAfterClose(origin, windowRef.current, target.current);
    }, [isOpen, origin, windowRef]);
}
/** `aria-busy` sur la modale : React Aria ne le transmet pas, on le pose sur l'élément. */
export function useAriaBusy(busy) {
    const ref = useRef(null);
    useEffect(() => {
        const el = ref.current;
        if (!el)
            return;
        if (busy)
            el.setAttribute("aria-busy", "true");
        else
            el.removeAttribute("aria-busy");
    });
    return ref;
}
/** Vrai pendant la frappe d'Échap : écouté en capture, remis à faux juste après. */
export function useEscapeFlag(open) {
    const flag = useRef(false);
    useEffect(() => {
        if (!open)
            return;
        const onKey = (e) => {
            if (e.key !== "Escape")
                return;
            flag.current = true;
            setTimeout(() => (flag.current = false));
        };
        document.addEventListener("keydown", onKey, true);
        return () => document.removeEventListener("keydown", onKey, true);
    }, [open]);
    return flag;
}
const FIELD = "input:not([type=hidden]):not(:disabled), textarea:not(:disabled), select:not(:disabled), [role=combobox]:not([aria-disabled=true])";
/** Dernière façon d'agir de l'utilisateur, souris (ou doigt) ou clavier : elle décide du focus à l'ouverture (D-537). */
let lastModality = "keyboard";
if (typeof document !== "undefined") {
    document.addEventListener("pointerdown", () => (lastModality = "pointer"), true);
    document.addEventListener("keydown", (e) => {
        if (!e.metaKey && !e.ctrlKey && !e.altKey)
            lastModality = "keyboard";
    }, true);
}
/**
 * Focus à l'ouverture (D-125, D-537) : `autoFocus` (déjà posé) ; ouverte au clavier, le premier champ du corps ;
 * ouverte à la souris, la fenêtre elle-même : rien n'apparaît sélectionné d'avance, Tab mène au premier champ.
 */
export function FocusFirstField({ body }) {
    useEffect(() => {
        const el = body.current;
        if (!el)
            return;
        const dialog = el.closest("[role=dialog]");
        if (dialog && dialog.contains(document.activeElement) && document.activeElement !== dialog)
            return;
        if (lastModality === "pointer") {
            if (dialog && !dialog.contains(document.activeElement)) {
                if (!dialog.hasAttribute("tabindex"))
                    dialog.setAttribute("tabindex", "-1");
                dialog.focus({ preventScroll: true });
            }
            return;
        }
        el.querySelector(FIELD)?.focus();
    }, [body]);
    return null;
}
export function Modal({ isOpen, onOpenChange, title, description, children, footer, size = "md", isBusy = false, returnFocusTo, isMovable = false, isMaximizable = false, defaultMaximized = false, storageId, toolbar, detail, }) {
    const m = useMessages();
    const id = useId();
    const modalRef = useRef(null);
    useFocusFallback(isOpen, modalRef, returnFocusTo);
    const edited = useRef(false);
    const busy = useRef(isBusy);
    busy.current = isBusy;
    const { ref: bodyRef, edges, update } = useScrollEdges(isOpen);
    // Une nouvelle ouverture repart sans saisie.
    useEffect(() => {
        if (isOpen)
            edited.current = false;
    }, [isOpen]);
    const close = useCallback(() => {
        if (busy.current)
            return nudge(modalRef.current);
        onOpenChange(false);
    }, [onOpenChange]);
    // Clic hors (React Aria, `isDismissable`) : refusé si une saisie a commencé ou si une action est en cours (D-122).
    const onOverlayChange = (open) => {
        if (open)
            return onOpenChange(true);
        if (escape.current)
            return close();
        if (busy.current || edited.current)
            return nudge(modalRef.current);
        onOpenChange(false);
    };
    // Échap passe par React Aria (qui ne ferme que la modale la plus haute, et laisse un menu ou une liste se fermer d'abord).
    // Le drapeau distingue Échap du clic hors : Échap ferme même après une saisie (D-122).
    const escape = useEscapeFlag(isOpen);
    const dialogRef = useAriaBusy(isBusy);
    // Un réglage appliqué tout de suite (SettingsPage) n'est pas une saisie à protéger (D-208).
    const markEdited = (e) => {
        if (e.target instanceof Element && e.target.closest("[data-socle-immediate]"))
            return;
        edited.current = true;
    };
    const flush = size === "xl";
    const [maximized, setMaximized] = useState(isMaximizable && defaultMaximized);
    useEffect(() => {
        setMaximized(isOpen && isMaximizable && defaultMaximized);
    }, [isOpen, isMaximizable, defaultMaximized]);
    const toggleMax = () => isMaximizable && setMaximized((v) => !v);
    const drag = useRef(null);
    const content = (_jsxs("div", { className: "flex min-h-0 flex-1 flex-col", onInputCapture: markEdited, onChangeCapture: markEdited, children: [_jsxs("header", { onPointerDown: (e) => drag.current?.(e), onDoubleClick: (e) => {
                    if (!e.target.closest("button"))
                        toggleMax();
                }, className: cx("flex shrink-0 items-start gap-2 pt-(--dlg-pad) pr-[calc(var(--dlg-pad)-8px)] pb-2 pl-(--dlg-pad)", (flush || edges.top || Boolean(toolbar)) && "border-b border-line", flush && "pb-3", isMovable && !maximized && "cursor-move select-none"), children: [_jsxs("div", { className: "min-w-0 flex-1 pt-0.5", children: [_jsx("h2", { id: `${id}-title`, className: "m-0 text-lg leading-[1.35] font-heading [overflow-wrap:anywhere]", children: title }), description && (_jsx("div", { id: `${id}-desc`, className: "mt-1 text-fg-2", children: description }))] }), isMaximizable && (_jsx(IconButton, { icon: maximized ? _jsx(Minimize, {}) : _jsx(Maximize, {}), label: maximized ? m.restoreWindow : m.maximizeWindow, onPress: toggleMax, tooltipPlacement: "bottom" })), _jsx(IconButton, { icon: _jsx(X, {}), label: m.close, onPress: close, isDisabled: isBusy, tooltipPlacement: "bottom" })] }), toolbar && (_jsx("div", { role: "toolbar", "aria-label": title, className: "flex shrink-0 flex-wrap items-center gap-2 border-b border-line px-(--dlg-pad) py-2", children: toolbar })), _jsxs("div", { className: "flex min-h-0 flex-1", children: [children !== undefined && (_jsxs("div", { ref: bodyRef, onScroll: update, "data-dialog-body": "", className: cx("socle-focus-scroll min-h-0 flex-1 overflow-auto overscroll-contain", !flush && "flex flex-col gap-3 px-(--dlg-pad) pt-2 pb-(--dlg-pad)"), children: [_jsx(FocusFirstField, { body: bodyRef }), children] })), detail && (_jsx("aside", { "aria-label": m.detailPanel, className: "flex w-[360px] shrink-0 flex-col overflow-auto border-l border-line max-tablet:hidden", children: detail }))] }), footer && (_jsx("footer", { className: cx("flex shrink-0 flex-wrap items-center justify-end gap-2 px-(--dlg-pad) py-3", edges.bottom && "border-t border-line", "max-tablet:[&>*]:flex-1"), children: footer }))] }));
    if (isMovable) {
        return (_jsx(MovableWindow, { isOpen: isOpen, size: size, maximized: maximized, storageKey: `modal:${storageId ?? title}:position`, labelledBy: `${id}-title`, describedBy: description ? `${id}-desc` : undefined, windowRef: modalRef, dragRef: drag, onEscape: close, isBusy: isBusy, children: content }));
    }
    return (_jsx(ModalOverlay, { isOpen: isOpen, onOpenChange: onOverlayChange, isDismissable: true, className: overlayClass(size), children: _jsx(RACModal, { ref: modalRef, className: cx(modalClass(size), maximized && "h-full! w-full!"), children: _jsx(AriaDialog, { "aria-labelledby": `${id}-title`, ...(description ? { "aria-describedby": `${id}-desc` } : {}), ref: dialogRef, className: "flex min-h-0 flex-1 flex-col outline-none", children: content }) }) }));
}
/** Marge gardée entre la fenêtre et les bords de l'écran. */
const EDGE = 8;
/** Pas d'un déplacement au clavier (Alt+Maj+flèches). */
const KEY_STEP = 16;
/**
 * Fenêtre déplaçable, non modale (D-516) : au premier plan, sans fond ; le focus y va à l'ouverture et revient au
 * déclencheur à la fermeture ; la position, gardée dans l'écran, est mémorisée.
 */
function MovableWindow({ isOpen, size, maximized, storageKey, labelledBy, describedBy, windowRef, dragRef, onEscape, isBusy, children, }) {
    const [stored, setStored] = useStoredState(storageKey, null);
    const [pos, setPos] = useState(stored);
    const clamp = (p) => {
        const el = windowRef.current;
        const w = el?.offsetWidth ?? 0;
        const h = el?.offsetHeight ?? 0;
        return {
            x: Math.round(Math.max(EDGE, Math.min(window.innerWidth - w - EDGE, p.x))),
            y: Math.round(Math.max(EDGE, Math.min(window.innerHeight - h - EDGE, p.y))),
        };
    };
    // Première ouverture : centrée ; ensuite, la position mémorisée, ramenée dans l'écran.
    useLayoutEffect(() => {
        if (!isOpen)
            return;
        const el = windowRef.current;
        if (!el)
            return;
        setPos(clamp(stored ?? { x: (window.innerWidth - el.offsetWidth) / 2, y: (window.innerHeight - el.offsetHeight) / 2 }));
        // Focus à l'ouverture : premier champ, sinon la fenêtre.
        const field = el.querySelector(FIELD);
        (field ?? el).focus();
    }, [isOpen]);
    dragRef.current = (e) => {
        if (maximized || e.button !== 0 || e.target.closest("button"))
            return;
        const el = windowRef.current;
        if (!el || !pos)
            return;
        e.preventDefault();
        const start = { x: e.clientX - pos.x, y: e.clientY - pos.y };
        let last = pos;
        const move = (ev) => {
            last = clamp({ x: ev.clientX - start.x, y: ev.clientY - start.y });
            setPos(last);
        };
        const up = () => {
            window.removeEventListener("pointermove", move);
            window.removeEventListener("pointerup", up);
            setStored(last);
        };
        window.addEventListener("pointermove", move);
        window.addEventListener("pointerup", up);
    };
    const onKeyDown = (e) => {
        if (e.key === "Escape" && !e.defaultPrevented) {
            e.preventDefault();
            if (!isBusy)
                onEscape();
            return;
        }
        const d = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[e.key];
        if (!d || !e.altKey || !e.shiftKey || maximized || !pos)
            return;
        e.preventDefault();
        const next = clamp({ x: pos.x + d[0] * KEY_STEP, y: pos.y + d[1] * KEY_STEP });
        setPos(next);
        setStored(next);
    };
    if (!isOpen || typeof document === "undefined")
        return null;
    return createPortal(_jsx("div", { ref: windowRef, role: "dialog", "aria-modal": "false", "aria-labelledby": labelledBy, ...(describedBy ? { "aria-describedby": describedBy } : {}), ...(isBusy ? { "aria-busy": true } : {}), tabIndex: -1, "data-movable": "", onKeyDown: onKeyDown, className: cx(modalClass(size), "fixed z-50", maximized && "inset-2 h-auto! w-auto!"), style: maximized ? undefined : { left: pos?.x ?? 0, top: pos?.y ?? 0, visibility: pos ? "visible" : "hidden" }, children: children }), document.body);
}
