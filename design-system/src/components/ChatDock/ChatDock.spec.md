# ChatDock
Statut : validé (2026-12-22) — Version : depuis 8.0.0
Validation : validé par l'utilisateur le 2026-12-22 (maquette) — dépôt Alfred, output/socle-nouveau/ (`6-conversation.png`)

## Rôle
La saisie d'une conversation, et ce qui est posé dessus : le plan de l'agent, les messages en attente, sa question. Un seul tenant (D-742).
Ne pas l'utiliser pour :
- une page de chat entière : prendre `ChatPage`, qui le contient ;
- des alertes : elles vont au-dessus, dans `alerts` de `ChatPage`.

## Anatomie
De haut en bas, sur la largeur de la saisie :
1. `plan` (facultatif) : un `PlanTracker`.
2. `queue` (facultatif) : une `MessageQueue`.
3. `question` (facultatif) : un `ChoicePrompt`, 40 % de la hauteur de la page au plus, 360 px au plus ; il défile au-delà.
4. La saisie (`children`) : un `ChatComposer`. Son cadre passe devant.
Les pièces ont le fond `--soft`, un contour `--line-strong` et un filet entre elles. La première porte les coins `--radius-composer`. Une pièce vide ne prend aucune place.

## Variantes
Aucune.

## Options
| Option | Type | Défaut | Description |
|---|---|---|---|
| `plan` | `ReactNode` | aucun | `PlanTracker`. |
| `queue` | `ReactNode` | aucun | `MessageQueue`. |
| `question` | `ReactNode` | aucun | `ChoicePrompt`. |
| `children` | `ReactNode` | aucun | `ChatComposer`. Sans lui, la dernière pièce ferme le cadre. |

## Exclus
- Pas d'autre pièce, pas d'autre ordre.
- Pas de `className` ni de `style`.

## États
| État | Rendu |
|---|---|
| Rien de posé | La saisie seule. |
| Une pièce arrive | Elle s'ouvre en 300 ms au plus ; le relevé suit s'il est en bas. |
| Plan ouvert | Il passe par-dessus le relevé ; rien d'autre ne bouge. |

## Comportement
| Règle | Niveau de réglage | Test (story) |
|---|---|---|
| Sans pièce, aucun espace au-dessus de la saisie | verrouillé | `SaisieSeule` |
| Plan, file, question, saisie : dans cet ordre, sans écart | verrouillé | `TroisPieces` |
| Le plan ouvert ne déplace ni la file ni la saisie | verrouillé | `PlanOuvert` |
| Une pièce qui arrive ou part ne remonte pas la saisie : le champ garde le focus (D-627) | verrouillé | `FocusGarde` |

## Contenu
Sans texte propre.

## Densité
Celle des composants reçus.

## Clavier
Tab suit l'ordre de lecture : plan, file, question, saisie.

## Accessibilité
Sans rôle propre : chaque pièce a le sien.

## Taille d'écran
Toute la largeur du conteneur.

## Erreurs
Sans objet.

## Placement
Pied de `ChatPage` (`plan`, `queue`, `question`, `composer`). Seul, sous un `ChatTranscript`, dans un panneau construit par l'app.

## Composition
Reçoit `PlanTracker`, `MessageQueue`, `ChoicePrompt`, `ChatComposer`.

## Décisions
D-742, D-744, D-745

## Questions ouvertes
Aucune.
