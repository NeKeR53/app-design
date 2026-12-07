import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
/*
 * Confirmation d'une action irréversible (D-007). Spec : Modal.spec.md.
 * L'hôte est rendu par SocleProvider (D-127) : `useConfirm()` renvoie seulement `confirm`.
 */
import { createContext, useCallback, useContext, useEffect, useId, useRef, useState } from "react";
import { Dialog as AriaDialog } from "react-aria-components/Dialog";
import { Modal as RACModal, ModalOverlay } from "react-aria-components/Modal";
import { cx } from "../../lib/cx";
import { AlertTriangle } from "../../icons";
import { useMessages } from "../../provider/SocleProvider";
import { Button } from "../Button/Button";
import { modalClass, nudge, overlayClass, useAriaBusy } from "./Modal";
import { captureFocusOrigin, restoreFocusAfterClose } from "./focusFallback";
const ConfirmContext = createContext(null);
/** Demande une confirmation avant une action irréversible. Demande `SocleProvider` à la racine de l'app (D-127). */
export function useConfirm() {
    const confirm = useContext(ConfirmContext);
    if (!confirm)
        throw new Error("[socle-ui] useConfirm demande un SocleProvider à la racine de l'app.");
    return confirm;
}
/** Hôte unique de la confirmation, placé par SocleProvider autour de l'app. */
export function ConfirmProvider({ children }) {
    const m = useMessages();
    const id = useId();
    const modalRef = useRef(null);
    const [request, setRequest] = useState(null);
    const [isOpen, setOpen] = useState(false);
    const [pending, setPending] = useState(false);
    const [error, setError] = useState(null);
    const current = useRef(null);
    const busy = useRef(false);
    const dialogRef = useAriaBusy(pending);
    const cancelRestore = useRef(null);
    const settle = useCallback((ok) => {
        const r = current.current;
        current.current = null;
        busy.current = false;
        setOpen(false);
        setPending(false);
        r?.resolve(ok);
        // Focus de repli si le déclencheur a disparu, une fois la fenêtre retirée.
        if (r)
            cancelRestore.current = restoreFocusAfterClose(r.origin, modalRef.current, r.options.returnFocusTo);
    }, []);
    // Une seule confirmation à la fois : une nouvelle demande annule la précédente (D-127).
    const confirm = useCallback((options) => new Promise((resolve) => {
        cancelRestore.current?.();
        // Une demande qui en remplace une autre garde le déclencheur de la première.
        const origin = current.current?.origin ?? captureFocusOrigin();
        current.current?.resolve(false);
        const r = { options, resolve, origin };
        current.current = r;
        busy.current = false;
        setRequest(r);
        setPending(false);
        setError(null);
        setOpen(true);
    }), []);
    useEffect(() => () => {
        current.current?.resolve(false);
        cancelRestore.current?.();
    }, []);
    const cancel = () => {
        if (busy.current)
            return nudge(modalRef.current);
        settle(false);
    };
    const accept = async () => {
        const r = current.current;
        if (!r || busy.current)
            return;
        if (!r.options.onConfirm)
            return settle(true);
        busy.current = true;
        setPending(true);
        setError(null);
        try {
            await r.options.onConfirm();
            if (current.current === r)
                settle(true);
        }
        catch (e) {
            if (current.current !== r)
                return;
            busy.current = false;
            setPending(false);
            setError(e instanceof Error && e.message ? e.message : m.actionFailed);
        }
    };
    const o = request?.options;
    return (_jsxs(ConfirmContext.Provider, { value: confirm, children: [children, _jsx(ModalOverlay, { isOpen: isOpen, onOpenChange: (open) => !open && cancel(), isDismissable: true, className: overlayClass("sm"), children: _jsx(RACModal, { ref: modalRef, className: modalClass("sm"), children: o && (_jsxs(AriaDialog, { role: "alertdialog", "aria-labelledby": `${id}-title`, ...(o.message ? { "aria-describedby": `${id}-msg` } : {}), ref: dialogRef, className: "flex min-h-0 flex-1 flex-col outline-none", children: [_jsxs("div", { className: "px-(--dlg-pad) pt-(--dlg-pad) pb-2", children: [_jsx("h2", { id: `${id}-title`, className: "m-0 text-lg leading-[1.35] font-heading [overflow-wrap:anywhere]", children: o.title }), o.message && (_jsx("div", { id: `${id}-msg`, className: "mt-1 text-fg-2 [overflow-wrap:anywhere]", children: o.message }))] }), error && (_jsxs("div", { role: "alert", className: "mx-(--dlg-pad) mt-1 flex items-start gap-1.5 text-sm text-danger", children: [_jsx(AlertTriangle, { size: 14, className: "mt-0.5 shrink-0" }), _jsx("span", { children: error })] })), _jsxs("footer", { className: cx("flex flex-wrap items-center justify-end gap-2 px-(--dlg-pad) pt-3 pb-(--dlg-pad)", "max-tablet:[&>*]:flex-1"), children: [_jsx(Button, { autoFocus: true, onPress: cancel, isDisabled: pending, children: o.cancelLabel ?? m.cancel }), _jsx(Button, { variant: o.tone === "default" ? "primary" : "danger", onPress: accept, isPending: pending, children: o.confirmLabel })] })] })) }) })] }));
}
