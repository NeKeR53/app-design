# StatusTiles
Statut : validé (2026-12-07) — Version : depuis 1.55.0
Validation : demande d'Alexandre depuis OneApp (carte Composants), 7 décembre 2026 (D-540).

## Rôle
`StatusTiles` montre l'état d'un élément d'un coup d'œil, sur une rangée : quelques pastilles de largeur fixe (CI, dernière version, qualité), puis facultativement un segment par environnement. Dans une `Card` d'un tableau de cartes, les pastilles s'alignent d'une carte à l'autre.
Ne pas l'utiliser pour :
- un statut dans un texte, une ligne de liste ou une cellule : prendre `Badge` ou `BadgeDot` (D-160) ;
- une progression : prendre `ProgressBar` ;
- une action : une pastille ne se clique pas ; le détail s'ouvre par la carte.

## Anatomie
1. Pastille (32 px de haut, rayon `--radius-sm`) : icône du verdict (15 px, dans le ton), libellé `--fs-xs` semi-gras `--fg` ; fond teinté du ton (14 %), `--field` pour `neutral`.
2. Point « en cours » facultatif : 7 px `--running`, dans le coin haut droit, qui pulse (sans mouvement si l'utilisateur le demande).
3. Segments facultatifs : un par environnement, à parts égales, 3 px d'écart, pleins du ton (80 %), `--field` pour `neutral` et `none`. Ils prennent la place restante.

## Variantes
| Ton | Icône | Quand |
|---|---|---|
| `success` | coche | Conforme, réussi, à jour. |
| `warning` | triangle | À vérifier. |
| `danger` | croix | En échec. |
| `neutral` | trait | Inconnu, non suivi. |

Segment : les mêmes tons, plus `none` (rien de livré).

## Options
| Option | Type | Défaut | Description |
|---|---|---|---|
| `tiles` | `StatusTile[]` | — (obligatoire) | `id`, `label` (court, visible), `tone`, `detail` (info-bulle et nom), `size` (`sm` 72 px, `md` 84 px), `mono` (chasse fixe), `running` (texte du travail en cours, avec le point). |
| `segments` | `{ label, items: StatusSegment[] }` | aucun | Segments après les pastilles : `id`, `name`, `tone`, `label`. Sans élément, un segment vide nommé « aucun environnement ». |

## Exclus
- Pas de clic, pas de focus : un statut se lit ; le détail est dans le panneau de la carte.
- Pas de couleur libre, pas d'icône libre, pas de `className`.

## États
Statique. Info-bulle native (`title`) au survol : le détail.

## Comportement
| Règle | Niveau de réglage | Test (story) |
|---|---|---|
| Largeurs fixes 72 / 84 px, 32 px de haut ; segments à parts égales qui remplissent la rangée | verrouillé | `ParDefaut` |
| Nom accessible : libellé, verdict en mots, travail en cours, détail | verrouillé | `ParDefaut`, `SansEnvironnement` |

## Contenu
Libellé d'un ou deux mots, ou une version (`mono`). Le détail dit le pourquoi (« Pipeline #18 en échec à l'étape Tests »).

## Densité
Identique.

## Clavier
Aucun arrêt : rien ne s'active.

## Accessibilité
- Chaque pastille est une image nommée : « CI : en échec · 1 exécution en cours. Pipeline #18… ». Les segments forment une image nommée : « Déploiement · Intégration : à jour, … ».
- Jamais la couleur seule : icône et mot du verdict.
- Couleurs forcées : pastilles bordées ; segments à motif par ton (plein, hachuré, bord épais, pointillé) ; point en `Highlight`.

## Taille d'écran
La rangée ne passe pas à la ligne : les pastilles gardent leur largeur, les segments se partagent le reste.

## Erreurs
Aucune : l'app choisit le ton.

## Niveau de réglage
L'app choisit les pastilles, leurs tons, textes et largeurs, et les segments. Le dessin est fixe.

## Placement
Dans le contenu d'une `Card` d'un tableau de cartes (`PageGrid columns="fill"`), sous la ligne `meta`.

## Composition
Icônes Socle.

## Décisions
D-468, D-497, D-540.

## Questions ouvertes
Aucune.
