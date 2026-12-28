/*
 * Document montré par ArtifactPreview (D-596) : le HTML produit par l'app, découpé en pages, et la politique de
 * sécurité posée en tête de chaque page. Calcul pur, sans effet ni lecture du DOM de la page.
 */

/** Découpage du document en pages (slides). */
export type ArtifactPaging = "none" | "sections" | "marker";

/** Marqueur de page par défaut, en mode `marker`. */
export const DEFAULT_MARKER = "<!-- slide -->";

export interface ArtifactPages {
  /** Contenu de `<head>` du document, gardé pour chaque page (styles, polices, scripts permis). */
  head: string;
  /** Attributs de `<html>` et de `<body>`, gardés pour chaque page (`lang`, `class`, `style`). */
  htmlAttributes: string;
  bodyAttributes: string;
  /** Le corps de chaque page. Au moins une. */
  pages: string[];
}

const escapeAttribute = (value: string) => value.replace(/&/g, "&amp;").replace(/"/g, "&quot;");

function attributesOf(element: Element | null): string {
  if (!element) return "";
  return Array.from(element.attributes)
    .map((attribute) => ` ${attribute.name}="${escapeAttribute(attribute.value)}"`)
    .join("");
}

/** Un document déjà lu, en une seule page. */
export function documentPages(parsed: Document): ArtifactPages {
  return {
    head: parsed.head.innerHTML,
    htmlAttributes: attributesOf(parsed.documentElement),
    bodyAttributes: attributesOf(parsed.body),
    pages: [parsed.body.innerHTML],
  };
}

/**
 * Lit le HTML (document entier ou fragment) sans l'exécuter (`DOMParser`), puis découpe son corps :
 * - `none` : une seule page ;
 * - `sections` : chaque `<section>` enfant direct de `<body>` est une page ; sans section, une seule page ;
 * - `marker` : le corps est coupé à chaque marqueur (`<!-- slide -->` par défaut) ; les morceaux vides sont ignorés.
 */
export function splitArtifact(html: string, paging: ArtifactPaging, marker: string = DEFAULT_MARKER): ArtifactPages {
  const parsed = new DOMParser().parseFromString(html, "text/html");
  const whole = documentPages(parsed);
  const body = parsed.body.innerHTML;
  let pages: string[] = whole.pages;
  if (paging === "sections") {
    const sections = Array.from(parsed.body.children).filter((child) => child.tagName === "SECTION");
    if (sections.length > 0) pages = sections.map((section) => section.outerHTML);
  } else if (paging === "marker" && marker) {
    const pieces = body.split(marker).filter((piece) => piece.trim() !== "");
    if (pieces.length > 0) pages = pieces;
  }
  return { ...whole, pages };
}

/**
 * Politique de sécurité de chaque page (D-596). Par défaut : ni script, ni réseau ; styles en ligne et ressources
 * `data:` ou `blob:` seulement. `allowScripts` permet les scripts du document ; `allowNetwork`, ses ressources en
 * `https:`.
 */
export function artifactPolicy({ allowScripts, allowNetwork }: { allowScripts: boolean; allowNetwork: boolean }): string {
  const remote = allowNetwork ? " https:" : "";
  const rules = [
    "default-src 'none'",
    `style-src 'unsafe-inline' data:${remote}`,
    `img-src data: blob:${remote}`,
    `font-src data:${remote}`,
    `media-src data: blob:${remote}`,
  ];
  if (allowScripts) rules.push(`script-src 'unsafe-inline'${remote}`);
  if (allowScripts && allowNetwork) rules.push("connect-src https:");
  return rules.join("; ");
}

/** Le document d'une page, à passer en `srcdoc` : la politique d'abord, puis la tête du document, puis la page. */
export function artifactSrcdoc(document: ArtifactPages, page: number, policy: string): string {
  const body = document.pages[Math.min(Math.max(page, 0), document.pages.length - 1)] ?? "";
  return `<!doctype html><html${document.htmlAttributes}><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="${escapeAttribute(policy)}">${document.head}</head><body${document.bodyAttributes}>${body}</body></html>`;
}
