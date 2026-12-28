import type { KeyboardEvent } from "react";
import { pageScroller } from "./webPage";

/** Haut, bas, Page : la feuille de devant défile, où que soit le focus dans le calque. */
export function scrollFront(event: KeyboardEvent<HTMLElement>): void {
  const front = event.currentTarget.querySelector('[data-place="front"]');
  // Une page web (D-902) défile dans son cadre.
  const inside = front?.querySelector("iframe")?.contentDocument;
  const zone = inside ? pageScroller(inside) : (front?.querySelector("[data-sheet-scroll]") ?? front);
  if (!zone || zone.scrollHeight <= zone.clientHeight) return;
  event.preventDefault();
  const step = event.key.startsWith("Page") ? zone.clientHeight * 0.9 : 56;
  zone.scrollBy({ top: event.key.endsWith("Down") ? step : -step });
}
