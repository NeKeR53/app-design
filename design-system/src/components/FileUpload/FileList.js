import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
/*
 * Liste de fichiers : une ligne par fichier, état d'envoi géré par l'app. Spec : FileUpload.spec.md.
 * Validation : docs/validation/components/Nouveaux-P2-P3-v1.html (F2 et F3, options A).
 */
import { useEffect, useRef, useState } from "react";
import { ProgressBar as RACProgressBar } from "react-aria-components/ProgressBar";
import { cx } from "../../lib/cx";
import { useMessages } from "../../provider/SocleProvider";
import { X } from "../../icons";
import { Button } from "../Button/Button";
import { IconButton } from "../IconButton/IconButton";
import { OverflowTooltip } from "../Tooltip/OverflowTooltip";
import { FileTypeIcon, formatBytes, visualOf } from "./files";
/** Nombre de caractères gardés à la fin du nom, extension comprise, pour couper au milieu. */
const TAIL = 8;
/** Nom coupé au milieu : le début se tronque, la fin (extension) reste. Nom complet en info-bulle s'il est coupé. */
function FileName({ name }) {
    const split = name.length > TAIL * 2;
    const head = split ? name.slice(0, -TAIL) : name;
    const tail = split ? name.slice(-TAIL) : "";
    return (_jsxs("span", { className: "flex min-w-0 font-medium text-fg", "data-file-name": "", children: [_jsx(OverflowTooltip, { text: name, textClass: "min-w-0 truncate whitespace-pre", children: head }), tail && _jsx("span", { className: "shrink-0 whitespace-pre", children: tail })] }));
}
/** Texte d'état, pour la ligne et pour l'annonce. */
function statusText(f, m) {
    switch (f.status ?? "done") {
        case "pending":
            return m.fileStatusPending;
        case "uploading":
            return m.fileStatusUploading(f.progress === undefined ? undefined : new Intl.NumberFormat(m.locale, { style: "percent" }).format(Math.round(f.progress) / 100));
        case "error":
            return f.error || m.fileStatusError;
        default:
            return m.fileStatusDone;
    }
}
/**
 * Annonce polie des changements d'état (D-089) : rien à l'affichage de la liste,
 * puis « Devis.pdf : envoyé » à chaque fichier ajouté ou dont l'état change. L'avancement n'est pas lu.
 */
function useStatusAnnouncement(files, m) {
    const seen = useRef(null);
    const [said, setSaid] = useState("");
    useEffect(() => {
        const next = new Map(files.map((f) => [f.id, `${f.status ?? "done"}|${f.error ?? ""}`]));
        const prev = seen.current;
        seen.current = next;
        if (!prev)
            return;
        const changed = files.filter((f) => prev.get(f.id) !== next.get(f.id));
        if (changed.length === 0)
            return;
        setSaid(changed.map((f) => m.fileAnnounce(f.name, statusText(f, m))).join(" "));
    }, [files, m]);
    return said;
}
export function FileList({ files, onRemove, onRetry, label }) {
    const m = useMessages();
    const said = useStatusAnnouncement(files, m);
    return (_jsxs("div", { className: files.length > 0 ? "socle-box min-w-0 font-sans text-md text-fg" : "contents", children: [files.length > 0 && (_jsx("ul", { "aria-label": label ?? m.fileList, className: "m-0 list-none p-0", children: files.map((f) => {
                    const status = f.status ?? "done";
                    const meta = [f.size !== undefined ? formatBytes(f.size, m) : null, status === "pending" || status === "uploading" ? statusText(f, m) : null]
                        .filter(Boolean)
                        .join(" · ");
                    return (_jsxs("li", { "data-status": status, className: "grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2 border-b border-line py-1.5 text-sm", children: [_jsx("span", { className: cx("inline-flex self-start pt-0.5", status === "error" ? "text-danger" : "text-fg-2"), children: _jsx(FileTypeIcon, { visual: visualOf(f) }) }), _jsxs("span", { className: "flex min-w-0 flex-col gap-0.5", children: [_jsx(FileName, { name: f.name }), status === "error" ? (_jsx("span", { className: "text-sm text-danger", children: statusText(f, m) })) : (meta && _jsx("span", { className: "text-sm text-fg-3 tabular-nums", children: meta })), status === "uploading" && (_jsx(RACProgressBar, { "aria-label": m.fileUploadingName(f.name), isIndeterminate: f.progress === undefined, ...(f.progress === undefined ? {} : { value: Math.min(Math.max(0, f.progress), 100) }), className: "relative mt-0.5 block h-0.75 overflow-hidden rounded-full bg-field", children: ({ percentage }) => f.progress === undefined ? (_jsx("span", { className: "socle-reload absolute inset-y-0 w-[30%] rounded-full bg-accent" })) : (_jsx("span", { className: "absolute inset-y-0 left-0 rounded-full bg-accent transition-[width] duration-(--dur-slow) ease-standard", style: { width: `${percentage ?? 0}%` } })) }))] }), _jsxs("span", { className: "flex shrink-0 items-center gap-1", children: [status === "error" && onRetry && (_jsx(Button, { size: "sm", variant: "subtle", "aria-label": m.retryFile(f.name), onPress: () => onRetry(f.id), children: m.retry })), onRemove && _jsx(IconButton, { icon: _jsx(X, {}), label: m.removeItem(f.name), onPress: () => onRemove(f.id), tooltipPlacement: "top" })] })] }, f.id));
                }) })), _jsx("span", { "aria-live": "polite", className: "sr-only", "data-file-announcer": "", children: said })] }));
}
