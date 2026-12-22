# MessageQueue
Statut : validé (2026-11-23 ; variante `stack` le 2026-12-01, dans le style de `PlanTracker` le 2026-12-15) — Version : prochaine version mineure (non publiée)
Validation : docs/validation/components/Chat-v1.html (Q9 A) ; variante `stack` : docs/validation/components/MessageQueue-v2.html (2026-12-01)

## Rôle
Messages écrits pendant une réponse de l'agent, qui partiront à la fin de l'étape en cours. On les réordonne, on les modifie, on les retire, ou on en envoie un tout de suite.
Ne pas l'utiliser pour :
- une liste de tâches ou de fichiers : prendre `List` ou `FileList` ;
- l'historique des messages envoyés : prendre `ChatTranscript`.

## Anatomie
Dans le cadre de `ChatComposer`, en tête, séparée du texte par un filet `--line` :
1. **Ligne** de 24 px par message, rayon `--radius-md`, fond `--surface-side` au survol.
2. **Poignée** (20 px, grille de points de 12 px) : glisser ou flèches. Avec un seul message, une horloge de 12 px à la même largeur.
3. **Aperçu** sur une ligne, coupé d'une ellipse, texte `--fs-sm` en `--fg`, pastilles de références à leur place.
4. **Actions** de 24 px, icône de 14 px, en `--fg-2` : « Modifier », « Retirer », « Envoyer maintenant » (↗).

### Variante `stack` (D-443, D-650)
Au-dessus du cadre de `ChatComposer`, décollée de 8 px (`queuePlacement="above"`), dans le style de `PlanTracker` :
1. **Ligne repliée** : 32 px, bordure 1 px `--line`, rayon `--radius-md`, celui du champ de saisie (D-726), fond `--surface`, sans ombre, marges 12 px ; horloge de 14 px en `--fg-3`, prochain message en `--fs-md` `--fg` sur une ligne, « +N » en `--fs-sm` `--fg-3`, chevron vers le haut de 14 px en `--fg-3` (retourné quand la liste est dépliée).
2. **Liste dépliée** (survol ou focus) : posée sur la ligne, elle grandit vers le haut, par-dessus le relevé ; bordure 1 px `--line` sans trait en bas, coins hauts arrondis, sans ombre. La ligne garde sa place et perd ses coins hauts : les deux forment un seul cadre. Hauteur bornée à 40 % de la page de chat (360 px au plus) ; elle défile au-delà.
3. **Ligne d'un message** : 28 px, rang en `--fs-sm` `--fg-3`, aperçu en `--fs-md` sur une ligne, coupé d'une ellipse ; fond `--surface-side` au survol ; « Envoyer maintenant » (flèche ↑ de 14 px) et « Retirer » (× de 14 px), boutons de 22 px en `--fg-3`, sans fond au repos, visibles au survol ou au focus de la ligne.
4. **Modification sur place** : le texte devient un champ sans bord, la ligne prend un filet `--accent`.

## Variantes
| Variante | Usage |
|---|---|
| `list` (défaut) | En tête du cadre de `ChatComposer`, lignes de 24 px avec poignée (D-373). |
| `stack` | Une ligne au-dessus du cadre, comme `PlanTracker`, dépliée au survol ; une ligne par message, glissée entière, modification sur place (D-443, D-650). |

## Options
| Option | Type | Défaut | Description |
|---|---|---|---|
| `items` | `QueuedMessage[]` | — (obligatoire) | `{ id, text, references?, isEditable? }`. Vide : rien n'est rendu. |
| `onReorder` | `(ids: string[]) => void \| Promise<void>` | aucun | Nouvel ordre. Sans lui, pas de poignée. Une promesse rejetée remet l'ordre d'avant. |
| `onEdit` | `(id) => void` | aucun | « Modifier » : l'app remet le message dans la saisie. Inactif si `isEditable: false`. |
| `onRemove` | `(id) => void` | aucun | « Retirer ». |
| `onSendNow` | `(id) => void` | aucun | « Envoyer maintenant ». |
| `onChangeText` | `(id, text) => void` | aucun | `stack` : modification sur place (clic sur le texte, ou Entrée sur la carte). Texte rogné, non vide, différent. Sans lui, le clic appelle `onEdit`. |
| `variant` | `"list" \| "stack"` | `"list"` | Forme de la file (D-443). |
| `isDisabled` | `boolean` | `false` | Actions inactives, pas de poignée. |

## Exclus
- `list` : pas de file hors du cadre (Q9 option B écartée). `stack` : seulement hors du cadre (D-443).
- `stack` : pas de poignée, pas de « Modifier » en bouton, pas de pastille pleine (D-443).
- Pas de pièces jointes dans l'aperçu : l'app donne un texte (« Texte collé », « Pièces jointes seules »).
- Pas de `className` ni de `style`.

## États
| État | Rendu |
|---|---|
| Repos | Ligne transparente, aperçu en `--fg`, icônes en `--fg-2`. |
| Survol d'une ligne | Fond `--surface-side`. |
| Ligne glissée | Ligne à 40 % ; une copie suit le pointeur (`--surface-raised`, `--shadow-md`). |
| « Modifier » inactif | Opacité 40 %. |
| Désactivée | Pas de poignée ; actions à 40 %. |
| `stack` repliée | La ligne : prochain message, « +N », chevron ; la liste reste dans le DOM, transparente, pour le clavier et le lecteur d'écran. |
| `stack` dépliée | Liste posée sur la ligne, par-dessus le relevé ; survol d'une ligne : fond `--surface-side`, ↑ et × visibles. |
| `stack` ligne glissée | Ligne à 40 % ; une copie suit le pointeur. La pile reste dépliée. |
| `stack` modification | Champ sur plusieurs lignes, filet `--accent` ; la pile reste dépliée. |

## Comportement
| Règle | Niveau de réglage | Test (story) |
|---|---|---|
| Lignes de 24 px, aperçu sur une ligne avec ellipse, filet sous la file (D-373) | verrouillé | `Anatomie` |
| Actions : rappel avec l'identifiant du message | réglable | `Actions` |
| Flèches haut et bas sur la poignée : le message monte ou descend, le focus le suit, le déplacement est annoncé (« Message déplacé en position 2 sur 3 ») (D-373) | verrouillé | `ReordonnerAuClavier` |
| Glisser la poignée (après 4 px) : l'ordre suit le pointeur, `onReorder` au relâchement | verrouillé | `GlisserDeposer` |
| Refus de l'app (promesse rejetée) : l'ordre d'avant revient | verrouillé | `ReordonnementRefuse` |
| Un seul message : horloge à la place de la poignée | verrouillé | `UnSeulMessage` |
| Désactivée : pas de poignée, actions inactives | réglable | `Desactivee` |
| `stack` : repliée au repos, une ligne de 32 px, prochain message et « +N » ; liste lue par le lecteur d'écran (D-443, D-650) | verrouillé | `PileRepliee`, `PileUnSeulMessage` |
| `stack` : même hauteur, cadre, fond et texte que `PlanTracker` ; dépliée, la liste est posée sur la ligne, une ligne de 28 px par message, coupée d'une ellipse (D-650) | verrouillé | `CommePlanTracker` |
| `stack` : dépliée au survol ou au focus ; repliée 150 ms après la sortie, jamais pendant un glisser, une modification ou avec le focus clavier dedans ; un focus venu d'un clic ne la retient pas (D-443) | verrouillé | `DepliageAuSurvol`, `PileGlisser`, `PileAuClavier` |
| `stack` : la ligne entière se glisse après 4 px ; `onReorder` au relâchement ; un glisser n'ouvre pas la modification (D-443) | verrouillé | `PileGlisser` |
| `stack` : clic sur le texte ou Entrée, modification sur place ; Entrée garde, Échap annule ; message non modifiable : rien (D-443) | verrouillé | `ModifierSurPlace`, `PileAuClavier` |
| `stack` : ↑ envoie, × retire, boutons de 22 px sans fond ni pastille (D-443) | verrouillé | `EnvoyerEtRetirer` |
| `stack` : Alt + flèches haut et bas sur la ligne la déplacent, le focus suit, déplacement annoncé (D-373, D-443) | verrouillé | `PileAuClavier` |

## Contenu
- Aperçu : le texte du message ; « Texte collé » pour un collage seul.

## Densité
Lignes de 24 px dans les deux densités ; actions de 24 px (cible minimale).

## Clavier
| Touche | Effet |
|---|---|
| Tab | Poignée, puis « Modifier », « Retirer », « Envoyer maintenant », ligne après ligne. |
| Flèches haut et bas (poignée) | Déplacent le message. |
| Entrée, Espace | Activent l'action. |
| Tab (`stack`) | Ligne, puis ↑, puis ×, ligne après ligne. Le focus déplie la liste. |
| Alt + flèches haut et bas (ligne, `stack`) | Déplacent le message. |
| Entrée (ligne, `stack`) | Modifier sur place ; dans le champ, Entrée garde, Maj+Entrée va à la ligne, Échap annule. |

## Accessibilité
- `section` nommée « 3 messages en file », décrite par « En file : part à la fin de l'étape en cours » ; liste ordonnée.
- Poignée : « Déplacer le message 1 », décrite par « Flèches haut et bas pour réordonner ».
- Actions nommées avec le rang : « Retirer le message 2 ».
- Déplacement annoncé dans un `status`.
- `stack` : la ligne repliée est décorative (`aria-hidden`) ; chaque message est nommé par son texte et décrite par « Glisser ou Alt + flèches haut et bas pour déplacer, Entrée pour modifier » ; le champ de modification est nommé « Modifier le message 2 ».

## Taille d'écran
L'aperçu se coupe ; les actions gardent leur place.

## Erreurs
Refus de réordonner : l'ordre d'avant revient ; l'app dit pourquoi (notification).

## Placement
Slot `queue` de `ChatComposer` : en tête du cadre pour `list` ; avec `queuePlacement="above"` pour `stack`, 8 px au-dessus du cadre. Avec `stack`, un message en file ne se montre pas dans le relevé : il y entre quand il part, en pointillés (`ChatMessage` `delivery="sending"`, D-443). `delivery="queued"` reste pour `list` (D-442), déconseillé.

## Composition
`Tooltip`, `Button` de React Aria, `MentionText`. Icônes internes `GripVertical`, `Clock`, `Pencil`, `X`, `ExternalArrow`, `ArrowUp`.

## Décisions
D-001, D-373, D-442, D-443, D-650, D-726.

## Questions ouvertes
Aucune.
