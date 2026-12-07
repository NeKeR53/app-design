import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
/*
 * Pièce jointe d'un message (D-374). Spec : AttachmentChip.spec.md.
 * Vignette d'image de 56 px, étiquette de fichier de 28 px, ou texte collé qui s'ouvre en lecture seule.
 * Chacune a son × quand l'app permet de la retirer, et un état « en préparation » ou « en erreur ».
 */
import { Children, useState } from "react";
import { Button } from "react-aria-components/Button";
import { useLocale } from "react-aria-components/I18nProvider";
import { buttonReset, cx, focusRing } from "../../lib/cx";
import { useMessages } from "../../provider/SocleProvider";
import { CircleAlert, FileImage, FileText, Paperclip, X } from "../../icons";
import { Modal } from "../Modal/Modal";
import { Spinner } from "../Spinner/Spinner";
import { TextArea } from "../TextArea/TextArea";
import { Tooltip } from "../Tooltip/Tooltip";
import { HintTooltip, OverflowTooltip } from "../Tooltip/OverflowTooltip";
/** Nombre de caractères gardés à la fin du nom, extension comprise, pour couper au milieu. */
const TAIL = 8;
/** Nom coupé au milieu : le début se tronque, la fin (extension) reste ; nom complet en info-bulle s'il est coupé. */
function MiddleName({ name }) {
    const split = name.length > TAIL * 2;
    const head = split ? name.slice(0, -TAIL) : name;
    const tail = split ? name.slice(-TAIL) : "";
    return (_jsxs("span", { className: "flex max-w-50 min-w-0", "data-attachment-name": "", children: [_jsx(OverflowTooltip, { text: name, textClass: "min-w-0 truncate whitespace-pre", children: head }), tail && _jsx("span", { className: "shrink-0 whitespace-pre", children: tail })] }));
}
/** Bouton × de 20 px ; rond et bordé sur une vignette. */
function RemoveButton({ name, onRemove, round }) {
    const m = useMessages();
    return (_jsx(Tooltip, { content: m.removeItem(name), placement: "top", children: _jsx(Button, { "aria-label": m.removeItem(name), "aria-describedby": "", onPress: onRemove, className: cx(buttonReset, "inline-grid size-5 shrink-0 cursor-default place-items-center text-fg-2 transition-colors duration-[var(--dur-fast)] ease-standard data-hovered:bg-hover data-hovered:text-fg data-pressed:bg-selected", round ? "rounded-full border border-line bg-surface" : "rounded-md", focusRing), children: _jsx(X, { size: 12 }) }) }));
}
export function AttachmentChip({ kind, name, src, text = "", status = "ready", error, onRemove }) {
    const m = useMessages();
    const { locale } = useLocale();
    const [open, setOpen] = useState(false);
    const pending = status === "pending";
    const failed = status === "error";
    const problem = error ?? m.attachmentError(name);
    if (kind === "image") {
        return (_jsxs("div", { className: "socle-box group/chip relative", "data-attachment": "image", "data-status": status, children: [_jsxs("div", { className: cx("relative grid size-14 place-items-center overflow-hidden rounded-md border bg-surface-side text-fg-3", failed ? "border-danger" : "border-line"), children: [src ? _jsx("img", { src: src, alt: name, className: "block size-full object-cover" }) : _jsx(FileImage, { "aria-label": name, role: "img" }), pending && (_jsx("span", { className: "absolute inset-0 grid place-items-center bg-surface/60", children: _jsx(Spinner, { label: m.attachmentPending(name) }) })), failed && (_jsx("span", { className: "absolute inset-0 grid place-items-center bg-surface/60 text-danger", children: _jsx(HintTooltip, { label: problem, frameClass: "inline-grid place-items-center", children: _jsx(CircleAlert, {}) }) }))] }), onRemove && (_jsx("span", { className: "absolute -top-1.5 -right-1.5 opacity-0 transition-opacity duration-[var(--dur-fast)] group-focus-within/chip:opacity-100 group-hover/chip:opacity-100 [@media(hover:none)]:opacity-100", children: _jsx(RemoveButton, { name: name, onRemove: onRemove, round: true }) }))] }));
    }
    const icon = pending ? (_jsx(Spinner, { label: m.attachmentPending(name) })) : failed ? (_jsx(HintTooltip, { label: problem, frameClass: "inline-grid shrink-0 place-items-center text-danger", children: _jsx(CircleAlert, { size: 14 }) })) : kind === "text" ? (_jsx(FileText, { size: 14, className: "shrink-0 text-fg-2" })) : (_jsx(Paperclip, { size: 14, className: "shrink-0 text-fg-2" }));
    const summary = m.attachmentTextSummary(name, text.length.toLocaleString(locale));
    return (_jsxs("div", { "data-attachment": kind, "data-status": status, className: cx("socle-box inline-flex h-7 max-w-full min-w-0 items-center gap-1.5 rounded-md border bg-surface-side pl-2 font-sans text-sm text-fg", failed ? "border-danger" : "border-line", onRemove ? "pr-0.5" : "pr-2"), children: [icon, kind === "text" ? (_jsxs(_Fragment, { children: [_jsx(Button, { "aria-label": m.attachmentView(summary), onPress: () => setOpen(true), className: cx(buttonReset, "max-w-60 min-w-0 cursor-default truncate rounded-sm data-hovered:underline", focusRing), children: summary }), open && (_jsx(Modal, { isOpen: true, onOpenChange: setOpen, title: summary, size: "lg", children: _jsx(TextArea, { label: m.attachmentContent(name), hideLabel: true, isReadOnly: true, value: text, minRows: 8, maxRows: 24 }) }))] })) : (_jsx(MiddleName, { name: name })), onRemove && _jsx(RemoveButton, { name: name, onRemove: onRemove })] }));
}
/** Pièces jointes en ligne, 8 px d'écart, alignées en bas : les vignettes et les étiquettes se côtoient. */
export function AttachmentList({ label, children }) {
    const m = useMessages();
    const chips = Children.toArray(children);
    if (!chips.length)
        return null;
    return (_jsx("ul", { "aria-label": label ?? m.attachmentList, className: "m-0 flex list-none flex-wrap items-end gap-2 p-0 pb-1", children: chips.map((chip, index) => (_jsx("li", { className: "min-w-0", children: chip }, chip.key ?? index))) }));
}
