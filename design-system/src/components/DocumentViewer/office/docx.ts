/*
 * Document Word (.docx) mis en pages par docx-preview (Apache-2.0), dans une racine fantôme : ses styles ne sortent
 * pas de l'aperçu, et ceux de l'app n'y entrent pas. Spec : DocumentViewer.spec.md (D-645).
 */
import type { OfficeDocument } from "../office";

/** Pages au format A4 quand le document ne dit pas sa taille. */
const A4 = { width: (210 / 25.4) * 96, height: (297 / 25.4) * 96 };

/** Longueur CSS de docx-preview (« 612pt », « 21cm ») en pixels CSS. */
export function cssLength(value: unknown): number | undefined {
  if (typeof value !== "string") return undefined;
  const match = value.trim().match(/^(-?[\d.]+)(pt|px|cm|mm|in)?$/);
  if (!match) return undefined;
  const number = Number(match[1]);
  if (!Number.isFinite(number)) return undefined;
  const factor = { pt: 4 / 3, px: 1, cm: 96 / 2.54, mm: 96 / 25.4, in: 96 }[match[2] ?? "px"] ?? 1;
  return number * factor;
}

/** Styles de l'aperçu : les pages se posent sur la zone de la visionneuse, papier blanc et ombre légère. */
const FRAME_STYLE = `
:host { display: block; }
.docx-wrapper { background: transparent; padding: 0; display: flex; flex-flow: column; align-items: center; gap: 12px; }
.docx-wrapper > section.docx { background: #fff; margin: 0; box-shadow: 0 1px 2px rgb(0 0 0 / 0.12), 0 1px 3px rgb(0 0 0 / 0.08); }
`;

export async function openDocx(bytes: Uint8Array): Promise<OfficeDocument> {
  const preview = await import("docx-preview");
  const options = {
    className: "docx",
    inWrapper: true,
    breakPages: true,
    ignoreLastRenderedPageBreak: false,
    renderHeaders: true,
    renderFooters: true,
    renderFootnotes: true,
    renderEndnotes: true,
    renderComments: false,
    renderChanges: false,
    // Des adresses `data:` : rien à libérer, et rien qu'un cadre restreint refuse.
    useBase64URL: true,
    experimental: true,
  };
  const parsed = await preview.parseAsync(bytes, options);
  const nodes = await preview.renderDocument(parsed, options);
  const props = (parsed as { documentPart?: { body?: { props?: { pageSize?: { width?: unknown; height?: unknown } } } } })
    .documentPart?.body?.props?.pageSize;
  const wrapper = nodes.find((node): node is HTMLElement => node instanceof HTMLElement && node.classList.contains("docx-wrapper"));
  const pages = wrapper ? [...wrapper.children].filter((node): node is HTMLElement => node instanceof HTMLElement && node.localName === "section") : [];
  // Une section peut être en paysage : la plus large et la plus haute des pages règlent l'ajustement.
  const width = Math.max(cssLength(props?.width) ?? 0, ...pages.map((page) => cssLength(page.style.width) ?? 0)) || A4.width;
  const height = Math.max(cssLength(props?.height) ?? 0, ...pages.map((page) => cssLength(page.style.minHeight) ?? 0)) || A4.height;
  return {
    width,
    height,
    pageCount: Math.max(1, pages.length),
    mount(root) {
      const style = document.createElement("style");
      style.textContent = FRAME_STYLE;
      root.replaceChildren(...nodes, style);
      return pages;
    },
    release() {
      // Images en `data:` : rien à libérer.
    },
  };
}
