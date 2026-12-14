/*
 * Lecture des parties XML d'une archive Office (OOXML, ODF). Spec : DocumentViewer.spec.md (D-645).
 * Chargé seulement par l'entrée `socle-ui/office`.
 */
import type JSZip from "jszip";

/** Un fichier zip ouvert. */
export type Archive = JSZip;

export async function openArchive(bytes: Uint8Array): Promise<Archive> {
  const { default: Zip } = await import("jszip");
  return Zip.loadAsync(bytes);
}

/** Texte d'une partie, ou `undefined` si elle manque. */
export async function readText(archive: Archive, path: string): Promise<string | undefined> {
  return archive.file(path)?.async("string");
}

/** Document XML d'une partie, ou `undefined` si elle manque. */
export async function readXml(archive: Archive, path: string): Promise<Document | undefined> {
  const text = await readText(archive, path);
  if (text === undefined) return undefined;
  const document = new DOMParser().parseFromString(text, "application/xml");
  if (document.getElementsByTagName("parsererror").length > 0) return undefined;
  return document;
}

/** Enfants directs d'un élément, par nom local (sans préfixe d'espace de noms). */
export function children(element: Element | null | undefined, name?: string): Element[] {
  if (!element) return [];
  const result: Element[] = [];
  for (const child of element.children) if (!name || child.localName === name) result.push(child);
  return result;
}

/** Premier enfant direct d'un nom local donné. */
export function child(element: Element | null | undefined, name: string): Element | undefined {
  if (!element) return undefined;
  for (const item of element.children) if (item.localName === name) return item;
  return undefined;
}

/** Chemin d'enfants directs : `path(sp, "spPr", "xfrm", "off")`. */
export function path(element: Element | null | undefined, ...names: string[]): Element | undefined {
  let current: Element | undefined = element ?? undefined;
  for (const name of names) {
    current = child(current, name);
    if (!current) return undefined;
  }
  return current;
}

/** Descendants d'un nom local, dans l'ordre du document. */
export function descendants(element: Element | Document | null | undefined, name: string): Element[] {
  if (!element) return [];
  return [...element.getElementsByTagNameNS("*", name)];
}

/** Attribut par nom local, quel que soit son préfixe. */
export function attr(element: Element | null | undefined, name: string): string | undefined {
  if (!element) return undefined;
  const direct = element.getAttribute(name);
  if (direct !== null) return direct;
  for (const item of element.attributes) if (item.localName === name) return item.value;
  return undefined;
}

/** Identifiant de relation (`r:id`) : distinct d'un éventuel attribut `id` sans préfixe. */
export function relationId(element: Element | null | undefined): string | undefined {
  if (!element) return undefined;
  for (const item of element.attributes) if (item.localName === "id" && item.prefix) return item.value;
  return undefined;
}

export function numberAttr(element: Element | null | undefined, name: string): number | undefined {
  const value = attr(element, name);
  if (value === undefined || value === "") return undefined;
  const number = Number(value);
  return Number.isFinite(number) ? number : undefined;
}

/** Relations d'une partie (`_rels/x.xml.rels`) : identifiant → { cible résolue, type }. */
export async function relations(archive: Archive, part: string): Promise<Map<string, { target: string; type: string; external: boolean }>> {
  const slash = part.lastIndexOf("/");
  const folder = part.slice(0, slash);
  const file = part.slice(slash + 1);
  const document = await readXml(archive, `${folder ? `${folder}/` : ""}_rels/${file}.rels`);
  const map = new Map<string, { target: string; type: string; external: boolean }>();
  for (const relation of descendants(document, "Relationship")) {
    const id = attr(relation, "Id");
    const target = attr(relation, "Target");
    if (!id || !target) continue;
    const external = attr(relation, "TargetMode") === "External";
    map.set(id, { target: external ? target : resolvePath(folder, target), type: attr(relation, "Type") ?? "", external });
  }
  return map;
}

/** Résout une cible relative à un dossier de l'archive : `ppt/slides` + `../media/a.png` → `ppt/media/a.png`. */
export function resolvePath(folder: string, target: string): string {
  if (target.startsWith("/")) return target.slice(1);
  const parts = folder ? folder.split("/") : [];
  for (const piece of target.split("/")) {
    if (piece === "..") parts.pop();
    else if (piece !== "." && piece !== "") parts.push(piece);
  }
  return parts.join("/");
}

const IMAGE_TYPES: Record<string, string> = {
  png: "image/png",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  gif: "image/gif",
  bmp: "image/bmp",
  webp: "image/webp",
  svg: "image/svg+xml",
  tif: "image/tiff",
  tiff: "image/tiff",
};

/** Type MIME d'une image que la WebView sait dessiner, ou `undefined` (EMF, WMF…). */
export function imageType(path: string): string | undefined {
  const extension = path.match(/\.([a-z0-9]+)$/i)?.[1]?.toLowerCase();
  return extension ? IMAGE_TYPES[extension] : undefined;
}
