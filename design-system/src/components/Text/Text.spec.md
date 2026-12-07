# Text
Statut : validé (2026-12-07) — Version : depuis 1.78.0
Validation : demande d'Alexandre, « zéro ligne de CSS custom » dans Alfred (2026-12-07), choix délégués

## Rôle
Un texte courant hors gabarit : une phrase d'aide, une valeur, une méta, un titre d'écran sans gabarit.
Ne pas l'utiliser pour : un titre de page ou de section (le gabarit le pose), un libellé de champ (le champ le porte).

## Options
| Option | Type | Défaut | Description |
|---|---|---|---|
| `as` | `p`, `span`, `div`, `h1`, `h2`, `h3`, `strong`, `label` | `p` | Élément rendu. |
| `size` | `"meta" \| "default" \| "large" \| "title"` | `"default"` | 12, 13, 15 ou 20 px (`--fs-sm`, `--fs-md`, `--fs-lg`, `--fs-2xl`). |
| `tone` | `default`, `muted`, `subtle`, `danger`, `warning`, `success` | `default` | Couleur de texte Socle. |
| `weight` | `"normal" \| "medium" \| "strong"` | `normal` ; `strong` pour un titre | Graisse. |
| `breakAnywhere` | `boolean` | `false` | Coupe les mots longs. |
| `truncate` | `boolean` | `false` | Une ligne, « … ». |
| `id`, `data-test` | `string` | aucun | Passés à l'élément. |

## Exclus
Pas de couleur libre, pas de taille hors échelle, pas de `className`.

## Comportement
| Règle | Niveau de réglage | Test (story) |
|---|---|---|
| Tailles et tons de l'échelle (D-576) | verrouillé | `Tons` |
| Un titre `h1`–`h3` prend `--fw-heading` | verrouillé | `Titre` |

## Accessibilité
Éléments natifs ; noms accessibles passés par l'app.

## Décisions
D-576
