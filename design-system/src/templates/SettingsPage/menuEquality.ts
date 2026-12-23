/*
 * Ce que le menu des Réglages affiche a-t-il changé ? (D-841) Module interne de SettingsPage.
 *
 * L'app refait ses groupes à chaque réponse, avec les sections de la rubrique ouverte. Le menu n'en montre que les noms,
 * les icônes et les nombres : il ne se redessine que si l'un d'eux change. Au moindre doute, la réponse est « changé ».
 */
import { isValidElement, type ReactNode } from "react";
import type { SettingsCategory, SettingsGroup } from "./SettingsPage";

/** Même dessin : la même valeur, ou le même élément avec les mêmes options (`<Mic size={16} />` refait à chaque rendu). */
export function sameNode(a: ReactNode, b: ReactNode): boolean {
  if (Object.is(a, b)) return true;
  if (Array.isArray(a) && Array.isArray(b)) return a.length === b.length && a.every((x: ReactNode, i) => sameNode(x, b[i] as ReactNode));
  if (!isValidElement<Record<string, unknown>>(a) || !isValidElement<Record<string, unknown>>(b) || a.type !== b.type || a.key !== b.key) return false;
  const names = Object.keys(a.props);
  return (
    names.length === Object.keys(b.props).length &&
    names.every((name) => {
      if (!(name in b.props)) return false;
      const [x, y] = [a.props[name], b.props[name]];
      return Object.is(x, y) || (name === "children" && sameNode(x as ReactNode, y as ReactNode));
    })
  );
}

const sameEntry = (a: SettingsCategory, b: SettingsCategory) =>
  a.id === b.id && a.label === b.label && a.count === b.count && a.progress?.done === b.progress?.done && a.progress?.total === b.progress?.total && sameNode(a.icon, b.icon);

export function sameMenu(a: readonly SettingsGroup[], b: readonly SettingsGroup[]): boolean {
  if (a === b) return true;
  return (
    a.length === b.length &&
    a.every((group, i) => {
      const other = b[i]!;
      return group.id === other.id && group.title === other.title && group.categories.length === other.categories.length && group.categories.every((c, j) => sameEntry(c, other.categories[j]!));
    })
  );
}
