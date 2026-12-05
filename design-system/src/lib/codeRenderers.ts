/*
 * Rendus de blocs de code enregistrés par une sous-entrée (D-524) : `socle-ui/mermaid` enregistre
 * « mermaid » à l'import. Markdown les consulte après `renderCode`.
 */
import type { ReactNode } from "react";

export type CodeRenderer = (text: string) => ReactNode;

const renderers = new Map<string, CodeRenderer>();

/** Enregistre le rendu d'un langage de bloc de code ; renvoie la fonction qui le retire. */
export function registerCodeRenderer(language: string, render: CodeRenderer): () => void {
  const key = language.toLowerCase();
  renderers.set(key, render);
  return () => {
    if (renderers.get(key) === render) renderers.delete(key);
  };
}

/** Rendu enregistré pour ce langage, s'il existe. */
export function codeRendererFor(language: string): CodeRenderer | undefined {
  return renderers.get(language.toLowerCase());
}
