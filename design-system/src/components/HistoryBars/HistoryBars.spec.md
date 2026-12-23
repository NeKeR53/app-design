# HistoryBars
Statut : validé (2026-12-23) — Version : depuis 9.3.0
Validation : docs/validation/components/Temps-v1.html, choix de l'utilisateur (Alexandre), maquette des Réglages essayée et validée le 2026-12-23 (D-844).

## Rôle
Une barre par jour, à choisir : revenir à une sauvegarde. La hauteur dit la taille.

Ne pas l'utiliser pour :
- lire une évolution : prendre `Chart` ;
- régler une durée : prendre `RetentionBars` ;
- choisir une date quelconque : prendre `DatePicker`.

## Anatomie
1. Barres de 92 px au plus, 34 px de large au plus, accent à 34 % ; choisie : accent plein. Une barre marquée porte un trait de 4 px.
2. Ligne du dessous, de hauteur fixe : les deux bouts ; au survol, le nom de la barre ; après un choix, son nom, un fait et ses boutons.

## Options
| Option | Type | Défaut | Description |
|---|---|---|---|
| `label` | `string` | — (obligatoire) | Ce qu'on choisit ; nom de la liste. |
| `items` | `HistoryBar[]` | — (obligatoire) | `id`, `label`, `value`, `mark?` (« avant la mise à jour de Devis »). De la plus ancienne à la plus récente. |
| `selectedId` | `string \| null` | — (obligatoire) | Barre choisie. |
| `onSelectionChange` | `(id: string \| null) => void` | — (obligatoire) | Un second clic retire le choix. |
| `startLabel / endLabel` | `string` | nom de la première et de la dernière barre | Les deux bouts : « aujourd'hui ». |
| `detail` | `string` | aucun | Un fait sur la barre choisie : « 80 Mo ». |
| `actions` | `ReactNode` | aucune | Boutons de la barre choisie, au bout de la ligne. |

Exclus : `className`, `style` ; plusieurs choix ; un axe ; un menu au clic droit.

## États
Repos, survolée (62 %), choisie, focus clavier, marquée.

## Comportement
- Choisir ne fait rien d'autre : l'action est dans les boutons de la ligne du dessous.
- La ligne du dessous garde sa hauteur : le contenu qui suit ne bouge pas.

## Contenu
60 barres au plus. Nom : le jour en entier.

## Densité
La même en web et en desktop.

## Clavier
Un arrêt de Tab ; flèches : la barre d'avant ou d'après ; Entrée ou Espace : choisir, retirer.

## Accessibilité
`listbox` nommée par `label` ; chaque barre est une option nommée par son jour et sa marque.

## Taille d'écran
Écart de 2 px ; les boutons passent sous le nom.

## Erreurs
Une liste vide : l'app montre un `EmptyState` à la place.

## Niveau de réglage
Barres et boutons : par page. Dessin : verrouillé.

## Placement
Contenu (`content`) d'une section, sous un titre qui commence la phrase : « Revenir à ».

## Composition
`ListBox` de React Aria.

## Décisions
D-844

## Questions ouvertes
Aucune.
