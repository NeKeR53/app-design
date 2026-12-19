# Mark
Statut : validé (2026-12-19) — Version : depuis 3.13.0
Validation : docs/validation/components/FloatingPill-v1.html, Q4 (par délégation de l'utilisateur, 2026-12-19)

## Rôle
Surligner, dans un texte, un passage repris d'une source : une date tirée d'un compte rendu, une phrase reprise d'un ticket, dans un contenu préparé par un agent (D-686).
Ne pas l'utiliser pour :
- des termes recherchés : `Highlight`, en gras, sans fond (D-518) ;
- mettre un mot en valeur : la typographie ou `Markdown`.

## Anatomie
1. Passage (obligatoire), fond `--mark-bg`, texte `--mark-fg`, rayon `--radius-sm`, 2 px de marge de côté ; le fond suit chaque ligne si le passage va à la ligne.
2. Source (facultative), lue par les lecteurs d'écran après le passage : « (repris de : compte rendu du 17 déc.) ».

## Variantes
Aucune.

## Options
| Option | Type | Défaut | Description |
|---|---|---|---|
| `children` | `string` | — (obligatoire) | Le passage. |
| `source` | `string` | aucune | D'où vient le passage. |

## Exclus
- Pas d'autre couleur, pas d'action au clic, pas d'info-bulle : les sources visibles vont dans le pied du contenu (`PreviewOverlay.sources`).
- Pas de `className`.

## États
Statique. Couleurs forcées : `Mark` et `MarkText` du système.

## Comportement
| Règle | Niveau de réglage | Test (story) |
|---|---|---|
| Fond `--mark-bg`, source lue après le passage | verrouillé | `DansUnTexte` |
| Sans source : le passage seul | réglable par l'app | `SansSource` |

## Contenu
Un passage court : quelques mots, une date, un montant. Pas une phrase entière.

## Densité
Identique ; suit la taille du texte autour.

## Clavier
Sans objet.

## Accessibilité
Élément `mark` natif ; la source est un texte caché (`sr-only`).

## Taille d'écran
Sans objet.

## Erreurs
Sans objet.

## Placement
Dans un `Text` ou un corps de contenu, en ligne.

## Composition
Élément natif.

## Décisions
D-686

## Questions ouvertes
Aucune.
