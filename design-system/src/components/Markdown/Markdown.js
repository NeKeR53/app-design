import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
/*
 * Rendu de Markdown (GFM) en lecture. Spec : Markdown.spec.md. Décisions : D-300 à D-304 ; D-494 ; D-524.
 * Exporté par la sous-entrée `socle-ui/markdown` (D-300) : react-markdown et remark-gfm sont
 * des dépendances facultatives, installées par l'app qui s'en sert.
 */
import { memo, useEffect, useMemo, useRef, useState } from "react";
import ReactMarkdown, {} from "react-markdown";
import remarkGfm from "remark-gfm";
import { Code } from "../Code/Code";
import { Separator } from "../Separator/Separator";
import { IconButton } from "../IconButton/IconButton";
import { Link } from "../Link/Link";
import { Check, Copy } from "../../icons";
import { cx, nativeFocusRing } from "../../lib/cx";
import { useMessages } from "../../provider/SocleProvider";
import { codeRendererFor } from "../../lib/codeRenderers";
/** Extensions de lecture : GFM seulement (D-309). */
const plugins = [remarkGfm];
/** Durée du retour « Bloc copié » (D-304). */
const COPY_FEEDBACK_MS = 2000;
const textOf = (node) => !node ? "" : node.type === "text" ? (node.value ?? "") : (node.children ?? []).map(textOf).join("");
/** Le nœud contient une image avec une adresse : avec `renderImage`, l'app la rend, en bloc le plus souvent (D-494). */
const hasImage = (node) => !!node && ((node.tagName === "img" && typeof node.properties?.src === "string" && node.properties.src !== "") || (node.children ?? []).some(hasImage));
/** Bloc de code avec « Copier le bloc » (D-304). */
function CodeBlock({ text }) {
    const m = useMessages();
    const [state, setState] = useState("idle");
    const timer = useRef(undefined);
    useEffect(() => () => clearTimeout(timer.current), []);
    const label = state === "copied" ? m.blockCopied : state === "failed" ? m.copyFailed : m.copyBlock;
    return (_jsxs("div", { className: "group/code relative mb-3", children: [_jsx(Code, { block: true, children: text }), _jsx("span", { className: cx("absolute top-1 right-1 rounded-md bg-field transition-opacity duration-[var(--dur-fast)]", state === "idle" && "opacity-0 group-hover/code:opacity-100 group-focus-within/code:opacity-100 [@media(hover:none)]:opacity-100"), children: _jsx(IconButton, { icon: state === "copied" ? _jsx(Check, {}) : _jsx(Copy, {}), label: label, onPress: () => {
                        clearTimeout(timer.current);
                        navigator.clipboard.writeText(text).then(() => setState("copied"), () => setState("failed"));
                        timer.current = setTimeout(() => setState("idle"), COPY_FEEDBACK_MS);
                    } }) })] }));
}
/** Tailles des titres (D-301) : elles ne dépendent que du nombre de `#`. */
const headingSize = ["text-[1.25em]", "text-[1.125em]", "text-[1em]", "text-[1em]", "text-[1em]", "text-[1em]"];
const alignClass = (align) => (align === "right" ? "text-end" : align === "center" ? "text-center" : "text-start");
/** Texte Markdown avec la typographie de Socle (D-301). Le HTML écrit dans le texte est ignoré (D-303). */
export const Markdown = memo(function Markdown({ children, headingLevel = 2, onLinkPress, renderImage, renderCode }) {
    const m = useMessages();
    const components = useMemo(() => {
        const heading = (depth) => function Heading({ children: content }) {
            const Tag = `h${Math.min(6, headingLevel + depth - 1)}`;
            return _jsx(Tag, { className: cx("mt-5 mb-2 font-semibold leading-[1.35] text-fg", headingSize[depth - 1]), children: content });
        };
        // Avec `onLinkPress`, le clic est intercepté plus haut, sur la racine (D-303).
        const link = (href, label) => _jsx(Link, { href: href, children: label });
        return {
            h1: heading(1),
            h2: heading(2),
            h3: heading(3),
            h4: heading(4),
            h5: heading(5),
            h6: heading(6),
            // Un paragraphe qui porte une image rendue par l'app devient un bloc : son rendu (vignette, cadre) peut
            // contenir des <div>, interdits dans un <p> (D-494). Même marge ; sans `renderImage`, toujours un <p>.
            p: ({ children: content, node }) => renderImage && hasImage(node) ? _jsx("div", { className: "m-0 mb-3", children: content }) : _jsx("p", { className: "m-0 mb-3", children: content }),
            strong: ({ children: content }) => _jsx("strong", { className: "font-semibold", children: content }),
            a: ({ href, children: content }) => (href ? link(href, content) : _jsx(_Fragment, { children: content })),
            code: ({ children: content }) => _jsx(Code, { children: content }),
            pre: ({ node }) => {
                const code = node?.children?.find((c) => c.tagName === "code");
                const className = code?.properties?.className;
                const language = (Array.isArray(className) ? className : [className]).map(String).find((c) => c.startsWith("language-"))?.slice(9) ?? "";
                // Le rendu Markdown ajoute un retour final au contenu du bloc.
                const text = textOf(code).replace(/\n$/, "");
                // `renderCode` d'abord ; sinon un rendu enregistré par une sous-entrée, comme socle-ui/mermaid (D-524).
                const custom = language ? (renderCode?.(language, text) ?? codeRendererFor(language)?.(text)) : undefined;
                return custom !== undefined ? _jsx("div", { className: "mb-3", children: custom }) : _jsx(CodeBlock, { text: text });
            },
            blockquote: ({ children: content }) => (_jsx("blockquote", { className: "m-0 mb-3 border-l-[3px] border-line-strong pl-3 text-fg-2 [&>:last-child]:mb-0", children: content })),
            hr: () => _jsx(Separator, {}),
            ul: ({ children: content, className }) => (_jsx("ul", { className: cx("m-0 mb-3 [li>&]:mb-0 [li>&]:mt-0.5", String(className ?? "").includes("contains-task-list") ? "list-none pl-0" : "list-disc pl-6"), children: content })),
            ol: ({ children: content, start }) => (_jsx("ol", { start: start, className: "m-0 mb-3 list-decimal pl-6 [li>&]:mt-0.5 [li>&]:mb-0", children: content })),
            li: ({ children: content, className, node }) => {
                const task = String(className ?? "").includes("task-list-item");
                const input = task ? node?.children?.find((c) => c.tagName === "input") : undefined;
                const done = Boolean(input?.properties?.checked);
                return (_jsx("li", { className: cx("my-0.5 [&>p]:mb-1", task && "relative list-none pl-[22px]", done && "text-fg-2"), children: content }));
            },
            input: ({ checked, type }) => type === "checkbox" ? (_jsx("span", { role: "img", "aria-label": checked ? m.taskDone : m.taskTodo, className: cx("absolute top-[0.3em] left-0 grid size-3.5 place-items-center rounded-sm border", checked ? "border-fg bg-fg text-surface" : "border-line-strong bg-surface"), children: checked && _jsx(Check, { size: 11, style: { strokeWidth: 2.4 } }) })) : null,
            table: ({ children: content }) => (_jsx("div", { role: "region", "aria-label": m.table, tabIndex: 0, className: cx("mb-3 max-w-full overflow-auto rounded-sm", nativeFocusRing), children: _jsx("table", { className: "min-w-full border-separate border-spacing-0", children: content }) })),
            th: ({ children: content, style }) => (_jsx("th", { className: cx("border-b border-line px-2.5 py-1.5 align-bottom text-sm font-medium whitespace-nowrap text-fg-2", alignClass(style?.textAlign)), children: content })),
            td: ({ children: content, style }) => (_jsx("td", { className: cx("border-b border-line px-2.5 py-1.5 align-top", alignClass(style?.textAlign)), children: content })),
            img: ({ src, alt }) => {
                const address = typeof src === "string" ? src : "";
                const text = alt || m.image;
                // Une image ne se charge jamais d'elle-même (D-303).
                if (address && renderImage)
                    return _jsx(_Fragment, { children: renderImage(address, alt ?? "") });
                return address ? link(address, text) : _jsx(_Fragment, { children: text });
            },
        };
    }, [headingLevel, renderImage, renderCode, m]);
    // Un lien ne navigue pas quand l'app le reçoit (D-303) : clic, Entrée, clic du milieu compris.
    const root = useRef(null);
    const press = useRef(onLinkPress);
    press.current = onLinkPress;
    useEffect(() => {
        const el = root.current;
        if (!el)
            return;
        const intercept = (e) => {
            const a = e.target?.closest?.("a[href]");
            if (!a || !press.current || !el.contains(a))
                return;
            e.preventDefault();
            if (e.type === "click")
                press.current(a.getAttribute("href") ?? "");
        };
        el.addEventListener("click", intercept);
        el.addEventListener("auxclick", intercept);
        return () => {
            el.removeEventListener("click", intercept);
            el.removeEventListener("auxclick", intercept);
        };
    }, []);
    return (_jsx("div", { ref: root, className: "socle-box min-w-0 font-sans text-md leading-[1.6] [overflow-wrap:anywhere] text-fg [&>:first-child]:mt-0 [&>:last-child]:mb-0", children: _jsx(ReactMarkdown, { remarkPlugins: plugins, components: components, skipHtml: true, children: children }) }));
});
