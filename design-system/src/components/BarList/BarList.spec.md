# BarList
Statut : validé (2026-12-22) — Version : depuis 8.0.0
Validation : validé par l'utilisateur le 2026-12-22 (maquette) (D-812).

## Rôle
Compare des éléments par une valeur : clients par chiffre d'affaires, pages par nombre de vues.
Ne pas l'utiliser pour :
- la composition d'un total : prendre `Breakdown` ;
- une suite dans le temps : prendre `Chart` ;
- plus de dix éléments, ou plusieurs valeurs par élément : prendre `Table`.

## Anatomie
Une ligne de 32 px par élément :
1. nom, 128 px au plus, coupé avec une info-bulle ;
2. barre de 16 px, accent à 52 %, large comme la valeur ; la plus grande prend toute la place ;
3. valeur à droite, semi-gras moyen, chiffres de largeur égale.

## Variantes
Aucune.

## Options
| Option | Type | Défaut | Description |
|---|---|---|---|
| `label` | `string` | — (obligatoire) | Nom de la liste : « Clients par chiffre d'affaires ». |
| `items` | `{ id, label, value }[]` | — (obligatoire) | Les lignes, dans l'ordre à montrer. |
| `onOpen` | `(id: string) => void` | aucun | La ligne entière ouvre l'élément. |
| `type`, `currency`, `decimals`, `durationUnit` | `ValueFormat` | `type: "number"` | Écriture des valeurs, comme `FormattedValue`. |

## Exclus
- Pas de tri par l'utilisateur : l'app donne l'ordre.
- Pas de couleur par ligne, pas d'axe.

## États
| État | Rendu |
|---|---|
| Survol, focus | La barre passe à l'accent plein. |
| Valeur nulle ou négative | Barre de 2 px ; la valeur est écrite. |

## Comportement
| Règle | Niveau de réglage | Test (story) |
|---|---|---|
| Largeur proportionnelle à la plus grande valeur | verrouillé | `ParDefaut` |
| `onOpen` : la ligne est un bouton | réglable par l'app | `Ouvrir` |

## Contenu
Du plus grand au plus petit. Cinq à dix lignes.

## Densité
Identique.

## Clavier
Avec `onOpen` : Tab va de ligne en ligne, Entrée ou Espace ouvre.

## Accessibilité
Liste nommée par `label`. La barre est cachée ; la ligne dit son nom et sa valeur.

## Taille d'écran
La colonne du nom passe de 128 à 72 px ; la barre prend le reste.

## Erreurs
Aucune. La section qui contient le composant montre l'attente et l'échec.

## Niveau de réglage
L'app donne les données et les textes. Le dessin est fixe.

## Placement
Dans une `PageSection`.

## Composition
`FormattedValue`, info-bulle de texte coupé.

## Décisions
D-812

## Questions ouvertes
Aucune.
