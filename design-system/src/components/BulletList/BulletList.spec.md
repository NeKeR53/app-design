# BulletList
Statut : validé (2026-12-07) — Version : depuis 1.78.0
Validation : demande d'Alexandre, « zéro ligne de CSS custom » dans Alfred (2026-12-07), choix délégués

## Rôle
Une liste à puces en texte courant : des éléments d'une fiche, d'une modale.
Ne pas l'utiliser pour : une liste qu'on choisit ou qu'on ouvre (`List`), un tableau (`Table`).

## Options
| Option | Type | Défaut | Description |
|---|---|---|---|
| `items` | `{ key, content }[]` | — (obligatoire) | Un élément par ligne. |
| `label` | `string` | aucun | Nom accessible. |

## Exclus
Pas de liste numérotée, pas de niveaux.

## Comportement
| Règle | Niveau de réglage | Test (story) |
|---|---|---|
| Une puce par élément, 4 px entre deux lignes (D-577) | verrouillé | `ParDefaut` |

## Accessibilité
Éléments natifs ; noms accessibles passés par l'app.

## Décisions
D-577
