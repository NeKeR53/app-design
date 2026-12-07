# RegionPicker
Statut : validé (2026-12-07) — Version : depuis 1.78.0
Validation : demande d'Alexandre, « zéro ligne de CSS custom » dans Alfred (2026-12-07), choix délégués

## Rôle
Désigner une zone d'une capture de la fenêtre : l'élément à corriger, à signaler, à décrire.
Ne pas l'utiliser pour : recadrer une image dans un formulaire, dessiner.

## Options
| Option | Type | Défaut | Description |
|---|---|---|---|
| `src` | `string` | — (obligatoire) | Image (capture). |
| `width`, `height` | `number` | — (obligatoires) | Taille de l'image en pixels ; la zone rendue est dans ce repère. |
| `hint` | `string` | — (obligatoire) | Consigne de la barre du bas. |
| `label` | `string` | — (obligatoire) | Nom accessible du calque. |
| `onConfirm` | `(rect \| null) => void` | — (obligatoire) | Zone tracée, ou `null` pour toute l'image. |
| `onCancel` | `() => void` | — (obligatoire) | Annuler. |
| `wholeLabel` | `string` | « Toute l'image » | Bouton principal. |
| `minSize` | `number` | `6` | En deçà, le geste est un clic. |
| `onLayer` | `(layer) => void` | aucun | Reçoit le calque, pour l'exclure d'une analyse. |

## Exclus
Pas de poignées pour retoucher la zone : on la retrace. Pas de plusieurs zones.

## Comportement
| Règle | Niveau de réglage | Test (story) |
|---|---|---|
| Calque plein écran, au-dessus de tout, capture sur `--surface` | verrouillé | `Trace` |
| Avant le tracé, tout est voilé de `--scrim` ; ensuite seule la zone reste claire, cerclée de 2 px `--danger` | verrouillé | `Trace` |
| Échap annule, Entrée prend toute l'image | verrouillé | `Clavier` |
| Un geste de moins de 6 px ne désigne rien | verrouillé | `Trace` |

## Accessibilité
Éléments natifs ; noms accessibles passés par l'app.

## Décisions
D-579
