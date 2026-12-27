import { useLayoutEffect } from "react";

type Node = { current: HTMLElement | null };

/** Mesure après la mise en page, puis à chaque changement de taille. `watch` : ce qui change le contenu. */
export function useWatched(node: Node, measure: (element: HTMLElement) => void, watch: string, onScroll = false) {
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

function markMore(element: HTMLElement) {
  const isScrolling = element.scrollHeight > element.clientHeight + 1;
  element.toggleAttribute("data-scrolls", isScrolling);
  element.toggleAttribute("data-more", isScrolling && element.scrollTop + element.clientHeight < element.scrollHeight - 1);
}

/** Ce qui défile le dit : `data-scrolls`, et `data-more` tant qu'il reste à lire en dessous (fondu en CSS, D-894). */
export function useMore(element: Node, watch: string) {
  useWatched(element, markMore, watch, true);
}
