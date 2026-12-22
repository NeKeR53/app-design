/*
 * Actions de ligne montées seulement quand la ligne est active (D-571) : survolée, focus dedans, ou son menu ouvert.
 * Une liste de 100 lignes ne garde plus 100 barres d'actions cachées (boutons, info-bulles, menus).
 * Un seul jeu d'écouteurs sur le document, partagé par toutes les lignes ; aucune ligne n'en pose.
 */
import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { flushSync } from "react-dom";

type Listener = (active: boolean) => void;
const rows = new Map<Element, Set<Listener>>();
const menus = new Set<Element>();
let hovered: Element | null = null;
let focused: Element | null = null;

const ROW = '[role="row"]';
const rowOf = (target: EventTarget | null) => (target instanceof Element ? target.closest(ROW) : null);
const isActive = (row: Element) => row === hovered || row === focused || menus.has(row);
const notify = (row: Element | null) => {
  if (!row) return;
  const active = isActive(row);
  for (const listener of rows.get(row) ?? []) listener(active);
};
const move = (current: Element | null, next: Element | null, set: (row: Element | null) => void) => {
  if (current === next) return;
  set(next);
  notify(current);
  notify(next);
};

let installed = false;
function install() {
  if (installed || typeof document === "undefined") return;
  installed = true;
  const opts = { capture: true, passive: true } as const;
  // Sortie de la fenêtre (pointerout sans cible suivante) : on attend un instant, un pointerover qui suit l'annule.
  // Sans ce délai, un événement de sortie sans relatedTarget démonterait le bouton visé juste avant le clic.
  let leaving: ReturnType<typeof setTimeout> | undefined;
  const enter = (e: Event) => {
    clearTimeout(leaving);
    move(hovered, rowOf(e.target), (r) => (hovered = r));
  };
  document.addEventListener("pointerover", enter, opts);
  // Appui (doigt, stylet, clic droit) : la ligne s'active avant que son menu ne s'ouvre à l'appui long.
  document.addEventListener("pointerdown", enter, opts);
  document.addEventListener("pointerout", (e) => {
    if (e.relatedTarget) return;
    clearTimeout(leaving);
    leaving = setTimeout(() => move(hovered, null, (r) => (hovered = r)), 50);
  }, opts);
  document.addEventListener("focusin", (e) => move(focused, rowOf(e.target), (r) => (focused = r)), opts);
  document.addEventListener("focusout", (e) => {
    if (!e.relatedTarget) move(focused, null, (r) => (focused = r));
  }, opts);
}

/**
 * Active une ligne tout de suite et monte ses actions dans le même tour : un clic droit, un appui long ou Maj+F10
 * venus sans survol (tests, lecteur d'écran) trouvent ainsi le bouton « … » à ouvrir.
 */
export function activateRow(row: Element) {
  if (!rows.has(row) || isActive(row)) return;
  flushSync(() => move(hovered, row, (r) => (hovered = r)));
}

/** Menu ouvert depuis une ligne : elle reste active tant qu'il est ouvert (son bouton reste monté). */
export function setRowMenuOpen(row: Element, open: boolean) {
  if (open) menus.add(row);
  else menus.delete(row);
  notify(row);
}

/** Pointeur grossier (tactile) : pas de survol, les actions restent montées. */
const coarse = () => typeof matchMedia === "function" && matchMedia("(pointer: coarse)").matches;

/**
 * Enveloppe des actions d'une ligne : l'élément est toujours là (il garde sa place et ses classes d'affichage),
 * son contenu n'est monté que pendant que la ligne est active.
 */
export function RowActions({
  as: Tag = "span",
  whenSelected = false,
  atRest = null,
  children,
  ...rest
}: {
  as?: "span" | "div";
  /** Montées aussi tant que la ligne est sélectionnée (Table, List : D-066). */
  whenSelected?: boolean;
  /**
   * Dessin des actions quand la ligne n'est pas active (D-806) : les mêmes icônes, à la même place, sans bouton, sans
   * info-bulle, sans menu. Les actions se voient toujours et ne coûtent que leur dessin.
   */
  atRest?: ReactNode;
  children: ReactNode;
  // Composant interne (non exporté par index.ts) : les composants de socle-ui y passent leurs propres classes.
  // eslint-disable-next-line no-restricted-syntax
  className?: string;
  [data: `data-${string}`]: string | undefined;
}) {
  const ref = useRef<HTMLElement>(null);
  const [active, setActive] = useState(false);
  const [selected, setSelected] = useState(false);
  // La ligne se rend de nouveau quand sa sélection change : on relit alors son attribut, sans écouteur.
  useLayoutEffect(() => {
    if (!whenSelected) return;
    const next = ref.current?.closest(ROW)?.getAttribute("aria-selected") === "true";
    if (next !== selected) setSelected(next);
  });
  useLayoutEffect(() => {
    const row = ref.current?.closest(ROW);
    if (!row || coarse()) {
      setActive(true);
      return;
    }
    install();
    const set = rows.get(row) ?? new Set<Listener>();
    set.add(setActive);
    rows.set(row, set);
    setActive(isActive(row) || row.contains(document.activeElement));
    return () => {
      set.delete(setActive);
      if (!set.size) rows.delete(row);
    };
  }, []);
  return (
    <Tag ref={ref as never} {...rest}>
      {active || selected ? children : atRest}
    </Tag>
  );
}
