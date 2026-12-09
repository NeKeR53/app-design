/*
 * Zone de contenu sous le bandeau gris (D-592, D-608). Usage interne : AppShell (`contentBar`), Page et ListPage sous un
 * `TopBarActionsProvider` ou en `toolbarAppearance="band"`. Mise en page accolée, la seule : le bandeau est carré, sur
 * toute la largeur, un filet dessous ; le contenu dessous touche les bords, sans cadre ni vide. Une page n'en décide pas.
 */
import { createContext, useContext } from "react";

/**
 * Le bandeau gris : contrôles à gauche, actions à droite. Sa hauteur ne dépend pas de son contenu (D-593) : celle d'un
 * champ (`--row-h`) plus 4 px en haut et en bas, plus son filet du bas (D-608) :
 * `--zone-bar-h`, la hauteur de l'en-tête d'une zone de `Workspace`, pour que leurs filets s'alignent (D-613). Un bouton `sm` seul y est centré (6 px autour en desktop) ; cocher des
 * lignes, qui remplace la recherche par la barre de sélection, ne la change pas.
 */
export const ZONE_BAND = "box-border flex min-h-(--zone-bar-h) items-center gap-1 border-b border-line bg-field px-1.5 py-1";
/** L'écart entre deux blocs d'une page sous le bandeau, et entre les colonnes d'une grille. */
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
 * Contenu sans cadre (`AppShell contentFrame="none"`, D-599, D-608) : le centre d'un `Workspace` pose la marge `--pad`
 * autour de ses blocs ; les zones restent accolées, à filets.
 */
export const JoinedPadContext = createContext(false);
