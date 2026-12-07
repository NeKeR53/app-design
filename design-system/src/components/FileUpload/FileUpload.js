import { jsxs as _jsxs, jsx as _jsx } from "react/jsx-runtime";
/*
 * Ajout de fichiers : zone de dépôt et bouton, vérification avant envoi. Spec : FileUpload.spec.md.
 * Validation : docs/validation/components/Nouveaux-P2-P3-v1.html (F1 à F3, options A).
 * Le composant n'envoie rien : l'app reçoit les fichiers acceptés (`onAdd`) et rend leur état (`files`).
 */
import { useId, useRef, useState } from "react";
import { Button } from "react-aria-components/Button";
import { DropZone } from "react-aria-components/DropZone";
import { FileTrigger } from "react-aria-components/FileTrigger";
import { buttonReset, cx, focusRing } from "../../lib/cx";
import { useMessages } from "../../provider/SocleProvider";
import { fieldRoot } from "../Field/Field";
import { FileList } from "./FileList";
import { UploadIcon, acceptText, formatBytes, isAccepted, typeName } from "./files";
/** Zone en pointillés, rayon 8 px ; marquée (trait plein `--focus`, fond `--hover`) quand un fichier glissé la survole. */
const ZONE = cx("socle-box flex w-full flex-col items-center gap-1 rounded-md border-[1.5px] border-dashed border-line-strong px-4 py-3.5 text-center text-sm text-fg-2", "transition-colors duration-[var(--dur-fast)] ease-standard", "data-drop-target:border-solid data-drop-target:border-focus data-drop-target:bg-hover", "data-focus-visible:outline-1 data-focus-visible:outline-solid outline-focus data-focus-visible:-outline-offset-1", "group-data-invalid/field:border-danger");
/** Bouton dans la phrase : texte `--fg` en gras, souligné au survol. */
const CHOOSE = cx(buttonReset, "inline cursor-pointer rounded-[2px] font-medium text-fg data-hovered:underline data-disabled:cursor-default data-disabled:no-underline", focusRing);
let rejectedSeq = 0;
export function FileUpload({ label, hideLabel, description, isRequired, error, isDisabled, accept, acceptLabel, maxSize, multiple = false, onAdd, files, onRemove, onRetry, }) {
    const m = useMessages();
    const id = useId();
    const labelId = `${id}-label`;
    const hintId = `${id}-hint`;
    const helpId = `${id}-help`;
    const [rejected, setRejected] = useState([]);
    const onAddRef = useRef(onAdd);
    onAddRef.current = onAdd;
    const types = acceptLabel ?? (accept && accept.length > 0 ? acceptText(accept, m) : undefined);
    const max = maxSize !== undefined ? formatBytes(maxSize, m) : undefined;
    const hint = types || max ? m.fileHint(types, max) : undefined;
    const help = error ?? description;
    const describedBy = [hint ? hintId : "", help ? helpId : ""].filter(Boolean).join(" ");
    /** Vérifie type et taille ; transmet les fichiers acceptés ; liste les refusés avec leur erreur (nouvel essai : nouvelle liste). */
    const handle = (list) => {
        if (isDisabled || list.length === 0)
            return;
        const ok = [];
        const bad = [];
        const refuse = (f, reason) => bad.push({ id: `rejected-${++rejectedSeq}`, name: f.name, size: f.size, type: f.type, status: "error", error: reason });
        list.forEach((f, i) => {
            if (!multiple && i > 0)
                refuse(f, m.fileOnlyOne);
            else if (!isAccepted(f, accept))
                refuse(f, m.fileTypeRejected(typeName(f, m)));
            else if (maxSize !== undefined && f.size > maxSize)
                refuse(f, m.fileTooLarge(formatBytes(f.size, m), formatBytes(maxSize, m)));
            else
                ok.push(f);
        });
        setRejected(bad);
        if (ok.length > 0)
            onAddRef.current(ok);
    };
    const onDrop = async (e) => {
        const dropped = await Promise.all(e.items.filter((i) => i.kind === "file").map((i) => i.getFile()));
        handle(dropped);
    };
    return (_jsxs("div", { role: "group", "aria-labelledby": labelId, className: fieldRoot("full"), ...(isDisabled ? { "data-disabled": "" } : {}), ...(error ? { "data-invalid": "" } : {}), children: [_jsxs("span", { id: labelId, className: cx("w-fit text-sm font-medium text-fg", hideLabel && "sr-only"), children: [label, !isRequired && !hideLabel && _jsxs("span", { className: "font-normal text-fg-3", children: [" ", m.optional] })] }), _jsxs(DropZone, { "data-dropzone": "", "aria-label": label, isDisabled: Boolean(isDisabled), onDrop: (e) => void onDrop(e), className: ZONE, children: [_jsx("span", { className: "text-fg-3", children: _jsx(UploadIcon, {}) }), _jsxs("span", { children: [m.fileDropHere(multiple), " ", _jsx(FileTrigger, { ...(accept && accept.length > 0 ? { acceptedFileTypes: accept } : {}), allowsMultiple: multiple, onSelect: (fl) => handle(fl ? Array.from(fl) : []), children: _jsx(Button, { isDisabled: Boolean(isDisabled), className: CHOOSE, ...(describedBy ? { "aria-describedby": describedBy } : {}), children: m.fileChoose(multiple) }) })] }), hint && (_jsx("span", { id: hintId, className: "text-fg-3", children: hint }))] }), help && (_jsx("span", { id: helpId, className: cx("text-sm", error ? "text-danger" : "text-fg-3"), children: help })), _jsx(FileList, { files: files ?? [], ...(onRemove ? { onRemove } : {}), ...(onRetry ? { onRetry } : {}) }), _jsx(FileList, { label: m.filesRejected, files: rejected, onRemove: (rid) => setRejected((r) => r.filter((f) => f.id !== rid)) })] }));
}
