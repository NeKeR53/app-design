/**
 * Mouvement d'une liste courte (D-787) : une ligne qui arrive se pose, celles qui restent glissent à leur nouvelle place.
 * Les places sont lues dans un effet et dans un `ResizeObserver`, jamais pendant le rendu (D-570). Seuls `transform` et
 * `opacity` bougent : le compositeur fait le travail. Rien ne bouge au premier affichage, ni si le système demande moins
 * d'animations.
 */
import { useEffect, useLayoutEffect, useRef, type RefObject } from "react";

export const MOTION_EASE = "cubic-bezier(.22,1,.3,1)";
export const MOTION_MS = 240;

/** Le système demande moins d'animations. À lire dans un effet ou un événement. */
export const prefersLessMotion = () => typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Départ d'un élément qui arrive : `row`, une ligne ; `drop`, une vignette qui se pose. */
const ENTER: Record<"row" | "drop", Keyframe> = {
  row: { opacity: 0, transform: "translateY(8px)" },
  drop: { opacity: 0, transform: "translateY(-18px) scale(.9)" },
};

type Places = Map<string, { x: number; y: number }>;

function read(root: HTMLElement): { items: Map<string, HTMLElement>; places: Places } {
  const items = new Map<string, HTMLElement>();
  const places: Places = new Map();
  for (const el of root.querySelectorAll<HTMLElement>("[data-motion-id]")) {
    const id = el.dataset.motionId!;
    items.set(id, el);
    places.set(id, { x: el.offsetLeft, y: el.offsetTop });
  }
  return { items, places };
}

/** `ids` : les identifiants affichés, dans l'ordre. Chaque élément animé porte `data-motion-id`. */
export function useListMotion(ref: RefObject<HTMLElement | null>, ids: readonly string[], enter: "row" | "drop" = "row") {
  const known = useRef<Places | null>(null);
  const key = ids.join("\n");

  // Une ligne dépliée ou un panneau élargi change les places sans changer la liste.
  useEffect(() => {
    const root = ref.current;
    if (!root || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(() => {
      known.current = read(root).places;
    });
    observer.observe(root);
    return () => observer.disconnect();
  }, [ref]);

  useLayoutEffect(() => {
    const root = ref.current;
    if (!root) return;
    const before = known.current;
    const { items, places } = read(root);
    known.current = places;
    if (!before || prefersLessMotion()) return;
    const own = new Set(key.split("\n"));
    for (const [id, el] of items) {
      const from = before.get(id);
      const to = places.get(id)!;
      // Une liste posée dedans (des vignettes sous des lignes) suit le mouvement, et anime elle-même ses arrivées.
      if (!from && !own.has(id)) continue;
      if (!from) el.animate([ENTER[enter], {}], { duration: enter === "drop" ? 460 : MOTION_MS, easing: MOTION_EASE });
      else if (from.x !== to.x || from.y !== to.y)
        el.animate([{ transform: `translate(${from.x - to.x}px, ${from.y - to.y}px)` }, {}], { duration: MOTION_MS, easing: MOTION_EASE });
    }
  }, [ref, key, enter]);
}

/** Nom des mouvements du premier affichage : les stories les terminent avant de mesurer (`.storybook/preview.tsx`). */
const ARRIVAL = "socle-arrival";

/** Lignes animées à l'arrivée d'une liste, et retard d'une ligne à la suivante. */
const ARRIVAL_ROWS = 15;
const ARRIVAL_STEP = 24;

/**
 * Une liste arrive ligne par ligne (D-816), une seule fois, quand elle a ses premières lignes. Un rafraîchissement, un
 * filtre ou un défilement ne rejoue rien. `ready` : les lignes sont là.
 */
export function useArrival(ref: RefObject<HTMLElement | null>, ready: boolean) {
  const played = useRef(false);
  useLayoutEffect(() => {
    if (!ready || played.current) return;
    played.current = true;
    if (prefersLessMotion()) return;
    // Les lignes d'une collection React Aria arrivent dans un second rendu, synchrone : la micro-tâche passe après lui,
    // et avant l'affichage.
    queueMicrotask(() => {
      let i = 0;
      for (const row of ref.current?.querySelectorAll<HTMLElement>('[role="row"]') ?? []) {
        if (i === ARRIVAL_ROWS || typeof row.animate !== "function") break;
        if (row.querySelector('[role="columnheader"]')) continue;
        // Du haut : une ligne décalée vers le bas ferait apparaître une barre de défilement le temps du mouvement.
        row.animate([{ opacity: 0, transform: "translateY(-8px)" }, {}], { id: ARRIVAL, duration: 260, delay: i * ARRIVAL_STEP, easing: MOTION_EASE, fill: "backwards" });
        i += 1;
      }
    });
  }, [ref, ready]);
}

/** Les blocs d'une page des Réglages se posent l'un après l'autre à chaque changement de vue (D-825). `skip` : aucun mouvement. */
export function useBlocksArrival(ref: RefObject<HTMLElement | null>, view: string, skip: boolean) {
  const still = useRef(skip);
  useLayoutEffect(() => {
    still.current = skip;
  });
  useLayoutEffect(() => {
    if (still.current || prefersLessMotion()) return;
    [...(ref.current?.children ?? [])].slice(0, 7).forEach((el, i) => {
      if (typeof el.animate === "function") el.animate([{ opacity: 0, transform: "translateY(8px)" }, {}], { id: ARRIVAL, duration: 260, delay: i * 28, easing: MOTION_EASE, fill: "backwards" });
    });
  }, [ref, view]);
}

/**
 * Ce qui quitte la saisie (plan, message en attente, question) se replie au lieu de disparaître (D-816) : une copie
 * inerte prend sa place, puis s'efface. Elle ne dure que le mouvement ; l'élément, lui, est déjà parti.
 */
function leave(el: HTMLElement) {
  const parent = el.parentNode;
  const next = el.nextSibling;
  const height = el.offsetHeight;
  if (!parent || !height || typeof el.animate !== "function" || prefersLessMotion()) return;
  const copy = el.cloneNode(true) as HTMLElement;
  queueMicrotask(() => {
    // Encore là (montage en double du mode strict), ou toute la page est partie : rien à montrer.
    if (el.isConnected || !parent.isConnected) return;
    for (const part of [copy, ...copy.querySelectorAll<HTMLElement>("[id],[aria-live]")]) {
      part.removeAttribute("id");
      part.removeAttribute("aria-live");
    }
    copy.inert = true;
    copy.setAttribute("aria-hidden", "true");
    copy.dataset.leaving = "";
    copy.style.overflow = "hidden";
    copy.style.minHeight = "0";
    parent.insertBefore(copy, next?.parentNode === parent ? next : null);
    const motion = copy.animate([{ height: `${height}px`, opacity: 1 }, { height: "0px", opacity: 0, paddingBlock: "0px" }], { duration: MOTION_MS, easing: MOTION_EASE });
    motion.onfinish = motion.oncancel = () => copy.remove();
  });
}

/** `ref` d'une pièce posée sur la saisie : elle se replie quand elle part. */
export const leavingRef = (el: HTMLElement | null) => (el ? () => leave(el) : undefined);

/** `ref` d'une pièce qui se déplie à sa hauteur en arrivant, et se replie quand elle part. */
export const unfoldingRef = (el: HTMLElement | null) => {
  if (!el) return undefined;
  if (typeof el.animate === "function" && !prefersLessMotion())
    el.animate([{ height: "0px", opacity: 0, overflow: "hidden" }, { height: `${el.offsetHeight}px`, opacity: 1, overflow: "hidden" }], { id: ARRIVAL, duration: 260, easing: MOTION_EASE });
  return () => leave(el);
};

/* Départ d'un message : la saisie, ou sa ligne dans la file. Sa bulle part de là si elle arrive aussitôt (D-816). */
let departure: { x: number; y: number; at: number } | undefined;
const FLIGHT_WAIT = 800;

export function noteDeparture(el: Element | null | undefined) {
  if (!el) return;
  const { x, y } = el.getBoundingClientRect();
  departure = { x, y, at: performance.now() };
}

export function takeDeparture(): { x: number; y: number } | undefined {
  const from = departure;
  departure = undefined;
  return from && performance.now() - from.at < FLIGHT_WAIT ? from : undefined;
}

/** Écart de largeur d'un panneau qui s'ouvre ou se ferme ; en dessous, l'utilisateur tire un filet. */
const PANEL_JUMP = 150;

/**
 * Un panneau s'ouvre ou se ferme à côté d'une colonne centrée : elle glisse vers son nouveau centre au lieu d'y sauter
 * (D-816). La largeur change d'un coup, une seule mise en page ; seul `transform` bouge ensuite.
 */
export function useRecentering(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    let width = el.offsetWidth;
    const observer = new ResizeObserver(() => {
      const gap = width - el.offsetWidth;
      const shown = width > 0 && el.offsetWidth > 0;
      width = el.offsetWidth;
      if (shown && Math.abs(gap) > PANEL_JUMP && typeof el.animate === "function" && !prefersLessMotion())
        el.animate([{ transform: `translateX(${gap / 2}px)` }, {}], { duration: 260, easing: MOTION_EASE });
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [ref]);
}
