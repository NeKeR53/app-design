import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
/*
 * Volet flottant ancré à un bouton, sans voile. Spec : Popover.spec.md.
 * Décisions : D-328 (forme, largeurs, placement), D-329 (fermeture et focus, comme la modale D-122), D-515 (ancre sans bouton, sous-titre).
 * Moteur : DialogTrigger, Popover et Dialog de React Aria (placement, focus, retour du focus).
 */
import { useCallback, useEffect, useId, useRef, useState } from "react";
import { Dialog as AriaDialog, DialogTrigger } from "react-aria-components/Dialog";
import { Popover as AriaPopover } from "react-aria-components/Popover";
import { useMessages } from "../../provider/SocleProvider";
import { cx } from "../../lib/cx";
import { X } from "../../icons";
import { IconButton } from "../IconButton/IconButton";
import { FocusFirstField, nudge, useEscapeFlag } from "../Modal/Modal";
import { PopoverTopLayer, TopLayer } from "../../lib/topLayer";
const widths = { sm: "w-[280px]", md: "w-[360px]", lg: "w-[440px]" };
const placements = {
    "bottom start": "bottom start",
    "bottom end": "bottom end",
    "right start": "right top",
};
export function Popover({ trigger, anchorRef, children, title, subtitle, label, width = "md", placement = "bottom end", isOpen, onOpenChange, isBusy = false, }) {
    const m = useMessages();
    const id = useId();
    const [ownOpen, setOwnOpen] = useState(false);
    const open = isOpen ?? ownOpen;
    const ref = useRef(null);
    const body = useRef(null);
    const edited = useRef(false);
    const busy = useRef(isBusy);
    busy.current = isBusy;
    const escape = useEscapeFlag(open);
    const setOpen = useCallback((next) => {
        if (isOpen === undefined)
            setOwnOpen(next);
        onOpenChange?.(next);
        // Ancre sans bouton : le focus revient à l'ancre, même ouvert par un raccourci (D-515).
        if (!next && anchorRef)
            requestAnimationFrame(() => anchorRef.current?.focus?.());
    }, [isOpen, onOpenChange, anchorRef]);
    // Une nouvelle ouverture repart sans saisie.
    useEffect(() => {
        if (open)
            edited.current = false;
    }, [open]);
    // Échap ferme toujours ; le clic à côté est refusé après une saisie ; `isBusy` refuse tout (D-329).
    const onChange = (next) => {
        if (next)
            return setOpen(true);
        if (busy.current || (edited.current && !escape.current))
            return nudge(ref.current);
        setOpen(false);
    };
    const markEdited = () => {
        edited.current = true;
    };
    const panel = (_jsx(AriaPopover, { ref: ref, ...(anchorRef ? { triggerRef: anchorRef, isOpen: open, onOpenChange: onChange } : {}), placement: placements[placement], offset: 4, containerPadding: 8, className: cx("socle-box flex max-h-[calc(100vh-16px)] max-w-[calc(100vw-16px)] flex-col overflow-hidden rounded-lg border border-line bg-surface-raised font-sans text-md text-fg shadow-md outline-none", widths[width]), children: _jsx(AriaDialog, { ...(title ? { "aria-labelledby": `${id}-title` } : { "aria-label": label ?? "" }), className: "flex min-h-0 flex-1 flex-col outline-none", children: _jsxs("div", { className: "flex min-h-0 flex-1 flex-col", onInputCapture: markEdited, onChangeCapture: markEdited, children: [title && (_jsxs("header", { className: "flex shrink-0 items-center gap-2 pt-2 pr-2 pb-1 pl-3.5", children: [_jsxs("div", { className: "flex min-w-0 flex-1 flex-col", children: [_jsx("h2", { id: `${id}-title`, className: "m-0 min-w-0 truncate text-md font-heading", children: title }), subtitle ? _jsx("p", { className: "m-0 min-w-0 truncate text-sm text-fg-3", children: subtitle }) : null] }), _jsx(IconButton, { icon: _jsx(X, {}), label: m.close, isDisabled: isBusy, onPress: () => setOpen(false) })] })), _jsx("div", { ref: body, className: cx("socle-focus-scroll min-h-0 flex-1 overflow-auto px-3.5 pb-3.5", title ? "pt-1" : "pt-3.5"), children: children }), _jsx(FocusFirstField, { body: body })] }) }) }));
    // Ancre sans bouton (D-515) : le volet suit l'élément donné ; fermé, le focus lui revient.
    if (anchorRef) {
        if (!open)
            return null;
        return _jsx(TopLayer, { anchor: anchorRef, children: panel });
    }
    return (_jsxs(DialogTrigger, { isOpen: open, onOpenChange: onChange, children: [trigger, _jsx(PopoverTopLayer, { children: panel })] }));
}
