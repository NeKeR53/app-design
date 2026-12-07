# WindowFrame (fenêtre secondaire)
Statut : validé (2026-12-07) — Version : depuis 1.77.0
Validation : stories `Templates/WindowFrame` (Windows, Mac, MacPleinEcran, Web, TitreLong) — demande d'Alexandre, 7 décembre 2026 (D-583).

## Rôle
Cadre d'une fenêtre secondaire de l'app, ouverte sans barre de titre native : un log, une console, un document détaché. Une seule vue, sans menu de gauche ni onglets. La barre est celle d'`AppShell` réduite au titre (D-020, D-422, D-458).

Ne pas l'utiliser pour :
- une fenêtre détachée qui montre une page entière avec navigation : prendre `AppShell` (D-490) ;
- un aperçu dans la fenêtre principale : prendre `Modal` (`isMovable`, `isMaximizable`, D-516).

## Anatomie
1. Barre de 44 px (`--bar-h`), filet bas `--line` :
   - titre centré dans la fenêtre, coupé par des points de suspension ;
   - Windows : Réduire, Agrandir ou Restaurer, Fermer, dessinés à droite, 46 px chacun, Fermer rouge au survol ; 146 px réservés de chaque côté ;
   - macOS : 78 px réservés de chaque côté pour les pastilles du système, rien de dessiné ; en plein écran, rien de réservé ;
   - web : pas de barre, le navigateur a la sienne.
2. Contenu : il remplit la place sous la barre et gère son propre défilement.

## Options
| Option | Type | Défaut | Description |
|---|---|---|---|
| `title` | `string` | — (obligatoire) | Titre de la fenêtre, le même que le titre natif. |
| `children` | `ReactNode` | — (obligatoire) | Contenu de la fenêtre. |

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
- Pas d'onglets, d'actions ni de menu dans la barre : une fenêtre qui en a besoin prend `AppShell`.
- Pas d'icône d'app dans la barre.

## États
| État | Rendu |
|---|---|
| Fenêtre agrandie | Le bouton du milieu devient Restaurer (`windowControls.isMaximized`). |
| Plein écran macOS | Aucune place réservée, pas de zone de déplacement. |
