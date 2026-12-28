# Companion et Tuxedo
Statut : validé (2026-12-22) — Version : depuis 7.15.0, carré arrondi depuis 7.16.0
Stabilité : expérimental (D-708)
Validation : docs/validation/components/Companion-v1.html ; maquette et film validés par l'utilisateur le 2026-12-22 (D-728 à D-733) ; formes carrées choisies par l'utilisateur le 2026-12-23 (D-734) ; rangement des agents au choix de l'utilisateur le 2026-12-27 (D-898) ; signe d'enregistrement : docs/validation/components/Reunion-v1.html, choix 1A de l'utilisateur le 2026-12-23 (D-861) ; pile validée par l'utilisateur le 2026-12-23, proposition A (D-878)

## Rôle
L'assistant vit **près de l'heure** : une icône du système, et autour d'elle, dans une fenêtre transparente, tout ce qu'il dit, demande et montre. Au repos, seule l'icône reste. L'app dessine l'icône du système ; `Companion` dessine le reste. Remplace `FloatingWindow`, `FloatingDock` et leurs voisins dans une app qui a une icône près de l'heure.

`Tuxedo` est le visage de l'assistant, en une seule couleur, `currentColor`. Le même partout : icône du système, pastille, listes d'agents.

Ne pas l'utiliser pour :
- une question dans une conversation ouverte : `ChoicePrompt` ;
- une notification dans l'app : `Toast` ;
- un contenu en grand : `PreviewOverlay`.

## Anatomie
La scène remplit la fenêtre (`position: fixed`), sans fond, et laisse passer la souris. L'app donne la place de l'icône (`place`) ; rien ne se déplace à la main.

**Pastille** (`listening`, `typing`, `saying`) : une seule forme qui s'allonge depuis l'icône, et rentre dans l'icône.
| | Barre des tâches (`bottom`, `inline`) | Barre des menus (`top`, `inline`) | Hors de la barre (`outside`) |
|---|---|---|---|
| Hauteur d'une ligne | 36 px | 26 px | 44 px |
| Visage | 26 px, centre sur l'icône | 18 px, centre sur l'icône | aucun : l'icône est à côté |
| Texte | 14 px | 13 px | 16 px |
| Largeur | 420 px au plus, et la place libre | la même | 420 px au plus |
| Place | bord droit autour de l'icône ; milieu de la barre | la même | centrée sur l'icône, à 10 px de la barre, à 12 px au moins du bord de l'écran |

Fond `--cp-surface`, trait `--cp-line` à l'accent, rayon 12 px (9 px dans la barre des menus) : le coin de l'avatar, plus la marge autour de lui. Un long texte prend des lignes et grandit vers le milieu de l'écran, jamais hors de lui.

**Bulle** (`asking`) : rayon 12 px, 344 px de large, 420 px avec un contenu long ; à 10 px de la barre.
1. Objet (`sheet`, facultatif) : il dépasse de la bulle, 18 px cachés dessous, penché de 2°. Il ne se clique pas (D-873).
2. Ce qui se passe (`lead`), en `--fg-2`, puis la question, en `--fw-semibold`, au centre.
3. Contenu long (`content`) : 320 px de haut au plus, puis il défile. Le texte se sélectionne.
4. Éléments (`items`) : une ligne chacun, sous la bulle.
5. « Ouvrir au centre de l'écran » (`onOpenSheet`) : une icône dans le coin de la bulle, à côté de « Fermer ». Seule elle ouvre l'objet : un clic sur la bulle ou sur l'objet n'ouvre rien (D-873).
6. Réponses (`answers`) : sous la bulle, hors du cadre, rayon 8 px. La principale est à l'accent.
Près de la barre des menus, la bulle est dessous, dans le même ordre.

**Agents** (`agents`) : sur une ligne horizontale, dans la pastille, à gauche du visage, 39 px d'axe en axe (31 px dans la barre des menus). Un avatar n'a pas de fond : son trait (teinté, ou à l'encre) ou son logo entier, de la même taille, comme dans l'app (D-880). Dans la barre, à côté du carré du visage, un logo a la taille de ce carré. Au repos il est à 75 %. Hors de la pastille (arc, barre des tâches), un disque neutre à la couleur de la surface, de la taille de l'avatar, avec une ombre courte, le détache du bureau ; le dessin y prend 75 % et les anneaux sont ronds. Le contour épouse les avatars : 5 px autour du premier agent comme autour du visage, à gauche, en haut et en bas (4 px dans la barre des menus). `agentsLayout` (D-898) est un choix de l'utilisateur, le même avec ou sans pile : `line` (défaut), une ligne dans la barre, ou juste à côté sans place ; `arc`, autour de l'icône, avatars de 38 px, rayon 104 px puis 54 px de plus par arc. Sur la ligne, la place du compte est gardée : la pile arrive et part, aucun agent ne bouge. En arcs, la pile se pose après le dernier arc. Chez lui dans la barre, toujours une ligne. Tous sont visibles, aucun ne se touche. Rien n'est écrit à l'ouverture : l'étiquette d'un agent, son nom et ce qu'il fait, paraît sous la souris (D-865). Au travail : anneau à la même forme, dont la lumière fait le tour. En échec : anneau rouge fixe.

**Signe d'enregistrement** (`recording`, D-861), à part de `state` : arrêter, la durée, une petite onde, le visage. Il est là tant que le son s'enregistre.
- Au repos, dans la barre : à la place de la pastille, à sa hauteur, le visage sur l'icône. Peu de place : l'onde part d'abord. Encore moins : il se pose hors de la barre.
- Avec une question : il reste dans la barre, la bulle au-dessus.
- Avec une pastille dans la barre (écouter, écrire, dire, agents) : il lui laisse la place, puis revient.
- Hors de la barre (`outside`) : au-dessus de l'icône, 36 px de haut, sans visage. Il ne part jamais ; la pastille, la bulle ou les agents se posent 44 px plus loin.
- Micro sans son : une icône de micro barré en `--danger` à la place de l'onde.

**Chez lui dans la barre** (`place.home`, D-872), sous Windows : l'assistant vit à côté des applications, sans icône du système.
- Son visage (26 px) et toute son équipe (`team`) restent en ligne au repos, sans cadre, l'équipe à sa gauche. Aucun bouton de repli : l'app serre d'abord (`home.step`, de 39 à 34 px), puis le ramène près de l'heure.
- L'app centre l'ensemble dans la place libre de la barre et donne `x`. Une nouvelle place se rejoint en 0,5 s ; l'app n'en donne pas pendant qu'il parle.
- Il écoute, écrit ou parle : son équipe rentre, la pastille se déroule vers la gauche depuis son visage, qui ne bouge pas. Hors de la barre (`outside`), l'équipe reste.
- `count` : ce qui attend l'utilisateur, en nombre, à l'accent, dans le coin bas droit de son visage : 1 à 9, puis « 9+ ». Rien à zéro (D-878). `isWorking` : l'anneau tourne, au repos aussi.
- Signe d'enregistrement : à gauche de l'équipe, sans visage ; sans place, hors de la barre.
- `onRest` ne part pas : la fenêtre reste.

**Pile** (`stack`, D-878), à part de `state` : ce qui attend l'utilisateur, une carte à la fois, à côté de la barre. 380 px de large, rayon 12 px, à 10 px de la barre.
1. Tête : avatar de 26 px, « **Agent** · Action », l'heure (`time` : un texte, ou une fonction de l'heure, relue toutes les 30 s). En échec : anneau rouge.
2. La demande d'origine sur une ligne (`request`), le titre, 16 px, puis le contenu à sa forme : texte, commande, lignes, images, un fichier, plusieurs fichiers, étapes d'un plan, ou `content`. **Un résumé court** (D-889) : dans la pile, `text`, `content` et `code` tiennent en trois lignes au plus ; les lignes (`items`) en trois, puis « + 2 autres ». **Un contenu à voir est un lien dans le texte** (`toSee`, D-901) : « Voici la maquette. », où « maquette » s'ouvre au centre (`onSee`) ; plusieurs contenus, un lien par nom. Le titre d'une ligne `isLink` est ce lien, et « + 2 autres » mène à la suite. Rien d'autre ne se clique dans le corps, sauf une réponse. Stories `PileAJuger`, `PileUnContenu`, `PileLignesEnLiens`. Une carte « suite » (`checklist`, `columns`), le plan d'un agent et une ligne dépliée de la liste montrent tout.
3. Les gestes (D-891, D-897) : les réponses, entières, puis de petites icônes. Des réponses courtes qui tiennent sur une ligne sont des boutons avec un contour. Sinon (lignes à choisir de `hasItemChoice`, une réponse avec un `detail`, ou des boutons qui ne tiennent pas), le corps de la carte les liste : **chaque ligne est le bouton**, avec sa lettre, son texte entier, son `detail` et son `status`. Rien n'est répété dessous ; seule une réponse à écrire (`hasField`) reste un bouton. La liste défile avec le texte. Une seule réponse est en avant (la première `isPrimary`). La lettre, le chiffre et le clic choisissent. Nom accessible d'une ligne : « Option A : … ». Chaque bouton et chaque icône a une info-bulle (`Tooltip`) : `hint`, sinon le libellé, au survol et au focus clavier, jamais coupée. La carte tient toujours dans l'écran : sans place, le texte défile, jamais les boutons. Stories `PileReponsesEntieres`, `PileTroisReponsesLongues`, `PileTroisReponsesLonguesAuClic`, `PileInfoBulles`, `PileEcranBas`.
- Un texte qui continue sous les boutons a un fondu en bas et 8 px avant eux ; « + N autres » est à 8 px du texte qui suit (D-894).
4. En haut à droite, « Fermer » et, juste avant, la petite icône « Ouvrir au centre de l'écran » (`canOpen`, `onOpen`, touche V ; D-890). Elle agrandit cette carte : même texte, en entier. Elle n'ouvre jamais un autre contenu : lui a son lien, et V l'ouvre quand il n'y a pas d'icône (D-901). Sans `canOpen`, elle paraît quand le socle mesure un texte coupé, ou des lignes en plus, et que la pile a `onOpen`. `canOpen: false` : jamais. Stories `PileAJuger`, `PileResume`.
- Derrière, le bord des deux suivantes : 9 et 18 px, à 94,5 et 89 % de leur largeur.
- **Un clic sur le corps n'ouvre rien.**
- **Carte à juger** (D-884, D-890) : sous la tête, `request`, la demande sur une ligne ; la question en `title` ; `toSee` ; les réponses. L'image ou le mail à juger s'ouvrent au centre par leur lien (D-901). `hasField` ouvre le champ de la note ; Entrée l'envoie, Échap le ferme et garde le texte. `problem` dit un envoi raté ; `field.value` rend la note. Stories `PileAJuger`, `PileEnvoiRate`.
- **Carte « suite »** (D-886) : à la fin d'une conversation. `meta` suit `by`, en discret (« 1 h 02, avec Camille »). `isWide` : 440 px. `text` avec `isWhole` porte le résumé. `checklist` : une question, puis une `Checkbox` par action, sa précision dessous, et l'heure à droite. L'heure ouvre les répliques du passage (`excerpt`) sous la ligne, et les referme. L'app tient les cases : `onCheck`, puis `isChecked`. La réponse `isPrimary` fait les lignes cochées ; l'app écrit son nom (« Faire les 3 ») et la coupe à zéro. `columns` : un compte rendu en colonnes titrées. Au clavier : Tab, Espace coche, Entrée sur une case donne la réponse `isPrimary`, Échap ferme les passages, puis lance le geste de `shortcut: "escape"`, sinon ferme la carte. Stories `PileSuite`, `PileCompteRendu`.
- Une réponse dit son `done` 0,85 s dans la carte, puis la carte part et la suivante avance. L'app retire la carte tout de suite ; si elle la rend, le service a refusé.
- `hasField` : un champ s'ouvre à la place des gestes. Entrée envoie, Échap le ferme.
- `isList` : toutes, une ligne chacune, dans un cadre qui défile. Une ligne se déplie.
- `subject` (D-882) : ce dont la carte parle. Dans la carte, il prend la place grise d'`action`. Dans la liste, il passe en gras à la place de « by · action », avec l'heure ; dessous, sur une ligne, `line`, sinon `title`, sinon `text`. Le nom accessible garde l'agent. Sans `subject`, rien ne change. Dans la carte, le sujet et `request` se lisent en entier, à la ligne s'il le faut (D-899).
- `agent` : la carte d'un agent, avec son plan, à la place de la pile. Son avatar prend un trait plein. Le compte et ses flèches restent.
- Le compte (« 1 sur 3 », ‹ ›, « Tout fermer ») est dans la pastille ouverte, à gauche des agents. Peu de place : « Tout fermer » devient une icône. Encore moins, ou chez lui dans la barre : il se pose entre la barre et la pile. Les agents gardent leur rangement (D-898). Il est toujours entier : la place ne dépasse jamais la scène, et des agents nombreux se serrent sur leur ligne (D-883).
- Double clic sur un agent (`onAgentOpen`) ou sur le visage (`onFaceOpen`) : l'app s'ouvre. Le premier clic agit sans attendre.

## États
| `state.kind` | Ce qu'on voit |
|---|---|
| `rest` | Rien. `onRest` part quand la dernière animation est finie : l'app cache la fenêtre. |
| `listening` | Des vagues, et les mots en direct. Cinq lignes au plus, toujours les dernières ; un fondu en haut dit qu'il y a du texte avant ; la molette remonte, un nouveau mot revient à la fin (D-893). Un lecteur d'écran lit les mots nouveaux. Actions facultatives (« Envoyer », « Écrire »). |
| `typing` | Un champ sans cadre, qui prend le focus et grandit jusqu'à cinq lignes, le curseur toujours visible (D-893). Entrée envoie, Maj+Entrée va à la ligne, Échap ferme. À l'envoi, les mots rentrent dans l'icône. |
| `saying` | Une phrase courte. Les mots arrivent l'un après l'autre. `by` : l'agent qui parle, en gras. `marks` : ce qui est en gras, en italique ou en code dans `text`, qui ne porte aucun signe (D-904) ; ni bloc, ni lien. Les mots arrivent toujours un à un, le nom accessible est `text`. `undo` : « Annuler · 5 s ». |
| `asking` | La bulle, son objet et ses réponses. |
| `agents` | La ligne, ou les arcs si l'utilisateur les a choisis (`agentsLayout`). À l'ouverture, aucun agent n'est choisi. L'étiquette paraît quand la souris bouge sur un agent, ou au clavier par Tab, avec « Arrêter ». Elle part 0,2 s après la souris : le temps d'atteindre « Arrêter » ou le voisin. Un agent au repos montre seulement son nom : pas de `doing`. |

## Six gestes (D-731)
L'action en choisit un par le genre de son objet. Aucun module, aucun agent n'apporte le sien.
| `sheet.kind` | Pour | Ce qui bouge |
|---|---|---|
| `send` | un message, un fichier qui part | la lettre s'envole |
| `change` | une valeur corrigée | la nouvelle valeur part vers le document |
| `place` | un rendez-vous, une réservation | l'étiquette tombe dans sa case |
| `file` | un classement | les feuilles entrent dans le dossier |
| `launch` | une suite d'étapes | les étapes s'allument |
| `confirm` | tout le reste | la case se coche |

- L'app joue le geste en passant de `asking` à `saying` avec `gesture` : même `id` que la demande, le geste joue sur l'objet déjà là. Sans demande ouverte, l'objet revient, puis joue.
- Environ une seconde, puis la phrase. Le geste part au clic, sans attendre le service.
- Refusé : l'app repasse à `asking`, avec la raison dans `lead`. L'objet revient.
- Irréversible : l'app attend la confirmation du service avant de donner `gesture`.

## Options
`Companion`
| Option | Type | Défaut | Description |
|---|---|---|---|
| `name` | `string` | — (obligatoire) | Nom de l'assistant : nom accessible. |
| `place` | `CompanionPlace` | — (obligatoire) | Place de l'icône, en px CSS : `layout`, `side`, `x`, `y`, `bar`, `room`, `width` ; `home: { step }` s'il vit dans la barre. |
| `state` | `CompanionState` | — (obligatoire) | Voir États. |
| `recording` | `CompanionRecording` | aucun | `phase` (`opening`, `on`, `muted`), `meter`, `label`, `onStop`. Voir Signe d'enregistrement. |
| `face` | `ReactNode` | `Tuxedo` | Visage, en une couleur. |
| `isWorking` | `boolean` | `false` | L'anneau tourne autour du visage, pastille ouverte. |
| `team` | `CompanionTeam` | aucune | `agents`, `onAgent`, `onAgentOpen`, `onAgentTool` : son équipe au repos. Seulement avec `place.home`. |
| `stack` | `CompanionStack` | aucune | `cards`, `isOpen`, `front`, `isList`, `agent`, `hasKeyboard`, et ce que fait l'utilisateur : `onFront`, `onList`, `onClose`, `onCloseAll`, `onAnswer`, `onItem`, `onCheck`, `onReply`, `onTool`, `onField`, `onOpen`, `onSee`. Voir Pile. |
| `count` | `number` | `0` | Ce qui attend, sur son visage. Seulement avec `place.home`. |
| `onFaceOpen` | `() => void` | aucune | Double clic sur le visage. |
| `onFace` | `() => void` | aucune | Clic sur le visage. |
| `onFaceMenu` | `() => void` | aucune | Clic droit sur le visage : l'app ouvre son menu. |
| `onTool` | `(id) => void` | aucune | Action de `listening` ou `saying`. |
| `onDismiss` | `() => void` | aucune | Échap. |
| `onAreas` | `(areas) => void` | aucune | Zones où la souris agit. Ailleurs, l'app laisse passer les clics. Contient le signe. |
| `agentsLayout` | `"line" \| "arc"` | `"line"` | Comment se rangent les agents : un réglage de l'app, au choix de l'utilisateur. |
| `isPointerAway` | `boolean` | `false` | La souris est hors de ces zones, et l'app laisse passer les clics : la page ne voit pas la souris partir. L'étiquette d'un agent s'en va. |
| `onRest` | `() => void` | aucune | La scène est vide. Ne part pas tant que `recording` est là. |
| `isStill` | `boolean` | `false` | État final sans animation : captures. |

`Tuxedo` : `size` (16 px par défaut), `isBarred` (il se tait), `label` (nom accessible ; sans lui, décoratif).

`COMPANION_GESTURE_MS` : la durée de chaque geste.

## Accessibilité
- Phrase : `role="status"`, lue d'un coup, jamais mot par mot. Demande : `role="alertdialog"`, nommée par sa phrase et sa question ; elle ne prend pas le focus : l'app en cours garde le clavier.
- Signe : un groupe nommé par `label` ; la durée n'est pas annoncée à chaque seconde.
- Tout bouton se prend au clavier ; Échap ferme. L'étiquette d'un agent paraît aussi au focus du clavier, jamais à un focus posé par un clic. Son bouton porte toujours son nom.
- Pile : elle prend le focus seulement si la fenêtre a le clavier (`hasKeyboard`). ← → changent de carte, 1 à 9 répondent, `shortcut` lance un geste, V ouvre au centre (si l'icône est là et qu'aucun geste n'a la lettre), Suppr ferme, Maj+Suppr ferme tout. Aucune réponse n'est prise d'office : Entrée ne peut pas accorder par erreur ; seule une case d'une `checklist` qui a le focus la donne à Entrée (D-886). Les cartes de derrière sont `inert`.
- `prefers-reduced-motion` : ni geste, ni vagues, ni mots qui arrivent : le texte seul. L'anneau est plein, sans tourner.
- Contraste forcé : traits et anneaux prennent les couleurs du système.

## Contenu
- Phrase : cinq mots environ, sans point. Une demande : ce qui se passe, puis une question.
- Une réponse est un verbe. Trois au plus.

## À éviter
- Un bouton ou une réponse « Ouvrir », « Voir », « Lire » sous une carte : l'icône suffit. Deux réponses en avant.
- Une carte qui s'ouvre en grand d'un clic sur son corps, ou seule.
- Couper soi-même un texte avant de le donner, ou ajouter son bouton « Voir plus » : le socle résume et porte l'icône.
- Une surcharge de couleur, un geste propre à un module, une cloche, une tuile.
- Un agent choisi d'office, « se repose » ou « en attente » écrit : un état au repos ne s'écrit pas (D-865).
- Une liste d'agents dans un cadre ; un rangement qui change quand la pile arrive (D-898).
- Un bouton de repli, ou un « +3 », à la place d'un agent (D-872).
- Une animation au repos : l'icône du système ne réveille pas la page. Pendant un enregistrement, le signe redessine un seul tracé 5 fois par seconde au plus et sa durée une fois par seconde, sans animation CSS.
