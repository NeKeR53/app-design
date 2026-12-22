# FloatingPill, FloatingAnswer, FloatingAgents, FloatingDock, FloatingTasks, FloatingCard et FloatingWindow
Statut : validé (2026-12-19) — Version : depuis 3.13.0 ; activités depuis 3.14.0 ; conversation à la voix depuis 3.17.0 ; texte préparé de la carte depuis 3.18.0 ; activités sans dépli depuis 5.0.0 ; deux étages depuis 7.0.0 ; largeur fixe, avatars et tâches depuis 7.1.0 ; réponse longue depuis 7.2.0 ; cotes de la maquette et fenêtre depuis 7.4.0 ; pastille fine et `FloatingAnswer` depuis 7.6.0 ; agent en échec depuis 7.7.0 ; logo et couleur d'un agent depuis 7.12.0 ; voix coupée depuis 7.13.0 ; destinataire d'une demande depuis 7.14.0 ; même avatar pour l'assistant et ses agents depuis 7.14.4
Stabilité : expérimental (D-708)
Validation : docs/validation/components/FloatingPill-v1.html, FloatingPill-v2.html pour les activités, FloatingPill-v3.html pour la conversation à la voix, FloatingPill-v4.html pour le texte préparé, FloatingPill-v5.html pour la ligne large (remplacée), FloatingPill-v6.html pour les deux étages, FloatingPill-v7.html pour la largeur fixe, les avatars et les tâches (option A choisie par l'utilisateur), FloatingPill-v7-maquette.html pour la maquette exacte, remplacée ; FloatingPill-v9-fine.html fait foi (D-716), FloatingPill-v10-echec.html pour l'agent en échec (D-717), maquette de la personnalisation d'un agent validée par l'utilisateur le 2026-12-22 (D-722), FloatingPill-v11-voix-coupee.html pour la voix coupée (D-723), FloatingPill-v12-destinataire.html pour le destinataire d'une demande (D-724) (par délégation de l'utilisateur, 2026-12-19 et 2026-12-20)

## Rôle
Un assistant parle à l'utilisateur **hors de la fenêtre de l'app** : une pastille posée au bas de l'écran, dans une fenêtre transparente sans bordure, toujours au premier plan (D-684). `FloatingPill` est la capsule d'une ligne : écoute, saisie, réflexion, parole, fait, demande. Pendant une conversation à la voix qui dure, l'écoute, la réflexion et la parole portent leurs actions (« Terminer ») (D-694). `FloatingCard` est la carte de question qui sort de la pastille et grandit vers le haut (D-685) ; elle peut porter un texte préparé sous la question, une réponse à dire par exemple (D-695). L'état `activity` montre une activité en arrière-plan sur deux lignes courtes, avec ses actions (D-690, D-707). `FloatingAgents` est l'étage du haut : un avatar par agent, avec un anneau qui tourne quand il travaille (D-709). Quand l'utilisateur parle à l'assistant, l'activité de l'assistant y monte : rien n'est jamais masqué (D-707). `FloatingTasks` montre les tâches en cours d'un agent, au clic sur son avatar (D-709).
Ne pas l'utiliser pour :
- une question dans une conversation ouverte : `ChoicePrompt` (D-377) ;
- une notification dans l'app : `Toast` ; une confirmation dans l'app : `useConfirm` ou `Modal` ;
- un aperçu de contenu avant d'agir : le gabarit `PreviewOverlay`, qui pose la pastille sous une feuille (D-687).

## Anatomie
Surface commune (D-683) : fond `--float-bg` et bord `--float-line` teintés de l'accent (D-714), sans halo ni ombre (D-716), main au survol (`grab`) : l'app déplace la fenêtre ; entrée par fondu et montée de 8 px (`--dur-base`). **Sombre dans les deux modes** : la surface pose une portée sombre (`data-socle-scheme="dark"`) ; Button, Badge, Avatar, IconButton y prennent leurs couleurs du mode sombre, avec l'accent de l'app.

Largeurs (D-716) : la barre est aussi large que son contenu, de `--float-bar-w` (280 px) à `--float-w` (560 px). Une réponse courte de même. La dictée, les tâches et la carte prennent `--float-w`, ou la `width` de `FloatingWindow` sur un petit écran.

`FloatingWindow` (D-713) : le contenu de la fenêtre. La barre où l'on parle est au bord fixe et ne bouge pas ; réponse, tâches et agents s'empilent à côté, écart 8 px, marges 16 px. `grows="up"` : la barre en bas. `grows="down"` : la barre en haut, ordre inversé. `align` : `start` ou `end` près d'un bord de l'écran, pour que la barre garde sa place (D-716). Rien ne défile.

`FloatingPill` : 40 px de haut sur une ligne, marges 7 × 8 px, écart 10 px, rayon `--radius-float` (20 px). Un texte va à la ligne ; les boutons restent à sa droite.
1. Avatar de 28 px (`--float-face-w`, icône de 14 px, D-727) à l'accent, `--float-face`, à 6 px des trois bords de la barre (obligatoire) : image, icône ou initiales du nom (D-713).
2. Contenu de l'état (voir Variantes).
3. Activité en arrière-plan (`background`, facultative, D-714) : après un trait, sur une ligne : le signe, le libellé, où il en est et « Arrêter ». Pendant un échange, sans le libellé.
4. Compteur « +n » (facultatif) : dernier de la ligne, `--fs-xs`, fond `--field` ; jamais posé sur le bord (D-704).
5. Voix coupée (`muted`, facultatif, D-723) : haut-parleur barré dans un bouton rond de 24 px, fond `--float-btn`, `--fg-2`, au bout de la ligne. Son nom accessible est la raison. Au survol, au focus ou au clic, la raison s'affiche dans une bulle au-dessus de la barre (dessous si la fenêtre grandit vers le bas), sur son bord de fin : surface de la pastille (`--float-bg`, `--float-line`), `--float-fs-2`, rayon 8 px, dans le flux pour qu'une fenêtre ajustée au contenu la garde. La bulle prend au plus la largeur de la barre, qui ne bouge pas ; au-delà, le texte va à la ligne. Un clic l'épingle, un second la ferme.

`FloatingAnswer` (D-716) : 40 px de haut sur une ligne, rayon 16 px, sans avatar : la barre dit déjà qui parle. Message, coche si c'est fait, compteur, « Annuler », actions à icône. `isLive` : les mots de l'utilisateur, cinq lignes au plus, la fin reste visible. Destinataire (`target`, facultatif, D-724) : « → *nom* » à droite du texte, sur sa première ligne, flèche de 12 px, `--fs-sm` `--fg-2` ; il ne se clique pas ; il change de nom quand la demande change de main. Nom long : coupé à 40 % de la largeur, entier en info-bulle. Annoncé « Confié à *nom* ».

`FloatingAgents` (D-707, D-709, D-714) : au-dessus de la barre, sans barre ni fond : les avatars de 28 px, comme celui de l'assistant (`--float-face-w`, `--float-face-agent`, contour), écart 10 px. Dans un `FloatingDock`, le premier commence au bord gauche de l'avatar de l'assistant ; seuls, ils sont au centre (D-721, D-725). La rangée passe à la ligne et ne défile jamais. Agent au travail : anneau de 2 px `--float-ring` sur sa piste `--float-ring-track`, qui tourne en 1,1 s. Agent en échec : anneau rouge fixe (`--danger`), jamais sur l'assistant (D-717). Agent libre : désaturé. Agent choisi : avatar inversé (D-710). Agent personnalisé (D-722) : un logo de marque (`logo`) de 14 px dans ses couleurs sur un disque clair ; ou une couleur (`hue`) : l'icône en blanc sur la teinte pleine, celle du mode clair ; sans elle, la couleur de la pastille (D-714). Le nom est l'info-bulle et le nom accessible.

`FloatingDock` (D-721) : la barre et ses agents. Largeur de la barre ; les avatars au-dessus, à 6 px d'elle (en dessous si `grows="down"`) : autant que du bord de la barre au disque de l'assistant ; l'anneau garde 2 px (D-727). Le bord gauche du premier disque est celui du disque de l'assistant : `--float-line-w` + `--float-pad` après le bord de la barre (D-725). Même diamètre : bords gauche et droit, donc centres, alignés (D-727). L'anneau de travail déborde du disque et ne compte pas : rien ne bouge quand un agent travaille. La rangée tient dans la largeur de la barre au repos (`--float-bar-w`), sept avatars par ligne : un avatar garde sa place quand la barre s'allonge ; elle passe à la ligne sans élargir la barre : la barre ne bouge pas quand un agent arrive.

`FloatingTasks` (D-709) : marges 8 × 12 px, rayon 16 px. En-tête : nom en `--fw-semibold` et « Ouvrir », bouton rond. Une ligne par tâche, trait `--float-line-2` entre deux : état (« En cours », « En attente ») dans une colonne de 62 px, titre, puis précision en `--float-fs-2` `--fg-2` ; actions en boutons ronds, au survol et au focus de la ligne (D-713). Au-delà de 260 px, la liste défile.

`FloatingCard` : marges 8 × 12 px, écart 8 px, rayon 16 px.
1. En-tête (obligatoire) : avatar 24 px (il dit qui parle ; `hasFace={false}` le retire, D-716), contexte en `--fs-sm` `--fg-2`, question dessous, compteur « +n », actions à icône et « Fermer » à droite, en boutons ronds (D-707, D-713).
2. Question (obligatoire) : `--fs-md`, `--fw-semibold`, interligne 1,4.
   Texte préparé (`body`, facultatif, D-695) : sans fond ni cadre, aligné sous la question (D-713) ; étiquette facultative en `--fs-sm` `--fg-2` (« Réponse préparée ») ; texte `--fs-md`, interligne 1,4, va à la ligne.
   Réponse longue (`content`, facultatif, D-711) : même place, contenu mis en forme (`Markdown`) ; 320 px de haut au plus, puis il défile (souris, clavier) ; le texte se sélectionne. À la place de `body`.
3. Éléments numérotés (`items`) : rangées `--surface-raised`, rayon `--radius-lg`, marges 8 × 10 px ; numéro dans une case de 20 px `--field`, centré sur la hauteur ; titre `--fw-semibold`, détail `--fs-sm` `--fg-2` ; étiquette d'état à droite (`Badge`). Élément choisi : bord et liseré `--accent`.
   — ou choix courts (`choices`) : grille de deux colonnes (trois pour trois choix), cases `--surface-raised`, rayon 10 px, libellé centré, sous-libellé `--fs-xs` `--fg-2`.
4. Actions (facultatives) : boutons `sm`, le principal en `primary` (monochrome inversé, D-102), alignés à droite sous le contenu ; indice `voiceHint` à gauche, en `--fg-2`, avec trois barres figées.

## Variantes
| État (`state.kind`) | Contenu |
|---|---|
| `idle` | L'assistant attend : neuf points en `--fg-3`, au milieu ; la phrase est leur nom accessible et leur info-bulle (D-716). Jamais le travail des agents (D-713). |
| `listening` | Flux de la voix (9 barres, D-689), seul au milieu si l'app montre les mots dans `FloatingAnswer` ; sinon transcription en direct qui va à la ligne (cinq lignes au plus ; au-delà, la fin reste visible et le début s'efface), raccourci maintenu dans une case `kbd`, actions facultatives (D-694). Sans transcription : `placeholder` en `--fg-2`. |
| `typing` | Champ sans cadre qui prend le focus ; Entrée envoie. |
| `thinking` | Anneau autour de l'avatar et libellé en `--fg-2` (« Réflexion en cours… » par défaut). Jamais de roue à part (D-713). |
| `speaking` | Flux de la voix de l'assistant (9 barres à l'`--accent`, D-694), ce qu'il dit (va à la ligne, jamais coupé), actions. |
| `done` | Message, coche `--success`, « Annuler · 5 s » tant que le délai court (D-688). |
| `ask` | Message, boutons d'action (3 au plus), indice en `--fg-2`. |
| `activity` | Signe du genre ; libellé en `--fw-semibold` ; dessous, précision, avancement et durée en `--fs-sm` `--fg-2` (« 12 sur 40 · 30 % · Depuis 5 min ») ; actions à droite (2 au plus), en boutons ronds de 24 px si elles ont une icône. |

Signe d'une activité (`FloatingActivityKind`, D-690) :
| Genre | Signe |
|---|---|
| `listening` | Flux du son (9 barres, D-689) : suit `levels`, ondule sans eux. |
| `reading` | Livre (`BookOpen`) qui bat. |
| `writing` | Crayon (`Pencil`) qui bat. |
| `searching` | Loupe (`Search`) qui bat. |
| `waiting` | Horloge (`Clock`) qui bat. |
| `working` | Aucun : l'anneau autour de l'avatar (D-713). |

## Options
`FloatingPill`
| Option | Type | Défaut | Description |
|---|---|---|---|
| `name` | `string` | — (obligatoire) | Nom de l'agent : nom accessible de la pastille, initiales de l'avatar. |
| `avatarSrc` | `string` | aucune | Image de l'avatar. |
| `state` | `FloatingPillState` | — (obligatoire) | État (voir Variantes) et ses données. |
| `pending` | `number` | `0` | Questions en attente : « +n ». |
| `background` | `FloatingActivity` | aucune | Ce que l'assistant fait en arrière-plan, au bout de la barre (D-714). |
| `onBackgroundAction` | `(id) => void` | aucune | Action de `background`. |
| `muted` | `string` | aucune | La voix est coupée, et pourquoi : « Je me tais : du son sort des haut-parleurs » (D-723). |
| `onFace` | `() => void` | aucune | Clic sur l'avatar : l'app montre les tâches de l'assistant. |
| `isFaceSelected` | `boolean` | `false` | Ces tâches sont montrées. |
| `isWorking` | `boolean` | selon l'état | Anneau autour de l'avatar de l'assistant. Sans elle : pendant `thinking` et une activité `working`. |
| `onAction` | `(id) => void` | aucune | Action des états `ask` et `activity`, ou de `listening`, `thinking` et `speaking` (D-694). |
| `onDismiss` | `() => void` | aucune | Échap, quand le focus est dans la pastille. |

`FloatingPillState` :
- `{ kind: "idle", message }` (D-713)
- `{ kind: "listening", levels?: number[] (0 à 1, du plus ancien au plus récent), transcript?, placeholder?, shortcut? (déjà mis en forme par formatShortcut), actions?: FloatingAction[] (2 au plus, D-694) }`
- `{ kind: "typing", value, onChange, onSubmit, placeholder?, label? }`
- `{ kind: "thinking", label?, actions?: FloatingAction[] (2 au plus, D-694) }`
- `{ kind: "speaking", message?, levels?: number[] (niveaux de la voix de l'assistant ; sans eux, les barres ondulent), actions?: FloatingAction[] (2 au plus) }` (D-694)
- `{ kind: "done", message, undo?: { onUndo, expiresAt (ms depuis l'époque), label? } }`
- `{ kind: "ask", message, actions: FloatingAction[], hint? }`
- `{ kind: "activity", activity: FloatingActivity }` (D-707)
Tous les états : `icon?`, l'avatar de celui qui parle ou travaille (D-709).

`FloatingActivity` : `{ id, kind: FloatingActivityKind, label (40 caractères au plus), detail? (70 au plus), progress? (0 à 1), levels? (genre listening), startedAt? (ms depuis l'époque, durée), actions?: FloatingAction[] (2 au plus) }`.

`FloatingAgents`
| Option | Type | Défaut | Description |
|---|---|---|---|
| `agents` | `FloatingAgent[]` | — (obligatoire) | `{ id, name, isWorking?, isFailed? (D-717 ; `isWorking` passe devant), avatarSrc?, icon?, logo? (D-722, passe devant `icon`), hue? (D-722), sign?: FloatingActivityKind, levels? }`. Vide : rien ne s'affiche. |
| `onSelect` | `(id) => void` | aucune | Clic : l'app montre les tâches de l'agent. Sans elle, l'élément ne se clique pas. |
| `selectedId` | `string \| null` | aucun | Élément dont les tâches sont montrées. |

`FloatingAnswer`
| Option | Type | Défaut | Description |
|---|---|---|---|
| `name` | `string` | — (obligatoire) | Nom accessible : « Réponse d'Alfred ». |
| `message` | `string` | — (obligatoire) | Le texte : va à la ligne, jamais coupé. |
| `isLive` | `boolean` | `false` | Les mots de l'utilisateur ; largeur fixe. |
| `target` | `{ name }` | aucun | L'agent à qui la demande est confiée : « → Mails » (D-724). L'app ne le donne que si c'est certain. |
| `isDone` | `boolean` | `false` | C'est fait : une coche. |
| `undo` | `FloatingUndo` | aucun | « Annuler · 5 s » (D-688). |
| `actions` | `FloatingAction[]` | `[]` | 3 au plus, d'ordinaire à icône. |
| `pending` | `number` | `0` | Questions en attente : « +n ». |
| `onAction` | `(id) => void` | aucune | Clic sur une action. |
| `onDismiss` | `() => void` | aucune | Échap, quand le focus est dans la réponse. |

`FloatingDock`
| Option | Type | Défaut | Description |
|---|---|---|---|
| `children` | `ReactNode` | aucun | `FloatingAgents`, puis `FloatingPill`. |

`FloatingTasks`
| Option | Type | Défaut | Description |
|---|---|---|---|
| `name` | `string` | — (obligatoire) | Nom de l'agent. |
| `tasks` | `FloatingTask[]` | — (obligatoire) | `{ id, title, detail?, isWaiting?, actions? (2 au plus) }`. Vide : « Aucune tâche en cours ». |
| `onOpen` | `() => void` | aucune | « Ouvrir le fil de *nom* ». |
| `onAction` | `(taskId, actionId) => void` | aucune | Action d'une tâche. |
| `onClose` | `() => void` | aucune | Échap. Un second clic sur l'avatar ferme aussi : l'app le tient (D-713). |

`FloatingWindow`
| Option | Type | Défaut | Description |
|---|---|---|---|
| `grows` | `"up" \| "down"` | `"up"` | Sens où la fenêtre grandit ; `down` inverse l'ordre. |
| `children` | `ReactNode` | aucun | De la surface la plus éloignée à la barre où l'on parle, en dernier. |
| `width` | `number` | 400 | Largeur de tous les étages, en pixels. |
| `rootRef` | `Ref<HTMLDivElement>` | aucun | La pile, marges comprises : l'app mesure sa hauteur. |
| `data-test` | `string` | aucun | Passé à la pile. |

`FloatingAction` : `{ id, label, isPrimary?, isDisabled?, icon? }`. Avec `icon`, le bouton est rond et `label` devient son nom et son info-bulle.

`FloatingCard`
| Option | Type | Défaut | Description |
|---|---|---|---|
| `name` | `string` | — (obligatoire) | Nom de l'agent. |
| `avatarSrc` | `string` | aucune | Image de l'avatar. |
| `icon` | `ReactNode` | aucune | Icône de l'avatar (D-709). |
| `context` | `string` | aucun | Après le nom : « 2 nouveaux tickets ». |
| `question` | `string` | — (obligatoire) | La question. |
| `body` | `string` | aucun | Texte préparé sous la question, 300 caractères au plus (D-695). |
| `content` | `ReactNode` | aucun | Réponse longue mise en forme, qui défile au-delà de 320 px (D-711). |
| `bodyLabel` | `string` | aucune | Étiquette du texte préparé ; sans elle, le groupe se nomme « Texte préparé ». |
| `items` | `FloatingCardItem[]` | aucun | `{ id, title, detail?, status?: { label, tone? }, isDisabled? }`. Exclusif avec `choices`. |
| `selectedId` | `string \| null` | aucun | Élément choisi (à la voix ou au clic), tenu par l'app. |
| `onSelect` | `(id) => void` | aucune | Clic, Entrée ou touche du numéro sur un élément. |
| `choices` | `FloatingCardChoice[]` | aucun | `{ id, label, description? }`. |
| `onChoose` | `(id) => void` | aucune | Clic, Entrée ou touche du numéro sur un choix. |
| `actions` | `FloatingAction[]` | aucune | Rangée d'actions. |
| `onAction` | `(id) => void` | aucune | Clic sur une action. |
| `voiceHint` | `string` | aucun | Indice à gauche des actions : « ou dites « autorise » ». |
| `pending` | `number` | `0` | Questions en attente : « +n ». |
| `onClose` | `() => void` | aucune | « Fermer » et Échap. Sans elle, pas de bouton. |
| `isDisabled` | `boolean` | `false` | Réponse impossible pour l'instant. |

## Exclus
- Pas de couleur claire : la surface reste sombre dans les deux modes (D-683). Pas de thème d'organisation ni de surface teintée dans la portée sombre ; l'accent de l'app, si ; les avatars ont deux couleurs fixes (D-713), sauf la couleur ou le logo qu'un agent reçoit de l'app (D-722).
- Pas de coupe de texte (« … ») dans la carte : le texte va à la ligne (D-685). La transcription en direct est la seule exception : au-delà de cinq lignes, la fin reste visible (D-709).
- Pas d'ombre portée : la fenêtre, ajustée au contenu, la couperait en un fond flou sous la surface (D-705).
- Pas de flou CSS (`backdrop-filter`) : la fenêtre transparente prend l'effet du système si l'app le veut.
- Pas de choix multiple, pas de champ libre dans la carte : « Répondre à la voix » ou la saisie de la pastille.
- Pas de minuteur qui valide une action : l'app le tient (D-688).
- Pas de minuteur de silence ni de détection de la voix dans la pastille : l'app tient l'écoute, la fin d'une phrase et la fin de la conversation (D-694).
- Socle ne déplace pas la fenêtre : il montre la main, l'app lance le déplacement (D-709).
- Pas d'activité masquée par un échange : l'app la fait monter dans `FloatingAgents` (D-707).
- Pas de `className` ni de `style`.

## États
| État | Rendu |
|---|---|
| Élément survolé | Fond `--hover`. |
| Élément choisi | Bord et liseré `--accent` ; `aria-selected`. |
| Élément ou choix au focus | Anneau `--focus` à l'intérieur. |
| Inactive (`isDisabled`) | Éléments, choix et actions à 40 % ; rien ne répond. |
| Délai d'annulation écoulé | « Annuler » disparaît ; le message reste. |
| Mouvements réduits | Pas d'entrée animée ; anneau fixe ; barres de la voix figées à 8 px sans niveaux ; icône d'activité fixe. |
| Couleurs forcées | Fond `Canvas`, bord `CanvasText`, élément choisi `Highlight`. |

## Comportement
| Règle | Niveau de réglage | Test (story) |
|---|---|---|
| Écoute : 7 barres, hauteur 4 + niveau × 14 px ; raccourci et transcription affichés | réglable par l'app (`state`) | `Ecoute` |
| Écoute sans niveaux : les barres ondulent ; texte d'attente | réglable par l'app | `EcouteEnAttente` |
| Transcription longue : va à la ligne ; au-delà de cinq lignes, la fin visible, le début s'efface (D-709) | verrouillé | `TranscriptionLongue` |
| 400 px dans tous les états et à tous les étages (D-709) | verrouillé | `LargeurFixe` |
| Saisie : focus à l'ouverture ; Entrée envoie le texte sans espaces autour ; vide, rien | verrouillé | `Saisie` |
| Réflexion : anneau autour de l'avatar, sans roue ; libellé annoncé (`status`) | verrouillé | `Reflexion` |
| Conversation : « Terminer » pendant l'écoute et la réflexion ; clic : `onAction` (D-694) | réglable par l'app (`actions`) | `EcouteEnConversation`, `ReflexionEnConversation` |
| Parole : flux à l'accent nommé « Réponse à voix haute », message annoncé (`status`), 2 actions au plus ; clic : `onAction` (D-694) | réglable par l'app (`state`) | `Parle` |
| Parole sans niveaux : les barres ondulent | verrouillé | `ParleEnAttente` |
| Fait : « Annuler · n s » décompté depuis `expiresAt` ; clic : `onUndo` (D-688) | réglable par l'app (`undo`) | `FaitAvecAnnuler` |
| Délai écoulé : « Annuler » disparaît | verrouillé | `AnnulerExpire` |
| Demande : actions, indice ; Échap : `onDismiss` | réglable par l'app | `Demande` |
| « +n » nommé « n autres questions en attente » | réglable par l'app (`pending`) | `EnAttente` |
| Sombre dans les deux modes : tokens du mode sombre dans la surface, bouton principal inversé (D-683) ; aucune ombre (D-705) | verrouillé | `ToujoursSombre` |
| Carte : élément choisi, clic sur un élément : `onSelect` ; actions ; indice ; compteur | réglable par l'app | `Carte` |
| Touches 1 à 9 quand le focus est dans la carte ; Échap et « Fermer » : `onClose` | verrouillé | `CarteClavier` |
| Choix courts : deux rangées de deux ; clic ou touche : `onChoose` | réglable par l'app | `CarteChoix` |
| Inactive : ni clic ni touche ne répondent | réglable par l'app (`isDisabled`) | `CarteInactive` |
| Texte long : va à la ligne, jamais coupé | verrouillé | `CarteTexteLong` |
| Texte préparé : groupe nommé par son étiquette, va à la ligne ; actions dessous | réglable par l'app (`body`, `bodyLabel`) | `CarteTextePrepare`, `CarteTextePrepareSansEtiquette` |
| Activité : deux lignes centrées, actions en icônes ; clic : `onAction` | réglable par l'app (`state`) | `Activite` |
| Activité avec avancement, sans action | réglable par l'app | `ActiviteAvancement` |
| Un signe par genre ; l'icône bat (`socle-pulse`) | verrouillé | `ActiviteGenres` |
| Agents en haut, activité en bas ; anneau de celui qui travaille ; clic : `onSelect` | réglable par l'app | `AgentsEnHaut` |
| Logo de marque sur disque clair ; couleur de l'agent, icône blanche (D-722) | réglable par l'app (`logo`, `hue`) | `AgentsPersonnalises` |
| Agent en échec : anneau rouge fixe, nommé ; au travail, l'anneau qui tourne passe devant (D-717) | réglable par l'app (`isFailed`) | `AgentEnEchec` |
| Barre au bord fixe, réponses et agents au-dessus ; en haut de l'écran, ordre inversé (D-713) | réglable par l'app (`grows`) | `FenetreVersLeHaut`, `FenetreVersLeBas` |
| Dans un `FloatingDock`, le premier agent est aligné sur l'avatar de l'assistant, dans tous les états ; la barre ne bouge pas (D-721, D-725, D-727) | réglable par l'app (`FloatingDock`) | `AgentsAuDebutDeLaBarre`, `AgentsAlignesSurLAvatar`, `AgentsAlignesVersLeBas` |
| Huit agents et plus : sept par ligne, à la même place quand la barre s'allonge (D-727) | verrouillé | `BeaucoupDAgents` |
| Destinataire d'une demande : au bout de la première ligne ; il suit une correction ; sans lui, rien ne change (D-724) | réglable par l'app (`target`) | `DemandeConfiee`, `DemandeConfieeLongue` |
| Tâches d'un agent : état, précision, actions ; Échap : `onClose` (D-709) | réglable par l'app | `TachesDUnAgent` |
| L'activité de l'assistant monte pendant qu'on lui parle | réglable par l'app | `ActivitePendantLaParole` |
| Sans agent : rien | verrouillé | `AucunAgent` |
| Question seule : contexte, question, actions | verrouillé | `CarteCourte` |

## Contenu
Limites contrôlées par l'app avant l'affichage (refuser et reformuler, jamais couper) :
- question : 120 caractères au plus ;
- texte préparé : 300 caractères au plus (D-695) ;
- titre d'élément : 50 ; détail : 70 ; 4 éléments au plus ;
- choix : 4 au plus, 20 caractères par libellé ;
- actions : 3 au plus, 20 caractères par libellé, une seule principale ; 2 au plus pendant l'écoute, la réflexion et la parole (D-694) ;
- activité : libellé 40 caractères au plus, précision 70, 2 actions au plus (« Arrêter », « Ouvrir »).
Ton : phrases courtes ; le nom de l'agent n'est pas répété dans la question. Une activité se dit à la première personne, au présent (« J'écoute la réunion »). Les actions sont des verbes (« Envoyer », « Lance le 1 »).

## Densité
Identique en web et en desktop : la pastille vit hors de l'app, sur le bureau.

## Clavier
- Pastille : Échap appelle `onDismiss` quand le focus est dedans. En écoute, la pastille ne prend pas le focus (l'app gère le raccourci global).
- Pastille en activité : Tab atteint les actions ; Échap : `onDismiss`. Pastille du haut : chaque élément cliquable est un bouton (Tab, Entrée, Espace).
- Carte : Tab atteint « Fermer », la liste (un arrêt, flèches et Entrée) ou les choix, puis les actions. Touches 1 à 9 : l'élément ou le choix de ce numéro. Échap : `onClose`.

## Accessibilité
- Pastille : `region` nommée par `name` ; l'état est dans un `status` (annonce polie) ; flux de la voix : image nommée « Écoute en cours », ou « Réponse à voix haute » quand l'assistant parle (D-694) ; transcription en `aria-live="polite"`.
- Carte : `region` nommée par la question ; texte préparé en `group` nommé par son étiquette (« Texte préparé » sans elle) ; éléments en `ListBox` à sélection simple ; chaque élément et chaque choix porte `aria-keyshortcuts` ; le numéro visible est caché aux lecteurs d'écran.
- Pastille du haut : `region` nommée « Agents », une `list` ; chaque élément cliquable est un bouton nommé « *nom*, au travail » s'il travaille, « *nom*, en échec » s'il a échoué, `aria-pressed` si ses tâches sont montrées. Tâches : `region` nommée « Tâches de *nom* ». L'activité est un `status`.
- « Annuler · n s » : nom accessible « Annuler », le décompte n'est pas annoncé à chaque seconde.

## Taille d'écran
400 px partout (D-709). Aucune surface ne se comprime à la largeur de sa fenêtre (D-701) : la fenêtre de l'app suit la taille de la surface, pas l'inverse. Story `FenetreEtroite`.

## Erreurs
Sans objet : l'app dit une panne dans le message (`done` ou `ask`) et garde la question en attente.

## Placement
En bas au centre de l'écran actif, dans une fenêtre à part, transparente, sans bordure, toujours au premier plan. La fenêtre est ancrée par le bas : la carte grandit vers le haut. Côté app (Tauri) : `transparent: true`, `decorations: false`, `alwaysOnTop: true`, `skipTaskbar: true`, `focus: false` pendant la dictée ; le fond de la page est transparent.

## Composition
`Avatar`, `Badge`, `Button` du socle ; `ListBox` et `Button` de React Aria.

## Décisions
D-683, D-684, D-685, D-688, D-689, D-690, D-694, D-695, D-701, D-704, D-705, D-707, D-708, D-709, D-710, D-711, D-713

## Questions ouvertes
Aucune.
