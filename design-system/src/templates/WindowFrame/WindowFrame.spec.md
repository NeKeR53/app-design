# WindowFrame (fenêtre secondaire)
Statut : validé (2026-12-07) — Version : depuis 1.77.0 ; bandeau et zones depuis 2.3.0 (D-620)
Validation : stories `Templates/WindowFrame` (Windows, Mac, MacPleinEcran, Web, TitreLong) — demande d'Alexandre, 7 décembre 2026 (D-583).

## Rôle
Cadre d'une fenêtre secondaire de l'app, ouverte sans barre de titre native : un log, une console, un document, un ticket détaché. Le même shell que la fenêtre principale, sans menu de gauche ni onglets (D-620) : la barre de titre (celle d'`AppShell` réduite au titre, D-020, D-422, D-458), un bandeau d'actions facultatif, puis le contenu accolé ; avec un `Workspace`, une zone droite et une zone du bas, affichables ou fixes.

Ne pas l'utiliser pour :
- une fenêtre détachée qui montre une page entière avec navigation : prendre `AppShell` (D-490) ;
- un aperçu dans la fenêtre principale : prendre `Modal` (`isMovable`, `isMaximizable`, D-516).

## Anatomie
1. Barre de 44 px (`--bar-h`), filet bas `--line` :
   - titre centré dans la fenêtre, coupé par des points de suspension ;
   - Windows : Réduire, Agrandir ou Restaurer, Fermer, dessinés à droite, 46 px chacun, Fermer rouge au survol ; 146 px réservés de chaque côté ;
   - macOS : 78 px réservés de chaque côté pour les pastilles du système, rien de dessiné ; en plein écran, rien de réservé ;
   - web : pas de barre, le navigateur a la sienne.
2. Bandeau (si `contentBar` ou `contentBarActions`, D-620) : le bandeau gris d'`AppShell`, carré, sur toute la largeur, un filet dessous ; contrôles à gauche, actions à droite, puis les boutons d'affichage des zones d'un `Workspace`, tout à droite.
3. Contenu : il touche le bandeau et les bords (D-608), remplit la place (colonne flexible : un enfant `fill` prend la hauteur) et gère son propre défilement. Un `Workspace` y pose son centre, sa zone droite et sa zone du bas, séparés par des filets.

## Options
| Option | Type | Défaut | Description |
|---|---|---|---|
| `title` | `string` | — (obligatoire) | Titre de la fenêtre, le même que le titre natif. |
| `children` | `ReactNode` | — (obligatoire) | Contenu de la fenêtre. Pour des zones droite et bas : un `Workspace` (D-620). |
| `contentBar` | `ReactNode` | aucun | Bandeau, partie gauche : recherche, filtres, sélecteurs (D-620). |
| `contentBarActions` | `ReactNode` | aucun | Bandeau, partie droite : actions sur le contenu (`Button size="sm"`, `ActionBar zone="toolbar"`). Seul, il affiche le bandeau (D-620). |
| `contentFrame` | `"frame" \| "none"` | `"frame"` | `none` : le contenu pose ses propres blocs, une marge `--pad` les entoure (D-599). |

Les actions des boutons viennent de l'option `windowControls` de `SocleProvider`, comme pour `AppShell`. La plateforme et le plein écran viennent de `platform` et `isFullscreen`.

## Comportement
- Glisser la barre déplace la fenêtre ; double-cliquer l'agrandit ou la restaure (`data-tauri-drag-region="deep"`). Les boutons ne déplacent jamais la fenêtre (D-458).
- Plein écran macOS : la barre ne déplace plus la fenêtre (D-370).
- Boutons hors de la tabulation, comme ceux du système (Alt+F4, Win+flèches au clavier).

## Côté app (Tauri)
- Windows : fenêtre `decorations: false`.
- macOS : `titleBarStyle: "overlay"` et `hiddenTitle: true`.
- Permissions de la fenêtre : `core:window:allow-start-dragging`, `core:window:allow-internal-toggle-maximize`, `core:window:allow-toggle-maximize`, `core:window:allow-minimize`, `core:window:allow-close`.

## Exclus
- Pas d'onglets, d'actions ni de menu dans la barre de titre : les actions vont dans le bandeau (D-620) ; une fenêtre avec navigation prend `AppShell`.
- Sans bandeau, pas de boutons d'affichage des zones : une fenêtre à zones masquables a un bandeau.
- Pas d'icône d'app dans la barre.

## États
| État | Rendu |
|---|---|
| Fenêtre agrandie | Le bouton du milieu devient Restaurer (`windowControls.isMaximized`). |
| Plein écran macOS | Aucune place réservée, pas de zone de déplacement. |
