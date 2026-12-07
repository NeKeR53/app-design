# DescriptionList
Statut : validé (2026-12-07) — Version : depuis 1.78.0
Validation : demande d'Alexandre, « zéro ligne de CSS custom » dans Alfred (2026-12-07), choix délégués

## Rôle
Des paires libellé et valeur hors du panneau de détail : le détail d'une automatisation dans une modale.
Ne pas l'utiliser pour : le panneau de détail (`Drawer` et `PropertyRow`), un formulaire.

## Options
| Option | Type | Défaut | Description |
|---|---|---|---|
| `items` | `{ label, value }[]` | — (obligatoire) | Une paire par ligne. |
| `label` | `string` | aucun | Nom accessible. |

## Exclus
Pas d'édition, pas de groupes.

## Comportement
| Règle | Niveau de réglage | Test (story) |
|---|---|---|
| Libellés en `--fg-2`, colonne de 120 px au moins (D-577) | verrouillé | `ParDefaut` |

## Accessibilité
Éléments natifs ; noms accessibles passés par l'app.

## Décisions
D-577
