/*
 * Largeur de la barre de défilement du relevé, remontée à la page de chat (D-647). Avec des barres classiques
 * (Windows), la barre réduit la largeur du relevé : sa colonne centrée se décale vers la gauche. Le pied de `ChatPage`
 * se centre sur la même largeur pour rester aligné, sans bande vide (D-642).
 */
import { createContext } from "react";

/** Reçoit la largeur, en pixels, de la barre de défilement du relevé (0 sans barre, ou barres flottantes). */
export const ChatScrollbarContext = createContext<((width: number) => void) | null>(null);

/** Passe au message de l'utilisateur d'avant (`-1`) ou d'après (`1`) ; faux s'il n'y en a pas. */
export type StepMark = (delta: -1 | 1) => boolean;

/** Le relevé d'une `ChatPage` y donne son passage d'un message à l'autre, pour Alt + flèches de toute la page (D-747). */
export const ChatMarksContext = createContext<((step: StepMark | null) => void) | null>(null);
