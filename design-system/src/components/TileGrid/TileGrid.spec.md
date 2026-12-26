# TileGrid
Statut : validé (2026-12-23) — Version : depuis 9.4.0
Validation : docs/validation/components/Objets-v1.html, choix de l'utilisateur (Alexandre), maquette des Réglages essayée et validée le 2026-12-23 (D-849).

## Rôle
Des éléments qu'on reconnaît à leur icône : des modules, des agents. La tuile ouvre l'élément ; le bouton fait la seule chose qu'il attend.

Ne pas l'utiliser pour :
- un choix à faire : prendre `ChoiceTiles` ou `CheckTiles` ;
- comparer ou régler chaque élément : prendre les lignes `item` de `SettingsPage`, ou `Table`.

## Anatomie
1. `grid` : tuile de 52 px, nom dessous, puis un bouton ou une barre.
2. `cards` : carte à trait, tuile de 44 px, nom et phrase courte, chevron ; deux par rangée.
3. Au-delà de 12 éléments, un champ au-dessus filtre sur place (`filterLabel`).

## Options
| Option | Type | Défaut | Description |
|---|---|---|---|
| `label` | `string` | — (obligatoire) | Nom de la liste ; il ne s'écrit pas. |
| `tiles` | `GridTile[]` | — (obligatoire) | Ceux qui attendent quelque chose d'abord. |
| `look` | `"grid" \| "cards"` | `grid` | Avec une phrase par élément : `cards`. |
| `loading` | `number` | aucun | Autant de tuiles en attente, à la place de la liste. |
| `filterLabel` | `string` | aucun | « Trouver un module ». |
| `GridTile.icon / hue` | `ReactNode`, `Hue` | —, neutre | La tuile. |
| `GridTile.isAgent` | `boolean` | `false` | Un agent : son icône sans tuile, à la même taille (D-880). |
| `GridTile.visual` | `ReactNode` | la tuile | À sa place : `Avatar`. |
| `GridTile.detail` | `string` | aucun | Une phrase courte (`cards`). |
| `GridTile.onPress` | `() => void` | aucune | Ouvre l'élément. |
| `GridTile.progress` | `number` (0 à 100) | aucun | Un travail en cours : la barre remplace le bouton. |
| `GridTile.action` | `{ label, icon?, onPress }` | aucune | « Mettre à jour », « Finir », « Installer ». |

Exclus : `className`, `style` ; deux boutons par tuile ; une étiquette d'état ; une version.

## États
Repos, survol (`--soft`), focus, en cours, en attente, filtre sans résultat.

## Comportement
- Le bouton reste en attente jusqu'à la fin de la promesse.
- Le filtre ignore les accents et les majuscules.

## Contenu
Nom et phrase sur une ligne, coupés avec « … ».

## Densité
La même en web et en desktop.

## Clavier
Tuile, puis son bouton.

## Accessibilité
Liste nommée par `label` ; bouton nommé « Mettre à jour, Devis ».

## Taille d'écran
`grid` : deux tuiles par rangée au moins ; `cards` : une.

## Erreurs
Une liste vide : l'app montre un `EmptyState` à la place. Une source en panne : un `Alert`.

## Niveau de réglage
Éléments : par page. Dessin : verrouillé.

## Placement
Contenu (`content`) d'une section ou d'un onglet.

## Composition
`Button`, `ProgressBar`, `Skeleton`, `Avatar`.

## Décisions
D-849

## Questions ouvertes
Aucune.
