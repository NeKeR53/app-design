# WorkStatus
Statut : validé (2026-12-22) — Version : neuf carrés depuis 8.0.0
Validation : validé par l'utilisateur le 2026-12-22 (maquette) — dépôt Alfred, output/socle-nouveau/ (`6-conversation.png`)

## Rôle
L'agent travaille sans action en cours : il réfléchit, il écrit, il attend (D-740).
Ne pas l'utiliser pour :
- une suite d'actions en cours : `ActivityGroup` porte déjà les neuf carrés ; jamais les deux ensemble ;
- un chargement : prendre `Spinner`.

## Anatomie
1. `WorkSquares`, au mouvement de l'étape.
2. Un mot, seulement s'il apprend quelque chose : `tool`, `approval`, ou `label`.
3. Temps écoulé, `--fs-sm`, `--fg-3`, chiffres tabulaires.

## Variantes
| `phase` | Mouvement | Texte |
|---|---|---|
| `thinking` | `turn` | Lu, pas écrit : « Réflexion en cours ». |
| `writing` | `fill` | Lu, pas écrit : « Rédaction en cours ». |
| `working` (défaut) | `turn` | Lu, pas écrit : « Travail en cours ». |
| `tool` | `rise` | « Outil en cours : X ». |
| `approval` | arrêté | « Autorisation requise ». |

## Options
| Option | Type | Défaut | Description |
|---|---|---|---|
| `phase` | `WorkPhase` | `"working"` | Étape. |
| `toolName` | `string` | aucun | Nom de l'outil pour `tool`. |
| `label` | `string` | aucun | Libellé de l'app, toujours visible. |
| `startedAt` | `number \| Date` | — (obligatoire) | Début du travail. |

## Exclus
- Pas de bouton « Arrêter » : il est dans `ChatComposer`.
- Pas de `className` ni de `style`.

## États
Ceux des variantes.

## Comportement
| Règle | Niveau de réglage | Test (story) |
|---|---|---|
| Le mouvement dit l'étape ; le mot se voit seulement pour `tool`, `approval` et `label` | verrouillé | `Etapes` |
| Le temps avance chaque seconde ; seul le nom de l'étape est annoncé | verrouillé | `Annonce` |

## Contenu
`label` : quelques mots, sans point.

## Densité
28 px dans les deux densités.

## Clavier
Rien à atteindre.

## Accessibilité
Nom de l'étape dans `role="status"` ; temps dans `role="timer"`, non annoncé.

## Taille d'écran
Le mot passe à la ligne si la place manque.

## Erreurs
Sans objet.

## Placement
En bas de `ChatTranscript`, pendant la réponse seulement.

## Composition
`WorkSquares`.

## Décisions
D-740. Remplacée : D-376.

## Questions ouvertes
Aucune.
