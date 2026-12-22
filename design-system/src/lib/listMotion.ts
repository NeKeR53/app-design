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
