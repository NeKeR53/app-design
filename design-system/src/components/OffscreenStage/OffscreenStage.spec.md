# OffscreenStage
Statut : validé (2026-12-07) — Version : depuis 1.78.0
Validation : demande d'Alexandre, « zéro ligne de CSS custom » dans Alfred (2026-12-07), choix délégués

## Rôle
Rendre des vues à une taille fixe pour les capturer ou les mesurer, sans qu'elles se voient ni se focalisent.
Ne pas l'utiliser pour : cacher une vue qui reviendra à l'écran (`hidden`, `<Activity>`).

## Options
| Option | Type | Défaut | Description |
|---|---|---|---|
| `children` | `OffscreenStage.Viewport` | aucun | Vues. |
| `OffscreenStage.Viewport` `width`, `height` | `number` | — (obligatoires) | Taille en px. |

## Exclus
Rien de visible.

## Comportement
| Règle | Niveau de réglage | Test (story) |
|---|---|---|
| Hors écran, inerte, `aria-hidden` | verrouillé | `ParDefaut` |

## Accessibilité
Éléments natifs ; noms accessibles passés par l'app.

## Décisions
D-580
