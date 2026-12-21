# FloatingPill et FloatingCard
Statut : validé (2026-12-19) — Version : depuis 3.13.0 ; activités depuis 3.14.0 ; conversation à la voix depuis 3.17.0 ; texte préparé de la carte depuis 3.18.0 ; activités sans dépli et surfaces larges depuis 5.0.0
Validation : docs/validation/components/FloatingPill-v1.html, FloatingPill-v2.html pour les activités, FloatingPill-v3.html pour la conversation à la voix, FloatingPill-v4.html pour le texte préparé, FloatingPill-v5.html pour la ligne large (par délégation de l'utilisateur, 2026-12-19 et 2026-12-20)

## Rôle
Un assistant parle à l'utilisateur **hors de la fenêtre de l'app** : une pastille posée au bas de l'écran, dans une fenêtre transparente sans bordure, toujours au premier plan (D-684). `FloatingPill` est la capsule d'une ligne : écoute, saisie, réflexion, parole, fait, demande. Pendant une conversation à la voix qui dure, l'écoute, la réflexion et la parole portent leurs actions (« Terminer ») (D-694). `FloatingCard` est la carte de question qui sort de la pastille et grandit vers le haut (D-685) ; elle peut porter un texte préparé sous la question, une réponse à dire par exemple (D-695). L'état `activity` montre tout ce que l'assistant mène en arrière-plan, une ligne par activité, avec ses actions, sans rien à déplier (D-690, D-704). Ces surfaces sont plus larges que hautes (D-704).
Ne pas l'utiliser pour :
- une question dans une conversation ouverte : `ChoicePrompt` (D-377) ;
- une notification dans l'app : `Toast` ; une confirmation dans l'app : `useConfirm` ou `Modal` ;
- un aperçu de contenu avant d'agir : le gabarit `PreviewOverlay`, qui pose la pastille sous une feuille (D-687).

## Anatomie
Surface commune (D-683) : fond `--float-bg` (sombre, 94 % d'opacité), bord `--line`, sans ombre (D-705), entrée par fondu et montée de 8 px (`--dur-base`). **Sombre dans les deux modes** : la surface pose une portée sombre (`data-socle-scheme="dark"`) ; Button, Badge, Avatar, IconButton et Spinner y prennent leurs couleurs du mode sombre, avec l'accent de l'app.

`FloatingPill` : capsule `--radius-full`, 40 px de haut au moins, 880 px au plus (`--float-pill-max`), marge 8 px à gauche, 8 px à droite après un bouton et 14 px après un texte, écart 10 px. Tout le contenu est centré sur la hauteur (D-704).
1. Avatar de 24 px (obligatoire) : image ou initiales du nom.
2. Avatars des autres agents au travail (`agents`, facultatif, D-704), 24 px.
3. Contenu de l'état (voir Variantes).
4. Compteur « +n » (facultatif) : dernier de la ligne, `--fs-xs`, fond `--field` ; jamais posé sur le bord (D-704).

`FloatingCard` : carte `--radius-float` (20 px), 640 px de large (`--float-card-w`), marges 12 px, écart 10 px.
1. En-tête (obligatoire) : avatar 24 px, nom en `--fw-semibold`, « · contexte » en `--fg-2` ; à droite, indice « Répondre à la voix » en `--fg-2` avec trois barres figées, compteur « +n », « Fermer » (IconButton).
2. Question (obligatoire) : `--fs-lg`, interligne 1,4.
   Texte préparé (`body`, facultatif, D-695) : bloc `--surface-side`, rayon `--radius-lg`, marges 8 × 10 px ; étiquette facultative en `--fs-sm` `--fg-2` (« Réponse préparée ») ; texte `--fs-md`, interligne 1,45, va à la ligne.
3. Éléments numérotés (`items`) : rangées `--surface-side`, rayon `--radius-lg`, marges 8 × 10 px ; numéro dans une case de 20 px `--field`, centré sur la hauteur ; titre `--fw-semibold`, détail `--fs-sm` `--fg-2` ; étiquette d'état à droite (`Badge`). Élément choisi : bord et liseré `--accent`.
   — ou choix courts (`choices`) : grille d'autant de colonnes que de choix (4 au plus par rangée), cases `--surface-side` rayon `--radius-lg`, libellé centré, sous-libellé `--fs-xs` `--fg-2`.
4. Actions (facultatives) : boutons `sm`, le principal en `primary` (monochrome inversé, D-102), alignés à droite. Sur la ligne de la question quand la carte n'a ni élément, ni choix, ni texte préparé ; sous le contenu sinon (D-704).

## Variantes
| État (`state.kind`) | Contenu |
|---|---|
| `listening` | Flux de la voix (7 barres, D-689), transcription en direct sur une ligne (la fin reste visible, le début s'efface), raccourci maintenu dans une case `kbd`, actions facultatives (D-694). Sans transcription : `placeholder` en `--fg-2`. |
| `typing` | Champ sans cadre qui prend le focus ; Entrée envoie. |
| `thinking` | Roue `sm` et libellé en `--fg-2` (« Réflexion en cours… » par défaut). |
| `speaking` | Flux de la voix de l'assistant (7 barres à l'`--accent`, D-694), ce qu'il dit (va à la ligne, jamais coupé), actions. |
| `done` | Message, coche `--success`, « Annuler · 5 s » tant que le délai court (D-688). |
| `ask` | Message, boutons d'action (3 au plus), indice en `--fg-2`. |
| `activity` | Toutes les activités, la principale d'abord, une ligne chacune : signe du genre, libellé, précision et durée en `--fs-sm` `--fg-2` (« Point d'équipe · Depuis 12 min »), avancement (`ProgressBar` de 64 px, ton `running`, et « 42 % »), actions `sm` à droite (2 au plus). Colonnes alignées d'une ligne à l'autre. Coins de 20 px (`--radius-float`). Au-delà de `--float-activities-max` (360 px), les lignes défilent (D-704). |

Signe d'une activité (`FloatingActivityKind`, D-690) :
| Genre | Signe |
|---|---|
| `listening` | Flux du son (7 barres, D-689) : suit `levels`, ondule sans eux. |
| `reading` | Livre (`BookOpen`) qui bat. |
| `writing` | Crayon (`Pencil`) qui bat. |
| `searching` | Loupe (`Search`) qui bat. |
| `waiting` | Horloge (`Clock`) qui bat. |
| `working` | Roue `sm`. |

## Options
`FloatingPill`
| Option | Type | Défaut | Description |
|---|---|---|---|
| `name` | `string` | — (obligatoire) | Nom de l'agent : nom accessible de la pastille, initiales de l'avatar. |
| `avatarSrc` | `string` | aucune | Image de l'avatar. |
| `state` | `FloatingPillState` | — (obligatoire) | État (voir Variantes) et ses données. |
| `agents` | `FloatingAgent[]` | aucun | Autres agents au travail : `{ id, name, avatarSrc?, icon?, hue? }` (D-704). |
| `pending` | `number` | `0` | Questions en attente : « +n ». |
| `onAction` | `(id) => void` | aucune | Action de l'état `ask`, ou de `listening`, `thinking` et `speaking` (D-694). |
| `onDismiss` | `() => void` | aucune | Échap, quand le focus est dans la pastille. |

`FloatingPillState` :
- `{ kind: "listening", levels?: number[] (0 à 1, du plus ancien au plus récent), transcript?, placeholder?, shortcut? (déjà mis en forme par formatShortcut), actions?: FloatingAction[] (2 au plus, D-694) }`
- `{ kind: "typing", value, onChange, onSubmit, placeholder?, label? }`
- `{ kind: "thinking", label?, actions?: FloatingAction[] (2 au plus, D-694) }`
- `{ kind: "speaking", message?, levels?: number[] (niveaux de la voix de l'assistant ; sans eux, les barres ondulent), actions?: FloatingAction[] (2 au plus) }` (D-694)
- `{ kind: "done", message, undo?: { onUndo, expiresAt (ms depuis l'époque), label? } }`
- `{ kind: "ask", message, actions: FloatingAction[], hint? }`
- `{ kind: "activity", activities: FloatingActivity[], onActivityAction?: (activityId, actionId) => void }` (D-704)

`FloatingActivity` : `{ id, kind: FloatingActivityKind, label (40 caractères au plus), detail? (70 au plus), progress? (0 à 1), levels? (genre listening), startedAt? (ms depuis l'époque, durée), actions?: FloatingAction[] (2 au plus) }`.

`FloatingAction` : `{ id, label, isPrimary?, isDisabled? }`.

`FloatingCard`
| Option | Type | Défaut | Description |
|---|---|---|---|
| `name` | `string` | — (obligatoire) | Nom de l'agent. |
| `avatarSrc` | `string` | aucune | Image de l'avatar. |
| `context` | `string` | aucun | Après le nom : « 2 nouveaux tickets ». |
| `question` | `string` | — (obligatoire) | La question. |
| `body` | `string` | aucun | Texte préparé sous la question, 300 caractères au plus (D-695). |
| `bodyLabel` | `string` | aucune | Étiquette du texte préparé ; sans elle, le groupe se nomme « Texte préparé ». |
| `items` | `FloatingCardItem[]` | aucun | `{ id, title, detail?, status?: { label, tone? }, isDisabled? }`. Exclusif avec `choices`. |
| `selectedId` | `string \| null` | aucun | Élément choisi (à la voix ou au clic), tenu par l'app. |
| `onSelect` | `(id) => void` | aucune | Clic, Entrée ou touche du numéro sur un élément. |
| `choices` | `FloatingCardChoice[]` | aucun | `{ id, label, description? }`. |
| `onChoose` | `(id) => void` | aucune | Clic, Entrée ou touche du numéro sur un choix. |
| `actions` | `FloatingAction[]` | aucune | Rangée d'actions. |
| `onAction` | `(id) => void` | aucune | Clic sur une action. |
| `voiceHint` | `string \| false` | « Répondre à la voix » | Indice à droite de l'en-tête ; `false` le retire. |
| `pending` | `number` | `0` | Questions en attente : « +n ». |
| `onClose` | `() => void` | aucune | « Fermer » et Échap. Sans elle, pas de bouton. |
| `isDisabled` | `boolean` | `false` | Réponse impossible pour l'instant. |

## Exclus
- Pas de couleur claire : la surface reste sombre dans les deux modes (D-683). Pas de thème d'organisation ni de couleur teintée dans la portée sombre ; l'accent de l'app, si.
- Pas de coupe de texte (« … ») dans la carte : le texte va à la ligne (D-685). La transcription en direct est la seule exception : la fin reste visible (D-684).
- Pas d'ombre portée : la fenêtre, ajustée au contenu, la couperait en un fond flou sous la surface (D-705).
- Pas de flou CSS (`backdrop-filter`) : la fenêtre transparente prend l'effet du système si l'app le veut.
- Pas de choix multiple, pas de champ libre dans la carte : « Répondre à la voix » ou la saisie de la pastille.
- Pas de minuteur qui valide une action : l'app le tient (D-688).
- Pas de minuteur de silence ni de détection de la voix dans la pastille : l'app tient l'écoute, la fin d'une phrase et la fin de la conversation (D-694).
- Pas de liste à déplier ni de version compacte : la pastille montre tout (D-704). Pas de sélection dans les activités.
- Pas de `className` ni de `style`.

## États
| État | Rendu |
|---|---|
| Élément survolé | Fond `--hover`. |
| Élément choisi | Bord et liseré `--accent` ; `aria-selected`. |
| Élément ou choix au focus | Anneau `--focus` à l'intérieur. |
| Inactive (`isDisabled`) | Éléments, choix et actions à 40 % ; rien ne répond. |
| Délai d'annulation écoulé | « Annuler » disparaît ; le message reste. |
| Mouvements réduits | Pas d'entrée animée ; barres de la voix figées à 8 px sans niveaux ; icône d'activité fixe. |
| Couleurs forcées | Fond `Canvas`, bord `CanvasText`, élément choisi `Highlight`. |

## Comportement
| Règle | Niveau de réglage | Test (story) |
|---|---|---|
| Écoute : 7 barres, hauteur 4 + niveau × 14 px ; raccourci et transcription affichés | réglable par l'app (`state`) | `Ecoute` |
| Écoute sans niveaux : les barres ondulent ; texte d'attente | réglable par l'app | `EcouteEnAttente` |
| Transcription trop longue : une ligne, la fin visible, le début s'efface ; 880 px au plus | verrouillé | `TranscriptionLongue` |
| Saisie : focus à l'ouverture ; Entrée envoie le texte sans espaces autour ; vide, rien | verrouillé | `Saisie` |
| Réflexion : roue et libellé annoncés (`status`) | verrouillé | `Reflexion` |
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
| Choix courts : une rangée de 4 ; clic ou touche : `onChoose` ; `voiceHint={false}` | réglable par l'app | `CarteChoix` |
| Inactive : ni clic ni touche ne répondent | réglable par l'app (`isDisabled`) | `CarteInactive` |
| Texte long : va à la ligne, jamais coupé | verrouillé | `CarteTexteLong` |
| Texte préparé : groupe nommé par son étiquette, va à la ligne ; actions dessous | réglable par l'app (`body`, `bodyLabel`) | `CarteTextePrepare`, `CarteTextePrepareSansEtiquette` |
| Activité : signe, libellé, précision, durée et actions sur une ligne centrée, sans dépli ; clic : `onActivityAction` | réglable par l'app (`state`) | `Activite` |
| Activité avec avancement : barre et « 42 % » | réglable par l'app | `ActiviteAvancement` |
| Un signe par genre ; l'icône bat (`socle-pulse`) ; libellés alignés | verrouillé | `ActiviteGenres` |
| Plusieurs activités : toutes visibles, une ligne chacune ; Échap : `onDismiss` | réglable par l'app | `ActivitesPlusieurs` |
| Beaucoup d'activités : défilent au-delà de 360 px | verrouillé | `ActivitesNombreuses` |
| Agents au travail : avatars dans la ligne | réglable par l'app (`agents`) | `AgentsAuTravail` |
| Question seule : actions à droite de la question | verrouillé | `CarteCourte` |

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
- Pastille en activité : Tab atteint les actions de chaque ligne ; Échap : `onDismiss`.
- Carte : Tab atteint « Fermer », la liste (un arrêt, flèches et Entrée) ou les choix, puis les actions. Touches 1 à 9 : l'élément ou le choix de ce numéro. Échap : `onClose`.

## Accessibilité
- Pastille : `region` nommée par `name` ; l'état est dans un `status` (annonce polie) ; flux de la voix : image nommée « Écoute en cours », ou « Réponse à voix haute » quand l'assistant parle (D-694) ; transcription en `aria-live="polite"`.
- Carte : `region` nommée par la question ; texte préparé en `group` nommé par son étiquette (« Texte préparé » sans elle) ; éléments en `ListBox` à sélection simple ; chaque élément et chaque choix porte `aria-keyshortcuts` ; le numéro visible est caché aux lecteurs d'écran.
- Activités : `list` nommée « n activités en cours » ; l'avancement est une `progressbar` nommée par le libellé. Agents : `group` nommé « Agents au travail ».
- « Annuler · n s » : nom accessible « Annuler », le décompte n'est pas annoncé à chaque seconde.

## Taille d'écran
Pastille : 880 px au plus ; carte : 640 px (D-704). Aucune ne se comprime à la largeur de sa fenêtre (D-701) : la fenêtre de l'app suit la taille de la surface, pas l'inverse. Story `FenetreEtroite`.

## Erreurs
Sans objet : l'app dit une panne dans le message (`done` ou `ask`) et garde la question en attente.

## Placement
En bas au centre de l'écran actif, dans une fenêtre à part, transparente, sans bordure, toujours au premier plan. La fenêtre est ancrée par le bas : la carte grandit vers le haut. Côté app (Tauri) : `transparent: true`, `decorations: false`, `alwaysOnTop: true`, `skipTaskbar: true`, `focus: false` pendant la dictée ; le fond de la page est transparent.

## Composition
`Avatar`, `Badge`, `Button`, `IconButton`, `ProgressBar`, `Spinner` du socle ; `ListBox` et `Button` de React Aria.

## Décisions
D-683, D-684, D-685, D-688, D-689, D-690, D-694, D-695, D-701, D-704, D-705

## Questions ouvertes
Aucune.
