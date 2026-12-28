# PreviewOverlay (calque d'aperçu)
Statut : validé (2026-12-19) — Version : depuis 3.13.0
Validation : docs/validation/components/FloatingPill-v1.html, Q5 (par délégation de l'utilisateur, 2026-12-19) ; feuilles : docs/validation/components/PreviewOverlay-v1-feuilles.html (2026-12-21) ; présentation : docs/validation/components/PreviewOverlay-v2-presentation.html (2026-12-22) ; en-tête fixe : docs/validation/components/Reunion-v1.html (2026-12-23) ; la feuille, le rappel et la liste : docs/validation/components/PreviewOverlay-v3-la-feuille.html (2026-12-23) ; les fichiers : maquette-visionneuse.html, validée par l'utilisateur dans Alfred (2026-12-23)

## Rôle
Montrer un contenu préparé avant d'agir (un courriel, un texte, un ticket), en plein écran, par-dessus tout ce que fait l'utilisateur, dans une fenêtre transparente sans bordure (D-687). Le système floute ce qui est derrière ; une feuille centrée montre le contenu ; la pastille d'action se pose en bas.
Ne pas l'utiliser pour :
- un aperçu dans la fenêtre de l'app : `Modal` ;
- un document à lire avec sa navigation : `DocumentViewer`, `ArtifactPreview`.

## Anatomie
1. Calque (obligatoire) : toute la fenêtre, **fond transparent** ; marges 32 px en haut, 16 px sur les côtés et en bas.
2. Feuille (obligatoire), centrée dans la place au-dessus de la pastille : 720 px au plus (`--overlay-sheet-w`), fond `--surface-raised`, bord `--line`, rayon `--radius-lg`, ombre `--shadow-lg`. Elle **suit le mode de l'app**.
   - Champs (`fields`, facultatifs) : une ligne chacun, libellé de 64 px en `--fg-2`, trait `--line` dessous.
   - Image (`image`, facultative) : la feuille passe à 1 200 px au plus (`--overlay-sheet-wide-w`) ; l'image prend sa largeur, sans marge, jamais agrandie au-delà de sa taille ; plus haute que l'écran, elle défile (D-712).
   - Corps (obligatoire sans image) : marges 12 × 16 px, interligne 1,5 ; il défile si la feuille dépasse l'écran.
   - Sources (`sources`, facultatives) : pied `--surface-side`, `--fs-sm` en `--fg-2` : « Repris de la mémoire : a · b ».
3. Pastille (`pill`, facultative) : en bas au centre, 16 px du bord, à la largeur de la feuille de texte : ses boutons restent sur une ligne (D-715) ; un `FloatingPill` à l'état `ask`.

## Variantes
- **Une feuille et sa pastille d'action** (défaut) : l'anatomie ci-dessus.
- **Des feuilles à lire** (`sheets`, D-718, D-867), sans bouton d'action (sauf avec `ask`) ni pastille : l'app garde sa propre pastille, dans une fenêtre posée par-dessus. Chaque feuille a le même cadre, rayon 10 px, 38 em de large : la tête reste en haut, le contenu défile, les pièces jointes restent en bas. Un fondu dit de quel côté le texte continue, en bas comme en haut. Un tableau de cinq colonnes ou plus élargit sa feuille à 54 em (D-874).
  - Tête : l'en-tête d'un message (`message`), le titre, la petite ligne (`caption`), les champs courts en colonnes (`fields`).
  - Message reçu : `Avatar`, nom, date courte. Destinataires et nombre de copies seulement s'il y en a plusieurs. Un clic ouvre l'en-tête entier (`details`).
  - Message à envoyer (`isDraft`) : chaque destinataire, copie et copie cachée se voit toujours, une ligne par rôle. Un clic ouvre les adresses ; `isAddressShown` en montre une d'office.
  - Repliés sous le contenu : `extras` (« Signature et mentions »), puis `earlier`, les messages précédents, une ligne chacun. Ils se montent à l'ouverture.
  - `stack` (défaut) : une feuille ; la précédente et la suivante dépassent derrière, leur texte caché.
  - `row` : côte à côte, même haut. 2 au plus, 3 dès 1 920 px. En trop : la suivante dépasse derrière la dernière.
  - `recall` (D-868) : un contenu à juger (`mainId`) au centre. Ceux dont il parle tiennent chacun sur une ligne, en tête de sa feuille. Une ligne ouvre son contenu à gauche, à la même taille.
  - `list` (D-869) : une suite de textes. La liste à gauche (qui, quoi, quand, premiers mots), un seul contenu à droite. La feuille garde sa taille d'un contenu à l'autre ; la ligne lue reste visible.
  - Une image seule, sans texte, se montre nue, son nom dessous. Une page très haute (plus de 2,3 fois sa largeur) garde sa largeur et défile.
  - Le texte suit l'écran : 13 px sur 1 280 × 720, 14 px sur 1 440 × 900, 16 px sur 1 920 × 1 080 ; ses composants (`Text`, `Markdown`) aussi (D-867).
  - `present` (D-720, D-876) : une suite à parcourir, de tout type, ou les pages d'un seul document. Un élément en grand, aussi grand que la place le permet. Tout en haut, la bande des vignettes (72 × 45 px, numéro dessous ; 13 au plus, elle glisse avec celle de devant, cernée d'accent) : le contenu en petit, sinon l'icône de son type. Sous la bande : « 4 / 10 », le nom, la petite ligne, et les gestes d'un fichier en icônes. La bande reste en haut, où que soit la pastille ; un élément seul n'a pas de bande.
  - Un récit (`narration`, D-877), en `present` : les mots se lisent sous l'élément, dans une carte centrée de 46 em au plus et de deux lignes. Ils s'éclairent un à un pendant `lasts` ; un texte plus long passe à la suite, phrase par phrase. La vignette de devant se remplit d'un filet d'accent. En pause, tout s'arrête sur place et une icône le dit ; une autre icône dit que le son est coupé. La place des mots est réservée : l'image ne bouge pas. Mouvement réduit : ni mot qui s'éclaire, ni filet ; les phrases se remplacent sans fondu.
  - Un fichier (`file`, D-876), en `present`, se montre selon son type :
    - une image, une diapositive ou une vidéo : nue ;
    - un PDF ou un Word en hauteur : ses pages défilent, 56 em de large au plus, sans barre d'outils ;
    - un document en largeur (diapositives), seul : page par page, une vignette par page. Celle de devant se dessine d'abord, puis ses deux voisines, puis les vignettes. Rien d'autre n'est monté ;
    - un classeur ou un CSV : la grille, ses feuilles en onglets dessous ; un petit tableau grandit jusqu'à remplir la place, au plus 1,8 fois la taille de lecture (D-877) ;
    - un son ou une vidéo : un bouton, la position ;
    - du texte, du code : la feuille, sans son nom, déjà au-dessus ;
    - une page web (`page`, D-902) : la page nue, centrée, sans feuille ni barre. Voir « Page web » ;
    - tout le reste, ou un fichier abîmé, protégé ou absent : sa fiche. Icône, nom, raison, et les gestes en toutes lettres.
  - `fill` (D-860) : l'en-tête d'une feuille reste en place, son contenu défile seul et suit sa fin s'il est en direct. Pour `MeetingTranscript variant="sheet"`.
  - 80 px restent libres au bord de la pastille (`clearEdge`).

## Page web (`file.page`, D-902)
- La page s'affiche dans un cadre isolé : ni script, ni réseau. Ses styles en ligne, ses images et polices `data:` ou `blob:` seulement. `script`, `base`, `meta http-equiv`, `link`, les cadres et les attributs `on…` sont retirés. Ses images locales passent par `resolveImage` ; une image illisible ou lente ne retient pas la page.
- Diapositive : la page est posée dans une fenêtre virtuelle de 1 280 × 720. Si rien ne dépasse (2 px près, ses animations d'entrée finies), elle se voit entière en 16:9, au plus grand qui tient, agrandie aussi. Trop large (1 920 × 1 080, 1 600 × 900), la fenêtre virtuelle prend sa largeur, 2 560 au plus.
- Page à lire : ce qui dépasse encore en hauteur. Le cadre prend toute la place, à l'échelle 1 (réduite si la largeur ne tient pas), et défile : molette, haut et bas, Page préc. et suiv., ancres.
- La page est cachée jusqu'à sa mesure, 500 ms au plus. Un changement de place change l'échelle, sans la recharger. Ses animations CSS jouent à chaque arrivée ; la réduction des mouvements lui parvient.
- Souris : un calque au-dessus du cadre la reçoit (liens, molette). Le clavier reste à la vue. La page n'a ni survol ni sélection de texte.

## Options
| Option | Type | Défaut | Description |
|---|---|---|---|
| `label` | `string` | — (obligatoire) | Nom du contenu : nom accessible de la feuille. |
| `fields` | `{ label, value }[]` | aucun | Champs d'en-tête : « À », « Objet ». |
| `image` | `{ src?, alt, status?, onRetry? }` | aucune | Image à juger : une maquette, une capture. Sans `src` : chargement. |
| `children` | `ReactNode` | — (obligatoire sans `image`) | Corps : `Text`, `Mark`, `Markdown` ; sous l'image, séparé par un trait. |
| `sources` | `{ label?, items: string[] }` | aucune | Pied ; `label` par défaut « Sources » (i18n). |
| `pill` | `ReactNode` | aucune | La pastille d'action (`FloatingPill`). |
| `onDismiss` | `() => void` | aucune | Échap, quand le focus est dans le calque. |

Avec `sheets`, à la place des options ci-dessus :

| Option | Type | Défaut | Description |
|---|---|---|---|
| `sheets` | `PreviewSheet[]` | — (obligatoire) | Un contenu par feuille ; voir le tableau suivant. |
| `frontId` | `string` | la première | La feuille de devant ; en `row` avec trop de feuilles, la première montrée. |
| `arrangement` | `"stack" \| "row" \| "recall" \| "list" \| "present"` | `"stack"` | Un contenu ; à voir ensemble ; un contenu à juger et ceux dont il parle ; une suite de textes ; une suite de tout type ou les pages d'un document. |
| `mainId` | `string` | la dernière | `recall` : le contenu à juger. `frontId` : lui, ou celui ouvert à côté. |
| `clearEdge` | `"top" \| "bottom"` | `"bottom"` | Le bord où l'app garde sa pastille. |
| `onBrowse` | `(id) => void` | aucune | La feuille à mettre devant : flèches, clic derrière. |
| `onDismiss` | `() => void` | aucune | Échap, clic sur le fond. |
| `ask` | `SheetAsk` : `{ question, answers, note?, problem?, isBusy?, onAnswer, onNote? }` ; une réponse : `{ id, label, hint?, isPrimary? }` | aucune | À juger : la vue devient **une seule fenêtre** (D-892), voir ci-dessous. Stories `AJuger…`. |
| `narration` | `SheetNarration` | — | En `present` : ce que l'app raconte devant l'élément de devant (D-877). `text` ; `said?` (caractères déjà dits avant une reprise, au début d'une phrase) ; `lasts?` (secondes, pour ce qui reste à dire) ; `state` (`waiting` \| `speaking` \| `paused` \| `done`) ; `isMuted?` (le son est coupé, les mots avancent seuls). |
| `isLeaving` | `boolean` | `false` | La fenêtre se ferme : les feuilles s'effacent d'un fondu (`--dur-base`) et ne répondent plus à la souris. L'app les garde jusqu'à la fin. |

Une feuille (`PreviewSheet`) :

| Option | Type | Description |
|---|---|---|
| `id`, `title` | `string` | Obligatoires. Le titre est l'objet entier : il passe à la ligne. |
| `caption` | `ReactNode` | Petite ligne sous le titre : un texte, ou `MeetingTime` pour une durée en direct. |
| `message` | `{ from?, to?, cc?, bcc?, date?, isDraft?, details? }` | L'en-tête d'un message. Une personne : `{ name, address?, isAddressShown? }`. |
| `fields` | `{ label, value }[]` | Champs courts : « Statut », « Priorité ». |
| `excerpt` | `string` | Les premiers mots, pour une ligne de `list` ou de `recall`. |
| `children` | `ReactNode` | Le contenu. |
| `image`, `thumbnail` | `{ src?, alt, status?, onRetry? }`, `string` | Image à juger, et sa vignette plus légère. |
| `sources` | `{ label?, items }` | Sous le contenu. |
| `extras` | `{ id, label, children }[]` | Repliés sous le contenu. |
| `earlier` | `{ id, author, date?, excerpt?, children }[]` | Messages précédents, du plus récent au plus ancien. |
| `files` | `{ name, size? }[]` | Pièces jointes : nom entier et taille, toujours visibles. |
| `fill` | `boolean` | Le contenu défile lui-même (D-860). |
| `file` | `SheetFileView` | Ce contenu est un fichier, en `present` (D-876). `icon` ; `gestures` (`{ id, label, icon, onPress }[]`) ; `document` (`{ name, src? \| data?, type?, loadPdf?, loadOffice?, page?, onPageChange?, onOpen? }`, sans source : en préparation) ; `media` (`{ kind, src, isPlaying?, onPlayingChange?, position?, onProgress?, onEnded?, onError? }`, D-903) ; `page` (`{ html, onLink?, onLocalLink?, resolveImage? }`, D-902, D-903) ; `isWide` ; `failure`, la raison de sa fiche. |

### À juger (`ask`, D-884, D-892)
Une seule fenêtre : un cadre, un fond, une ombre, centrée. Sa hauteur est celle du contenu, jusqu'à l'écran moins les marges.
1. Tête : la question, **en entier et une seule fois** ; la croix, avec l'info-bulle « Fermer, la question reste en attente » (`onDismiss`). Six lignes au plus (quatre sous 700 px de haut), puis elle défile, avec un fondu (D-894). Une feuille dont le titre est la question ne l'écrit pas une seconde fois.
2. Milieu : le contenu, qui défile seul. Les cinq dispositions y restent. En pile, la précédente et la suivante dépassent dans la fenêtre ; en côte à côte avec trop de feuilles, c'est une pile.
3. Barre d'actions, séparée par un trait, toujours visible : la note et les réponses, rien d'autre. Une erreur (`problem`) tient sur une ligne. Les réponses sont entières (D-887), une seule en avant, chacune avec son info-bulle (`hint`, sinon le libellé). Entrée envoie la note.
Des réponses courtes qui tiennent sur une ligne sont des boutons. Sinon, ou avec un `detail`, c'est une liste où **chaque ligne est le bouton** (D-897) : sa lettre, son texte entier, son détail. La lettre et le chiffre choisissent, sauf pendant une saisie. La liste prend au plus 40 % de la hauteur (30 % sous 700 px), puis défile avec un fondu. Le titre, le texte et la note partent du même bord (D-894).

Échap et le clic sur le fond gardent leur effet. Sans `ask`, rien ne change.

## Exclus
- Pas de bouton d'action dans une feuille de `sheets` : l'action se dit ou s'écrit (D-718). Un clic déplie un détail ou change de contenu (D-867). Pour un fichier : l'ouvrir ailleurs, le montrer dans son dossier, le copier, lire un son ou une vidéo (D-876).
- Fichier : pas de zoom, de recherche ni d'annotation ; son application les fait.
- Pas de résumé : la feuille ne coupe ni un objet, ni un destinataire d'un message à envoyer, ni un nom de fichier.
- Pas de fond ni de flou CSS : le flou vient de l'effet natif de la fenêtre (macOS : vibrancy ; Windows : Acrylic), réglé par l'app.
- Sans `ask`, pas de barre de titre, pas de bouton de fermeture dans la feuille : les actions sont dans la pastille, Échap ferme.
- Pas de `className`.

## États
| État | Rendu |
|---|---|
| Contenu long | La feuille tient dans l'écran, son corps défile ; la pastille reste visible. |
| Sans champs ni sources | Le corps seul. |
| Image en lecture | Squelette 16:10 à la largeur de la feuille ; la pastille et ses actions sont déjà là. |
| Image seule en lecture (`sheets`) | Le cadre 16:10 sur sa surface, son squelette, et le nom de l'image dessous. |
| Image en échec | « Image indisponible » et « Réessayer » dans la feuille ; la pastille reste utilisable. |
| Page web en lecture ou en mesure | La place reste vide, 500 ms au plus après l'arrivée. Mesure impossible : la page en 16:9. |
| Document en lecture | Le cadre 16:10 et son squelette ; le nom et la bande sont déjà là. |
| Son ou vidéo piloté par l'app (D-903) | `position` (`{ at, token }`) : aller à `at` secondes, à l'ouverture aussi ; un autre `token` rejoue la demande. `onProgress` (`{ position, duration }`, 4 fois par seconde au plus), `onEnded`, `onError`. Lecture refusée par le navigateur : `onPlayingChange(false)`. Aucun dessin nouveau. |
| Son ou vidéo que le poste ne lit pas | Sa fiche : « Ce poste ne sait pas lire ce fichier. » |
| Mouvements réduits | La feuille apparaît sans montée. |

## Comportement
| Règle | Niveau de réglage | Test (story) |
|---|---|---|
| Fond transparent ; feuille nommée, décrite par ses sources ; pastille sous la feuille ; Échap : `onDismiss` | verrouillé | `Courriel` |
| Sans champs ni sources : ni liste, ni description | réglable par l'app | `TexteSeul` |
| Contenu long : le corps défile, la pastille reste dans la fenêtre | verrouillé | `ContenuLong` |
| Image : feuille large, image entière en largeur, pastille dans la fenêtre | verrouillé | `Maquette` |
| Image en lecture ou en échec : actions présentes, « Réessayer » | verrouillé | `MaquetteEnLecture`, `MaquetteEnEchec` |
| Feuilles : aucun bouton, fond transparent, Échap sans clic avant | verrouillé | `UneFeuille` |
| `row` : même haut, même largeur, sans recouvrement | verrouillé | `DeuxFeuilles` |
| `row` : 2 ou 3 selon l'écran ; en trop, la flèche fait venir la suivante | verrouillé | `TroisFeuilles` |
| `stack` : flèches et clic derrière changent celle de devant ; un clic derrière ne ferme pas | verrouillé | `Pile` |
| `fill` : la feuille ne défile pas, son contenu défile ; Page haut remonte dans les phrases | verrouillé | `Reunion` |
| Tableau de cinq colonnes ou plus : feuille de 54 em (D-874) | verrouillé | `GrandTableau` |
| Message reçu : l'en-tête entier, la signature et chaque message précédent s'ouvrent d'un clic | verrouillé | `Message` |
| Message à envoyer : destinataires, copies, copies cachées et pièces jointes visibles sans clic ; les adresses s'ouvrent | verrouillé | `MessageAEnvoyer` |
| `recall` : au centre ; la ligne, ou la flèche gauche, ouvre à côté sans rétrécir ; la flèche droite referme | verrouillé | `Rappel` |
| `list` : au centre, taille fixe ; flèches et clic ; pas de boucle ; la ligne lue reste visible | verrouillé | `Liste` |
| Image seule : nue, son nom dessous ; page très haute : elle défile | verrouillé | `ImageSeule`, `ImageEnLecture`, `PageHaute` |
| Compte rendu et transcription côte à côte, même hauteur | verrouillé | `ReunionEtCompteRendu` |
| `present` : « 4 / 10 », bande des numéros, aucun bouton ; flèches, Début, Fin, numéro puis Entrée ; pas de boucle ; Échap | verrouillé | `Presentation` |
| `present`, fichiers : chaque type a son affichage ; abîmé, absent ou inconnu : la fiche et ses gestes | verrouillé | `SuiteMelangee`, `SonIllisible` |
| `present`, un document de 100 pages : page par page, trois pages et 13 vignettes montées, « 42 » puis Entrée | verrouillé | `CentDiapositives` |
| `present`, page web : diapositive entière (fluide et fixe), image, lien, script retiré, flèches à la vue | verrouillé | `PageDiapositive` |
| `present`, page animée : l'entrée ne la fait pas passer en page à lire | verrouillé | `PageAnimee` |
| `present`, page longue : échelle 1, molette, flèches et Page défilent | verrouillé | `PageLongue` |
| `present` : longue suite, 13 vignettes autour de celle de devant ; contenu à lire dans la feuille, au centre même avec une longue petite ligne | verrouillé | `PresentationLongue` |

## Contenu
Le contenu tel qu'il partira. Les passages repris d'une source sont dans `Mark` ; leurs sources sont listées dans le pied.

## Densité
Identique en web et en desktop.

## Clavier
Avec `sheets` : le calque prend le focus à l'ouverture ; gauche et droite parcourent, haut, bas et Page défilent la feuille de devant, Échap ferme. Sans boucle en `recall` et en `list`. Tab va aux plis et aux lignes ; Entrée les ouvre. En présentation aussi : Début et Fin vont aux bornes ; un numéro tapé puis Entrée (dans les 2 s) va à cet élément ; pas de boucle.
Échap appelle `onDismiss`. Tab va de la feuille (son corps s'il défile) aux actions de la pastille.

## Accessibilité
Feuille : `article` nommé par `label` (ou `title`), décrit par les sources. Avec `sheets`, chaque feuille dit son rang ; celles de derrière sont cachées aux lecteurs d'écran, leur texte aussi. En présentation, la bande est cachée aux lecteurs d'écran ; la ligne du nom (« 4 / 10 », le nom) est annoncée à chaque changement ; une image seule est une `figure` nommée. L'image porte son texte de remplacement (`alt`). Champs et destinataires : listes de définitions (`dl`). Plis et lignes : boutons avec `aria-expanded` ; un pli fermé est inerte. `list` : la ligne lue porte `aria-current`.

## Taille d'écran
Toute la fenêtre ; feuille réduite à la largeur moins 32 px sous 592 px (1 232 px avec une image).

## Erreurs
Une image illisible se dit dans la feuille ; les autres pannes, dans la pastille.

## Placement
Fenêtre plein écran sur l'écran actif, transparente, sans bordure, toujours au premier plan ; effet natif de flou. Côté app (Tauri) : `transparent: true`, `decorations: false`, `alwaysOnTop: true`, effet de fenêtre `windowEffects` (macOS : `hudWindow` ou `underWindowBackground` ; Windows : `acrylic`).

## Composition
`FloatingPill` en bas ; `Text`, `Mark`, `Markdown` dans le corps ; `Avatar` et `DescriptionList` dans l'en-tête d'un message.

## Décisions
D-902, D-877, D-876, D-874, D-869, D-868, D-867, D-866, D-860, D-720, D-718, D-712, D-687, D-686, D-683

## Questions ouvertes
Aucune.
