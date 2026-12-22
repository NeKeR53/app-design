/*
 * Glisser d'une poignée de redimensionnement (D-402) : bord de la sidebar, bord du panneau de détail, filet d'un
 * Workspace. Un seul code pour les trois.
 *
 * - Le pointeur est capturé : un relâché hors de la fenêtre ou au-dessus d'une iframe (une page d'Alfred) n'est pas perdu.
 * - Le glisser finit au relâché, si le bouton n'est plus pressé, si le pointeur est annulé ou perd la capture, ou si la
 *   fenêtre perd le focus.
 * - Les écouteurs ne vivent que pendant le geste, et sont retirés si le composant est démonté en plein glisser.
 *   C'est pourquoi ce module est une exception du garde-fou des écouteurs globaux (scripts/check-perf.js, D-569).
 */
import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";

export interface PointerDrag {
  /** Vrai pendant le glisser : poignée en évidence, voile sur la fenêtre. */
  dragging: boolean;
  /**
   * À brancher sur `onPointerDown` de la poignée. `onMove` reçoit chaque mouvement du pointeur capturé ; `onEnd`, une
   * fois, la fin du geste, quelle qu'en soit la cause.
   */
  start: (e: ReactPointerEvent<HTMLElement>, onMove: (ev: PointerEvent) => void, onEnd?: () => void) => void;
}

export function usePointerDrag(): PointerDrag {
  const [dragging, setDragging] = useState(false);
  const endRef = useRef<(() => void) | null>(null);
  useEffect(() => () => endRef.current?.(), []);

  const start: PointerDrag["start"] = (e, onMove, onEnd) => {
    if (e.button !== 0) return;
    e.preventDefault();
    endRef.current?.();
    const handle = e.currentTarget;
    const id = e.pointerId;
    const move = (ev: PointerEvent) => {
      if (ev.pointerId !== id) return;
      if ((ev.buttons & 1) === 0) return end();
      onMove(ev);
    };
    const end = () => {
      handle.removeEventListener("pointercancel", end);
      handle.removeEventListener("lostpointercapture", end);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", end);
      window.removeEventListener("blur", end);
      if (handle.hasPointerCapture?.(id)) handle.releasePointerCapture(id);
      endRef.current = null;
      setDragging(false);
      onEnd?.();
    };
    try {
      handle.setPointerCapture(id);
    } catch {
      // Pointeur synthétique (tests) : les écouteurs de la fenêtre suffisent.
    }
    handle.addEventListener("pointercancel", end);
    handle.addEventListener("lostpointercapture", end);
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", end);
    window.addEventListener("blur", end);
    endRef.current = end;
    setDragging(true);
  };

  return { dragging, start };
}
