# ChoicePrompt
Statut : validé (2026-12-22) — Version : posé sur la saisie, sur une ligne si le choix est court, depuis 8.0.0
Validation : validé par l'utilisateur le 2026-12-22 (maquette) — dépôt Alfred, output/socle-nouveau/ (`6-conversation.png`) ; docs/validation/components/Chat-v1.html (Q11 A) ; docs/validation/components/AgentOrchestration-v1.html (Q5 A, D-448)

## Rôle
Posé sur la saisie quand l'agent attend une réponse : une question ou une autorisation (D-377). Un ou deux choix courts tiennent sur une ligne (D-745).
Ne pas l'utiliser pour :
- une confirmation hors conversation : prendre `useConfirm` ou `Modal` ;
- un choix qui demande ensuite « Valider » : prendre `RadioButtonGroup`.

## Anatomie
**Sur une ligne** (D-745), si la question tient en 80 caractères, sans détail, avec un ou deux choix de 20 caractères au plus, sans description : la marque, la question, « Autre réponse… », puis un `Button` par choix ; le choix conseillé (`isPrimary`) est plein. La ligne passe à la suivante si la place manque.
**Entière**, sinon :
1. Marque de 16 px en `--accent`, coins de 4 px (« ? » ou « ! », dessinés et centrés, D-726), nommée « Question de l'agent » ou « Autorisation demandée » ; pas de titre écrit.
2. Question (obligatoire), à côté de la marque : `--fs-md`, `--fw-medium`, interligne 1,5.
3. Détail (facultatif) : bloc en chasse fixe, `--surface-side`.
   - Détail repliable (`details`, facultatif, D-448) : bouton « Mission proposée » `--fs-sm` en `--fg-2`, chevron de 12 px, replié par défaut ; déplié, un bloc `--surface-side`, rayon `--radius-md`, marges 8 × 12 px, texte `--fs-md` (contenu riche : Markdown, liste), 40 % de la hauteur au plus, qui défile.
4. Options : lignes de 32 px au moins, rayon `--radius-md`, numéro dans une case de 20 px, survol `--hover`.
5. « Autre réponse… » (question) : ligne en `--fg-2`, qui devient un champ avec « Annuler » et « Envoyer ».
Dans un `ChatDock`, sans cadre propre : le fond et le contour sont ceux de la pièce. Seul : fond `--soft`, bord `--line-strong`, rayon `--radius-composer`.

## Variantes
| Type (`kind`) | Rendu |
|---|---|
| `question` (défaut) | « ? », « Autre réponse… » par défaut. |
| `permission` | « ! », pas de réponse libre par défaut. |

## Options
| Option | Type | Défaut | Description |
|---|---|---|---|
| `question` | `string` | — (obligatoire) | Question ou action à autoriser. |
| `kind` | `"question" \| "permission"` | `"question"` | Type de carte. |
| `detail` | `string` | aucun | Commande ou texte à autoriser. |
| `details` | `ChoicePromptDetails` (`label`, `content: ReactNode`, `defaultExpanded?`) | aucun | Détail repliable au contenu riche, sous la question : ce que l'agent propose de faire (D-448). |
| `options` | `ChoiceOption[]` | — (obligatoire) | `id`, `label`, `description`, `isPrimary` (choix conseillé, plein sur une ligne, D-745). |
| `allowOther` | `boolean` | `true` (question), `false` (autorisation) | « Autre réponse… ». |
| `onChoose` | `(answer) => void` | — (obligatoire) | `{ id }` pour une option, `{ text }` pour une réponse libre. |
| `isDisabled` | `boolean` | `false` | Réponse impossible pour l'instant. |

## Exclus
- Pas de choix multiple.
- Pas de touche globale : les chiffres restent au champ de saisie.
- Pas de `className` ni de `style`.

## États
| État | Rendu |
|---|---|
| Option survolée ou focus | Fond `--hover` ; anneau `--focus` au clavier. |
| Réponse libre ouverte | Champ à la place de « Autre réponse… ». |
| Inactive | Options et « Autre réponse… » à 40 %. |
| Détail replié / déplié | Chevron vers la droite / vers le bas ; bloc du contenu sous le bouton (D-448). |

## Comportement
| Règle | Niveau de réglage | Test (story) |
|---|---|---|
| Un clic, ou Entrée sur l'option active, répond `{ id }` | verrouillé | `Question` |
| Un ou deux choix courts, sans détail : la question et ses boutons sur une ligne (D-745) | verrouillé | `SurUneLigne` |
| Touches 1 à 9 : l'option de ce numéro, seulement si le focus est dans la carte (hors champ libre) | verrouillé | `Touches` |
| « Autre réponse… » ouvre un champ : Entrée envoie `{ text }`, Maj+Entrée va à la ligne, Échap referme et rend le focus | réglable par l'app (`allowOther`) | `AutreReponse` |
| Autorisation : détail en chasse fixe, pas de réponse libre | réglable par l'app (`kind`) | `Autorisation` |
| Inactive : ni clic ni touche ne répondent | réglable par l'app (`isDisabled`) | `Inactive` |
| Détail repliable : replié par défaut, Entrée ou Espace le déplient ; les touches 1 à 9 répondent toujours (D-448) | réglable par l'app (`details`) | `DetailRepliable` |

## Contenu
- Libellés d'option : l'action, à l'infinitif ou en groupe nominal court (« Autoriser une fois »).
- 9 options au plus avec un numéro ; au-delà, sans numéro.
- Libellé du détail repliable : un groupe nominal (« Mission proposée », « Plan proposé »). Proposer de lancer un agent : « Lancer l'agent », « Ignorer » (D-448).

## Densité
Lignes de 32 px au moins dans les deux densités.

## Clavier
Tab atteint le détail repliable, s'il existe, puis entre dans la liste (un arrêt) puis atteint « Autre réponse… ». Flèches, Début, Fin et la recherche par lettres dans la liste ; Entrée répond ; 1 à 9 répondent tant que le focus est dans la carte.

## Accessibilité
- Carte : `region` nommée par la question.
- Options : `ListBox` de React Aria sans sélection (`selectionMode="none"`, `onAction`). Une option répond tout de suite : un `radiogroup` impliquerait un bouton « Valider » de plus. La liste donne un seul arrêt de Tab, les flèches et la recherche par lettres.
- Chaque option porte `aria-keyshortcuts` (son numéro) ; le numéro visible est caché aux lecteurs d'écran.
- Détail repliable : bouton avec `aria-expanded` et `aria-controls` ; le contenu est une `region` nommée par le libellé (D-448).

## Taille d'écran
Pleine largeur de la colonne de 720 px.

## Erreurs
Sans objet : l'app garde la carte tant que la réponse n'est pas transmise.

## Placement
`question` de `ChatPage` ou de `ChatDock`, juste sur la saisie.

## Composition
`ListBox` et `Button` de React Aria, `Button` de Socle.

## Décisions
D-377, D-448, D-726, D-742, D-745

## Questions ouvertes
Aucune.
