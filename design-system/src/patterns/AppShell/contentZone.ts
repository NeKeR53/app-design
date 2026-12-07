/*
 * Zone de contenu sous le bandeau gris (D-592). Usage interne : AppShell (`contentBar`), Page et ListPage sous un
 * `TopBarActionsProvider` ou en `toolbarAppearance="band"`. Le shell fixe la géométrie : le bandeau et les blocs en
 * dessous ont la même largeur (marges `--pad`), les mêmes coins (`rounded-lg`), et un seul écart de 12 px les sépare,
 * bandeau compris. Une page n'en décide pas.
 */
import { createContext, useContext } from "react";

/** Le bandeau gris : contrôles à gauche, actions à droite. */
export const ZONE_BAND = "flex min-h-9 items-center gap-1 rounded-lg bg-field px-1.5 py-1";
/** Le cadre d'un bloc sous le bandeau (tableau, liste, schéma) : bord `--line`, mêmes coins que le bandeau. */
export const ZONE_FRAME = "socle-box rounded-lg border border-line bg-surface";
/** L'écart unique de la zone : bandeau → premier bloc, bloc → bloc, colonnes d'une grille. */
export const ZONE_GAP = "gap-3";

/** Vrai dans la zone sous le bandeau : `PageGrid` prend l'écart de la zone. */
export const ContentZoneContext = createContext(false);
export const useInContentZone = () => useContext(ContentZoneContext);
