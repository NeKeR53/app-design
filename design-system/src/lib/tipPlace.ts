/*
 * Où poser une info-bulle dans un cadre à gestes serrés (D-895) : au-dessus si aucun autre geste n'est là, sinon à côté
 * du cadre (à gauche, à droite sans place), au-dessus en dernier recours.
 */
export interface TipPlace {
  placement: "top" | "left" | "right";
  offset: number;
}

const GAP = 6;
const ABOVE: TipPlace = { placement: "top", offset: GAP };
/** Des lignes empilées : l'info-bulle d'une ligne couvrirait sa voisine. */
const STACKED = "[data-stacked]";
const OTHERS = "button, input, textarea";

export function tipPlace(trigger: Element, content: string): TipPlace {
  const frame = trigger.closest("[data-tip-frame]");
  if (!frame) return ABOVE;
  const own = trigger.getBoundingClientRect();
  const around = frame.getBoundingClientRect();
  // Taille estimée de la bulle (240 px au plus) : elle n'est pas encore montée.
  const width = Math.min(240, content.length * 7 + 18);
  const top = own.top - GAP - (width < 240 ? 28 : 46);
  const middle = own.left + own.width / 2;
  const isUnder = (other: Element) => {
    if (other === trigger) return false;
    const box = other.getBoundingClientRect();
    return box.left < middle + width / 2 && box.right > middle - width / 2 && box.top < own.top - GAP && box.bottom > top;
  };
  if (!trigger.closest(STACKED) && ![...frame.querySelectorAll(OTHERS)].some(isUnder)) return ABOVE;
  const room = width + GAP + 8;
  if (around.left >= room) return { placement: "left", offset: own.left - around.left + GAP };
  if (window.innerWidth - around.right >= room) return { placement: "right", offset: around.right - own.right + GAP };
  return ABOVE;
}
