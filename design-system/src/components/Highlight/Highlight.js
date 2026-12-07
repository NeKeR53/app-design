import { Fragment as _Fragment, jsx as _jsx } from "react/jsx-runtime";
/*
 * Termes recherchés en gras dans un texte libre. Spec : Highlight.spec.md. Décisions : D-087, D-518.
 */
import { highlight } from "../../lib/results";
/** Même rendu que la recherche des tableaux et des listes : gras, sans tenir compte de la casse ni des accents (D-518). */
export function Highlight({ text, terms }) {
    return _jsx(_Fragment, { children: highlight(text, terms) });
}
