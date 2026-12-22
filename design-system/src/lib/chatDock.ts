/*
 * Pièces posées sur la saisie (D-742) : dans `ChatDock`, le plan, la file et la question n'ont pas de cadre à elles, le
 * dock les porte. Seules, elles gardent leur cadre.
 */
import { createContext } from "react";

/** Vrai dans `ChatDock`. */
export const ChatDockContext = createContext(false);
