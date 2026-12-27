import { useLayoutEffect } from "react";

type Node = { current: HTMLElement | null };

/** Mesure après la mise en page, puis à chaque changement de taille. `watch` : ce qui change le contenu. */
function useMeasure(node: Node, measure: (element: HTMLElement) => void, watch: string, onScroll = false) {
  // biome-ignore lint/correctness/useExhaustiveDependencies: `watch` relance la mesure.
  useLayoutEffect(() => {
    const element = node.current;
    if (!element) return;
    let frame = 0;
    const later = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => measure(element));
    };
    measure(element);
    const watcher = new ResizeObserver(later);
    watcher.observe(element);
    for (const child of element.children) watcher.observe(child);
    if (onScroll) element.addEventListener("scroll", later, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      watcher.disconnect();
      element.removeEventListener("scroll", later);
    };
  }, [node, measure, watch, onScroll]);
}

function markStacked(row: HTMLElement) {
  row.removeAttribute("data-stacked");
  if (row.scrollWidth > row.clientWidth + 1) row.setAttribute("data-stacked", "");
}

/** Des boutons tous sur une ligne, sinon tous empilés : `data-stacked` dit le second cas (D-891, D-894). */
export function useStacked(row: Node, labels: string) {
  useMeasure(row, markStacked, labels);
}

function markMore(element: HTMLElement) {
  const isScrolling = element.scrollHeight > element.clientHeight + 1;
  element.toggleAttribute("data-scrolls", isScrolling);
  element.toggleAttribute("data-more", isScrolling && element.scrollTop + element.clientHeight < element.scrollHeight - 1);
}

/** Ce qui défile le dit : `data-scrolls`, et `data-more` tant qu'il reste à lire en dessous (fondu en CSS, D-894). */
export function useMore(element: Node, watch: string) {
  useMeasure(element, markMore, watch, true);
}
