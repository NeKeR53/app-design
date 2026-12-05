/**
 * socle-ui/mermaid — schémas Mermaid (D-524).
 * Dépendance facultative à installer par l'app : mermaid. Elle est chargée au premier schéma affiché.
 * L'import de cette entrée branche les blocs « mermaid » de Markdown, sans `renderCode`.
 */
import { MermaidDiagram } from "../components/MermaidDiagram/MermaidDiagram";
import { registerCodeRenderer } from "../lib/codeRenderers";
import { createElement } from "react";

registerCodeRenderer("mermaid", (text) => createElement(MermaidDiagram, { source: text }));

export { MermaidDiagram, mermaidRenderer } from "../components/MermaidDiagram/MermaidDiagram";
export type { MermaidDiagramProps } from "../components/MermaidDiagram/MermaidDiagram";
