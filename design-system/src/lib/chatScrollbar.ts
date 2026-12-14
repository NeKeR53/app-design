/*
 * Largeur de la barre de défilement du relevé, remontée à la page de chat (D-647). Avec des barres classiques
 * (Windows), la barre réduit la largeur du relevé : sa colonne centrée se décale vers la gauche. Le pied de `ChatPage`
 * se centre sur la même largeur pour rester aligné, sans bande vide (D-642).
 */
import { createContext } from "react";

/** Reçoit la largeur, en pixels, de la barre de défilement du relevé (0 sans barre, ou barres flottantes). */
export const ChatScrollbarContext = createContext<((width: number) => void) | null>(null);
