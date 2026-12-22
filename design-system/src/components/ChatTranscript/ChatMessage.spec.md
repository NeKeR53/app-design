# ChatMessage
Statut : validé (2026-12-22) — Version : bulle bordée, espaces resserrés depuis 8.0.0
Validation : validé par l'utilisateur le 2026-12-22 (maquette) — dépôt Alfred, output/socle-nouveau/ (`6-conversation.png`) ; docs/validation/components/Chat-v1.html (Q8 A, actions près du texte ; Q11 A) ; docs/validation/components/ChatMessage-v2.html (états d'envoi, D-442) ; docs/validation/components/ChatMessage-v3.html (envoi sans roue, D-457)

## Rôle
Un message d'une conversation dans `ChatTranscript` : la bulle de l'utilisateur ou la réponse de l'assistant, avec ses pièces jointes et ses actions (D-375).
Ne pas l'utiliser pour :
- le travail de l'agent (outils, état) : prendre `ActivityGroup`, `WorkStatus`, `WorkSummary` ;
- une question de l'agent qui attend une réponse : prendre `ChoicePrompt`.

## Anatomie
1. Pièces jointes (facultatif) : au-dessus de la bulle, alignées comme elle, espacées de 8 px.
2. Corps (obligatoire, sauf un message de l'utilisateur fait seulement de pièces jointes : pas de bulle, D-615) :
   - utilisateur : bulle à droite, 80 % de la colonne au plus, fond `--bubble`, filet `--line`, rayon `--radius-md`, marges 7 × 12 px, texte `--fs-md`, retours à la ligne gardés ;
   - assistant : sans bulle, pleine largeur, texte `--fs-md`, interligne 1,6 (l'app passe `Markdown`).
3. Sources (facultatif, assistant seulement) : `SourceList`, 8 px sous le texte (D-411).
4. Rangée d'actions (facultatif) : `actions` (un `MessageActions`) puis `meta` en `--fg-3`, `--fs-sm`.
   - utilisateur : 4 px sous la bulle, à 6 px du bord droit ; un pont de 4 px garde le survol ;
   - assistant : dans la marge basse de 28 px, 4 px sous le texte, à 6 px du bord gauche.

## Variantes
| Rôle | Rendu |
|---|---|
| `user` | Bulle à droite ; marges 8 px au-dessus, 28 px dessous (la place des actions). |
| `assistant` | Texte pleine largeur ; marges internes 6 px au-dessus, 28 px dessous (la place des actions). |

## Options
| Option | Type | Défaut | Description |
|---|---|---|---|
| `role` | `"user" \| "assistant"` | — (obligatoire) | Auteur du message. |
| `children` | `ReactNode` | aucun | Texte, ou `Markdown` pour une réponse. Vide (`null`, `""`) avec `attachments` : message de l'utilisateur sans bulle, les pièces forment le message (D-615). |
| `attachments` | `ReactNode` | aucun | Pièces jointes (`AttachmentChip`, `ImageGallery`). Pas encore remises : contour en pointillés (D-615). |
| `sources` | `ReactNode` | aucun | Sources citées par la réponse (`SourceList`), 8 px sous le texte ; masquées pendant la modification. Réponse de l'assistant seulement (D-411). |
| `actions` | `ReactNode` | aucun | Un `MessageActions`. |
| `meta` | `ReactNode` | aucun | Heure, état d'envoi (« Envoyé · 14:02 »). |
| `author` | `string` | « Vous » / « Assistant » (i18n) | Nom de l'`article`, lu par le lecteur d'écran. |
| `delivery` | `"sending" \| "queued" \| "failed"` | aucun | Message de l'utilisateur pas encore remis : rangée d'actions toujours affichée, état dit par la bulle et `meta`, icône avant `meta` pour `queued` et `failed` (D-442, D-457). Sans effet sur une réponse. |

## Exclus
- Pas d'avatar ni de nom visible (D-375).
- Pas de bulle pour l'assistant, pas de couleur d'accent pour l'utilisateur.
- Pas de `className` ni de `style`.

## États
| État | Rendu |
|---|---|
| Repos | Rangée d'actions cachée (opacité 0, sans pointeur). |
| Survol du message ou focus dedans | Rangée visible, fondu de `--dur-fast` (120 ms), courbe `--ease` ; immédiat en mouvement réduit (D-461). |
| Écran tactile (`pointer: coarse`) | Rangée toujours visible. |
| Modification | Champ à la place du corps, avec « Annuler » et « Envoyer » ; rangée cachée. |
| Envoyé, pas encore pris (`delivery="sending"`) | Bulle sans fond, contour 1 px en pointillés `--line-strong`, texte `--fg`, même taille (D-443) ; rangée toujours affichée ; pas d'icône avant `meta` : `meta` dit l'envoi (« Envoi en cours »), et `WorkStatus` reste le seul indicateur qui tourne dans la conversation (D-457) ; `aria-busy` sur l'`article`. Redevient une bulle normale quand l'agent le lit. |
| En file (`delivery="queued"`, déconseillé, D-443) | Bulle sans fond, contour 1 px en pointillés `--line-strong`, texte `--fg-2`, même taille ; rangée toujours affichée ; horloge de 12 px avant `meta`. |
| Pièces jointes d'un message pas encore remis (`sending`, `queued`) | Contour 1 px en pointillés `--line-strong`, étiquette sans fond ; sans texte, pas de bulle : seules les pièces changent d'état (D-615). |
| Non envoyé (`delivery="failed"`) | Rangée toujours affichée ; alerte de 12 px avant `meta`, l'une et l'autre en `--danger`. |

## Comportement
| Règle | Niveau de réglage | Test (story) |
|---|---|---|
| Bulle de l'utilisateur à droite, 80 % au plus, `--bubble`, rayon 6 px | verrouillé | `Utilisateur` |
| Actions de l'utilisateur 4 px sous la bulle, à droite ; pièces jointes au-dessus | verrouillé | `Utilisateur` |
| Actions de l'assistant dans sa marge basse, à gauche, 4 px sous le texte | verrouillé | `Assistant` |
| Actions visibles au survol et dès que le focus entre dans le message | verrouillé | `ActionsAuFocus` |
| « Modifier » remplace le corps par un champ (voir `MessageActions`) | réglable par l'app (`onEdit`) | `Modifier` |
| Sources sous le texte de la réponse, 8 px d'écart (D-411) | réglable par l'app (`sources`) | `AvecSources` |
| Un message pas encore remis garde sa rangée affichée, sans survol, et dit son état par une icône avant `meta` (D-442) | réglable par l'app (`delivery`) | `EtatsDEnvoi` |
| Un message qui part ne fait pas tourner de roue : un seul signe de travail dans le relevé, les neuf carrés (D-457) | verrouillé | `EtatsDEnvoi`, `ChatTranscript` › `EnvoiSansRoue` |
| Sans texte, pas de bulle : les pièces jointes forment le message, et passent seules des pointillés au plein (D-615) | verrouillé | `PiecesSeules` |
| Un message en file se modifie, part tout de suite ou se retire depuis sa rangée (D-442) | réglable par l'app (`onEdit`, `onSendNow`, `onRemove` de `MessageActions`) | `MessageEnFile` |

## Contenu
- `meta` : heure courte et état d'envoi, séparés par « · » ; pas de phrase.
- États d'envoi : « Envoi en cours · 14:03 », « Non envoyé · 14:04 ». Un message reçu par l'agent mais pas encore pris (glissé dans une réponse en cours, pris à la prochaine étape) dit « Reçu · pris à la prochaine étape » et garde `delivery="sending"` : il n'est pas encore arrivé au modèle.

## Densité
Mesures identiques dans les deux densités ; les tailles de texte suivent `--fs-*`.

## Clavier
Tab entre dans la barre d'actions du message (un seul arrêt) ; voir `MessageActions`.

## Accessibilité
- Chaque message est un `article` nommé par son auteur.
- La rangée cachée reste dans l'ordre du focus : le focus la rend visible (2.4.7, 2.4.11).

## Taille d'écran
Sur écran tactile, actions toujours visibles. La bulle garde 80 % au plus.

## Erreurs
L'état « Non envoyé » passe par `delivery="failed"` et `meta` ; la cause et « Réessayer » vont dans un `Alert` sous le message, dans le relevé.

## Placement
Dans `ChatTranscript` seulement. Un message en attente est dans `MessageQueue`, pas dans le relevé : il y entre quand il part, en pointillés (D-443, D-744).

## Composition
Contient `Button` (modification) et les icônes internes `Clock` et `CircleAlert` (états d'envoi). Reçoit `MessageActions`, `Markdown`, `AttachmentChip`, `SourceList`.

## Couleur teintée
Avec `SocleProvider color="tinted"` : bulle de l'utilisateur en accent à 12 % (D-469). Sans elle, rendu inchangé.

## Décisions
D-375, D-411, D-442, D-443, D-457, D-461, D-749

## Questions ouvertes
Aucune.
