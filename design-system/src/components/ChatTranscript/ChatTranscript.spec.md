# ChatTranscript
Statut : validé (2026-12-22) — Version : repères et retour en bas depuis 8.0.0 ; relevé virtualisé depuis 4.0.0 (D-697) ; écarts d'origine et marge en transition depuis 4.1.1 (D-699)
Validation : validé par l'utilisateur le 2026-12-22 (maquette) — dépôt Alfred, output/socle-nouveau/ (`6-conversation.png`) ; docs/validation/components/Chat-v1.html (Q10 A, Q11 A) ; docs/validation/components/ChatTranscript-virtualise-v1.html (D-697)

## Rôle
Zone défilante d'une conversation avec un agent : colonne centrée de 720 px qui reçoit les messages (`ChatMessage`) et le travail de l'agent (`ActivityGroup`, `WorkStatus`, `WorkSummary`). Elle suit la réponse en cours tant que l'utilisateur est en bas (D-375). Elle reçoit tout le fil et ne monte que les éléments à l'écran et à ses abords : une conversation de plusieurs centaines d'échanges s'ouvre aussi vite qu'une courte et se remonte jusqu'au début sans bouton ni saut (D-697).
Ne pas l'utiliser pour :
- un fil de commentaires ou de notifications : prendre `List` ou `NotificationCenter` ;
- un journal technique : prendre `LogViewer`.

## Anatomie
1. Zone défilante (obligatoire) : `section` nommée, focusable, marges 20 px en haut, 28 px sur les côtés (16 px sous 480 px), 24 px en bas, sans place réservée pour la barre (D-642).
2. Colonne (obligatoire) : 720 px au plus, centrée.
3. Ligne de contexte (si `context` et des messages) : texte centré `--fs-sm`, `--fg-2`, 4 px au-dessus du premier élément ; avec `contextDetail`, focusable, le détail en `Tooltip` (D-382).
4. Éléments (obligatoire) : un par enfant direct, chacun dans son propre bloc, sans contexte de formatage : les marges de deux voisins fusionnent comme dans un flux ordinaire (D-699). Seuls ceux de l'écran et d'une marge d'une hauteur visible (600 px au moins) au-dessus et au-dessous sont montés, plus le dernier ; un espace vide de la hauteur mesurée (ou estimée) tient la place des autres (D-697). La hauteur mesurée d'un élément est son pas : de son haut au haut de ce qui le suit, marge fusionnée comprise (D-699).
5. Emplacement vide (si aucun enfant) : `empty`, centré verticalement.
6. « Revenir en bas » (si l'utilisateur a remonté) : bouton carré de 28 px dans la marge de droite, hors du texte ; une flèche, en `--accent-text` si un contenu est arrivé ; les neuf carrés si l'agent travaille (D-748).
7. Repères (si `marks` a au moins deux messages, et 480 px de large au moins) : un trait de 10 × 3 px par message de l'utilisateur, dans la marge de gauche ; l'endroit lu en `--fg`. Au survol et au focus, la liste des messages, 400 px au plus (D-747). Au repos, 40 traits au plus, autour de l'endroit lu, sans leur texte.
8. Région d'annonce (cachée) : `aria-live="polite"`.

## Variantes
Aucune.

## Options
| Option | Type | Défaut | Description |
|---|---|---|---|
| `children` | `ReactNode` | aucun | Tout le fil : messages et travail de l'agent. Chaque enfant direct est un élément, avec une `key` stable ; un `Fragment` ou un fournisseur de contexte autour du fil en ferait un seul élément (D-697). |
| `label` | `string` | « Conversation » (i18n) | Nom de la zone. |
| `followKey` | `string \| number` | aucun | Change à chaque envoi de l'utilisateur : retour en bas et recollage. |
| `scrollKey` | `string` | aucun | Identifiant de la conversation : sa position de lecture et les hauteurs mesurées de ses éléments sont gardées ; en la rouvrant, on la retrouve telle quelle, et en bas le suivi continue (D-397, D-697). Changer de `scrollKey` reprend la position et les hauteurs de l'autre conversation, dans la même zone. |
| `announce` | `string` | aucun | Texte lu poliment quand il change (fin de réponse). Vide pendant l'écriture. |
| `marks` | `TranscriptMark[]` (`key`, `label`) | aucun | Messages de l'utilisateur, dans l'ordre : la `key` de l'enfant qui commence par le message, et son texte (D-747). |
| `isWorking` | `boolean` | `false` | L'agent travaille : « Revenir en bas » porte les neuf carrés (D-748). |
| `empty` | `ReactNode` | aucun | Contenu d'une conversation vide (`EmptyState`). |
| `context` | `string` | aucun | Ligne de contexte en tête du relevé : « Depuis Notes · 24/11/2026 09:03 » (D-382). |
| `contextDetail` | `string` | aucun | Détail de la ligne de contexte, en info-bulle (le modèle utilisé). |

## Exclus
- Pas de bouton « Afficher les messages précédents » ni de chargement par paquets : tout le fil est donné, le relevé ne monte que ce qui se voit (D-697, retire `hasEarlier` et `onShowEarlier`).
- Pas de recherche du navigateur (Ctrl+F) ni de lecture continue au lecteur d'écran au-delà des éléments montés : l'app qui en a besoin cherche dans ses données (D-697).
- Pas de hauteur d'élément donnée par l'app : la moyenne des hauteurs mesurées sert d'estimation (D-697).
- Pas d'en-tête ni de zone de saisie : la saisie est `ChatComposer`, hors du relevé.
- Pas de défilement animé, sauf vers un message choisi par l'utilisateur, déjà à l'écran ou proche (D-747).
- Pas de `className` ni de `style`.

## États
| État | Rendu |
|---|---|
| Collé en bas | La zone suit chaque changement de hauteur. |
| Remonté, rien de nouveau | « Revenir en bas ». |
| Remonté, nouveau contenu | Le même bouton, flèche en accent, nommé « Nouveaux messages ». |
| Vide | `empty` au centre. |
| Focus clavier | Anneau `--focus` à l'intérieur de la zone. |
| Avec contexte | Ligne centrée au-dessus du premier message ; absente si le relevé est vide. |

## Comportement
| Règle | Niveau de réglage | Test (story) |
|---|---|---|
| Dans le dernier tiers de la hauteur visible (100 px au moins), la zone suit le contenu (fragment, outil, image chargée) (D-396) | verrouillé | `CollageEnBas`, `SeuilDeCollage`, `ZoneDeReprise` |
| Remonté, un nouveau contenu change le nom du bouton en « Nouveaux messages » ; la position ne bouge pas | verrouillé | `CollageEnBas` |
| Seul un défilement vers le haut décroche le suivi : un événement de défilement lu après une croissance du contenu (grand bloc, image, outils) ne décroche pas (D-389) | verrouillé | `GrandBlocApresDefilement` |
| Le bouton ramène en bas, recolle, disparaît ; le focus reste sur la zone | verrouillé | `CollageEnBas` |
| Un changement de `followKey` (envoi) ramène en bas, même remonté | réglable par l'app (`followKey`) | `CollageEnBas` |
| Seul un changement de valeur de `followKey` est un envoi : un effet rejoué sans changement (React en mode strict) ne ramène pas en bas (D-697) | verrouillé | `RetourEnModeStrict` |
| `announce` est lu poliment, une fois, quand il change ; jamais mot à mot | réglable par l'app (`announce`) | `AnnonceDeFin` |
| Tout le fil est donné ; seuls l'écran, une marge d'une hauteur visible (600 px au moins) de chaque côté et le dernier élément sont montés. Le début s'atteint en défilant (D-697) | verrouillé | `LongueConversation` |
| Un élément qui change de hauteur au-dessus de la lecture (monté puis mesuré, image chargée) ne déplace pas ce qu'on lit : l'élément en tête de lecture reste en place (D-697) | verrouillé | `RemonterSansSaut`, `HauteurQuiChange` |
| La marge se monte en transition de React, par tranches entre les images ; seul un écran qui manque d'éléments (défilement plus rapide que le montage) les monte d'urgence. Une molette continue ne laisse jamais l'écran vide et ne fait rien sauter (D-699) | verrouillé | `MoletteContinue` |
| Une zone cachée ou pas encore dessinée ne mesure ni ne change ses éléments ; montrée, elle ne monte que l'écran et ses abords (D-699) | verrouillé | `ZoneCachee` |
| Les écarts entre éléments sont ceux d'un flux ordinaire : deux bulles 28 px, ligne de contexte → première bulle 8 px, bulle → travail et travail → bulle comme dans une colonne sans relevé (D-699) | verrouillé | `EcartsEntreElements` |
| Un clic ou une touche dans un élément (groupe déplié) garde cet élément en place, pas celui du dessus (D-697) | verrouillé | `GroupeDeplie` |
| Remonté, la réponse en cours qui grandit en bas ne déplace rien et nomme le bouton « Nouveaux messages » ; seul le dernier élément le déclenche, pas les mesures du dessus (D-697) | verrouillé | `HauteurQuiChange` |
| La position gardée (`scrollKey`) est l'élément en tête de lecture et l'écart à son haut : un long fil se rouvre sur le même message, au même endroit, que le relevé soit remonté ou garde sa zone (D-397, D-697) | réglable par l'app (`scrollKey`) | `RetourMemeEndroit`, `RetourDansUnLongFil`, `ChangerDeConversation` |
| Un trait par message ; un clic y remonte, même s'il n'est pas monté, et le fait briller (D-747) | réglable par l'app (`marks`) | `Reperes` |
| Alt + flèches passent d'un message à l'autre ; dans `ChatPage`, depuis toute la page (D-747) | réglable par l'app (`marks`) | `ChatPage` › `RemonterAMesMessages` |
| Remonté : « Revenir en bas » dans la marge de droite ; il ne couvre pas le texte (D-748) | verrouillé | `RevenirEnBas` |
| Ouvrir une ligne de travail finie la garde sous le pointeur ; la page ne saute pas en bas (D-748) | verrouillé | `OuvrirSansSaut` |
| L'ancrage de défilement du navigateur est coupé : seul le relevé décide | verrouillé | `RemonterSansSaut` |
| La ligne de contexte défile avec les messages ; son détail s'ouvre au survol et au focus clavier (D-382) | réglable par l'app (`context`, `contextDetail`) | `LigneDeContexte` |

## Contenu
- `announce` : une phrase courte, « Réponse terminée » ; pas le texte de la réponse.
- `label` : le titre de la conversation si l'écran en a plusieurs.
- `context` : une ligne courte, l'origine et le début de la conversation (« Depuis Notes · 24/11/2026 09:03 ») ; `contextDetail` : un complément non indispensable (le modèle).

## Densité
Colonne de 720 px dans les deux densités ; les tailles de texte suivent `--fs-*`.

## Clavier
Tab atteint la zone, puis la ligne de contexte si elle a un détail ; flèches, Page préc./suiv., Début et Fin la font défiler, jusqu'au premier et au dernier élément du fil (D-697). Tab ne parcourt que les éléments montés. Alt + ↑ et Alt + ↓ passent d'un message de l'utilisateur à l'autre (D-747). Les repères puis « Revenir en bas » s'atteignent au Tab après la zone. Les repères sont un seul arrêt : flèches, Début et Fin vont de l'un à l'autre.

## Accessibilité
- La zone est une `section` nommée (`region`), focusable pour défiler au clavier.
- Pas de `role="log"` : il lirait chaque fragment. La fin de réponse passe par `announce`.
- Chaque message est un `article` nommé par son auteur (`ChatMessage`).
- Les repères sont une `nav` « Vos messages » ; l'endroit lu porte `aria-current` (D-747).
- Les espaces qui tiennent la place des éléments non montés sont cachés au lecteur d'écran (`aria-hidden`) (D-697).

## Taille d'écran
La colonne prend toute la largeur sous 776 px. Sous 480 px : 16 px de marge, pas de repères.

## Erreurs
Sans objet : l'erreur d'un tour est un message de l'app dans le relevé.

## Placement
Au centre d'une page ou d'un panneau de chat, au-dessus de `ChoicePrompt` et de `ChatComposer`, alignés sur la même colonne de 720 px. Dans une page : enfant de `ChatPage`, qui pose le pied aligné (D-382). Les messages en attente ne sont pas dans le relevé (D-744).
Les fournisseurs du fil (`ImageViewerScope`, une limite d'erreur, un contexte de l'app) entourent `ChatTranscript`, jamais ses enfants : chaque enfant direct reste un élément (D-697). Avec `ImageViewerScope`, ← → parcourent les images des éléments montés.
Les marges de deux éléments voisins fusionnent : deux bulles de l'utilisateur qui se suivent restent à 28 px, comme avant la virtualisation (D-699).

## Composition
Contient `WorkSquares`, `Tooltip` (détail du contexte), un `Button` de React Aria et l'icône interne `ArrowDown`. Reçoit `ChatMessage`, `ActivityGroup`, `WorkStatus`, `WorkSummary`, `EmptyState`.

## Décisions
D-026, D-375, D-382, D-389, D-396, D-397, D-442, D-697, D-699, D-747, D-748

## Questions ouvertes
Aucune.
