/*
 * Zone de contenu sous le bandeau gris (D-592). Usage interne : AppShell (`contentBar`), Page et ListPage sous un
 * `TopBarActionsProvider` ou en `toolbarAppearance="band"`. Le shell fixe la géométrie : le bandeau et les blocs en
 * dessous ont la même largeur (marges `--pad`), les mêmes coins (`rounded-lg`), et un seul écart de 12 px les sépare,
 * bandeau compris. Une page n'en décide pas.
 */
import { createContext, useContext } from "react";

/**
 * Le bandeau gris : contrôles à gauche, actions à droite. Sa hauteur ne dépend pas de son contenu (D-593) : celle d'un
 * champ (`--row-h`) plus 4 px en haut et en bas. Un bouton `sm` seul y est centré (6 px autour en desktop) ; cocher des
 * lignes, qui remplace la recherche par la barre de sélection, ne la change pas.
 */
export const ZONE_BAND = "flex min-h-[calc(var(--row-h)+8px)] items-center gap-1 rounded-lg bg-field px-1.5 py-1";
/** Le cadre d'un bloc sous le bandeau (tableau, liste, schéma) : bord `--line`, mêmes coins que le bandeau. */
export const ZONE_FRAME = "socle-box rounded-lg border border-line bg-surface";
/** L'écart unique de la zone : bandeau → premier bloc, bloc → bloc, colonnes d'une grille. */
export const ZONE_GAP = "gap-3";

/**
 * Vrai dans le bandeau gris (D-593) : `ActionBar` y pose son bouton à texte en taille `sm`, pour garder la même marge
 * autour de lui que sur le côté. Posé par les trois bandeaux : `AppShell contentBar`, `Page` en bandeau, `ListPage`.
 */
export const BandContext = createContext(false);
export const useInBand = () => useContext(BandContext);

/** Vrai dans la zone sous le bandeau : `PageGrid` prend l'écart de la zone. */
export const ContentZoneContext = createContext(false);
export const useInContentZone = () => useContext(ContentZoneContext);

/**
 * Vrai dans la zone sous le bandeau quand le contenu n'est pas encadré (`AppShell contentFrame="none"`, D-599) : le
 * centre d'un `Workspace` garde 12 px d'écart avant le filet de la zone droite et celui de la zone du bas (D-601).
 */
export const UnframedZoneContext = createContext(false);

/**
 * Mise en page accolée (`AppShell contentLayout="joined"`, D-608), contenu sans cadre (`contentFrame="none"`) : le
 * centre d'un `Workspace` pose la marge `--pad` autour de ses blocs ; les zones restent accolées, à filets.
 */
export const JoinedPadContext = createContext(false);
