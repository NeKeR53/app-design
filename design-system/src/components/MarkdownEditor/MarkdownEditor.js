import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
/*
 * Éditeur de Markdown, au format des champs. Spec : MarkdownEditor.spec.md. Décisions : D-300, D-305 à D-309 ;
 * D-343 (limite dépassable).
 * Exporté par la sous-entrée `socle-ui/markdown-editor` (D-300). CodeMirror 6 se charge à la première
 * ouverture d'un éditeur (editorView.ts, par `import()`).
 */
import { useDeferredValue, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { LabelContext } from "react-aria-components/Label";
import { Toolbar } from "react-aria-components/Toolbar";
import { Separator } from "../Separator/Separator";
import { CharCount, FieldLabel, ReadOnlyLock, fieldBox, fieldRoot } from "../Field/Field";
import { IconButton } from "../IconButton/IconButton";
import { Markdown } from "../Markdown/Markdown";
import { Bold, CodeIcon, Eye, Heading1, Heading2, Heading3, Italic, LinkIcon, ListDetail, ListOrdered, TextQuote } from "../../icons";
import { cx, nativeInsetFocusRing } from "../../lib/cx";
import { useMessages } from "../../provider/SocleProvider";
import { COMMAND_SHORTCUTS } from "./commands";
/** Une seule demande pour tous les éditeurs : CodeMirror arrive à la première ouverture (D-300). */
let editorModule;
const loadEditor = () => (editorModule ??= import("./editorView"));
/** Trois groupes séparés par un trait (D-307). */
const GROUPS = [
    [
        { command: "heading1", icon: _jsx(Heading1, {}), label: (m) => m.heading(1) },
        { command: "heading2", icon: _jsx(Heading2, {}), label: (m) => m.heading(2) },
        { command: "heading3", icon: _jsx(Heading3, {}), label: (m) => m.heading(3) },
    ],
    [
        { command: "bold", icon: _jsx(Bold, {}), label: (m) => m.bold },
        { command: "italic", icon: _jsx(Italic, {}), label: (m) => m.italic },
        { command: "code", icon: _jsx(CodeIcon, {}), label: (m) => m.inlineCode },
        { command: "link", icon: _jsx(LinkIcon, {}), label: (m) => m.link },
    ],
    [
        { command: "bulletList", icon: _jsx(ListDetail, {}), label: (m) => m.bulletList },
        { command: "orderedList", icon: _jsx(ListOrdered, {}), label: (m) => m.orderedList },
        { command: "quote", icon: _jsx(TextQuote, {}), label: (m) => m.quote },
    ],
];
/** Champ Markdown : libellé, barre de mise en forme, texte coloré, aide ou erreur, compteur (D-305). */
export function MarkdownEditor({ label, hideLabel, description, error, isRequired, isDisabled = false, isReadOnly = false, width, name, value, defaultValue, onChange, onBlur, placeholder, maxLength, minRows = 6, maxRows = 20, fill = false, preview, onPasteImage, onLinkPress, renderImage, }) {
    const m = useMessages();
    const host = useRef(null);
    const view = useRef(undefined);
    const mod = useRef(undefined);
    const [ready, setReady] = useState(false);
    const [doc, setDoc] = useState(value ?? defaultValue ?? "");
    const [focused, setFocused] = useState(false);
    const [hovered, setHovered] = useState(false);
    const [imageError, setImageError] = useState("");
    const [showPreview, setShowPreview] = useState(false);
    // Limite dépassée : le message s'affiche en quittant le champ ou à l'envoi, jamais pendant la frappe.
    const [limitShown, setLimitShown] = useState(false);
    const validity = useRef(null);
    const over = maxLength !== undefined && doc.length > maxLength;
    const limitError = over && limitShown ? m.tooLong(maxLength) : "";
    const shownError = error || limitError;
    const labelId = useId();
    const descId = useId();
    const errId = useId();
    const countId = useId();
    const texts = { imageUploading: m.imageUploading, image: m.image, linkText: m.linkTextPlaceholder, linkUrl: m.linkUrlPlaceholder };
    // Les callbacks changent à chaque rendu : l'éditeur lit toujours les derniers.
    const latest = useRef(null);
    latest.current = {
        onChange: (text) => {
            setDoc(text);
            setImageError("");
            if (maxLength === undefined || text.length <= maxLength)
                setLimitShown(false);
            onChange?.(text);
        },
        onFocusChange: (has) => {
            setFocused(has);
            if (!has && maxLength !== undefined && view.current && view.current.state.doc.length > maxLength)
                setLimitShown(true);
            if (!has)
                onBlur?.();
        },
        onPasteImage,
        onImageError: (file) => setImageError(m.imageNotAdded(file.name || m.image)),
        texts,
    };
    const help = shownError ? errId : description ? descId : undefined;
    const settings = {
        attributes: {
            "aria-labelledby": labelId,
            ...(help || maxLength ? { "aria-describedby": [help, maxLength ? countId : undefined].filter(Boolean).join(" ") } : {}),
            ...(shownError ? { "aria-invalid": "true" } : {}),
            ...(isReadOnly ? { "aria-readonly": "true" } : {}),
            ...(isRequired ? { "aria-required": "true" } : {}),
            ...(isDisabled ? { "aria-disabled": "true" } : {}),
        },
        placeholder,
        isReadOnly,
        isDisabled,
    };
    const settingsRef = useRef(settings);
    // Dans un <form>, une limite dépassée refuse l'envoi : un champ caché porte l'erreur (D-343).
    useEffect(() => {
        validity.current?.setCustomValidity(over && maxLength !== undefined ? m.tooLong(maxLength) : "");
    }, [over, maxLength, m]);
    settingsRef.current = settings;
    const initial = useRef(doc);
    useEffect(() => {
        let cancelled = false;
        void loadEditor().then((loaded) => {
            if (cancelled || !host.current)
                return;
            mod.current = loaded;
            view.current = loaded.createEditor(host.current, loaded.createState(initial.current, settingsRef.current, () => latest.current));
            setReady(true);
        });
        return () => {
            cancelled = true;
            view.current?.destroy();
            view.current = undefined;
        };
        // L'éditeur se crée une fois ; les changements passent par les effets suivants.
    }, []);
    // Un texte venu de l'app qui n'est pas celui de l'éditeur (autre note ouverte) : nouvel historique.
    useLayoutEffect(() => {
        if (value === undefined)
            return;
        initial.current = value;
        const current = view.current;
        const loaded = mod.current;
        if (!current || !loaded || current.state.doc.toString() === value)
            return;
        current.setState(loaded.createState(value, settingsRef.current, () => latest.current));
        setDoc(value);
    }, [value]);
    // Libellé, aide, erreur, lecture seule, limite : mêmes texte et historique, réglages à jour.
    const settingsKey = JSON.stringify(settings);
    useEffect(() => {
        if (view.current && mod.current)
            mod.current.updateSettings(view.current, settingsRef.current);
    }, [settingsKey, ready]);
    const run = (command) => {
        const current = view.current;
        if (!current || !mod.current)
            return;
        mod.current.runCommand(current, command, texts);
        current.focus();
    };
    const deferred = useDeferredValue(doc);
    const previewOn = preview === "toggle" && showPreview;
    const toolsOff = !ready || isDisabled || previewOn;
    const editorHidden = previewOn;
    const rendered = deferred.trim() ? (_jsx(Markdown, { ...(onLinkPress ? { onLinkPress } : {}), ...(renderImage ? { renderImage } : {}), children: deferred })) : (_jsx("p", { className: "m-0 text-md text-fg-3", children: m.nothingToPreview }));
    const sizes = {
        "--md-min-rows": String(minRows),
        "--md-max-height": fill ? "none" : `calc(${maxRows} * 1.6em + 16px)`,
    };
    return (_jsxs("div", { className: cx(fieldRoot(width), fill && "h-full min-h-0"), ...(isDisabled ? { "data-disabled": "true" } : {}), ...(shownError ? { "data-invalid": "true" } : {}), children: [_jsx(LabelContext.Provider, { value: { id: labelId, onClick: () => view.current?.focus() }, children: _jsx(FieldLabel, { isRequired: isRequired, hidden: hideLabel, children: label }) }), _jsxs("div", { style: sizes, onPointerEnter: () => setHovered(true), onPointerLeave: () => setHovered(false), ...(focused ? { "data-focused": "true" } : {}), ...(hovered && !isDisabled ? { "data-hovered": "true" } : {}), ...(shownError ? { "data-invalid": "true" } : {}), className: cx(fieldBox({ isReadOnly }), "@container relative flex flex-col overflow-hidden p-0", fill && "min-h-0 flex-1"), children: [!isReadOnly && (_jsxs(Toolbar, { "aria-label": m.formatting, className: "flex flex-none flex-wrap items-center gap-0.5 border-b border-line px-1 py-(--focus-room)", children: [GROUPS.map((group, i) => (_jsxs("span", { className: "contents", children: [i > 0 && _jsx(Separator, { orientation: "vertical" }), group.map((tool) => (_jsx(IconButton, { icon: tool.icon, label: tool.label(m), shortcut: COMMAND_SHORTCUTS[tool.command], isDisabled: toolsOff, onPress: () => run(tool.command) }, tool.command)))] }, i))), preview === "toggle" && (_jsx("span", { className: "ml-auto", children: _jsx(IconButton, { icon: _jsx(Eye, {}), label: m.preview, isSelected: showPreview, onChange: setShowPreview, isDisabled: isDisabled }) }))] })), _jsxs("div", { className: cx("grid min-h-0 flex-1 grid-cols-1", preview === "split" && "grid-cols-2 @max-[560px]:grid-cols-1"), children: [_jsxs("div", { className: cx("relative min-h-0 min-w-0 text-sm", fill && "h-full"), hidden: editorHidden, children: [_jsx("div", { ref: host, className: cx("h-full", !ready && "hidden") }), !ready && (_jsx("pre", { className: "m-0 min-h-[calc(var(--md-min-rows)*1.6em+16px)] px-3 py-2 font-mono leading-[1.6] break-words whitespace-pre-wrap text-fg", children: doc || _jsx("span", { className: "text-fg-3", children: placeholder }) })), isReadOnly && _jsx(ReadOnlyLock, {})] }), preview === "split" && (_jsx("div", { className: "relative min-w-0 border-l border-line @max-[560px]:static @max-[560px]:border-t @max-[560px]:border-l-0", children: _jsx("div", { role: "region", "aria-label": m.preview, tabIndex: 0, className: cx("absolute inset-0 overflow-auto px-3 py-2 @max-[560px]:static @max-[560px]:max-h-(--md-max-height)", nativeInsetFocusRing), children: rendered }) })), previewOn && (_jsx("div", { role: "region", "aria-label": m.preview, tabIndex: 0, className: cx("max-h-(--md-max-height) min-h-[calc(var(--md-min-rows)*1.6em+16px)] overflow-auto px-3 py-2", nativeInsetFocusRing), children: rendered }))] })] }), (description || shownError || imageError || maxLength) && (_jsxs("div", { className: "flex gap-2 text-sm", children: [shownError ? (_jsx("span", { id: errId, className: "text-danger", children: shownError })) : description ? (_jsx("span", { id: descId, className: "text-fg-3", children: description })) : null, _jsx("span", { role: "status", className: "text-danger", children: imageError }), maxLength !== undefined && _jsx(CharCount, { id: countId, length: doc.length, max: maxLength })] })), maxLength !== undefined ? (_jsx("input", { ref: validity, tabIndex: -1, "aria-hidden": true, className: "sr-only", ...(name !== undefined ? { name } : {}), value: doc, onChange: () => { }, onInvalid: (e) => {
                    // Pas de bulle du navigateur : le message s'affiche sous le champ, le focus va au texte s'il est le premier en erreur.
                    e.preventDefault();
                    setLimitShown(true);
                    const form = e.currentTarget.form;
                    const first = form ? Array.from(form.elements).find((el) => "validity" in el && !el.validity.valid) : e.currentTarget;
                    if (first === e.currentTarget)
                        view.current?.focus();
                } })) : (name !== undefined && _jsx("input", { type: "hidden", name: name, value: doc }))] }));
}
