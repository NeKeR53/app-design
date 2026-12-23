import type { KeyboardEvent } from "react";

/** Haut, bas, Page : la feuille de devant défile, où que soit le focus dans le calque. */
export function scrollFront(event: KeyboardEvent<HTMLElement>): void {
  const front = event.currentTarget.querySelector('[data-place="front"]');
  const zone = front?.querySelector("[data-sheet-scroll]") ?? front;
  if (!zone || zone.scrollHeight <= zone.clientHeight) return;
  event.preventDefault();
  const step = event.key.startsWith("Page") ? zone.clientHeight * 0.9 : 56;
  zone.scrollBy({ top: event.key.endsWith("Down") ? step : -step });
}
