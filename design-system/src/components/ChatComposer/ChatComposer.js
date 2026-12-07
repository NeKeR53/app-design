import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
/*
 * Zone de saisie d'un chat avec un agent (D-371). Spec : ChatComposer.spec.md.
 * Validation : docs/validation/components/Chat-v1.html (Q1 B, Q5 A, Q6 A, Q9 A).
 * Cadre de 6 px de marge : la file, les pièces jointes, puis la ligne « + », texte à pastilles, emplacement de l'app,
 * « Arrêter » pendant une réponse, envoi. Entrée envoie, Maj+Entrée va à la ligne, ⌘/Ctrl+Entrée met en file
 * pendant une réponse, Échap arrête. Collage d'images et de longs textes, dépôt de fichiers.
 */
import { useImperativeHandle, useRef, useState } from "react";
import { cx } from "../../lib/cx";
import { useMessages, useSocle } from "../../provider/SocleProvider";
import { ArrowUp, Paperclip, Plus, Square } from "../../icons";
import { DropdownMenu } from "../DropdownMenu/DropdownMenu";
import { IconButton } from "../IconButton/IconButton";
import { AttachmentList } from "../AttachmentChip/AttachmentChip";
import { MentionInput } from "../MentionInput/MentionInput";
import { trimMentionReferences } from "../MentionInput/mentions";
/** Comme les apps d'origine : un collage d'au moins 2 000 caractères ou 20 lignes devient une pièce « Texte collé n ». */
export function isLongPaste(text) {
    return text.length >= 2000 || text.split(/\r\n|\r|\n/, 20).length >= 20;
}
/** Images du presse-papiers ; certains presse-papiers ne les exposent que par `items`. */
export function clipboardImages(data) {
    const images = [...data.items]
        .filter((item) => item.kind === "file" && item.type.startsWith("image/"))
        .map((item) => item.getAsFile())
        .filter((file) => file !== null);
    return images.length ? images : [...data.files].filter((file) => file.type.startsWith("image/"));
}
export function ChatComposer({ label, value, references, defaultValue = "", onChange, onSubmit, placeholder, runningPlaceholder, triggers = [], isRunning = false, onStop, canResume = false, onResume, isPending = false, isDisabled = false, hasAttachments = false, onAddFiles, accept, onPasteLongText, addMenu = [], queue, queuePlacement = "inside", attachments, trailing, ref, }) {
    const m = useMessages();
    const { isMac } = useSocle();
    const mention = useRef(null);
    const fileInput = useRef(null);
    const [own, setOwn] = useState({ text: defaultValue, references: [] });
    const [dragging, setDragging] = useState(false);
    const controlled = value !== undefined;
    const text = controlled ? value : own.text;
    const refs = controlled ? (references ?? []) : own.references;
    useImperativeHandle(ref, () => ({ focus: () => mention.current?.focus(), insertText: (t) => mention.current?.insertText(t) }), []);
    const change = (nextText, nextRefs) => {
        if (!controlled)
            setOwn({ text: nextText, references: nextRefs });
        onChange?.(nextText, nextRefs);
    };
    const filled = Boolean(text.trim() || refs.length || hasAttachments);
    const resumable = canResume && !isRunning && !filled;
    const sendLabel = resumable ? m.composerResume : isRunning ? m.composerSendNow : m.composerSend;
    const submit = (mode) => {
        if (isDisabled || isPending)
            return;
        if (!filled) {
            if (resumable)
                onResume?.();
            return;
        }
        onSubmit(text.trim(), isRunning ? mode : "now", trimMentionReferences(text, refs));
        if (!controlled)
            setOwn({ text: "", references: [] });
        mention.current?.focus();
    };
    const onKeyDown = (event) => {
        if (event.nativeEvent.isComposing)
            return;
        if (event.key === "Enter" && !event.shiftKey) {
            event.preventDefault();
            submit(event.metaKey || event.ctrlKey ? "queue" : "now");
            return;
        }
        if (event.key === "Escape" && isRunning && onStop) {
            event.preventDefault();
            onStop();
        }
    };
    const onPaste = (event) => {
        const images = onAddFiles ? clipboardImages(event.clipboardData) : [];
        if (images.length) {
            event.preventDefault();
            onAddFiles?.(images);
            return;
        }
        const pasted = event.clipboardData.getData("text/plain");
        if (onPasteLongText && pasted.trim() && isLongPaste(pasted)) {
            event.preventDefault();
            onPasteLongText(pasted);
        }
    };
    const canDrop = Boolean(onAddFiles) && !isDisabled;
    const onDragOver = (event) => {
        if (!canDrop || !event.dataTransfer.types.includes("Files"))
            return;
        event.preventDefault();
        event.dataTransfer.dropEffect = "copy";
        setDragging(true);
    };
    const onDrop = (event) => {
        if (!canDrop)
            return;
        event.preventDefault();
        setDragging(false);
        const files = [...event.dataTransfer.files];
        if (files.length)
            onAddFiles?.(files);
    };
    // Un déclencheur inséré depuis le menu : après la fermeture du menu, qui rend le focus au bouton « + ».
    const insertTrigger = (char) => requestAnimationFrame(() => mention.current?.insertText(char));
    const hasMenu = Boolean(onAddFiles) || triggers.length > 0 || addMenu.length > 0;
    const shownPlaceholder = dragging ? m.composerDropHere : isRunning ? (runningPlaceholder ?? m.composerQueueHint(isMac ? "⌘↩" : "Ctrl+↩")) : placeholder;
    const above = queuePlacement === "above" && queue;
    const frame = (_jsxs("div", { "data-dragging": dragging || undefined, className: cx("socle-box flex min-w-0 flex-col gap-1 rounded-md border bg-surface p-1.5 font-sans text-fg shadow-md transition-colors duration-[var(--dur-fast)] ease-standard", dragging ? "border-dashed border-accent" : "border-line-strong focus-within:border-[color-mix(in_oklch,var(--accent)_55%,var(--line-strong))]"), onDragOver: onDragOver, onDragLeave: (event) => {
            if (!event.currentTarget.contains(event.relatedTarget))
                setDragging(false);
        }, onDrop: onDrop, children: [above ? null : queue, attachments ? _jsx(AttachmentList, { children: attachments }) : null, _jsxs("div", { className: "flex min-w-0 items-end gap-1", children: [hasMenu && (_jsx(Slot, { children: _jsxs(DropdownMenu, { label: m.composerAdd, placement: "top start", trigger: _jsx(IconButton, { icon: _jsx(Plus, {}), label: m.composerAdd, tooltipPlacement: "top", isDisabled: isDisabled }), children: [onAddFiles && _jsx(DropdownMenu.Item, { id: "attach", label: m.composerAttachFiles, icon: _jsx(Paperclip, {}), onAction: () => fileInput.current?.click() }), onAddFiles && (triggers.length > 0 || addMenu.length > 0) && _jsx(DropdownMenu.Separator, {}), triggers.map((t) => (_jsx(DropdownMenu.Item, { id: `trigger-${t.char}`, label: t.label, shortcut: t.char, onAction: () => insertTrigger(t.char) }, `trigger-${t.char}`))), addMenu.map((item) => (_jsx(DropdownMenu.Item, { id: item.id, label: item.label, icon: item.icon, isDisabled: item.isDisabled ?? false, onAction: item.onAction }, item.id)))] }) })), _jsx(MentionInput, { ref: mention, variant: "plain", label: label ?? m.composerMessage, value: text, references: refs, onChange: change, triggers: triggers, ...(shownPlaceholder ? { placeholder: shownPlaceholder } : {}), isDisabled: isDisabled, onKeyDown: onKeyDown, onPaste: onPaste }), trailing && _jsx(Slot, { children: trailing }), isRunning && onStop && (_jsx(Slot, { children: _jsx(IconButton, { icon: _jsx(Square, { size: 14 }), label: m.composerStop, shortcut: "Escape", onPress: onStop, isDisabled: isDisabled }) })), _jsx(Slot, { children: _jsx("span", { className: "socle-send contents", children: _jsx(IconButton, { icon: _jsx(ArrowUp, {}), label: sendLabel, shortcut: "Enter", tooltipPlacement: "top", isDisabled: isDisabled || (!filled && !resumable), isPending: isPending, onPress: () => submit("now") }) }) })] }), onAddFiles && (_jsx("input", { ref: fileInput, type: "file", multiple: true, hidden: true, tabIndex: -1, ...(accept ? { accept } : {}), onChange: (event) => {
                    const files = [...(event.target.files ?? [])];
                    event.target.value = "";
                    if (files.length)
                        onAddFiles(files);
                } }))] }));
    if (!above)
        return frame;
    return (_jsxs("div", { className: "flex min-w-0 flex-col gap-2", children: [queue, frame] }));
}
/**
 * Case d'un bouton de la ligne de saisie : la hauteur d'une ligne du champ (28 px, `min-h-7` de `MentionInput`
 * `plain`), bouton centré dedans. Avec la ligne calée en bas (`items-end`), les boutons restent centrés sur la
 * dernière ligne du texte, quelle que soit la densité (bouton-icône de 24 ou 28 px) (D-388).
 */
function Slot({ children }) {
    return _jsx("span", { className: "flex h-7 shrink-0 items-center gap-1", children: children });
}
