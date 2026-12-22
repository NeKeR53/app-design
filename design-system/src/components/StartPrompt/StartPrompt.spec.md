# StartPrompt
Statut : validé (2026-12-22) — Version : depuis 8.0.0
Validation : validé par l'utilisateur le 2026-12-22 (maquette) (D-814).

## Rôle
Ouvre une création par une question et quelques réponses toutes prêtes : un nouvel agent, un nouveau projet.
Ne pas l'utiliser pour :
- une question au milieu d'une conversation : prendre `ChoicePrompt` ;
- un écran vide : prendre `EmptyState` ;
- une création dont les champs sont connus : prendre `FormPage`.

## Anatomie
1. Question, `h2`, `--fs-xl`, centrée.
2. Réponses : boutons de 34 px, contour `--line-strong`, icône de 17 px en accent, 8 px d'écart.

## Variantes
Aucune.

## Options
| Option | Type | Défaut | Description |
|---|---|---|---|
| `title` | `string` | — (obligatoire) | La question : « Que doit-il faire ? » |
| `suggestions` | `{ id, label, icon? }[]` | — (obligatoire) | Trois à six réponses. |
| `onSelect` | `(suggestion) => void` | — (obligatoire) | L'app envoie la réponse comme un message. |
| `isDisabled` | `boolean` | `false` | Pendant l'envoi. |

## Exclus
- Pas de champ de saisie : celui de la page est dessous.
- Pas de phrase sous la question.

## États
| État | Rendu |
|---|---|
| Survol | Fond `--soft`. |
| Pression | Le bouton rétrécit à 97 %. |
| Désactivé | 40 %. |

## Comportement
| Règle | Niveau de réglage | Test (story) |
|---|---|---|
| Un clic ou Entrée donne la réponse | verrouillé | `ParDefaut` |
| Désactivé : rien ne part | réglable par l'app (`isDisabled`) | `Desactive` |

## Contenu
La réponse est écrite comme l'utilisateur la dirait : « Suivre mes factures ». Pas de point.

## Densité
Identique.

## Clavier
Tab va d'une réponse à l'autre ; Entrée ou Espace la donne.

## Accessibilité
Section nommée par la question ; les réponses sont une liste.

## Taille d'écran
Les réponses passent à la ligne.

## Erreurs
Aucune. La section qui contient le composant montre l'attente et l'échec.

## Niveau de réglage
L'app donne les données et les textes. Le dessin est fixe.

## Placement
Dans le fil vide d'une `ChatPage`, au-dessus de la saisie. Voir la recette « Création par la conversation ».

## Composition
Icônes données par l'app.

## Décisions
D-814

## Questions ouvertes
Aucune.
