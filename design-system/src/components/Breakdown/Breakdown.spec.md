# Breakdown
Statut : validé (2026-12-22) — Version : depuis 8.0.0
Validation : validé par l'utilisateur le 2026-12-22 (maquette) (D-811).

## Rôle
Montre ce qui compose un total : un devis, un budget, un espace disque.
Ne pas l'utiliser pour :
- comparer des éléments indépendants : prendre `BarList` ;
- filtrer une collection par état : prendre `StateBar` ;
- un avancement : prendre `ProgressBar`.

## Anatomie
1. Barre de 26 px : une part par ligne, large comme sa valeur, 3 px d'écart, rayon `--radius-sm`.
2. Une ligne de 30 px par part : carré de 11 px de la même couleur, libellé, valeur à droite en chiffres de largeur égale.
3. Couleur : l'accent, de la part la plus forte (100 %) à la plus claire (28 %).

## Variantes
Aucune.

## Options
| Option | Type | Défaut | Description |
|---|---|---|---|
| `label` | `string` | — (obligatoire) | Nom de la répartition : « Montant du devis ». |
| `items` | `{ id, label, value }[]` | — (obligatoire) | Les parts, de la plus grande à la plus petite. |
| `type`, `currency`, `decimals`, `durationUnit` | `ValueFormat` | `type: "number"` | Écriture des valeurs, comme `FormattedValue`. |

## Exclus
- Pas de couleur choisie par l'app, pas de `className`.
- Pas de pourcentage écrit : la barre le montre.
- Pas de total : il est à côté du nom (`Drawer header.figure`) ou dans le titre.

## États
| État | Rendu |
|---|---|
| Survol d'une ligne | Fond `--soft` ; les autres parts de la barre passent à 25 %. |
| Part à zéro | Sa ligne reste, son carré est gris ; elle n'est pas dans la barre. |
| Aucune part | Barre vide ; l'app ne donne pas le composant dans ce cas. |

## Comportement
| Règle | Niveau de réglage | Test (story) |
|---|---|---|
| Largeur proportionnelle, couleurs de la plus forte à la plus claire | verrouillé | `ParDefaut` |
| Survol d'une ligne : sa part ressort | verrouillé | `ParDefaut` |
| Une part à zéro garde sa ligne | verrouillé | `PartNulle` |

## Contenu
Six parts au plus. Au-delà, l'app regroupe les petites dans « Autres ». Un libellé long passe à la ligne.

## Densité
Identique.

## Clavier
Rien à atteindre : le composant se lit.

## Accessibilité
Liste nommée par `label`. La barre est cachée au lecteur d'écran ; chaque ligne donne son libellé et sa valeur.

## Taille d'écran
La barre suit la largeur du bloc.

## Erreurs
Aucune. La section qui contient le composant montre l'attente et l'échec.

## Niveau de réglage
L'app donne les données et les textes. Le dessin est fixe.

## Placement
Dans un `Drawer` (`section.breakdown`) ou une `PageSection`.

## Composition
`FormattedValue` pour les valeurs.

## Décisions
D-811

## Questions ouvertes
Aucune.
