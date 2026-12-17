import { createContext } from "react";

/**
 * Vrai dans une zone dont le contenu touche les bords, sans cadre ni marge autour : la rubrique pleine de
 * `SettingsPage` (D-644, D-669). Une `ListPage` posée là s'accole comme sous le bandeau (D-608) : tableau et pied
 * contre les bords. `Modal` et `Drawer` le remettent à faux : leur corps a sa propre marge. Usage interne.
 */
export const EdgeZoneContext = createContext(false);
