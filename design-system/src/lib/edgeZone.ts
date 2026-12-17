import { createContext } from "react";

/**
 * Vrai dans la rubrique pleine de `SettingsPage` (D-644). Une `ListPage` posée là s'aligne sur les autres rubriques
 * (D-671) : son titre tombe à la hauteur du titre d'une rubrique, et la liste garde la marge. `Modal` et `Drawer` le
 * remettent à faux : leur corps a sa propre marge. Usage interne.
 */
export const SettingsZoneContext = createContext(false);
