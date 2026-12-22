# StateBar
Statut : validé (2026-12-22) — Version : depuis 8.0.0
Validation : validé par l'utilisateur le 2026-12-22 (maquette) (D-809).

## Rôle
Montre comment une collection se répartit entre ses états, et la filtre. Chaque part est large comme son montant ou son nombre.
Ne pas l'utiliser pour :
- la répartition d'un seul élément (un devis, un budget) : prendre `Breakdown` ;
- choisir entre des vues sans poids : prendre `SegmentedControl` ;
- l'état d'un seul élément : prendre `Badge` ou `StatusTiles`.

## Anatomie
Une part par état, 44 px de haut, 3 px d'écart, rayon `--radius-md` :
1. icône de 14 px dans la couleur de l'état ;
2. mot de l'état, `--fs-sm`, `--fg` ;
3. poids écrit, `--fs-xs`, `--fg-2`, chiffres de largeur égale ;
4. fond : la couleur de l'état à 15 %, trait de 3 px de cette couleur en bas.

## Variantes
Aucune.

## Options
| Option | Type | Défaut | Description |
|---|---|---|---|
| `label` | `string` | — (obligatoire) | Nom du groupe : « État ». |
| `items` | `StateBarItem[]` | — (obligatoire) | `id`, `label`, `tone`, `icon` (défaut : celle du ton), `value` (le poids), `valueText` (le poids écrit : « 12 400 € »). |
| `value` / `onChange` | `string \| null` / `(id \| null) => void` | — (obligatoires) | État choisi ; `null` : tous. |

## Exclus
- Pas de choix multiple : un état à la fois.
- Pas de couleur libre, pas de `className`.
- Pas de part pour un état vide, sauf s'il est choisi.

## États
| État | Rendu |
|---|---|
| Survol | Fond à 24 %. |
| Un état choisi | Les autres parts passent à 38 % ; elles reviennent au survol et au focus. |
| Un poids change | Les largeurs glissent en 300 ms. |
| Aucun état à montrer | Rien. |

## Comportement
| Règle | Niveau de réglage | Test (story) |
|---|---|---|
| Largeur proportionnelle au poids ; clic : choisit ; second clic : rend tout | verrouillé | `ParDefaut` |
| Sans montant, le nombre fait la part | réglable par l'app (`value`) | `ParNombre` |
| 104 px au moins par part ; la barre passe à la ligne | verrouillé | `Etroite` |

## Contenu
Un mot au pluriel par état. Le montant sans centimes.

## Densité
Identique.

## Clavier
Une part est un bouton : Tab, Entrée, Espace.

## Accessibilité
Groupe nommé par `label`. Chaque part est un bouton à bascule (`aria-pressed`) nommé « Acceptés, 12 600 € ». L'état a une icône et un mot, jamais la couleur seule.

## Taille d'écran
La barre passe à la ligne ; chaque ligne reste proportionnelle.

## Erreurs
Aucune.

## Niveau de réglage
L'app donne les états, leurs poids et leur texte. Le dessin est fixe.

## Placement
Au-dessus d'une liste, sous la barre d'outils. `ListPage states` la pose toute seule.

## Composition
Icônes Socle.

## Décisions
D-805, D-809

## Questions ouvertes
Aucune.
