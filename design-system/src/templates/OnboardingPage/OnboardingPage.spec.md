# OnboardingPage
Statut : validé (2026-12-07) — Version : depuis 1.78.0
Validation : demande d'Alexandre, « zéro ligne de CSS custom » dans Alfred (2026-12-07), choix délégués

## Rôle
Un écran d'accueil ou de mise en route, avant l'app : une étape à la fois, dans un panneau centré.
Ne pas l'utiliser pour : la connexion (`LoginPage`), un formulaire dans l'app (`FormPage`, `FormDialog`).

## Options
| Option | Type | Défaut | Description |
|---|---|---|---|
| `title` | `string` | — (obligatoire) | Titre de l'étape (`h1`). |
| `intro` | `ReactNode` | aucun | Introduction en `--fg-2`. |
| `progress` | `ReactNode` | aucun | `ProgressIndicator`, au-dessus du titre. |
| `onClose`, `closeLabel` | | aucun ; « Fermer » | Bouton en haut à droite. |
| `children` | `ReactNode` | aucun | Contenu de l'étape. |
| `secondaryActions` | `ReactNode` | aucun | Boutons à gauche du pied. |
| `primaryAction` | `ReactNode` | aucun | Le bouton principal, à droite. |

## Exclus
Pas de logo, pas d'image d'illustration, pas de deux boutons principaux.

## Comportement
| Règle | Niveau de réglage | Test (story) |
|---|---|---|
| Panneau de 600 px au plus sur `--surface-side`, centré (D-581) | verrouillé | `ParDefaut` |
| Le pied met le principal à droite | verrouillé | `ParDefaut` |

## Accessibilité
Éléments natifs ; noms accessibles passés par l'app.

## Décisions
D-581
