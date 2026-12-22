/*
 * Où la sidebar est posée (D-760, D-761). Usage interne : AppShell le dit, Sidebar le lit.
 * - `bar` : bande ouverte d'AppShell ; la recherche est dessinée à côté du bouton de repli, dans la barre du haut ;
 * - `rail` : bande repliée, une colonne d'icônes de 52 px ;
 * - `null` : ailleurs (feuille « Plus » d'un mobile, sidebar seule) ; la sidebar dessine sa recherche elle-même.
 */
import { createContext } from "react";

export type SidebarHostMode = "bar" | "rail" | null;

export const SidebarHost = createContext<SidebarHostMode>(null);
