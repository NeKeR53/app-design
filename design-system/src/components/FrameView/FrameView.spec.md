# FrameView
Statut : validé (2026-12-07) — Version : depuis 1.78.0
Validation : demande d'Alexandre, « zéro ligne de CSS custom » dans Alfred (2026-12-07), choix délégués

## Rôle
Montrer une page servie dans une iframe, qui remplit sa zone, avec des calques de l'hôte posés sur elle ; et, côté page servie, `FrameDocument` qui lui donne toute la hauteur de l'iframe.
Ne pas l'utiliser pour : intégrer un site tiers sans bac à sable.

## Options
| Option | Type | Défaut | Description |
|---|---|---|---|
| `src`, `title` | `string` | — (obligatoires) | Adresse et nom accessible de l'iframe. |
| `sandbox`, `referrerPolicy` | | aucun | Passés à l'iframe. |
| `frameRef`, `rootRef` | `Ref` | aucun | L'iframe et la zone de l'hôte. |
| `children` | `FrameView.Layer` | aucun | Calques. |
| `FrameView.Layer` `rect` | `{ x, y, width, height }` | — (obligatoire) | Zone couverte, en px de l'hôte. |
| `FrameView.Layer` `isHidden`, `isInert`, `clip`, `name`, `layerRef` | | | Caché, inerte, découpe, `data-layer`. |
| `FrameView.Layer` `onPointerDownCapture`, `onMouseDownCapture`, `onClickCapture` | | aucun | Gardes de l'app. |
| `FrameDocument` `children` | `ReactNode` | aucun | La page servie. |

## Exclus
Pas de bord, pas de barre de l'iframe.

## Comportement
| Règle | Niveau de réglage | Test (story) |
|---|---|---|
| L'iframe remplit sa zone, sans bord, sur `--surface` (D-580) | verrouillé | `ParDefaut` |
| Un calque couvre sa zone, sur `--surface` | verrouillé | `Calque` |
| `FrameDocument` marque `<html data-socle-frame>` | verrouillé | `Document` |

## Accessibilité
Éléments natifs ; noms accessibles passés par l'app.

## Décisions
D-580
