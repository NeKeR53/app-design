/**
 * socle-ui/markdown — sous-entrée du rendu Markdown (D-300).
 * Dépendances facultatives à installer par l'app : react-markdown, remark-gfm.
 */
export { Markdown } from "../components/Markdown/Markdown";
export type { MarkdownProps, MarkdownHeadingLevel } from "../components/Markdown/Markdown";
export type { MarkdownMark } from "../lib/markdownMarks";
export type { MarkdownSpoken } from "../components/Markdown/Markdown";
export { registerCodeRenderer } from "../lib/codeRenderers";
export type { CodeRenderer } from "../lib/codeRenderers";
