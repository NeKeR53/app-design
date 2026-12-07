# VisuallyHidden
Statut : validé (2026-12-07) — Version : depuis 1.78.0
Validation : demande d'Alexandre, « zéro ligne de CSS custom » dans Alfred (2026-12-07), choix délégués

## Rôle
Un texte pour les lecteurs d'écran seulement : une légende de groupe, une annonce de changement.
Ne pas l'utiliser pour : cacher un contrôle (il resterait atteignable au clavier).

## Options
| Option | Type | Défaut | Description |
|---|---|---|---|
| `as` | `span`, `div`, `legend`, `h2` | `span` | Élément rendu. |
| `live` | `boolean` | `false` | Annonce polie (`role="status"`, `aria-live="polite"`). |
| `id` | `string` | aucun | Pour `aria-labelledby`. |

## Exclus
Rien de visible.

## Comportement
| Règle | Niveau de réglage | Test (story) |
|---|---|---|
| Invisible, lu par les lecteurs d'écran | verrouillé | `Annonce` |

## Accessibilité
Éléments natifs ; noms accessibles passés par l'app.

## Décisions
D-576
