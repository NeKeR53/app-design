/*
 * La sélection glisse d'une ligne à l'autre (D-762). Usage interne de Sidebar.
 * Au repos, le fond choisi est celui de la ligne : rien à mesurer, rien à suivre pendant un défilement. Quand la page
 * change, les deux lignes sont mesurées une seule fois, après le rendu ; un fond prêté par la bande va de l'une à
 * l'autre, d'un arbre à l'autre compris, puis la ligne reprend le sien. Ni écouteur, ni observateur, ni état React.
 */
import { useLayoutEffect, useRef, type RefObject } from "react";

const GLIDE_MS = 240;
const BIRTH_MS = 420;
const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";

const moves = () => typeof matchMedia === "function" && !matchMedia("(prefers-reduced-motion: reduce)").matches;

function rowOf(nav: HTMLElement, id: string): HTMLElement | null {
  return nav.querySelector<HTMLElement>(`[role="row"][data-key="${CSS.escape(id)}"]`);
}

/** Boîte de la ligne, ou rien si sa liste l'a fait défiler hors de sa zone : le fond ne passe pas sur le pied. */
function visibleBox(row: HTMLElement | null): DOMRect | null {
  if (!row) return null;
  const box = row.getBoundingClientRect();
  const list = row.closest('[role="treegrid"]')?.getBoundingClientRect();
  const middle = box.top + box.height / 2;
  return box.height > 0 && list && middle >= list.top && middle <= list.bottom ? box : null;
}

/** `glide` : le fond prêté, toujours monté, invisible au repos. `ids` : les lignes de la bande, séparées par `\u0001`. */
export function useSlidingSelection(nav: RefObject<HTMLElement | null>, glide: RefObject<HTMLElement | null>, selectedId: string, ids: string) {
  const last = useRef<string | null>(null);
  const known = useRef<ReadonlySet<string> | null>(null);
  const running = useRef<Animation | null>(null);

  useLayoutEffect(() => {
    const from = last.current;
    last.current = selectedId;
    if (from === null || from === selectedId || !moves()) return;
    // Les lignes d'une collection React Aria arrivent dans un second rendu, synchrone : la micro-tâche passe après lui,
    // et avant l'affichage.
    queueMicrotask(() => {
      const band = nav.current;
      const ghost = glide.current;
      if (!band || !ghost || typeof ghost.animate !== "function" || last.current !== selectedId) return;
      // Un glissement en cours repart d'où il est.
      const start = running.current ? ghost.getBoundingClientRect() : visibleBox(rowOf(band, from));
      const end = visibleBox(rowOf(band, selectedId));
      running.current?.cancel();
      if (!start || !end) return;
      const origin = band.getBoundingClientRect();
      Object.assign(ghost.style, { left: `${end.left - origin.left}px`, width: `${end.width}px`, height: `${end.height}px` });
      band.style.setProperty("--nav-selected", "transparent");
      const at = (box: DOMRect) => ({ opacity: 1, transform: `translateY(${box.top - origin.top}px)`, ...(start.height === end.height ? {} : { height: `${box.height}px` }) });
      const move = ghost.animate([at(start), at(end)], { duration: GLIDE_MS, easing: EASE });
      running.current = move;
      const done = () => {
        if (running.current !== move) return;
        running.current = null;
        band.style.removeProperty("--nav-selected");
      };
      move.onfinish = done;
      move.oncancel = done;
    });
  }, [nav, glide, selectedId]);

  // Une ligne ajoutée (un agent créé) arrive en s'ouvrant. Plusieurs d'un coup : la liste a changé, rien ne bouge.
  useLayoutEffect(() => {
    const before = known.current;
    const now = new Set(ids.split("\u0001"));
    known.current = now;
    if (!before) return;
    const added = [...now].filter((id) => !before.has(id));
    const born = added[0];
    if (born === undefined || added.length > 1 || now.size !== before.size + 1 || !moves()) return;
    queueMicrotask(() => {
      const row = nav.current && rowOf(nav.current, born);
      if (!row || typeof row.animate !== "function") return;
      row.animate([{ height: "0px", opacity: 0, transform: "translateX(-12px)" }, { height: `${row.offsetHeight}px`, opacity: 1, transform: "none" }], { duration: BIRTH_MS, easing: EASE });
    });
  }, [nav, ids]);

  useLayoutEffect(() => () => running.current?.cancel(), []);
}
