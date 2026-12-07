/*
 * Termes recherchés en gras dans un texte libre. Spec : Highlight.spec.md. Décisions : D-087, D-518.
 */
import { highlight } from "../../lib/results";

export interface HighlightProps {
  /** Texte affiché. */
  text: string;
  /** Termes recherchés ; vides ou absents : le texte tel quel. */
  terms?: string[] | undefined;
}

/** Même rendu que la recherche des tableaux et des listes : gras, sans tenir compte de la casse ni des accents (D-518). */
export function Highlight({ text, terms }: HighlightProps) {
  return <>{highlight(text, terms)}</>;
}

/* Noms lus par le profileur de React, y compris en build minifiée (D-568). */
Highlight.displayName = "Highlight";
