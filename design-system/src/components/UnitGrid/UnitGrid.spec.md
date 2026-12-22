# UnitGrid
Statut : validé (2026-12-22) — Version : depuis 8.0.0
Validation : validé par l'utilisateur le 2026-12-22 (maquette) (D-812).

## Rôle
Compte une part d'un tout, un carré par élément : 29 devis acceptés sur 48.
Ne pas l'utiliser pour :
- un avancement qui bouge en continu : prendre `ProgressBar` ;
- plusieurs états : prendre `StateBar` ou `StatusTiles`.

## Anatomie
1. Carrés de 26 px de haut, 4 px d'écart, 12 par ligne. Plein : fait. Contour : le reste.
2. Une phrase facultative dessous ; le nombre qui compte en gras.

## Variantes
Aucune.

## Options
| Option | Type | Défaut | Description |
|---|---|---|---|
| `value` / `total` | `number` | — (obligatoires) | Combien sont faits, combien en tout. |
| `label` | `string` | — (obligatoire) | Nom de l'image : « 29 devis acceptés sur 48 ». |
| `tone` | `StatusTone` | `"success"` | Couleur des carrés pleins. |
| `columns` | `10 \| 12 \| 15 \| 20` | `12` | Carrés par ligne. |
| `children` | `ReactNode` | aucun | La phrase sous les carrés. |

## Exclus
- Pas de clic sur un carré.
- Pas de troisième état.

## États
| État | Rendu |
|---|---|
| À l'arrivée | Les carrés pleins arrivent l'un après l'autre, en 400 ms au plus. |
| Un élément de plus | Un carré se remplit seul. |
| Animations réduites | Rien ne bouge. |

## Comportement
| Règle | Niveau de réglage | Test (story) |
|---|---|---|
| Un carré par élément ; un de plus se remplit | verrouillé | `ParDefaut` |
| Au-delà de 120, un carré vaut plusieurs éléments | verrouillé | `GrandNombre` |

## Contenu
Une phrase courte. Le nombre exact y est toujours écrit.

## Densité
Identique.

## Clavier
Rien à atteindre.

## Accessibilité
Image nommée par `label`. Le plein et le contour se distinguent sans la couleur.

## Taille d'écran
Les carrés rétrécissent avec le bloc ; leur nombre par ligne ne change pas.

## Erreurs
Aucune. La section qui contient le composant montre l'attente et l'échec.

## Niveau de réglage
L'app donne les données et les textes. Le dessin est fixe.

## Placement
Dans une `PageSection`.

## Composition
Aucune.

## Décisions
D-812

## Questions ouvertes
Aucune.
