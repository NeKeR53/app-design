/* Où continue un contenu qui défile (D-867, D-874) : avant, après, des deux côtés, ou nulle part. */
import { type RefObject, useEffect, useState } from "react";

export type ScrollEdges = "start" | "end" | "both";

/** Il reste au moins une ligne à lire de ce côté. */
const REST_PX = 12;

/**
 * Suit la zone et son premier enfant. La valeur va dans `data-goes-on` : la feuille de style efface ce bord. Un défilement
 * ne redessine le composant que si un bord change.
 */
export function useScrollEdges(zone: RefObject<HTMLElement | null>, axis: "x" | "y", isOff = false): ScrollEdges | undefined {
  const [edges, setEdges] = useState<ScrollEdges>();
  useEffect(() => {
    const el = zone.current;
    const inside = el?.firstElementChild;
    if (!el || !inside || isOff) return;
    const read = () => {
      const at = Math.abs(axis === "x" ? el.scrollLeft : el.scrollTop);
      const rest = (axis === "x" ? el.scrollWidth - el.clientWidth : el.scrollHeight - el.clientHeight) - at;
      setEdges(at > REST_PX ? (rest > REST_PX ? "both" : "start") : rest > REST_PX ? "end" : undefined);
    };
    const observer = new ResizeObserver(read);
    observer.observe(el);
    observer.observe(inside);
    el.addEventListener("scroll", read, { passive: true });
    return () => {
      observer.disconnect();
      el.removeEventListener("scroll", read);
    };
  }, [zone, axis, isOff]);
  return edges;
}
