/*
 * La page web d'un fichier (D-902) : son document isolé, sa mesure et son défilement. Lectures et écritures du DOM,
 * toujours hors du rendu. Spec : PreviewOverlay.spec.md.
 */
import { artifactPolicy, artifactSrcdoc, documentPages } from "../../components/ArtifactPreview/artifactDocument";
import { safeLink } from "../../components/HtmlContent/sanitize";

export interface SheetWebSource {
  /** Page entière ou fragment HTML. */
  html: string;
  /** Lien cliqué (http, https, mailto). Sans lui, les liens ne font rien ; les ancres de la page défilent toujours. */
  onLink?: (url: string) => void;
  /** Lien vers un fichier (chemin, `file:`), tel qu'écrit (D-903). Sans lui, il ne fait rien. */
  onLocalLink?: (href: string) => void;
  /** Adresse affichable d'une image locale (`data:` ou `blob:`). `null` la laisse vide. */
  resolveImage?: (src: string) => string | null | Promise<string | null>;
}

/** Une image encore en route après ce temps n'est plus attendue : elle se pose dans la page quand elle arrive. */
const IMAGE_WAIT_MS = 400;
/** Retirés avec leur contenu : ni script, ni redirection, ni cadre, ni ressource liée. */
const DROPPED = "script, base, meta[http-equiv], link, iframe, frame, frameset, object, embed, applet, portal";
const SHOWABLE = /^(data:image\/|blob:)/i;
const LATE = "data-socle-late";

export interface PreparedPage {
  srcdoc: string;
  /** Les images qui n'étaient pas prêtes, par leur rang. */
  late: readonly { rank: number; source: Promise<string | null> }[];
}

/** Le document à passer en `srcdoc` : nettoyé, ses images locales posées, la politique en tête. */
export async function preparePage(html: string, resolve: SheetWebSource["resolveImage"]): Promise<PreparedPage> {
  const parsed = new DOMParser().parseFromString(html, "text/html");
  for (const element of parsed.querySelectorAll(DROPPED)) element.remove();
  for (const element of parsed.querySelectorAll("*")) {
    for (const { name } of [...element.attributes]) if (name.toLowerCase().startsWith("on")) element.removeAttribute(name);
  }
  // Une seule source par image, celle que l'app peut lire.
  for (const element of parsed.querySelectorAll("[srcset]")) element.removeAttribute("srcset");
  for (const element of parsed.querySelectorAll("picture > source")) element.remove();
  const wanted: { element: Element; name: string; source: Promise<string | null>; value?: string | null }[] = [];
  for (const element of parsed.querySelectorAll("img[src], image")) {
    const name = ["src", "href", "xlink:href"].find((candidate) => element.hasAttribute(candidate));
    if (!name) continue;
    const original = element.getAttribute(name)?.trim() ?? "";
    if (SHOWABLE.test(original)) continue;
    element.removeAttribute(name);
    if (!resolve || !original) continue;
    const source = Promise.resolve()
      .then(() => resolve(original))
      .then((found) => (found && SHOWABLE.test(found) ? found : null))
      .catch(() => null);
    const image: (typeof wanted)[number] = { element, name, source };
    void source.then((found) => {
      image.value = found;
    });
    wanted.push(image);
  }
  if (wanted.length > 0) {
    let timer: ReturnType<typeof setTimeout> | undefined;
    await Promise.race([Promise.all(wanted.map((image) => image.source)), new Promise((done) => (timer = setTimeout(done, IMAGE_WAIT_MS)))]);
    clearTimeout(timer);
  }
  const late: PreparedPage["late"][number][] = [];
  wanted.forEach(({ element, name, source, value }, rank) => {
    if (value) element.setAttribute(name, value);
    else if (value === undefined) {
      element.setAttribute(LATE, `${rank} ${name}`);
      late.push({ rank, source });
    }
  });
  const policy = artifactPolicy({ allowScripts: false, allowNetwork: false });
  return { srcdoc: artifactSrcdoc(documentPages(parsed), 0, policy), late };
}

/** Pose une image arrivée après la page. */
export function placeImage(page: Document, rank: number, source: string, onDrawn: () => void): void {
  const element = page.querySelector(`[${LATE}^="${rank} "]`);
  const name = element?.getAttribute(LATE)?.split(" ")[1];
  if (!element || !name) return;
  element.addEventListener("load", onDrawn, { once: true });
  element.setAttribute(name, source);
}

/** Fenêtre virtuelle d'une diapositive : 16:9, à partir de 1280, 2560 au plus. */
export const SLIDE_WIDTH = 1280;
const SLIDE_MAX = 2560;
const TOLERANCE = 2;
export const slideHeight = (width: number) => Math.round((width * 9) / 16);

/** `slide` : entière dans un cadre 16:9 de cette largeur. `read` : à lire, au moins aussi large que `width`. */
export type PageLayout = { kind: "slide"; width: number } | { kind: "read"; width: number };

/** Ce que la page occupe : son défilement, et ses blocs de premier niveau, qu'un centrage fait dépasser des deux côtés. */
function extent(page: Document): { width: number; height: number } {
  const root = page.scrollingElement ?? page.documentElement;
  let [left, top, right, bottom] = [0, 0, root.scrollWidth, root.scrollHeight];
  const [x, y] = [root.scrollLeft, root.scrollTop];
  for (const block of page.body?.children ?? []) {
    const box = block.getBoundingClientRect();
    // Rangé hors de la vue (lien d'évitement, texte masqué) : il ne compte pas.
    if (box.width === 0 || box.height === 0 || box.right + x <= 0 || box.bottom + y <= 0) continue;
    left = Math.min(left, box.left + x);
    top = Math.min(top, box.top + y);
    right = Math.max(right, box.right + x);
    bottom = Math.max(bottom, box.bottom + y);
  }
  return { width: right - left, height: bottom - top };
}

/** Lit la page telle qu'elle sera après ses animations d'entrée, puis les remet où elles en étaient. */
function settled<T>(page: Document, read: () => T): T {
  const running = (page.getAnimations?.() ?? []).flatMap((animation) => {
    const end = Number(animation.effect?.getComputedTiming().endTime);
    const at = animation.currentTime;
    // Une animation sans fin n'a pas d'état final.
    if (!Number.isFinite(end) || at === null) return [];
    animation.currentTime = end;
    return [{ animation, at }];
  });
  const found = read();
  for (const { animation, at } of running) animation.currentTime = at;
  return found;
}

/** Mesure la page dans son cadre, qu'il redimensionne pour cela. */
export function measurePage(frame: HTMLIFrameElement): PageLayout {
  const page = frame.contentDocument;
  if (!page?.body) return { kind: "slide", width: SLIDE_WIDTH };
  const at = (width: number) => {
    const height = slideHeight(width);
    frame.style.width = `${width}px`;
    frame.style.height = `${height}px`;
    const size = settled(page, () => extent(page));
    return { ...size, isWider: size.width > width + TOLERANCE, isTaller: size.height > height + TOLERANCE };
  };
  let width = SLIDE_WIDTH;
  let size = at(width);
  if (size.isWider) {
    width = Math.min(SLIDE_MAX, Math.ceil(size.width));
    size = at(width);
  }
  if (!size.isWider && !size.isTaller) return { kind: "slide", width };
  // Une page à lire garde la largeur du cadre, sauf si son contenu ne s'y replie pas.
  return { kind: "read", width: size.isWider || width > SLIDE_WIDTH ? Math.ceil(Math.max(size.width, width)) : 0 };
}

/** L'élément qui défile sous un point, sinon celui de la page. */
function scrollerAt(page: Document, from: Element | null): Element | null {
  const view = page.defaultView;
  for (let element = from; element && element !== page.body && element !== page.documentElement; element = element.parentElement) {
    if (element.scrollHeight > element.clientHeight + 1 && /auto|scroll/.test(view?.getComputedStyle(element).overflowY ?? "")) return element;
  }
  return page.scrollingElement;
}

/** Ce que les flèches et Page font défiler : la page, sinon son premier bloc qui défile. */
export function pageScroller(page: Document): Element | null {
  const root = page.scrollingElement;
  if (root && root.scrollHeight > root.clientHeight + 1) return root;
  for (const element of page.body?.querySelectorAll("*") ?? []) {
    if (element.scrollHeight > element.clientHeight + 1 && scrollerAt(page, element) === element) return element;
  }
  return root;
}

export function scrollPage(page: Document, x: number, y: number, left: number, top: number): void {
  scrollerAt(page, page.elementFromPoint(x, y))?.scrollBy({ left, top });
}

/** Le lien sous un point de la page : son adresse telle qu'écrite. */
export function linkAt(page: Document, x: number, y: number): string | null {
  const link = page.elementFromPoint(x, y)?.closest("a, area");
  return link ? (link.getAttribute("href") ?? link.getAttribute("xlink:href")) : null;
}

/** Un chemin ou un `file:` : ni adresse réseau, ni schéma qui exécute. Une lettre de lecteur Windows n'est pas un schéma. */
const isLocal = (href: string) => !href.startsWith("//") && !href.startsWith("?") && (/^(file:|[a-z]:[\\/])/i.test(href) || !/^[a-z][a-z0-9+.-]*:/i.test(href));

/** Suit un lien : une ancre défile dans la page, une adresse ouvrable ou un fichier part à l'app. */
export function followLink(page: Document, href: string, { onLink, onLocalLink }: Pick<SheetWebSource, "onLink" | "onLocalLink">): void {
  if (href.startsWith("#")) {
    const target = page.getElementById(href.slice(1)) ?? page.getElementsByName(href.slice(1))[0];
    const root = page.scrollingElement;
    if (target && root) root.scrollBy({ top: target.getBoundingClientRect().top });
    return;
  }
  const written = href.trim();
  if (isLocal(written)) return onLocalLink?.(written);
  const url = safeLink(written);
  if (url) onLink?.(url);
}
