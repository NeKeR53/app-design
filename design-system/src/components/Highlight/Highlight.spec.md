# Highlight
Statut : validé (2026-12-05) — Version : depuis 1.52.0
Validation : docs/validation/components/Panneaux-formulaires-v1.html, Q11 (choix de l'utilisateur, 2026-12-05)

## Rôle
Montrer les termes recherchés dans un texte libre (résultat de recherche, aperçu, nom dans une carte), avec le même rendu que les tableaux et les listes.
Ne pas l'utiliser pour :
- un tableau ou une liste qui ont `searchTerms` : ils surlignent eux-mêmes (D-087) ;
- mettre un mot en valeur hors recherche : `Markdown` ou la typographie.

## Anatomie
1. Texte (obligatoire).
2. Termes trouvés en gras (`font-semibold`), dans la couleur du texte.

## Variantes
Aucune.

## Options
| Option | Type | Défaut | Description |
|---|---|---|---|
| `text` | `string` | — (obligatoire) | Texte affiché. |
| `terms` | `string[]` | aucun | Termes recherchés. |

## Exclus
- Pas de fond surligné (`mark`) : un seul rendu de la recherche dans le socle (D-518).
- Pas de `className` ni de `style`.

## États
Avec ou sans terme trouvé.

## Comportement
| Règle | Niveau de réglage | Test (story) |
|---|---|---|
| Termes en gras, sans tenir compte de la casse ni des accents (D-518, D-087) | verrouillé | `TermesEnGras` |
| Sans terme, le texte seul | verrouillé | `SansTerme` |

## Contenu
Le texte tel que l'app le donne.

## Densité
Celle du texte autour.

## Clavier
Aucun.

## Accessibilité
Le gras est visuel : le texte se lit d'un seul tenant.

## Taille d'écran
Identique.

## Erreurs
Aucune.

## Placement
Dans un texte, une carte, un aperçu : là où l'app affiche un résultat de recherche.
