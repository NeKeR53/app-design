/**
 * Zone lourde hors écran (D-573) : le navigateur saute son style, sa mise en page et son dessin tant qu'elle n'est pas
 * près de l'écran. `auto` dans la taille intrinsèque garde la dernière hauteur mesurée : la barre de défilement ne saute pas.
 * La marge de découpe laisse déborder les anneaux et les ombres de 8 px, comme sans confinement. Un moteur qui ne la
 * connaît pas (WebKit, sur Mac) couperait le cadre d'un choix au bord : il garde la zone entière, sans confinement (D-864).
 * Le contenu reste dans l'arbre d'accessibilité, la recherche de la page et l'ordre de tabulation.
 * Classes écrites en entier : Tailwind ne voit pas une classe construite à l'exécution.
 */
export const offscreenSection = "supports-[overflow-clip-margin:8px]:[content-visibility:auto] [contain-intrinsic-size:auto_240px] [overflow-clip-margin:8px]";
