# MessageQueue
Statut : validé (2026-11-23 ; variante `stack` le 2026-12-01) — Version : prochaine version mineure (non publiée)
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

### Variante `stack` (D-443)
Au-dessus du cadre de `ChatComposer`, décollée de 8 px (`queuePlacement="above"`) :
1. **Pile repliée** : la prochaine carte (32 px, rayon `--radius-md`, `--surface-raised`, filet `--line`, `--shadow-sm`), horloge de 12 px en `--fg-3`, aperçu sur une ligne, « +N » en `--fs-xs` `--fg-3` ; derrière, une tranche par message de plus (deux au plus), décalées de 4 et 8 px vers le haut.
2. **Pile dépliée** (survol ou focus) : par-dessus le relevé, ancrée en bas ; « 3 messages en file » en `--fs-xs` `--fg-3`, puis une carte par message, 4 px entre elles.
3. **Carte** : aperçu sur une ligne ; au survol ou au focus de la carte, « Envoyer maintenant » (flèche ↑ de 14 px) et « Retirer » (× de 14 px), boutons de 22 px en `--fg-3`, sans fond au repos.
4. **Modification sur place** : le texte devient un champ sans bord, la carte prend un filet `--accent`.

## Variantes
| Variante | Usage |
|---|---|
| `list` (défaut) | En tête du cadre de `ChatComposer`, lignes de 24 px avec poignée (D-373). |
| `stack` | Pile repliée au-dessus du cadre, dépliée au survol ; cartes glissées entières, modification sur place (D-443). |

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
| `stack` repliée | Prochaine carte, « +N », tranches ; la liste reste dans le DOM, transparente, pour le clavier et le lecteur d'écran. |
| `stack` dépliée | Cartes par-dessus le relevé ; survol d'une carte : filet `--line-strong`, ↑ et × visibles. |
| `stack` carte glissée | Carte à 40 % ; une copie suit le pointeur. La pile reste dépliée. |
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
| `stack` : repliée au repos, prochaine carte et « +N » ; liste lue par le lecteur d'écran (D-443) | verrouillé | `PileRepliee`, `PileUnSeulMessage` |
| `stack` : dépliée au survol ou au focus ; repliée 150 ms après la sortie, jamais pendant un glisser, une modification ou avec le focus clavier dedans ; un focus venu d'un clic ne la retient pas (D-443) | verrouillé | `DepliageAuSurvol`, `PileGlisser`, `PileAuClavier` |
| `stack` : la carte entière se glisse après 4 px ; `onReorder` au relâchement ; un glisser n'ouvre pas la modification (D-443) | verrouillé | `PileGlisser` |
| `stack` : clic sur le texte ou Entrée, modification sur place ; Entrée garde, Échap annule ; message non modifiable : rien (D-443) | verrouillé | `ModifierSurPlace`, `PileAuClavier` |
| `stack` : ↑ envoie, × retire, boutons de 22 px sans fond ni pastille (D-443) | verrouillé | `EnvoyerEtRetirer` |
| `stack` : Alt + flèches haut et bas sur la carte la déplacent, le focus suit, déplacement annoncé (D-373, D-443) | verrouillé | `PileAuClavier` |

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
| Tab (`stack`) | Carte, puis ↑, puis ×, carte après carte. Le focus déplie la pile. |
| Alt + flèches haut et bas (carte, `stack`) | Déplacent le message. |
| Entrée (carte, `stack`) | Modifier sur place ; dans le champ, Entrée garde, Maj+Entrée va à la ligne, Échap annule. |

## Accessibilité
- `section` nommée « 3 messages en file », décrite par « En file : part à la fin de l'étape en cours » ; liste ordonnée.
- Poignée : « Déplacer le message 1 », décrite par « Flèches haut et bas pour réordonner ».
- Actions nommées avec le rang : « Retirer le message 2 ».
- Déplacement annoncé dans un `status`.
- `stack` : la pile repliée est décorative (`aria-hidden`) ; chaque carte est nommée par son texte et décrite par « Glisser ou Alt + flèches haut et bas pour déplacer, Entrée pour modifier » ; le champ de modification est nommé « Modifier le message 2 ».

## Taille d'écran
L'aperçu se coupe ; les actions gardent leur place.

## Erreurs
Refus de réordonner : l'ordre d'avant revient ; l'app dit pourquoi (notification).

## Placement
Slot `queue` de `ChatComposer` : en tête du cadre pour `list` ; avec `queuePlacement="above"` pour `stack`, 8 px au-dessus du cadre. Avec `stack`, un message en file ne se montre pas dans le relevé : il y entre quand il part, en pointillés (`ChatMessage` `delivery="sending"`, D-443). `delivery="queued"` reste pour `list` (D-442), déconseillé.

## Composition
`Tooltip`, `Button` de React Aria, `MentionText`. Icônes internes `GripVertical`, `Clock`, `Pencil`, `X`, `ExternalArrow`, `ArrowUp`.

## Décisions
D-001, D-373, D-442, D-443.

## Questions ouvertes
Aucune.
