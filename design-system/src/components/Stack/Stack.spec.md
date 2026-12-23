# Stack
Statut : validé (2026-12-07) — Version : depuis 1.78.0
Validation : demande d'Alexandre, « zéro ligne de CSS custom » dans Alfred (2026-12-07), choix délégués

## Rôle
Poser des blocs l'un sous l'autre ou côte à côte, avec un écart de l'échelle Socle, sans classe ni CSS de l'app : colonnes qui remplissent une zone, rangée de boutons, liste de lignes séparées.
Ne pas l'utiliser pour : une page (gabarits `Page`, `ListPage`…), une grille de cartes (`PageGrid`), une barre d'actions (`ActionBar`).

## Options
| Option | Type | Défaut | Description |
|---|---|---|---|
| `direction` | `"column" \| "row"` | `"column"` | Sens de la pile. |
| `gap` | `0 \| 4 \| 8 \| 12 \| 16 \| 24` | `0` | Écart entre les enfants, en px. |
| `align` | `"start" \| "center" \| "end" \| "stretch" \| "baseline"` | `stretch` en colonne, `center` en ligne | Axe secondaire. |
| `justify` | `"start" \| "center" \| "end" \| "between"` | aucun | Axe principal. |
| `wrap` | `boolean` | `false` | Passe à la ligne. |
| `fill` | `boolean` | `false` | Prend la place restante du parent et toute sa hauteur, en colonne comme en ligne, y compris dans un parent qui n'est pas flex. Dans une rangée, une colonne `fill` a la hauteur de la rangée : son contenu part du haut. Pour le centrer : `justify="center"` sur cette colonne. |
| `scroll` | `boolean` | `false` | Défile verticalement. |
| `padding` | écart ou `{ x, y, top, bottom }` | aucun | Marge intérieure. |
| `width` | `"full" \| "reading"` | `"full"` | `reading` : 760 px au plus, centrée. |
| `divided` | `boolean` | `false` | Trait `--line` entre deux enfants, 8 px de part et d'autre. |
| `collapseEmpty` | `boolean` | `false` | Caché sans enfant rendu. |
| `height` | `number \| "window"` | aucun | Hauteur mesurée par l'app ; `"window"` : toute la fenêtre, pour une page seule, sans `AppShell` (D-823). |
| `as` | `div`, `section`, `main`, `aside`, `ul`, `ol`, `li`, `span`, `header`, `footer` | `div` | Élément rendu ; `ul`, `ol` sans puce. |
| `rootRef` | `Ref<HTMLElement>` | aucun | Élément rendu (mesure, dépôt, focus). |
| `aria-label`, `aria-labelledby`, `role`, `hidden`, `data-test` | | | Passés à l'élément. |

## Exclus
Pas de couleur, de fond, de bord ni d'ombre (une surface est un composant : `Card`, `Alert`, `Drawer`) ; pas d'écart hors échelle ; pas de `className` ni de `style`.

## Comportement
| Règle | Niveau de réglage | Test (story) |
|---|---|---|
| Écarts de l'échelle seulement (D-576) | verrouillé | `Ecarts` |
| Largeur minimale nulle : un texte long se coupe | verrouillé | `Ecarts` |
| `fill` prend la hauteur restante | verrouillé | `Remplir` |
| `fill` en ligne, dans une zone qui défile | verrouillé | `RemplirEnLigne` |
| `fill` en colonne dans une rangée : toute la hauteur, contenu en haut ; centré avec `justify="center"`. L'`align` de la rangée ne le place pas (D-855) | réglable par l'app | `ColonneDansUneRangee` |
| `height="window"` prend toute la fenêtre (D-823) | verrouillé | `TouteLaFenetre` |
| `divided` sépare les lignes | verrouillé | `Lignes` |

## Accessibilité
Éléments natifs ; noms accessibles passés par l'app.

## Décisions
D-576, D-823, D-855
