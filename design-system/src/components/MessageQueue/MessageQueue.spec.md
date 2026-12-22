# MessageQueue
Statut : validé (2026-12-22) — Version : une seule forme depuis 8.0.0
Validation : validé par l'utilisateur le 2026-12-22 (maquette) — dépôt Alfred, output/socle-nouveau/ (`6-conversation.png`)

## Rôle
Messages écrits pendant une réponse, qui partiront à leur tour. Posés sur la saisie, sous le plan (D-744).
Ne pas l'utiliser pour :
- une liste de tâches ou de fichiers : prendre `List` ou `FileList` ;
- les messages envoyés : prendre `ChatTranscript`.

## Anatomie
Une ligne de 36 px par message, fond `--soft` : horloge de 16 px en `--fg-3`, texte sur une ligne en `--fg-2`, puis trois boutons de 28 px toujours visibles : « Envoyer maintenant », « Modifier », « Retirer ». 180 px au plus ; elle défile.

## Variantes
Aucune (retire `variant`).

## Options
| Option | Type | Défaut | Description |
|---|---|---|---|
| `items` | `QueuedMessage[]` | — (obligatoire) | `{ id, text, references?, isEditable? }`. Vide : rien n'est rendu. |
| `onReorder` | `(ids) => void \| Promise<void>` | aucun | Nouvel ordre. Sans lui, les lignes ne se tirent pas. Une promesse rejetée remet l'ordre d'avant. |
| `onEdit` | `(id) => void` | aucun | « Modifier » : l'app remet le message dans la saisie. |
| `onChangeText` | `(id, text) => void` | aucun | « Modifier » sur place. Prime sur `onEdit`. |
| `onRemove` | `(id) => void` | aucun | « Retirer ». |
| `onSendNow` | `(id) => void` | aucun | « Envoyer maintenant ». |
| `isDisabled` | `boolean` | `false` | Actions inactives. |

## Exclus
- Pas de liste repliée ni de « +2 » : chaque message en attente se voit.
- Pas de poignée : la ligne entière se tire.
- Pas de `className` ni de `style`.

## États
| État | Rendu |
|---|---|
| Survol | Texte en `--fg`. |
| Ligne tirée | À 40 % ; une copie suit le pointeur. |
| Modification | Un champ sans bord à la place du texte. |
| Un message arrive | Sa ligne s'ouvre en 240 ms ; la liste défile jusqu'à elle. |

## Comportement
| Règle | Niveau de réglage | Test (story) |
|---|---|---|
| Une ligne de 36 px par message, boutons toujours visibles | verrouillé | `Anatomie` |
| Chaque action rend l'identifiant du message | réglable par l'app | `Actions` |
| La ligne se tire après 4 px ; `onReorder` au relâchement | réglable par l'app (`onReorder`) | `GlisserDeposer` |
| Alt + flèches déplacent la ligne, le focus suit, le déplacement est annoncé | verrouillé | `ReordonnerAuClavier` |
| Ordre refusé : l'ordre d'avant revient | verrouillé | `ReordonnementRefuse` |
| Modification sur place : Entrée garde, Échap annule | réglable par l'app (`onChangeText`) | `ModifierSurPlace` |
| Un seul message ne se tire pas | verrouillé | `UnSeulMessage` |
| Désactivée : actions inactives | réglable par l'app | `Desactivee` |

## Contenu
Le texte du message ; « Texte collé » pour un collage seul.

## Densité
Identique dans les deux densités.

## Clavier
| Touche | Effet |
|---|---|
| Tab | La ligne, puis ses boutons. |
| Alt + flèches | Déplacent le message. |
| Entrée (ligne) | Modifie. Dans le champ : garde ; Maj+Entrée va à la ligne ; Échap annule. |

## Accessibilité
- `section` nommée « 3 messages en file » ; liste ordonnée ; chaque ligne nommée par son texte.
- Boutons nommés avec le rang : « Retirer le message 2 ».
- Déplacement annoncé dans un `status`.

## Taille d'écran
Le texte se coupe ; les boutons restent.

## Erreurs
Refus de réordonner : l'ordre d'avant revient ; l'app dit pourquoi.

## Placement
`queue` de `ChatPage` ou de `ChatDock`. Un message en attente n'est pas dans le relevé : il y entre quand il part.

## Composition
`Tooltip`, `MentionText`.

## Décisions
D-373, D-744. Remplacées : D-442 (file dans le relevé), D-443 (pile), D-650.

## Questions ouvertes
Aucune.
