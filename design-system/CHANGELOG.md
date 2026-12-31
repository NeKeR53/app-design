# Changelog — socle-ui

Versions selon semver (règle 6 du skill design) : une nouvelle option facultative est une version mineure ; un changement qui casse l'existant est une version majeure, avec une note de migration. Exception : casser un composant marqué « expérimental » dans sa spec est une version mineure, avec la même note.

## [9.25.1] — 2026-12-31

### Corrigé
- `ScheduleGrid`, `Marker` : le trait « aujourd'hui » et les tirets de jalon passent derrière les barres et ne barrent plus leur texte. Ils restent visibles sur les cases, les bandes et la ligne des jalons.

## [9.25.0] — 2026-12-28

### Ajouté
- `Companion`, `saying.marks` (`CompanionMark`) : du gras, de l’italique et du code court dans la phrase de la barre (D-904).

## [9.24.0] — 2026-12-28

### Ajouté
- `PreviewOverlay`, `file.media` : `position`, `onProgress`, `onEnded`, `onError`. Une app pilote la lecture et sait où elle en est (D-903).
- `PreviewOverlay`, `file.page.onLocalLink` : un lien vers un fichier (une vidéo du disque) part à l’app (D-903).

## [9.23.0] — 2026-12-28

### Ajouté
- `PreviewOverlay`, `file.page` : une page web se voit entière en 16:9, ou se lit en défilant, dans un cadre isolé sans script (D-902).

## [9.22.1] — 2026-12-27

### Corrigé
- `Markdown`, `spoken` : une étiquette sur plusieurs lignes ne dépasse plus la colonne à droite (D-900).

## [9.22.0] — 2026-12-27

`Companion` est expérimental : le nouveau rangement par défaut tient dans une version mineure.

### Changé
- `Companion` : les agents gardent le même rangement avec ou sans pile. Sans place dans la barre, ils sont sur une ligne juste à côté, et non plus en arcs (D-898).

- `Markdown`, `spoken` : la phrase dite est une étiquette dans sa ligne, avec un contour et de l'espace (D-900).
- `Companion`, `toSee` : des morceaux de texte et des liens, à la place d'une ligne muette ; un seul texte marche toujours (D-901).

### Corrigé
- `Companion`, carte : le sujet et la demande ne sont plus coupés (D-899).

### Ajouté
- `Companion` : `agentsLayout`, `"line"` (défaut) ou `"arc"`. Type `CompanionAgentsLayout`.
- `CompanionStack.onSee`, `CompanionItem.isLink`, type `CompanionLink`.

## [9.21.1] — 2026-12-27

### Corrigé
- `Companion` et `PreviewOverlay` avec `ask` : l'info-bulle d'une réponse ou d'une ligne à choisir ne couvre plus un autre geste ; elle se pose à côté du cadre quand les gestes sont empilés (D-895).
- `Companion` : le titre d'une ligne n'est plus coupé (D-896).

### Changé
- `Companion` et `PreviewOverlay` avec `ask` : des réponses qui ne tiennent pas sur une ligne ne sont plus de gros boutons empilés. Chaque ligne est le bouton, avec sa lettre et son texte entier ; la lettre, le chiffre et le clic choisissent (D-897). Les lignes à choisir (`hasItemChoice`) prennent le même dessin.

### Ajouté
- `Tooltip` : `isBesideFrame` (D-895).
- `Companion`, réponses, et `SheetAsk` : `detail`, ce que veut dire un choix.
- Message `companionOption`.

## [9.21.0] — 2026-12-27

`Companion` est expérimental : ces retraits tiennent dans une version mineure.

### Changé
- `Companion`, pile : la carte est un résumé court (D-889). Les réponses sont entières, en une ligne ou une par ligne, avec un contour (D-891).
- `PreviewOverlay` avec `ask` : une seule fenêtre, le titre et la croix, le contenu qui défile, la barre d'actions (D-892).
- `Companion` : la dictée et la saisie tiennent en cinq lignes (D-893). « Voir en grand » devient « Ouvrir au centre de l'écran » (message `companionOpen`).
- À juger : le titre est la question, en entier ; les boutons sont tous sur une ligne ou tous empilés ; un fondu dit ce qui continue (D-894).

### Ajouté
- `CompanionCard` : `canOpen`, `toSee`. `hint` sur `CompanionAnswer`, `CompanionTool` et `CompanionItem`, et sur les réponses de `SheetAsk`. Messages `companionMore`, `overlayCloseAsk`.

### Retiré (migration)
- `CompanionCard.preview`, `isGrowable`, `isBrief` : donner `toSee` et `canOpen`.
- Réponse `isOpener` : donner `canOpen`. `field.send`, `field.skip` : la note s'envoie par Entrée.
- `SheetAsk.request`. Messages `companionShowAll`, `companionShowLess`.

## [9.20.0] — 2026-12-27

### Ajouté
- `ChatMessage` : option `context` (D-888). Ce que l'app joint au message tient sous un petit « i » à gauche de la bulle, avec un volet au survol, au focus clavier ou au clic. Message `messageContext`.

## [9.19.1] — 2026-12-27

### Corrigé
- `Companion` : un libellé de réponse n’est plus jamais coupé (D-887). Dans la carte, les réponses passent à la ligne ; un libellé plus large que la carte passe sur deux lignes dans son bouton. Au centre et dans la grande vue (`PreviewOverlay`), les réponses font de même. Une ligne qui tient ne change pas.

## [9.19.0] — 2026-12-26

### Ajouté
- `Companion`, pile : la carte « suite » (D-886) : `meta`, `isWide`, `checklist`, `columns`, `onCheck`. Types `CompanionCheck` et `CompanionLine`. Message `companionExcerpt`.

## [9.18.1] — 2026-12-26

- Grande vue, présentation (un contenu seul) : la demande, la question et la note paraissent au bas, comme dans les autres
  dispositions (D-884). Les chiffres et les flèches tapés dans la note ne feuillettent plus les contenus.

## [9.18.0] — 2026-12-26

### Ajouté
- `Companion`, pile : carte à juger (D-884) : `request`, `preview`, `isGrowable`, `problem`, `field.value`, `field.send`, `field.skip`, réponse `isOpener`, `onOpen`.
- `PreviewOverlay`, avec `sheets` : option `ask`, la demande, la question et la note au bas de la vue (D-884).
- `Markdown` : option `spoken`, la phrase dite à voix haute (D-885). Icône `Volume2`, message `markdownReplay`.

### Modifié
- `Companion` : une carte agrandie fait 600 px de large au plus (560 avant).

## [9.17.0] — 2026-12-26

### Ajouté
- `Companion`, pile : option `subject` d'une carte, et `line` pour la liste (D-882).

## [9.16.0] — 2026-12-26

### Modifié
- L'icône d'un agent n'a plus de fond (D-880) : un trait teinté ou à l'encre, un logo entier de la même taille. `Sidebar.Mark` et `ProfilePanel` perdent aussi leur fond pour une personne ou un compte.
- `Companion` : un agent posé sur le bureau (arc, barre des tâches) a un disque neutre, à la place du contour (D-880).
- Dans la bande, toutes les icônes ont la taille des pages (D-880) : un dessin plein a 15 px ; le compte et l'avatar d'une section d'entité aussi.

### Ajouté
- `isAgent` : `Avatar`, `Job`, `GridTile`, `CheckTile`, les objets des listes et les `item` des Réglages.

## [9.15.3] — 2026-12-26

### Corrigé
- `Companion`, pile : « 1 à voir » reste entier aussi, avec plus de dix agents. Sans place, il se pose entre la barre et la pile (D-883).

## [9.15.2] — 2026-12-26

### Corrigé
- `Companion`, pile : avec beaucoup d'agents, le compte (« 1 sur 12 ») ne sort plus de la scène. Sans place, il se pose entre la barre et la pile ; sur la ligne des agents, ce sont eux qui se serrent (D-883).

## [9.15.1] — 2026-12-26

### Corrigé
- `IconButton` : l'anneau du micro ouvert (`activity="recording"`) prend l'arrondi du bouton. Rond, il laissait voir un survol carré (D-881).

## [9.15.0] — 2026-12-26

### Ajouté
- `Companion`, pile : « Tout voir » sous un texte, un contenu ou un code coupé ; la carte grandit sans sortir de la fenêtre, puis « Réduire » (D-879). `CompanionCard.isBrief` : `content` en aperçu.

### Modifié
- `Companion`, pile : un clic sur le corps d'une carte ne déplie plus un texte long ; l'aperçu fait 88 px (D-879).

### Corrigé
- `Companion`, pile : au clavier, les flèches marchent encore après un bouton pris dans la carte précédente.

## [9.14.1] — 2026-12-24

### Corrigé
- `Companion`, pile : quand les agents tiennent dans la barre mais pas le compte (« 1 sur 4 », « Tout fermer »), la carte se pose après lui. Il ne couvre plus son heure ni « Fermer » (D-878).

## [9.14.0] — 2026-12-23

### Ajouté
- `Companion` : `stack`, une pile de notifications à côté de la barre. Une carte à la fois, une liste, le plan d'un agent, au clavier aussi (D-878).
- `Companion` : `count`, `onFaceOpen`, et `onAgentOpen` pour le double clic (D-878).
- `notifications.setWaiting(n)` : la cloche porte le compte de l'app, le même que sur son icône (D-878).

### Modifié
- `Companion` (expérimental) : `count` remplace `hasNews`. Migration : `hasNews={n > 0}` devient `count={n}` (D-878).

## [9.13.0] — 2026-12-23

### Ajouté
- `PreviewOverlay`, `sheets` en `present` : `narration`, les mots de l'app sous l'élément montré, au rythme de la voix ; pause, son coupé, avancée sur la vignette (D-877).

### Modifié
- `PreviewOverlay`, `present` : un petit classeur ou un petit CSV grandit pour se lire de loin (D-877).

## [9.12.0] — 2026-12-23

### Ajouté
- `PreviewOverlay`, `sheets` en `present` : `file`, un fichier de tout type (document, classeur, son, vidéo), ses trois gestes, sa fiche quand il ne se montre pas ; un document seul se parcourt page par page (D-876).
- `DocumentViewer` : CSV et TSV (D-876).

### Modifié
- `PreviewOverlay`, `present` : la bande reste en haut, celle de devant est cernée d'accent, le nom est sans fond (D-876).

### Corrigé
- `DocumentViewer` : un document Office protégé par un mot de passe se dit, au lieu de « fichier abîmé » (D-876).

## [9.11.0] — 2026-12-23

### Ajouté
- `notifications.markRead(...ids)` : marque des lignes de la cloche comme lues, quand l'utilisateur les a lues ailleurs dans l'app (D-875).

## [9.10.1] — 2026-12-23

### Corrigé
- `Markdown`, tableau large : aucun mot coupé, montants sur une ligne, le tableau défile seul et s'efface du côté où il continue (D-874).
- `PreviewOverlay`, `sheets` : le texte défilé s'efface sous le titre ; un tableau de cinq colonnes ou plus élargit sa feuille (D-874).

## [9.10.0] — 2026-12-23

### Modifié
- `Companion`, `asking` : `onOpenSheet` est une icône « Voir en grand » dans le coin de la bulle. Un clic sur l'objet ou sur la bulle n'ouvre plus rien (D-873).

### Corrigé
- `Companion`, agents : la souris s'écoute sur leur groupe, plus sur tout le document (D-569).

## [9.9.0] — 2026-12-23

### Ajouté
- `Companion` : `place.home`, `team`, `hasNews`, `onFaceMenu`. L'assistant vit dans la barre des tâches avec son équipe, au repos aussi (D-872).
- `ChoiceDrawing` : `taskbar`, l'assistant près de l'heure ou avec les applications (D-872).

## [9.8.2] — 2026-12-23

### Ajouté
- `PreviewOverlay`, `sheets` : `isLeaving`, les feuilles s'effacent pendant que la fenêtre se ferme (D-871).

## [9.8.0] — 2026-12-23

La grande vue, direction A « La feuille » (D-867 à D-870).

### Ajouté
- `PreviewOverlay`, `sheets` : `message`, `fields`, `excerpt`, `extras`, `earlier` et `files` ; types `SheetMessage`, `SheetPerson`, `SheetEarlier`, `SheetExtra`, `SheetFile` (D-867).
- `PreviewOverlay` : `arrangement="recall"` avec `mainId`, et `arrangement="list"` (D-868, D-869).
- `Markdown` : `marks`, type `MarkdownMark` (D-870).
- Icône `FileSpreadsheet`. Messages `sheet*`.

### Modifié
- `PreviewOverlay`, `sheets` : texte de 13 à 16 px au lieu de 13 à 24 px, feuille de 38 em, rayon 10 px. La petite ligne passe sous le titre. La tête reste en place, le contenu défile. Une image seule porte son nom (D-867).

## [9.7.1] — 2026-12-23

### Corrigé
- `PreviewOverlay`, `present` : une petite ligne longue ne décale plus la suite vers la droite (D-866).

## [9.7.0] — 2026-12-23

### Ajouté
- `Companion` : `isPointerAway`, la souris a quitté les zones de la fenêtre (D-865).

### Modifié
- `CompanionAgent.doing` est facultatif : un agent au repos montre seulement son nom (D-865).

### Corrigé
- `Companion`, agents : aucun agent n'est choisi à l'ouverture. Son étiquette paraît sous une souris qui bouge, ou au clavier, et part avec elles (D-865).

## [9.6.0] — 2026-12-23

La réunion en direct (D-858 à D-861). Maquette validée le 2026-12-23.

### Ajouté
- `MeetingTranscript` et `MeetingTime` : une réunion à lire pendant qu'elle se dit, puis après (D-859).
- `Companion` : `recording`, le signe d'un enregistrement en cours (D-861).
- `PreviewOverlay`, `sheets` : `fill`, l'en-tête reste et le contenu défile ; `caption` accepte un élément (D-860).
- `SoundWave` : `meter`, un son en direct sans rendu React ; types `SoundMeter` et `SoundMeterReading` (D-858).
- Icônes `MicOff` et `MonitorSpeaker`. Messages `meeting*`.

### Corrigé
- `FolderCards` : l'anneau du dossier ouvert suit le contour entier, onglet compris. L'onglet de la première rangée n'est plus coupé (D-863).
- Sur Mac, le cadre d'un choix au bord d'une section n'est plus coupé : `SettingsPage`, `Page`, `FormPage`, `Drawer`, `List` (D-864).

## [9.5.2] — 2026-12-23

### Corrigé
- `IconButton` avec `hue` : la tuile garde 2 px d'air de chaque côté. Dans une liste, deux tuiles ne se touchent plus ; la hauteur des lignes ne change pas (D-862).

## [9.5.1] — 2026-12-23

### Corrigé
- `SettingsPage` : une section ou une ligne qui arrive, part ou se met en paire ne démonte plus les suivantes. La saisie, le focus et un menu ouvert restent (D-856).
- `SettingsPage`, lignes `selects` : la valeur se lit en entier à côté de sa précision `meta`, quand la rangée a la place (D-857).

## [9.5.0] — 2026-12-23

Retours du premier essai des nouveaux Réglages dans une app (D-851 à D-855).

### Ajouté
- `SettingSelectPart` : `onOpen` et `isLoading`, pour lire une longue liste à l'ouverture du menu seulement (D-852). Avec `onOpen`, une partie sans option garde sa pastille.
- `IconButton` : `hue`, l'icône d'un élément dans sa tuile de teinte, à cliquer (D-853).

### Corrigé
- `ProgressBar` : `valueText` remplace aussi la valeur affichée quand `max` n'est pas 100 (D-851).
- `LinkChain` et `ChoiceDrawing` `icon` : une `img` de l'app a la taille des autres icônes (D-854).
- `Stack` : une colonne `fill` dans une rangée sans hauteur fixe prend enfin toute la hauteur de la rangée. Son contenu part du haut ; `justify="center"` sur la colonne le centre (D-855).


## [9.4.0] — 2026-12-23

Les objets des Réglages (D-846 à D-850). Même maquette, validée le 2026-12-23.

### Ajouté
- Ligne `item` de `SettingsPage` : `detail`, `usedBy`, `status`, `toggle`, `error`, `below` ; `filterLabel` d'une section (D-846).
- `KeyForm` : `autoFocus` (D-846).
- `ProgramList`, `ProgramCards`, `CopyCommand` : un programme trouvé, trop ancien, introuvable, et ce qui le répare (D-847).
- `FolderCards` : des dossiers dessinés, à ouvrir et à renommer (D-848).
- `TileGrid` : des modules ou des agents par leur icône (D-849).
- `AccessList`, `AccessChips` : ce que chaque élément peut toucher (D-850).
- Messages `usedBy`, `copyCommand`, `program*`, `folder*`, `accessRemove`.

### Changé
- `CheckTiles` `sm` : la coche est avant le mot ; sans coche, le mot se centre dans la même largeur (D-845).
- La recherche des Réglages distingue deux éléments du même nom par leur `detail`.

## [9.3.0] — 2026-12-23

Le temps dans les Réglages (D-842 à D-845). Même maquette, validée le 2026-12-23.

### Ajouté
- `JobList` : des travaux, leur journée de 24 heures, lancer, arrêter, mettre en pause, réparer (D-842).
- `RetentionBars` : des barres dans le temps et une poignée (D-843).
- `HistoryBars` : une barre par jour, à choisir (D-844).
- `CheckTiles`, et la ligne `checks` de `SettingsPage` : plusieurs choix en tuiles (D-845).
- `SettingsPage` : `hideLabel` d'une ligne `selects`, pour un menu parmi des boutons (D-845).
- Messages `jobRun`, `jobAgain`, `jobPause`, `jobResume`, `jobRemove`, `jobStopping`, `jobPaused`.

### Changé
- `LinkChain` : le bouton d'un point est à droite de son nom ; à deux points, 500 px de large au plus (D-844).

## [9.2.1] — 2026-12-23

### Corrigé
- `SettingsPage` : changer d'onglet redessinait trois fois tout le gabarit. Il se dessine une fois, et le menu ne se redessine que si ce qu'il montre change (D-841). Rien ne change à l'écran ni dans les options.

## [9.2.0] — 2026-12-23

La voix et le clavier dans les Réglages (D-835 à D-840). Même maquette, validée le 2026-12-23.

### Ajouté
- `VoicePreview` et `SoundWave` : écouter une voix, voir un son (D-836).
- `PauseScale` : des silences sur une même échelle (D-837).
- `Keyboard` et `KeyCaps` : un clavier dessiné, les touches d'un raccourci (D-838).
- `LinkChain` : des points reliés, avec plusieurs entrées (D-839).
- `Slider` : `layout="inline"`, `start`, `end`, `hideValue` (D-835).
- `SettingsPage` : lignes `slider` et `keyboard` ; `switch` avec `icon` et `aside` ; `choice` avec `labelPlacement` ; `shortcut` avec `icon`, ou fixe sans `onChange` ; section avec `columns` et `width` (D-840).
- `Toggle` `icon` ; `ColorPicker` `defaultOption`, `size` et `allowsCustom="swatch"` (D-840).
- Messages : `keySpace`, `keyCaps`, `voicePlay`, `voiceStop`, `colorOther`. Une app qui appelle `formatShortcut` avec ses propres noms de touches ajoute `keySpace`.

### Changé
- `Slider` : poignée carrée et piste en `--track`, partout (D-835).
- Une ligne `shortcut` montre ses touches une par une, et « Choisir… » sans raccourci ; un test qui lit son texte lit plutôt son nom accessible, inchangé (D-838).
- « Espace » s'écrit en toutes lettres dans un raccourci, au lieu de « SPACE ».

## [9.1.0] — 2026-12-23

Des réglages qui se voient avant de se lire (D-829 à D-834). Même maquette, validée le 2026-12-23. Rien à changer dans les apps.

### Ajouté
- `ChoiceTiles` et `ChoiceDrawing` : un choix parmi des tuiles dessinées (D-829).
- `ThemePreview` : la miniature d'un thème, en clair, en sombre ou les deux (D-830).
- `LevelScale` : une échelle de niveaux nommés (D-831).
- `KeyForm` : donner une clé sur place (D-832).
- `SettingsPage` : `choice` a `display` (`segments`, `tiles`, `pictures`), `columns`, `create` et `hideLabel` ; lignes `level` et `place` (D-833) ; `selects` a `scale`, et ses parties `meta` et `lockedReason` (D-834) ; options avec `icon` et `meta` ; section `layout: "row"`.
- `useSocle()` donne `color`.

### Changé
- `SettingsPage` : le bouton d'un menu `selects` a une flèche.

## [9.0.0] — 2026-12-23

Les Réglages prennent toute la fenêtre (D-825 à D-828). Maquette validée le 2026-12-23.

### Rupture, et quoi faire
- `SettingsPage` prend toute la fenêtre. Remplacer `<Modal size="xl" title="Réglages">` par `<Modal size="window" title="Réglages">`, et donner `onBack` à `SettingsPage` : la modale n'a plus de ×.
- `SettingsCategory` : `intro` et `hue` retirés, sans remplaçant (le nom est dans la barre du haut). `status` retiré : un état qui compte se dit dans une section, par un encart ou une ligne `item`. Le type `SettingsCategoryStatus` n'existe plus.
- `SettingsCategory` `count` est ce qui attend l'utilisateur, en couleur d'accent : retirer les totaux. `progress` s'écrit « 2/5 » dans le menu ; l'anneau n'existe plus.
- Les boutons d'une rubrique vont dans `actions` de la rubrique, plus dans une barre posée par l'app au-dessus du contenu.
- `SettingsSection` : `joined` retiré (il n'avait plus d'effet depuis 3.10.0).
- Le contenu d'une rubrique est sur le fond de la page, sans groupe arrondi : une app qui posait son propre cadre l'enlève. Le titre de section est un `h2`, le nom de la rubrique un `h1` (tests qui lisent un niveau de titre).
- Une ligne `switch` a son interrupteur à gauche ; `select`, `text`, `choice`, `selects` et `action` ont leur contrôle sous leur nom. Rien à changer dans les données.
- `Toggle` : la description n'est plus dans le nom accessible (tests qui cherchent un interrupteur par son nom complet).
- Messages : `settingsSearchScope` retiré ; `settingsSearch`, `settingsBack`, `settingsToSee`, `settingOn` et `settingOff` ajoutés.
- Tokens retirés : `--tile-lg`, `--island-px`, `--surface-inset`, `--surface-group`, `--step-current`. Utiliser `--surface`, `--surface-side` ou `--soft`.

### Ajouté
- `SettingsPage` : `onBack`, `backLabel`, `searchFallback` ; rubrique `tabs`, `activeTab`, `onTabChange`, `actions`, `mainSwitch`, `page`, `searchEntries` ; section `tab`.
- La recherche des Réglages trouve chaque réglage, ouvre son onglet et l'entoure (D-826).
- `Modal` `size="window"` ; `ActionBar` zone `bar`.

### Changé
- Interrupteur carré de 32 × 19 px, partout (D-828).
- Mod+F : avec deux recherches à l'écran, celle du dessus répond.

## [8.1.0] — 2026-12-23

- `SettingsPage` : une rubrique pleine (`content`) a le fond et l'en-tête des autres rubriques. Une `ListPage` posée là n'écrit plus son titre, et ses actions vont au bout de sa barre d'outils (D-824).

## [8.0.0] — 2026-12-23

Nouvelle direction : carrée, aérée, un dessin avant un texte, aucun titre répété, aucun texte de remplissage (`docs/principles.md`). Maquette validée le 2026-12-22 (D-740 à D-823).

### Rupture, et quoi faire
**Conversation**
- `ActivityGroup` : `groupAbove` retiré. Donner `isRunning`, `startedAt`, `durationMs` ; le travail tient sur une ligne (D-741).
- `WorkSummary` : `toolCount` devient `items`, un nombre par sorte (D-741).
- `MessageQueue` : `variant` retiré, une ligne par message (D-744).
- `ChatComposer` : `queue` et `queuePlacement` retirés. La file passe à `ChatPage` `queue`, ou à `ChatDock` (D-742).

**Bande et barre du haut**
- Repliée, la bande reste une colonne de 52 px ; elle ne s'ouvre plus au survol (D-761). Donner une icône à chaque élément.
- Les actions du titre d'une section sont toujours visibles ; `pinned` n'y a plus d'effet (D-763).
- Un compteur est ce qui attend l'utilisateur, en couleur d'accent : retirer les totaux (D-766).
- Les onglets de vues s'affichent à partir de deux vues (D-767).

**Onglets et panneau de droite**
- `Tabs` : un seul style, « Fond » ; rien avec une seule vue (D-780).
- `Workspace.Zone` : `title` n'a plus `label` pour défaut ; la zone du bas est fermée au départ ; la zone droite s'ouvre à 400 px (D-781).
- `ProfilePanel` : `caption`, `action`, `Items`, `Schedule`, `More` et `Stats` retirés. Les tâches, les automatisations et les fichiers vont dans `ActivityPanel` ; les horaires, les accès et les consignes dans `ProfilePanel.Hours`, `Tags` et `Rules` (D-783, D-785).

**Pages et listes**
- `ListPage`, `PageSection`, `DetailPage.Section` : `description` retirée. Utiliser `meta` (un fait court) ou `hint` (une explication dans un « ? »).
- `Drawer` déclaratif : les actions sont des boutons à texte ; l'état est une icône et un mot.
- `Table`, `List` : les actions de ligne se voient toujours dans une table ; une liste simple n'a plus d'en-têtes (`headers` les remet).

### Changé
- Tokens : texte de 13,5 px en desktop, rayons de 4, 6 et 8 px, lignes de 42 px, mouvements courts (D-800 à D-803). La pastille garde ses mesures.
- `ListPage` : la recherche se resserre de 320 à 200 px avant que la barre passe sur deux lignes.
- Bouton secondaire à contour (D-804). `Tabs` : 28 px de haut, le fond glisse.
- `ChatPage` : colonne de 720 px, bulle bordée, bouton « En bas » dans la marge (D-748, D-749).
- `Sidebar` : recherche en haut, sélection qui glisse, carré de couleur pour un agent, une personne ou un compte (D-760, D-762, D-764).

- Mouvements : une liste arrive ligne par ligne, un panneau entre par son bord, un message devient sa bulle, le plan et la question se replient (D-816).
- `SettingsPage` : un nom de rubrique s'écrit une fois ; `hint` sur une section (D-810).
- Notifications : l'anneau de la croix montre le temps restant ; il s'arrête sous la souris et quand la fenêtre est inactive (D-820). Une alerte répétée compte ses fois (D-821). Le centre garde les actions (D-822).

### Ajouté
- `WorkSquares`, `ChatDock`, `ActivityVisual` ; `AgentActivity` `visual`, `visualIcon`, `durationMs`, sortes `web`, `image` et `move`.
- `ChatTranscript` `marks` et `isWorking` ; `PlanTracker` `isPaused`, `onResume` et `durationMs` par étape ; `ChoicePrompt` `isPrimary` ; `ChatComposer` `voice`.
- `Sidebar` `search`, `Sidebar.Item` `tile`, `Sidebar.Mark`, `indicator="waiting"`, `Sidebar.Section` `placement="bottom"` ; `AppShell` `pageSettings`.
- `ActivityPanel`, `FileThumbnail`, `FileThumbnailGrid` ; `BackgroundTask` `icon` ; `ProfilePanel` `hue`, `color`, `onColorChange`, `colors`, `onDescriptionChange`, `gauge.action`.
- `StateBar`, `Breakdown`, `DateScale`, `BarList`, `UnitGrid`, `DecisionList`, `StartPrompt` ; recette « Création par la conversation ».
- `ListPage` `states`, `headers`, `rowNotice`, `statusText` ; `Chart` `figure` et `reference` ; `ActionBar` zone `panel` ; `Badge` `icon`.
- `Drawer` `mark`, `figure`, `breakdown`, `deadline`, `note`, `isArriving`.
- `Stack` `height="window"` : une page seule prend toute la fenêtre (D-823).

## [7.16.0] — 2026-12-23

### Changé
- `Companion` : tout est en carré arrondi, comme l'application : avatars, visage, pastille, bulle, réponses, phrase d'un agent. L'anneau de travail suit ce contour (D-734). Aucune option ne change.

### Corrigé
- `Companion` : la pastille se déroule depuis l'icône dès la première phrase, et s'efface en fondu à la fin. Avant, elle apparaissait et disparaissait d'un coup.
- `Companion` : la pastille se resserre quand « Annuler » disparaît.

## [7.15.1] — 2026-12-23

### Corrigé
- `Companion` : 8 px entre la phrase d'une bulle et son contenu, même sans `lead`.
- `Companion` : Échap marque la touche comme traitée (`preventDefault`) ; une app qui l'écoute aussi sur la fenêtre ne ferme plus deux fois.

## [7.15.0] — 2026-12-22

### Ajouté
- `Companion` : l'assistant près de l'heure. Le texte se déroule dans la barre du système, à côté de l'icône, ou au-dessus d'elle sans place. Écoute, saisie, phrase, demande avec son objet, agents sur une ligne, ou en arc sans place (D-728, D-730, D-732, D-733).
- `Companion` : six gestes communs, Envoyer, Changer, Poser, Ranger, Lancer, Valider (`sheet`, `gesture`, D-731).
- `Tuxedo` : le visage de l'assistant, un smoking en une couleur ; `isBarred` quand il se tait (D-729).
- `COMPANION_GESTURE_MS`. Message `companionOpen`.

## [7.14.4] — 2026-12-22

### Corrigé
- `FloatingPill`, `FloatingAgents` : l'assistant et ses agents ont le même avatar, 28 px et icône de 14 px. Bords et centres alignés ; plus de demi-pixel à 100, 150 et 200 % ; la barre garde ses 40 px et son texte sa place. Token `--float-face-w` ; `--float-pad` passe à 5 px (D-727).
- `FloatingDock` : 6 px entre la barre et ses agents, au lieu de 12 px. Sept avatars par ligne, à la même place quand la barre s'allonge (D-727).

## [7.14.3] — 2026-12-22

### Corrigé
- `ChoicePrompt` : le « ? » et le « ! » de la pastille sont dessinés et centrés, quelle que soit la police (D-726).
- `ChoicePrompt`, `PlanTracker`, `MessageQueue` (`stack`) : le cadre a le rayon du champ de saisie, 8 px au lieu de 12 px (D-726).

## [7.14.2] — 2026-12-22

### Corrigé
- `FloatingAgents` : la couleur d'un agent (`hue`) est la teinte pleine de la maquette validée, plus une teinte pâle assombrie ; son logo fait 14 px, comme son icône (D-722).

## [7.14.1] — 2026-12-22

### Corrigé
- `FloatingDock` : le premier avatar d'agent commence au bord gauche de l'avatar de l'assistant, et non au bord de la barre. Tokens `--float-line-w` et `--float-pad` (D-725).

## [7.14.0] — 2026-12-22

### Ajouté
- `FloatingAnswer` : `target`, l'agent à qui la demande est confiée. « → Mails » en petit au bout de la première ligne ; annoncé « Confié à Mails », correction comprise. Sans `target`, rien ne change (D-724).

## [7.13.0] — 2026-12-22

### Ajouté
- `FloatingPill` : `muted`, la voix coupée et sa raison. Haut-parleur barré au bout de la barre ; la raison dans une bulle au-dessus, au survol, au focus ou au clic. La barre est désormais enveloppée dans une pile (`data-floating-bar`) (D-723).

## [7.12.0] — 2026-12-22

### Ajouté
- `Avatar` : `logo`, un logo de marque dans ses couleurs, à la taille de l'icône, sur un disque clair cerné. `FloatingAgents` : `logo` et `hue` par agent, l'icône en blanc sur la couleur de l'agent (D-722).

## [7.11.0] — 2026-12-22

### Ajouté
- `FloatingDock` : la barre et ses agents. Les avatars de `FloatingAgents` s'alignent sur le début de la barre, qui ne bouge pas quand un agent arrive (D-721).

## [7.10.0] — 2026-12-22

### Ajouté
- `PreviewOverlay` : `arrangement="present"`, une suite à parcourir (photos, diapositives, courriels). Un élément en grand ; une bande de vignettes numérotées ; l'étiquette « 4 / 10 » et le nom. Flèches, Début, Fin, un numéro puis Entrée ; pas de boucle. Une image seule se montre nue. `PreviewSheet.thumbnail`, vignette plus légère (D-720).

## [7.9.0] — 2026-12-21

### Modifié
- Police : Inter Variable, embarquée dans `styles.css` (`dist/fonts/`, licence SIL OFL 1.1), en tête de `--font-sans`. Le même texte sur macOS et Windows, sans réseau. `ThemeEditor` : le choix de police par défaut s'appelle « Par défaut » (D-719).
- `BackgroundTasks` : plus d'icône de type sur la ligne ; `kind` reste accepté, sans effet visible. Le déroulé s'aligne sur le bord de la ligne (D-719).

## [7.8.0] — 2026-12-21

### Ajouté
- `PreviewOverlay` : `sheets`, plusieurs contenus à lire, dans le même cadre et sans bouton. `arrangement="row"` les pose côte à côte (2 au plus, 3 sur un grand écran) ; `stack` en montre une, les autres derrière. `frontId`, `onBrowse`, `clearEdge` (D-718).

## [7.7.0] — 2026-12-21

### Ajouté
- `FloatingAgents` : `isFailed`, un anneau rouge fixe autour d'un agent qui n'a pas pu faire son travail (D-717).

## [7.6.0] — 2026-12-21

### Ajouté
- `FloatingAnswer` : une réponse courte au-dessus de la barre, ou la dictée en direct. `FloatingCard` : `hasFace`. `FloatingWindow` : `align` (D-716).

### Modifié (composants expérimentaux)
- `FloatingPill` : 40 px de haut, 280 px de large au repos, 560 px au plus. Au repos, des points à la place de la phrase, qui devient le nom accessible (D-716).
- `FloatingAgents` : avatars de 28 px, anneau fin. `FloatingTasks`, `FloatingCard` : 560 px. Plus de halo (D-716).

## [7.5.1] — 2026-12-21

### Corrigé
- `PreviewOverlay` : feuille de texte de 720 px, et pastille à la même largeur. La question, l'indice et les trois boutons tiennent sur une ligne (D-715).

## [7.5.0] — 2026-12-21

### Ajouté
- `FloatingPill` : `background`, ce que l'assistant fait en arrière-plan, au bout de la barre ; `onFace` et `isFaceSelected`, ses tâches au clic sur son avatar. Icône `Mic` (D-714).

### Modifié (composants expérimentaux)
- `FloatingAgents` : les avatars flottent, sans barre. `FloatingPill`, `FloatingTasks`, `FloatingCard` : surface teintée de l'accent, halo court (D-714).

## [7.4.0] — 2026-12-21

### Cassé (composants expérimentaux)
- `FloatingPill`, `FloatingAgents`, `FloatingTasks`, `FloatingCard` : `hue` retiré ; `FloatingTasks` : `icon`, `avatarSrc` et `tasks[].startedAt` retirés (D-713). Migration : supprimer ces options.

### Ajouté
- `FloatingWindow` : la barre où l'on parle garde sa place, les réponses s'empilent au-dessus, ou dessous quand la pastille est en haut de l'écran ; `width` élargit tous les étages d'après l'écran (D-713).
- `FloatingPill` : état `idle` ; `isWorking`, l'anneau autour de l'avatar de l'assistant, à la place de toute roue (D-713). `FloatingCard` : une action à icône va dans l'en-tête (D-713).

### Corrigé
- `FloatingAgents` : une barre de défilement paraissait sous Windows, à cause de l'anneau qui tourne (D-713).
- Cotes, couleurs et traits de la maquette validée : avatars de 30 px, marges, rayon de 22 px, anneau `--running`, tâches sans cadre, texte d'une carte sans cadre (D-713).

## [7.3.0] — 2026-12-21

### Ajouté
- `PreviewOverlay` : `image`, une maquette ou une capture à juger dans une feuille de 1 200 px au plus, avec chargement et « Réessayer » ; `children` devient facultatif avec elle. Token `--overlay-sheet-wide-w` (D-712).

## [7.2.0] — 2026-12-21

### Ajouté
- `FloatingCard` : `content`, une réponse longue mise en forme qui défile dans la carte (D-711).

## [7.1.1] — 2026-12-21

### Corrigé
- Portée sombre : le disque d'un avatar à icône prenait la couleur de la surface et ne se voyait pas ; il garde sa teinte (D-710).
- `FloatingPill`, `FloatingAgents` : avatars de 32 px, agent libre atténué, agent choisi inversé, comme dans la maquette validée (D-710).

## [7.1.0] — 2026-12-21

### Cassé (composants expérimentaux)
- `FloatingAgents` : un avatar par agent, sans texte. `note` et `isStatic` sont retirés ; `isWorking` montre l'anneau (D-709).
- Tokens `--float-pill-max` et `--float-card-w` remplacés par `--float-w` (400 px).
- Migration : `note` va dans `FloatingTasks` (`tasks[].detail`) ; `isStatic` devient l'absence de `onSelect`. La fenêtre qui porte la pastille a 400 px de contenu, plus ses marges.

### Ajouté
- `FloatingTasks` : les tâches en cours d'un agent, avec « Ouvrir », « Fermer » et leurs actions (D-709).
- `FloatingPill` : `icon` et `hue` dans tous les états. `FloatingCard` : `icon` et `hue` (D-709).
- `AgentReport` : `time` et `dateTime` (D-709).

### Modifié
- `FloatingPill`, `FloatingCard`, `FloatingAgents` : 400 px dans tous les états ; le texte et la transcription vont à la ligne ; la main au survol (D-709).
- `FloatingPill`, `FloatingAgents`, `FloatingCard` et `ProfilePanel` sont marqués « expérimental » (D-708) : un changement qui casse seulement ces composants est une version mineure, avec une note de migration. Leur code ne change pas.

## [7.0.0] — 2026-12-21

### Cassé
- `FloatingPill`, état `activity` : une seule `activity`, avec `icon` et `hue` facultatifs ; ses actions passent par `onAction`. `activities`, `onActivityAction` et l'option `agents` sont retirés (D-707).
- `FloatingCard` : `voiceHint` n'a plus de valeur par défaut et n'accepte plus `false`. Le nom n'est plus écrit : l'avatar le dit.
- Token `--float-activities-max` retiré.
- Migration : l'activité principale dans `FloatingPill`, les autres et les agents dans `FloatingAgents` au-dessus. Pendant un échange, mettre aussi l'activité principale dans `FloatingAgents`.

### Ajouté
- `FloatingAgents` : pastille du haut (D-707). `FloatingAction` : `icon`, bouton rond.

### Modifié
- Pastille : 480 px au plus (880). Carte : 380 px (640), question à côté de l'avatar, quatre choix sur deux rangées (D-707).

## [6.0.0] — 2026-12-21

### Cassé
- `ProfilePanel` devient un condensé sobre, ponctué d'accent (D-706). `views` est retiré : les blocs passent en enfants. `gauge.action`, `ProfilePanel.Chips`, `Section` `meta` et `action`, `ProfileItem` `icon` et `isHighlighted` sont retirés.
- Migration : la vue principale devient des `ProfilePanel.Section` en enfants ; les autres vues, des lignes de `ProfilePanel.More` ; `isHighlighted` devient `isPending`. Seul Alfred l'utilisait.
- `--float-shadow` et `shadow-float` sont retirés, comme annoncé en 5.0.1 (D-705) : plus aucun usage.

### Ajouté
- `ProfilePanel` : `status`, anneau de jauge ; `ProfilePanel.Schedule` (rendez-vous, l'heure à l'accent), `ProfilePanel.More` (le reste, une ligne par sujet) ; `progress` sur une ligne (D-706).

## [5.0.1] — 2026-12-21

### Corrigé
- `FloatingPill`, `FloatingCard` : plus d'ombre portée. Coupée par la fenêtre transparente, elle formait un fond flou sous la pastille (D-705).

### Déprécié
- `--float-shadow` et `shadow-float` : plus utilisés, retirés à la prochaine version majeure.

## [5.0.0] — 2026-12-21

### Cassé
- `FloatingPill`, état `activity` : `activities` (toutes, une ligne chacune) et `onActivityAction` remplacent `activity`, `others` et `onExpand` (D-704).
- `FloatingActivityList` est retirée : la pastille montre déjà tout.
- Migration : `state={{ kind: "activity", activities, onActivityAction }}` à la place des deux composants ; retirer l'état replié ou déplié de l'app. La fenêtre qui porte la pastille doit accepter 880 px de large, plus ses marges.

### Ajouté
- `FloatingPill` : `agents`, avatars des autres agents au travail, dans la ligne (D-704).

### Modifié
- `FloatingPill` : 880 px au plus (560). `FloatingCard` : 640 px (440) ; actions à droite d'une question seule, indice de voix dans l'en-tête (D-704).
- Compteur « +n » dans la ligne ; marges égales ; numéro d'un élément centré (D-704).

## [4.4.0] — 2026-12-21

### Ajouté
- `ProfilePanel` : panneau de droite d'un agent ou d'une personne. En-tête plein de l'accent, jauge, vues ; `ProfilePanel.Section`, `Items`, `Stats`, `Chips`. L'état se dit en mots, sans point ni pastille (D-703).

## [4.3.0] — 2026-12-21

### Modifié
- `SettingsPage` : navigation plus large (264 px en web, 248 px en desktop). Une seule colonne pour toutes les rubriques, îlots et rubriques pleines (800 px en web, 760 px en desktop), au même centre ; la place de la barre de défilement est réservée. Changer de rubrique ne décale plus rien (D-702). Story `MemeColonne`.

### Corrigé
- `FloatingPill`, `FloatingCard`, `FloatingActivityList` : leur largeur ne dépend plus de celle de la fenêtre. Une fenêtre qui suit la taille du contenu ne reste plus bloquée étroite, avec un texte écrit à la verticale (D-701). Story `FenetreEtroite`.

## [4.2.0] — 2026-12-21

### Ajouté
- `SettingsPage`, ligne `shortcut` : `isGlobal`, pour un raccourci pris par le système hors de l'app ; Alt y suffit comme modificateur (« Alt+Space »). `onRecordingChange`, facultatif, dit quand la saisie commence et finit : l'app rend alors ses raccourcis globaux au système, sinon la combinaison pressée s'exécuterait au lieu d'être lue (D-700). Story `RaccourciGlobal`.
- `isUsableShortcut` : second argument `isGlobal`, facultatif. Message `shortcutNeedsGlobalModifier` dans les cinq langues.

### Corrigé
- `shortcutFromEvent` : ⌥ Espace sur macOS (espace insécable) se lit « Alt+Space » (D-700).

## [4.1.2] — 2026-12-20

### Corrigé
- `ChatTranscript` : une liste sans hauteur (zone cachée, pas encore dessinée, jsdom) ne mesure plus ses éléments. En 4.1.1, leurs pas valaient 0 : sous jsdom, tout le fil se montait (1 000 messages pour 500 échanges) ; dans un navigateur, les messages arrivés zone cachée gardaient une hauteur de 0 jusqu'à leur prochain montage (D-699).

## [4.1.1] — 2026-12-20

### Corrigé
- `ChatTranscript` : les marges de deux éléments voisins fusionnent de nouveau. Deux bulles de l'utilisateur sont à 28 px (44 en 4.0.0), la ligne de contexte à 16 px de la première bulle (20 en 4.0.0), comme avant la virtualisation (D-699). La note de migration de 4.0.0 sur les 44 px ne vaut plus.
- `ChatTranscript` : la marge au-dessus et au-dessous de l'écran se monte en transition de React, sans figer le défilement ; un écran qui manque d'éléments est seul monté d'urgence, la marge suit (D-699).
- `Markdown` : un bloc déjà lu n'est plus relu à chaque montage. Son rendu est gardé par texte et partagé entre les instances (2 000 blocs au plus) ; `headingLevel`, `renderImage` et `renderCode` restent ceux de chaque instance (D-699).

## [4.1.0] — 2026-12-20

### Ajouté
- `Drawer` : indicateur d'état à gauche du titre de section, `indicator: { tone, label, count? }` sur `Drawer.Section` et `DetailSection`. Point centré sur la ligne du titre, libellé lu par les lecteurs d'écran, nombre discret facultatif après le titre (D-698).
- `Drawer` : `sectionIndicators`, chaque titre garde la colonne du point, pour que rien ne bouge quand un point apparaît ou disparaît (D-698).
- Type exporté `SectionIndicator`.

## [4.0.0] — 2026-12-20

### Modifié (majeur)
- `ChatTranscript` est virtualisé (D-697) : il reçoit tout le fil et ne monte que les éléments de l'écran et de ses abords, plus le dernier. Une hauteur qui change au-dessus de la lecture (élément monté puis mesuré, image chargée, groupe déplié) ne la déplace pas. Suivi du bas, « Nouveaux messages ↓ », `followKey`, `scrollKey`, `announce`, `context`, `empty` et clavier inchangés.
- `scrollKey` garde aussi les hauteurs mesurées de la conversation ; changer de `scrollKey` reprend la position et les hauteurs de l'autre conversation, dans la même zone, sans la remonter.

### Corrigé
- `ChatTranscript` : en mode strict de React, le rejeu des effets au montage passait pour un envoi (`followKey`) ; une conversation rouverte repartait du bas au lieu de sa position gardée (D-697).

### Retiré
- `ChatTranscript` : `hasEarlier` et `onShowEarlier`. Message `transcriptShowEarlier` dans les cinq langues.

### Migration
- Donner tout le fil à `ChatTranscript`, sans tranche ni chargement par paquets : retirer `hasEarlier`, `onShowEarlier` et le code qui les alimentait.
- Chaque élément du fil est un enfant direct, avec une `key` stable : aplatir les tableaux, sortir les fournisseurs (`ImageViewerScope`, `ErrorBoundary`, contextes) autour de `ChatTranscript`. Un `Fragment` reste un seul élément.
- Deux bulles de l'utilisateur qui se suivent sont séparées de 44 px au lieu de 28 (marges gardées dans chaque élément).
- Avec `ImageViewerScope`, ← → parcourent les images des éléments montés.

## [3.19.0] — 2026-12-20

### Ajouté
- `Sidebar.Item` : `defaultExpanded`, l'élément s'ouvre déplié, sous-pages visibles ; le choix mémorisé de l'utilisateur l'emporte (D-696).

## [3.18.0] — 2026-12-20

### Ajouté
- `FloatingCard` : texte préparé sous la question (`body`, 300 caractères au plus, va à la ligne) et son étiquette (`bodyLabel`), en `group` nommé (D-695). Message `floatingBody` dans les cinq langues.

## [3.17.0] — 2026-12-20

### Ajouté
- `FloatingPill` : état `speaking` (l'assistant parle : flux de sa voix à l'accent, nommé « Réponse à voix haute », message, 2 actions au plus) et `actions` facultatives des états `listening` et `thinking` (« Terminer » d'une conversation à la voix) (D-694). Message `floatingSpeaking` dans les cinq langues.

## [3.16.0] — 2026-12-20

### Modifié
- Montage à l'usage (D-693) : la bulle d'un `Tooltip`, la fenêtre d'un `DropdownMenu`, la liste « Toutes les vues » de `Tabs` et le panneau de `NotificationCenter` se montent à leur première ouverture. `Tooltip` ne passe plus par le composant `TooltipTrigger` de React Aria (mêmes hooks, deux composants de moins). Aucune option ne change.
- `Sidebar` : les sections d'entité qui se suivent partagent un arbre, qui défile d'un bloc ; son nom est la liste de leurs titres. Le contexte du menu reste stable d'un rendu à l'autre (D-693).
- `Sidebar.Section` d'entité vide : pas de chevron, actions au survol ou au focus et non plus épinglées au repos (révise D-692).
- Dépendance `react-stately` (3.51.0, celle de react-aria), pour `useTooltipTriggerState`.

## [3.15.1] — 2026-12-20

### Corrigé
- `FloatingActivityList` : la colonne du signe passe de 28 à 40 px. Le flux du son d'une écoute (39 px) débordait sur le libellé (D-691).

## [3.15.0] — 2026-12-20

### Ajouté
- `Sidebar.Section` : section d'entité (D-692). `avatar` (un `Avatar`, rendu à 24 px) fait du titre une ligne d'élément, pour les éléments d'une personne, d'un agent ou d'un compte : avatar, nom, chevron, puis `count` (compteur gris, nommé par `countLabel`) ou `indicator="activity"` (« En cours ») ; les actions du survol prennent leur place. Une section d'entité reste affichée sans élément, ses actions alors visibles au repos.
- `Avatar` : `hue` (teinte d'identité donnée par l'app, avant celle tirée du nom) et `icon` (une icône à la place des initiales) (D-692).
- Exports `hueOf` et `HUES` : la teinte stable tirée d'un texte, pour qu'une app la tire d'un identifiant.

## [3.14.0] — 2026-12-20

### Ajouté
- `FloatingPill`, état `activity` (D-690) : une activité en arrière-plan de l'assistant (écouter, lire, écrire, chercher, attendre, travailler). Signe par genre (flux du son avec niveaux ou qui ondule, icône qui bat, roue), libellé court jamais coupé, avancement « 42 % », « +n » annoncé « n autres activités en cours » ; `onExpand` rend la pastille cliquable pour déplier la liste.
- `FloatingActivityList` (D-691) : liste dépliée des activités en cours, sur la surface de la carte (440 px). En-tête (avatar, nom, « n activités en cours », Replier) ; une rangée par activité : signe, libellé, précision et durée (« Depuis 12 min »), barre d'avancement, 2 actions au plus ; défile au-delà de 360 px ; Échap replie.
- Types `FloatingActivity`, `FloatingActivityKind`, `FloatingActivityListProps` ; token `--float-activities-max` ; messages `floatingActivitiesMore`, `floatingActivitiesShow`, `floatingActivitiesCount`, `floatingActivitiesCollapse`, `floatingActivityElapsed`, dans les cinq langues.

## [3.13.0] — 2026-12-19

### Ajouté
- `FloatingPill` (D-684) : pastille flottante d'une ligne pour une fenêtre transparente posée au bas de l'écran. États `listening` (flux de la voix, transcription, raccourci), `typing`, `thinking`, `done` (avec « Annuler · 5 s », D-688), `ask` (actions et indice) ; compteur « +n » ; Échap : `onDismiss`.
- `FloatingCard` (D-685) : carte de question flottante, 440 px, qui grandit vers le haut. En-tête (avatar, nom, contexte, Fermer), question, éléments numérotés (titre, détail, `Badge`, élément choisi) ou choix courts en grille, actions, indice « Répondre à la voix », « +n », touches 1 à 9.
- Portée sombre (D-683) : `data-socle-scheme="dark"`, posée par la pastille et la carte, applique les tokens du mode sombre à leur contenu dans les deux modes ; SocleProvider y écrit l'accent de l'app en sombre.
- `Mark` (D-686) : passage repris d'une source, surligné, avec sa source pour les lecteurs d'écran. Highlight ne change pas.
- Gabarit `PreviewOverlay` (D-687) : calque plein écran au fond transparent pour fenêtre transparente ; feuille centrée (champs, corps, sources) qui suit le mode, pastille d'action en bas.
- Tokens : `--float-bg`, `--float-shadow`, `--radius-float`, `--float-pill-max`, `--float-card-w`, `--mark-bg`, `--mark-fg`, `--overlay-sheet-w` ; utilitaires `bg-float-bg`, `bg-mark-bg`, `text-mark-fg`, `rounded-float`, `shadow-float`.
- Messages : `floatingListening`, `floatingThinking`, `floatingMessage`, `floatingUndo`, `floatingUndoCountdown`, `floatingPending`, `floatingItems`, `floatingChoices`, `floatingVoiceHint`, `floatingClose`, `markSource`, `overlaySources`, `overlaySourcesLine`, dans les cinq langues.
- Règles de placement : « Hors de la fenêtre de l'app » ; exception de rayon pour la capsule et la carte flottantes (assouplit D-040).

## [3.12.0] — 2026-12-18

### Ajouté
- `SettingsCategory.wide` (D-681) : rubrique large, la colonne des îlots prend `--settings-column-wide` (960 px en desktop, 1040 px en web). Pour une rubrique dont une section porte un `Table` de plusieurs colonnes : il tient sans défilement horizontal. Token `--settings-column-wide`.

### Corrigé
- Ligne `text` de `SettingsPage` (D-682) : le champ prend sa largeur `width` (360 px en `lg`) au lieu de se réduire à son texte.

## [3.11.0] — 2026-12-18

### Modifié
- `SettingsPage` en îlots (D-673, remplace D-207 ; D-674, remplace D-203). Le contenu d'une rubrique à sections se pose sur un fond en retrait, dans une colonne centrée bornée (620 px en desktop, 660 px en web). Chaque section devient un groupe arrondi : titre et actions au-dessus, lignes dans le groupe séparées par un trait, description en note dessous. Le contrôle reste à droite dans le groupe, près de son libellé. Une rubrique pleine ne change pas. Toutes les apps ont ce rendu : aucune option.
- En-tête de rubrique centré (D-675) : tuile de l'icône, titre, puis intro et état facultatifs. La navigation ne change pas.
- Une section en chargement garde sa phrase sous ses squelettes (D-453) : la page ne bouge pas à l'arrivée des lignes.

### Ajouté
- `SettingsCategory` : `hue` (teinte de la tuile), `intro` (une phrase), `status` (`{ label, tone }`), `progress` (`{ done, total }`) (D-675, D-677).
- `SettingsCategory.count` : un compteur gris dans l'entrée du menu, jamais dans l'en-tête de la rubrique (D-680).
- `ItemSetting` : `icon` et `hue`, une tuile à gauche du texte (D-676). Son action `primary` devient un bouton à texte visible, avant les icônes (D-679, assouplit D-114).
- Ligne `step` (`StepSetting`, `SettingStepState`) : parcours « Bien démarrer », avec un anneau de progression dans l'en-tête (D-677).
- Tuile d'icône teintée (D-676, assouplit D-012 et D-466) : pleine de sa teinte en couleur `tinted`, neutre en `neutral`.
- Tokens (D-678) : `--surface-inset`, `--surface-group`, `--step-current`, `--tile-fg`, `--tile-shade`, `--tile-mix`, `--settings-column`, `--island-px`, `--tile-md`, `--tile-lg` ; utilitaires `bg-surface-inset`, `bg-surface-group`, `bg-step-current`, `text-tile-fg`.
- Messages : `settingsProgress`, `settingsStepDone`, `settingsStepCurrent`, `settingsStepTodo`, `settingsStepOptional`, dans les cinq langues.

### Outillage
- Story `NotificationCenter` « Groupes » : l'historique d'hier est posé à des heures fixes d'hier ; le test échouait entre minuit et 2 h.

## [3.10.1] — 2026-12-17

### Corrigé
- `npm run check` repasse au vert (D-672). Il échouait depuis la 1.80.0 sur le garde-fou de performance, et le lint, les types et les tests ne tournaient plus.
- Poignées de redimensionnement (sidebar, panneau de détail, filets d'un `Workspace`) : un seul code, `usePointerDrag`. La poignée de la sidebar ne laisse plus d'écouteurs sur `window` si elle est démontée en plein glisser.
- `AppShell` : 51 écarts aux règles de React Compiler en moins ; plus de `setState` dans un effet pour l'overlay du détail.
- `Workspace` sous un contenu sans cadre : plus de `:has()` sur la zone de contenu ; même rendu.
- `react-aria-components` figé à 1.22.1, la version qui va avec `react-aria` 3.53.1. Avec 1.23, deux copies de React Aria cassaient les surcouches dans un `<dialog>` natif (info-bulles, menus, listes).

### Outillage
- Tests des stories dans un navigateur de bureau en français (1280 × 800, `fr-FR`).
- Le garde-fou des `:has()` ignore les règles d'impression.

## [3.10.0] — 2026-12-17

### Modifié
- Réglages : rien ne touche les bords (D-671, remplace D-668 et D-669). Une rubrique pleine de `SettingsPage` a la marge des autres rubriques : le titre de sa `ListPage` tombe à la place du titre d'une rubrique, sa barre d'outils, son tableau et son pied gardent la marge. `SettingsSection.joined` est déprécié et sans effet : le tableau d'une section reste aligné sur son titre. Retiré à la prochaine version majeure.

## [3.9.0] — 2026-12-17

### Ajouté
- `SettingsSection joined` (D-668), comme `PageSection joined` (D-666) : le `Table` ou la `List` à traits du contenu d'une section touche les bords de la rubrique ; titre, description, actions, lignes de réglage, attente, message vide et reste du contenu (`Alert`, `EmptyState`) gardent la marge. Sans `joined`, rien ne change.
- `ListPage` dans une rubrique pleine de `SettingsPage` (D-669) : le tableau et son pied touchent les bords de la rubrique, comme sous le bandeau (D-608) ; l'en-tête et la barre d'outils gardent la marge. Dans un `Modal` ou un `Drawer`, la liste garde sa marge.

### Corrigé
- `Table` en largeur `fill` (D-670) : quand toutes les colonnes `grow` sont masquées (manque de place, D-660, ou choix de l'utilisateur, D-346), la dernière colonne affichée, hors `pinned`, grandit à leur place. La première colonne garde sa largeur et sa poignée ; avant, elle reprenait toute la place restante et perdait sa poignée.

## [3.8.0] — 2026-12-17

### Ajouté
- `Table cellIconActions` et `ListPage columns[].iconActions` (D-667) : un ou deux boutons-icônes toujours visibles dans une case, sans libellé visible (nom accessible et info-bulle), qui agissent sans sélectionner ni ouvrir la ligne. Type `TableCellIconAction`. Colonne de 88 px, collée à droite, ni triée ni masquée.
- `List itemAction` peut rendre deux boutons (D-667) : côte à côte au bout de l'élément ; la place gardée est celle de l'élément qui en a le plus. Sans ces options, rien ne change.

## [3.7.0] — 2026-12-17

### Ajouté
- `PageSection joined` hors bandeau (D-666) : dans une `DetailPage` et dans une `Page` sans bandeau, la liste ou le tableau d'une section touche les bords de la colonne ; titre, actions et états gardent la marge `--pad`. Toujours ignoré dans une `PageGrid` hors bandeau et avec `framed`. Un bloc qui passait déjà `joined` hors bandeau, où il était ignoré, est maintenant accolé.
- `List` dans une section accolée (D-666) : ses lignes, ses titres de groupe et son pied prennent la marge `--pad` de la page ; le texte tombe sous le titre de la section. Ailleurs, rien ne change.

## [3.6.0] — 2026-12-17

### Ajouté
- `ListPage`, option `count` (D-665) : `false` retire le compteur du pied ; sans résumé ni page suivante, pas de pied. Par défaut, rien ne change.

## [3.5.0] — 2026-12-17

### Ajouté
- `List`, options `itemAction`, `items[].help` et `items[].muted` (D-664) : un bouton-icône toujours visible au bout de l'élément (régler, ajouter) ; un bouton « ? » après le titre, son aide en info-bulle ; un élément discret, en `--fg-3`. Type `ListItemAction`, message `aboutItem`, icône `CircleHelp`. Sans ces options, rien ne change.

## [3.4.0] — 2026-12-17

### Ajouté
- `Modal`, options `status` et `actions` (D-661) : la fenêtre d'un élément montre son état en `Badge` devant la description, puis ses actions en boutons à texte visibles sous le titre ; un trait sépare l'en-tête du corps. `onActionError`, `onActionDone`.
- `ActionBar`, zone `inline` (D-662) : action principale `primary` `sm` à gauche, puis 3 boutons `secondary` `sm` à texte au plus ; le reste et les actions danger dans « … ».
- `ListPageColumn`, options `action` et `priority` (D-663) : un bouton toujours visible dans la case (`Table cellAction`), colonne collée à droite, ni triée ni masquée ; priorité de masquage des colonnes quand la place manque.

## [3.3.0] — 2026-12-17

### Ajouté
- `Table`, colonnes `priority` et `pinned` (D-660) : quand la place manque, les colonnes à la plus grande priorité se masquent d'abord ; `pinned: "end"` colle une colonne au bord droit pendant le défilement horizontal, avec un trait à sa gauche. Pour garder visible l'action d'une ligne (`cellAction`). Sans ces options, rien ne change.

## [3.2.0] — 2026-12-17

### Ajouté
- `Table cellAction` (D-657) : un bouton secondaire `sm` à libellé, toujours visible, dans une case ; un clic, Entrée ou Espace agissent sans sélectionner la ligne ; inactif avec une raison (`disabledReason`) ; attente pendant une promesse. Type `TableCellAction`.
- `SearchInput width="fit"` (D-659) : la barre s'élargit pour montrer son texte d'aide entier, de 320 à 480 px ; ni le focus ni la frappe ne changent sa largeur.
- `PageSection joined` (D-658) : sous le bandeau, le contenu du bloc (tableau, liste) touche les bords de la page, comme une `ListPage` ; titre, actions et états gardent la marge. Ignoré hors bandeau.

### Corrigé
- `SearchInput` (D-659, D-078) : la barre garde sa largeur dans une ligne flexible, au lieu de rétrécir et de couper son texte d'aide.

## [3.1.1] — 2026-12-17

### Corrigé
- `PageGrid dividers` sous le bandeau (D-656, D-608) : la grille est accolée comme un tableau. Elle touche le bandeau et les bords, sans marge de page ; chaque bloc a la marge `--pad` ; un trait sous chaque ligne, dernière comprise, et entre les colonnes. Hors bandeau, rien ne change.

## [3.1.0] — 2026-12-17

### Ajouté
- `PageGrid` : option `dividers` (D-656). Un trait de 1 px entre les blocs, au milieu de l'écart de 24 px, sans cadre ni trait au bord. Colonnes 2, 3 ou 4.

## [3.0.2] — 2026-12-17

### Corrigé
- `Markdown` : un bloc de code collé à une balise HTML, sans ligne vide, garde le rendu du document entier (D-655).

## [3.0.1] — 2026-12-17

### Modifié
- `Markdown` : lecture par blocs (D-655). Pendant qu'une réponse s'écrit, seul son dernier bloc est relu et redessiné. Même rendu, mêmes options ; garder `renderCode`, `renderImage` et `onLinkPress` stables d'un rendu à l'autre.

## [3.0.0] — 2026-12-17

### Modifié (cassant)
- Les rayons sont fixés par le socle (D-654) : 4, 8 et 12 px, les mêmes dans toutes les apps. `SocleTheme` perd `radius`, `ThemeEditor` son choix « Coins », le thème prêt `sable` ses rayons.

### Modifié
- `ChatComposer` : le bouton d'envoi possible est plein en accent dans tous les modes et tous les thèmes (D-654), plus seulement avec `color="tinted"`.

### Retiré
- `isSafeLength` et les messages `themeCorners`, `themeCornersSquare`, `themeCornersNormal`, `themeCornersRound`.

### Migration
- Retirer `radius` de chaque `SocleTheme` ; rien ne le remplace. Un thème enregistré en JSON qui en contient se lit encore : `parseTheme` ignore la clé et le dit dans `issues`.

## [2.23.0] — 2026-12-16

### Modifié
- `ChatComposer` : pendant une réponse, « Arrêter » prend la place de la flèche d'envoi, dans la même case (D-653). La ligne ne se décale plus. Dès qu'un message est écrit, la flèche « Envoyer maintenant » revient ; Échap arrête toujours. Mêmes options : rien à changer dans les apps, sauf un test qui cherche les deux boutons à la fois.

## [2.22.2] — 2026-12-16

### Corrigé
- `Card` étroite : les coins ne sont plus coupés (D-652). Un coin (`corner`, `bottomCorner`) qui n'a pas la place passe à la ligne, entier et calé à droite. La carte garde la largeur de sa colonne ; un mot plus long qu'elle se coupe. Avec la place, rien ne change.

## [2.22.1] — 2026-12-16

### Corrigé
- Recettes `ListDetail`, `Catalog` et `TriageQueue` : plus de phrase « Sélectionnez… » dans le panneau (D-651). Sans élément choisi, pas de panneau ; la file de tri ouvre sa première demande. Aucun composant ne change.

## [2.22.0] — 2026-12-15

### Modifié
- `MessageQueue` `variant="stack"` : dans le style de `PlanTracker` (D-650). Repliée, une ligne de 32 px bordée, sans ombre : horloge, prochain message, « +N », chevron. Dépliée, la liste grandit vers le haut dans le même cadre, une ligne de 28 px par message, coupée d'une ellipse. Mêmes options et même comportement : rien à changer dans les apps.

## [2.21.0] — 2026-12-14

### Modifié
- `Badge` : point et libellé sans fond dans tous les modes (D-649). En `color="tinted"`, la pastille à fond du ton à 13 % et au rayon plein (D-468) disparaît, comme le contour de `pending`. Le mode teinté garde les avatars, la ligne choisie, les icônes de section et la conversation.

## [2.20.0] — 2026-12-14

### Ajouté
- `ai/shell.json`, livré avec le paquet (D-648) : la coquille en données, lue dans les specs et les docs à la construction. Zones et options d'AppShell (et de `AppShell.PageBar`), zones de `Workspace`, usages du panneau de droite, gabarits, titres des décisions. Une app y vérifie que ses propres règles de placement suivent la version installée.
- `npm run check` refuse une zone d'AppShell ou de `Workspace` qui n'a pas sa ligne dans layout-rules (D-648).

### Modifié
- layout-rules (D-648) : le panneau de droite a un usage choisi d'après le besoin (`detail`, `assistant`, `tools`, `preview`, `activity`) ; nouvelle section « Zones d'une page » (`Workspace` : `center`, `right`, `bottom`) ; `ListPage` sous `TopBarActionsProvider` sans en-tête, Actualiser en haut, le reste dans le bandeau (D-561, D-575) ; une ligne par élément (D-646). Aucun composant ne change.

## [2.19.1] — 2026-12-14

### Corrigé
- `ChatPage` : le pied (saisie, options) reste aligné sur la colonne du relevé quand celui-ci défile avec une barre classique (Windows) (D-647). Depuis D-642, la barre réduisait la largeur du relevé et décalait sa colonne d'une demi-barre vers la gauche, mais pas le pied. `ChatTranscript` remonte la largeur de sa barre à la `ChatPage` qui l'entoure ; le pied se centre sur la même largeur. Aucune bande vide, rien ne change avec des barres flottantes.
- Tests des stories : les barres de défilement restent visibles (`--hide-scrollbars` retiré du lancement de Chromium), pour que `AlignementAvecDefilement` vérifie une vraie barre classique.

## [2.19.0] — 2026-12-14

### Modifié
- Une ligne par élément, par défaut, dans `List` et `Table` (D-646). `List` : nouvelle option `lines` (`"one"` par défaut, `"two"`) ; sur une ligne, le sous-titre suit le titre en `--fg-3` et se coupe le premier, statut et méta à droite. `Table` : `rowDescriptionPlacement` vaut maintenant `"inline"` par défaut. Pour garder deux lignes : `lines="two"` ou `rowDescriptionPlacement="below"`.

### Corrigé
- `List` : le statut d'un élément sans sous-titre s'affiche (il n'avait pas de place sur une ligne).

## [2.18.1] — 2026-12-14

### Corrigé
- Les règles d'import de `socle-ui/eslint-config` et `socle-ui/biome` acceptent l'entrée `socle-ui/office` (D-645) : une app pouvait l'écrire dans `loadOffice`, mais son lint le refusait.

## [2.18.0] — 2026-12-14

### Ajouté
- `DocumentViewer` : aperçu des documents Word (.docx), des présentations PowerPoint (.pptx) et des classeurs (.xlsx, .ods) (D-645). Nouvelle option `loadOffice`, facultative : `() => import("socle-ui/office")`. Pages Word et diapositives sur papier blanc, comme un PDF (page précédente et suivante, zoom, ajustement) ; classeur en grille, un onglet par feuille. Sans `loadOffice`, un document Office est en erreur « Aperçu Word, Excel et PowerPoint indisponible ».
- Entrée `socle-ui/office` : moteur des aperçus Office, chargé à la demande. Dépendances facultatives à installer par l'app : `docx-preview` (Apache-2.0) et `jszip` (MIT).
- Libellés `officeUnavailable`, `officeInvalid`, `slideOf`, `documentSlides`, `sheetList`, `sheetTruncated`, en français, anglais, espagnol, italien et allemand.
- Types `OfficeEngine`, `OfficeDocument`, `SheetData`, `SheetCell` ; `DocumentFormat` gagne `docx`, `pptx`, `xlsx` et `ods`.

## [2.17.0] — 2026-12-14

### Ajouté
- `SettingsPage` : rubrique pleine (D-644). `SettingsCategory.content`, facultatif : un contenu qui prend toute la zone de la rubrique à la place des sections, sans titre visible ni marges (le titre reste pour les lecteurs d'écran). Pour une liste qu'on cherche (`ListPage`), ou un `Workspace` avec la liste et sa fiche (`Drawer`). Sans `content`, rien ne change.

## [2.16.0] — 2026-12-14

### Ajouté
- `SettingsPage` : option `advanced` d'une section (D-643). Les sections avancées d'une rubrique se rangent sous un repli « Avancé » (`Accordion`), en bas, replié par défaut et mémorisé par rubrique ; elles ne sont créées qu'à l'ouverture. Sans section avancée, rien ne change.
- Libellé `settingsAdvanced` (« Avancé »), en français, anglais, espagnol, italien et allemand.

## [2.15.2] — 2026-12-14

### Corrigé
- Plus aucune place réservée pour la barre de défilement (D-642) : zones du `Workspace`, panneau de détail d'`AppShell`, `ChatTranscript` (des deux côtés), `AgentActivity`. Sous Windows, ces gouttières faisaient des bandes vides, entre autres entre la conversation et le panneau de droite. La barre ne prend sa place que quand le contenu déborde.

## [2.15.1] — 2026-12-14

### Corrigé
- `Workspace` et panneau de détail d'`AppShell` : plus de bande vide à droite d'une page (D-641). La place de la barre de défilement (D-630) n'est plus réservée autour d'un contenu à toute la hauteur (`Page`, `ChatPage`, `ListPage`, une page d'app), qui défile lui-même. Visible avec des barres classiques (Windows) : environ 15 px blancs à droite de chaque page. Les autres contenus gardent la gouttière stable.

## [2.15.0] — 2026-12-14

### Ajouté
- `themeDisplayName(theme, messages)` : nom à afficher d'un thème (D-640). Un thème prêt inchangé prend son nom dans la langue des libellés ; un thème de l'utilisateur garde son `label`, sinon son `name`. Type `SocleThemePresetNames`.
- Libellés `themePresetNames` (noms des thèmes prêts : Neutre, Contraste élevé, Ardoise, Sable, Forêt), en français, anglais, espagnol, italien et allemand.
- Libellés `statusTileSuccess`, `statusTileWarning`, `statusTileDanger`, `statusTileNeutral`, `statusTileState`, `statusTileNoEnvironment`.

### Corrigé
- `ThemeEditor` : « Partir du thème », les nuanciers et le champ Nom montrent les thèmes prêts dans la langue choisie (D-640). `theme.name` et le `label` enregistré ne changent pas.
- `StatusTiles` : le verdict lu par la lecture d'écran (« conforme », « en échec »…) et « aucun environnement » suivent la langue. En français, rien ne change.
- `OnboardingPage` : sans `closeLabel`, le bouton de fermeture prend `messages.close` au lieu de « Fermer » en dur.


### Changé
- `ListPage` (variante `table`) : la première colonne de texte après le nom (une description) prend la place restante ; le nom part de 240 px et se règle comme les autres colonnes (D-639). Avant, le nom prenait toute la place restante, sans poignée, et la description restait à 140 px. Sans autre colonne de texte, rien ne change.

## [2.13.0] — 2026-12-14

Fusion de socle-1.87-cadre (2.4.0 à 2.10.1, D-616 à D-630) dans la lignée 2.12 : toutes ses versions sont ci-dessous, dans l'ordre. Aucune décision de 2.4.0 à 2.10.1 n'est contredite par 2.11.0 ou 2.12.0.

### Ajouté
- `Modal` : option `bodyPadding` (`"standard"` | `"none"`, D-638). En `xl`, le corps reste sans marge par défaut (D-555) ; `bodyPadding="standard"` lui donne la marge de `lg`, pour un contenu qui n'a pas la sienne (`ThemeEditor`, un formulaire).
- `useSocle()` donne `localeTag` : la balise BCP 47 de la langue explicite, sinon `null` (D-637).
- Libellés de socle-1.87-cadre traduits en anglais, espagnol, italien et allemand : `sidebarWidth`, `conversation`, `sidePanel`, `agentNatureTask`, `agentOpenNamed`.

### Corrigé
- `SocleProvider` ne pose plus d'`I18nProvider` de React Aria (D-637). Depuis 2.12.0, il ajoutait deux composants à chaque app, même sans `locale`. Les composants du socle qui formatent suivent la langue d'eux-mêmes ; `AttachmentChip` passe par `localeTag`. Avec ou sans `locale` et `textScale`, l'app a le même nombre de composants qu'en 2.11.0.
- Allemand : « Thema » au lieu de « Design » pour le thème (`themeLabel`, `ThemeEditor`, messages d'import). Vocabulaire aligné : theme, tema, tema, Thema.

## [2.12.0] — 2026-12-14

### Ajouté
- Taille du texte (D-632) : option `textScale` de `SocleProvider` (0,9 à 1,3, pas de 0,05 ; défaut 1) ; `useSocle()` donne `textScale` et `setTextScale(n | null)`, choix mémorisé sous `<storageKey>:text-scale`. Les `--fs-*` et les hauteurs de ligne des contrôles (`--row-h`, `--row2-h`, `--bar-h`, `--btn-h-sm`) suivent, dans les deux densités. Exports `TEXT_SCALE`, `clampTextScale`.
- Thèmes prêts (D-633) : `SOCLE_THEMES` (Neutre, Contraste élevé, Ardoise, Sable, Forêt, en clair et en sombre) et `findSocleTheme`. `SocleTheme` reçoit `label` et `signature.focusRing` (`thin` | `thick`).
- Thèmes de l'utilisateur (D-634) : `parseTheme(json, messages?)`, `serializeTheme(theme)`, `accentIssues(hex, messages?)`, `isSafeColor`, `isSafeLength`, `isSafeFontStack`, `THEME_FORMAT`, `accentContrasts`. `themeContrastIssues` est exporté.
- `ThemeEditor` (D-635), avec `isThemeSavable`, `themeEditorIssues`, `themePreviewVariables`, `THEME_FONT_STACKS`.
- Langues (D-636) : libellés en anglais, espagnol, italien et allemand (`englishMessages`, `spanishMessages`, `italianMessages`, `germanMessages`) ; option `locale` de `SocleProvider` ; `useSocle()` donne `locale` et `setLocale(id | null)`, choix mémorisé sous `<storageKey>:locale` ; `SOCLE_LOCALES`, `socleMessages(locale)`, `isSocleLocale`, type `SocleLocale`. Nouveaux libellés `languageLabel`, `textScaleLabel`, `themeLabel` et ceux de `ThemeEditor`.
- docs/themes-et-langues.md : brancher les réglages, ajouter un thème, ajouter une langue.

### Modifié
- Formats par défaut de `Chart` (nombres), `EventTimeline` (dates) et `NotificationCenter` (heures, jours) : ils suivent `messages.locale` (D-636). En français, rien ne change pour `Chart` et `EventTimeline` ; `NotificationCenter` passe de la langue du navigateur à celle des libellés.

Sans `textScale`, `locale` ni thème, le rendu ne change pas.

## [2.11.0] — 2026-12-11

### Ajouté
- `Table` : option `cellSwitch` (D-631). Une case porte un interrupteur pour un oui / non qui s'applique tout de suite. Le clic et Espace ne sélectionnent pas la ligne. `onChange` peut rendre une promesse : la case est en cours (`aria-busy`) jusqu'à la réponse, et un rejet ramène l'ancienne valeur. Type exporté : `TableCellSwitch`.
- `ListPage` : option `columns[].switch` (D-631), le même interrupteur dans une colonne de la variante `table`.

## [2.10.1] — 2026-12-11

### Corrigé
- Une seule barre de défilement : le conteneur défilant des zones (Workspace, détail, ContentArea) et le Drawer sont `relative` ; le texte masqué du Drawer ne fait plus défiler un parent (D-630).
- La barre de défilement d'une zone du Workspace ou du panneau de détail ne décale plus le contenu (`scrollbar-gutter: stable`, D-630).

## [2.10.0] — 2026-12-11

### Ajouté
- `AgentMessage` : nature `task` (« Consigne ») ; `onOpenFrom` / `onOpenTo` rendent les noms ouvrables sur la ligne repliée (D-629).

## [2.9.0] — 2026-12-11

### Ajouté
- `Sidebar.TreeItem` `state` (avec `compact`) : icône d'état en tête, colorée ; remplace les points de droite (D-628).

### Modifié
- Icônes plus fines : `--icon-stroke` à 1,5 ; les icônes lucide-react de l'app suivent ce trait (D-628).

## [2.8.1] — 2026-12-11

### Corrigé
- `ChatComposer` : la file qui passe de dedans à au-dessus (ou apparaît, disparaît) ne remonte plus le cadre ; le champ garde le focus (D-627).

## [2.8.0] — 2026-12-11

### Ajouté
- `SidebarAction.pinned` : une action du titre de section toujours visible, pour un filtre ou un tri (D-625).
- `Sidebar.TreeItem` `compact` : élément sur une ligne, étiquette grise et signes d'état à droite (D-626).

## [2.7.0] — 2026-12-11

### Ajouté
- AppShell : le bord droit de la sidebar se tire (200 à 480 px), largeur mémorisée ; flèches et double-clic (D-624).

### Modifié
- Sidebar desktop un peu plus large : 260 px (D-624).
- Entrées du menu et `IconButton` en `--fg` au lieu de `--fg-2` : icônes et libellés plus nets (D-624).

## [2.6.0] — 2026-12-11

### Modifié
- `Sidebar` : toute section qui déborde défile en elle-même, avec sa propre barre ; les entrées hors section restent en place (D-623). Chaque section est un arbre à part : Tab passe d'une section à l'autre. L'option `scroll` de 2.5.0 est sans effet (obsolète).

## [2.5.0] — 2026-12-11

### Ajouté
- `Sidebar.Section` `scroll` : la section défile seule, le haut du menu (entrées, produits) reste en place (D-622).

## [2.4.0] — 2026-12-09

Fusion de la branche socle-1.87-cadre (ses versions 2.1.0 à 2.3.1, utilisées par OneApp) dans main (2.2.1). Ses décisions D-610 à D-615 deviennent D-616 à D-621 : main avait déjà pris ces numéros.

### Ajouté
- `WindowFrame` : le shell de la fenêtre principale sans menu (D-620). `contentBar` et `contentBarActions` posent le bandeau gris d'`AppShell` sous la barre de titre ; le contenu est accolé ; un `Workspace` y pose une zone droite et une zone du bas, affichables ou fixes, avec leurs boutons au bout du bandeau. `contentFrame="none"` pour des blocs avec marge.
- `LogViewer` `sources` (type `LogViewerSource`) : listes à choisir (jobs, pipelines appelés) en haut du panneau de droite, au-dessus des erreurs ; panneau ouvert au départ, bouton « Panneau latéral » (D-618).

### Modifié
- `LogViewer` à plat : « En direct » et l'état sur une seule ligne de texte, même ligne de base ; flèches précédent et suivant et « n sur N » seulement pendant une recherche (D-618, D-621).

### Corrigé
- Champs (`width` `xs` à `lg`) : la largeur est un plafond, le champ ne déborde plus d'une colonne étroite, même dans une piste de grille `auto` (D-619).
- `Terminal` : plus d'anneau de focus autour du terminal, à plat ou encadré (D-617). Le curseur montre le focus ; le contraste élevé garde son contour.
- Contrôles des bandeaux : rayon standard du socle ; seuls le bandeau et les zones sont carrés (D-621, annule D-616 : contrôles carrés, publiée seulement sur socle-1.87-cadre).
## [2.2.1] — 2026-12-09

### Corrigé
- `ChatMessage` (D-615) : un message de l'utilisateur sans texte, fait seulement de pièces jointes (un texte collé envoyé seul), n'affiche plus de bulle. Avant, une bulle vide en pointillés apparaissait pendant l'envoi ; ou bien l'app glissait les pièces dans la bulle, qui passait des pointillés au plein. `children` devient facultatif : vide (`null`, `""`), les pièces forment le message.
- `AttachmentChip`, `ImageThumbnail`, `ImageGallery` dans un `ChatMessage` `delivery="sending"` ou `"queued"` (D-615) : contour en pointillés `--line-strong`, et étiquette sans fond, comme la bulle (D-443). Une fois remis, la pièce redevient pleine. Hors d'un message, rien ne change.

## [2.2.0] — 2026-12-09

### Ajouté
- `ImageViewerScope` (D-614) : les `ImageThumbnail` et `ImageGallery` qu'il contient forment une seule suite. ← → passent d'une galerie ou d'une vignette à l'autre, dans l'ordre du document, images derrière « + N » comprises. À poser autour du fil d'une conversation. Sans lui, rien ne change.
- Jeton `--scrim-media` (`bg-scrim-media`) : fond de la vue d'une image, noir à 85 % dans les deux thèmes.

### Modifié
- Vue agrandie d'`ImageThumbnail` et d'`ImageGallery` (D-614) : l'image seule, entière et centrée, sur fond sombre. Plus de `Modal` `xl`, d'en-tête, de pied précédente · « n / N » · suivante, ni de `DocumentViewer` (zoom, « Télécharger »). Échap ou un clic hors de l'image ferme ; ← → changent d'image, sans boucler ; « n / N » est annoncé aux lecteurs d'écran seulement. `onDownload` n'a plus d'effet (prop gardée, à retirer à la prochaine version majeure). Un test qui cherchait les boutons « Image précédente » / « Image suivante » ou « Télécharger » dans la vue passe aux touches ← →.
- `ImageThumbnail` et `ImageGallery` sont mémoïsés (`React.memo`, D-572).

## [2.1.3] — 2026-12-09

### Corrigé
- `Workspace` et bandeau gris (D-613) : l'en-tête d'une zone et le bandeau gris d'une page au centre ont la même hauteur, donnée par le nouveau jeton `--zone-bar-h` (`--row-h` + 9 px : 37 px en desktop, 43 px en web). Les deux comptent leur filet et leurs marges dedans, avec ou sans `base.css`. Avant, l'en-tête faisait 36 px et le bandeau 37 px en desktop : leurs filets étaient décalés d'1 px.

## [2.1.2] — 2026-12-09

### Corrigé
- `Tabs` (D-612) : un clic du milieu sur un onglet ne lance plus le défilement automatique du navigateur quand la rangée déborde (Windows, Linux) ; il ferme la vue fermable, comme prévu. Vaut pour les onglets des zones d'un `Workspace`.

## [2.1.1] — 2026-12-09

### Corrigé
- `Workspace` (D-611) : la taille et l'ouverture des zones suivent l'`id` quand il change sans que le Workspace soit remonté. Une app qui garde un seul Workspace et passe d'une page à l'autre (`id` par page) retrouve la largeur de chaque page, au lieu d'une largeur partagée. Plus largement, `useStoredState` relit la valeur quand son nom change.

## [2.1.0] — 2026-12-09

### Ajouté
- `PlanTracker` (D-610) : le plan de l'agent au-dessus de la saisie. Une ligne avec l'étape en cours et son rang (« 2/5 · Clarifier la demande ») ; au survol, ou par Entrée, Espace ou un appui, tout le plan grandit vers le haut, par-dessus le relevé. Plan terminé ou vide : rien n'est rendu. `currentPlanStep(steps)` donne l'étape en cours.
- `ChatPage plan` (D-610), facultatif : zone entre les alertes et la question. En `layout="container"`, seule la partie sous le plan défile. Sans `plan`, rien ne change.
- Icônes internes `Circle` et `CircleDot` ; libellés `planStep`, `planSteps`, `planPending`, `planRunning`, `planDone`.

## [2.0.0] — 2026-12-09

### Modifié (cassant)
- Une seule mise en page du contenu, accolée (D-609). L'option `AppShell contentLayout` est retirée : à enlever des appels. Le bandeau gris (`contentBar`, `Page` en bandeau, `ListPage` sous un `TopBarActionsProvider`) est carré, sur toute la largeur, un filet dessous. Le contenu le touche, contre le menu et les bords, sans cadre ni écart ; un contenu `fill` de `Page` aussi, des blocs gardent la marge de la page. Le tableau d'une `ListPage` en bandeau n'est plus encadré.
- `[data-zone-frame]` disparaît ; `[data-zone-content]` marque le contenu d'AppShell et le tableau d'une `ListPage` en bandeau.

### Retiré
- Mode en encarts (D-592), écarts et zones encadrées sous le bandeau sans cadre (D-601, D-603, D-606).

## [1.92.0] — 2026-12-09

### Ajouté
- `AppShell contentLayout="joined"` (D-608) : tout est accolé. Bandeau gris carré sur toute la largeur, contenu contre le menu de gauche sans cadre ni vide, zones d'un `Workspace` séparées par des filets et contre les bords. Avec `contentFrame="none"`, une marge `--pad` reste autour des blocs. Défaut inchangé (`inset`).

## [1.91.0] — 2026-12-09

### Ajouté
- `DocumentViewer appearance="flat"` (D-607) : dans une zone déjà encadrée, ni cadre ni coins, toute la largeur et la hauteur, pendant la lecture comme une fois prêt ; bandeau d'outils fin en haut.

### Corrigé
- `Terminal` : plus de bande noire sous la dernière ligne (D-607). La feuille d'xterm importée hors couche gagnait sur le fond transparent de la vue.

## [1.90.0] — 2026-12-09

### Ajouté
- `Terminal appearance="flat"` et `tools`, `LogViewer appearance="flat"` (D-605) : à plat dans une zone déjà encadrée, toute la largeur et la hauteur ; un bandeau d'options fin, en haut, remplace la barre d'état du bas.

### Modifié
- Sous le bandeau d'AppShell sans cadre, un `Workspace` pose ses marges : la zone du bas touche la sidebar et le bas de la fenêtre, avec un filet en haut (D-606). Avant, elle commençait 12 px après la sidebar.

## [1.89.0] — 2026-12-09

### Corrigé
- `ReloadBar` en `sticky` (défaut, dans `Table`, `List`, `TileGrid`, `Drawer`) : la barre ne prend plus de hauteur (D-602). Avant, le contenu descendait de 2 px pendant un rechargement, puis remontait.
- `Workspace` sous le bandeau d'AppShell sans cadre : les zones droite et bas sont encadrées sur leurs quatre côtés. L'écart de 12 px avec le centre remplace le filet et sert de poignée (D-603). Avant, la zone droite n'avait pas de bord en haut.
- `InlineEdit` `mode="multiline"` avec `children` : plus de `whitespace-pre-wrap` sur l'affichage fourni (D-604). Avant, les retours à la ligne du Markdown faisaient des lignes vides.

## [1.88.0] — 2026-12-09

### Corrigé
- `Workspace` sous le bandeau d'AppShell sans cadre (`contentFrame="none"`) : le contenu du centre garde 12 px d'écart avant le filet de la zone droite et celui de la zone du bas (D-601). Avant, la dernière carte touchait le panneau de droite. Nouveau contexte interne `UnframedZoneContext`.

## [1.87.0] — 2026-12-09

### Ajouté
- `AppShell contentFrame` et `AppShell.PageBar contentFrame` (D-599) : `"frame"` (défaut) encadre le contenu sous le bandeau gris (D-592) ; `"none"` le laisse sans cadre, pour une page qui pose déjà ses propres blocs (cartes, schéma encadré, colonnes Kanban). Le bandeau, les marges et l'écart de 12 px restent.

### Corrigé
- `Page fill` dans le contenu d'AppShell sous `contentBar` (D-600) : plus de marge ni de cadre propre ; le contenu touche le cadre en haut et sur toute la largeur. Avant, il était en retrait de 12 px dans le cadre.

## [1.86.0] — 2026-12-09

### Ajouté
- `Workspace` (D-598) : une page en zones, un centre, une zone à droite, une zone en bas. Chaque zone a un en-tête facultatif (onglets avec + et ×, ou titre ; actions à droite) et un contenu libre. Zones droite et bas masquables (`display="toggle"`, bouton carré dans la barre du haut) ou fixes (`fixed`) ; filet redimensionnable à la souris et au clavier (`resizable`), ou simple filet. Ouverture et taille mémorisées. `useWorkspace()` ouvre une zone depuis un élément d'une autre. Sous 720 px, la zone droite passe au-dessus du centre. Style « plat à filets » : une surface, des filets de 1 px, aucun cadre.
- Icônes internes `ZoneRight` et `ZoneBottom` : un carré coupé en deux, la moitié de la zone pleine quand elle est affichée.
- `AppShell` : emplacement des boutons d'affichage des zones, tout à droite de la barre du haut. F6 va à la zone la plus intérieure qui contient le focus.
- Libellés `showZone`, `resizeZone`, `closeZone`, `newTab`.

### Modifié
- `Drawer` se pose aussi dans la zone droite d'un `Workspace` ; le panneau de détail d'AppShell et `PageGrid columns="main-side"` restent pris en charge, une nouvelle page prend `Workspace`.

## [1.85.0] — 2026-12-08

### Ajouté
- `PageGrid columns="main-side"` (D-595) : l'objet principal dans une colonne fluide, son assistant ou ses outils dans une colonne latérale de 360 à 420 px ; sous 840 px, la colonne latérale passe dessous ; dans une `Page fill`, les deux remplissent la hauteur, séparées par un trait. layout-rules : une colonne étroite est permise pour un assistant à côté de l'objet principal.
- `ArtifactPreview` (D-596) : un document HTML produit par l'app dans une iframe isolée (`srcdoc`, sans scripts ni réseau par défaut), découpé en pages par `<section>` ou par marqueur, avec navigation, plein écran, formats `16:9` et `4:3`, actions de l'app, état de mise à jour et état vide.
- Recette « Atelier » (D-597) : un objet créé avec un assistant ; l'objet en grand, l'assistant dans la colonne latérale, Publier en haut. Fiche, stories et captures.

## [1.84.0] — 2026-12-08

### Modifié
- Bandeau gris (`AppShell contentBar`, `Page` en bandeau, `ListPage` sous un `TopBarActionsProvider`) : le bouton à texte d'une `ActionBar` y prend la taille `sm` (D-593), centré, à 6 px du bord droit (6 px aussi en haut et en bas en densité desktop). Avant, un bouton `md` remplissait presque le bandeau et collait au bord. La hauteur du bandeau ne dépend plus de son contenu : celle d'un champ plus 8 px. Dans une `ListPage` sous un `TopBarActionsProvider`, la barre de sélection prend la place du bandeau, à la même taille et aux mêmes coins : cocher des lignes ne décale plus le tableau. Nouveau contexte interne `BandContext`.

### Corrigé
- `Table` : la case de sélection (en-tête « Tout sélectionner » et lignes) est centrée en hauteur dans sa cellule (D-594). Elle s'alignait sur la ligne de base du texte et montait de 3 px, contre le coin arrondi du cadre.

## [1.83.0] — 2026-12-07

### Modifié
- Zone sous le bandeau gris, fixée par le shell (D-592) : `AppShell contentBar`, `Page` en bandeau et `ListPage` sous un `TopBarActionsProvider`. Le bandeau et les blocs en dessous ont la même largeur (marges `--pad`) et les mêmes coins (`rounded-lg`). Un seul écart de 12 px sépare le bandeau du premier bloc, deux blocs, et les colonnes d'une `PageGrid`. Le tableau d'une `ListPage` et son pied sont encadrés (bord `--line`) ; le contenu d'une `Page fill` aussi ; celui d'`AppShell` sous `contentBar` aussi. Une page n'en décide pas.

## [1.82.1] — 2026-12-07

### Corrigé
- `Stack` `fill` en ligne (`direction="row"`) prend aussi toute la hauteur (`h-full`). Dans un parent qui n'est pas flex, comme la zone qui défile d'une page, la pile avait une hauteur nulle : la saisie de la page Agent d'Alfred montait en haut (D-576).

## [1.82.0] — 2026-12-07

### Ajouté
- `ScheduleGrid` : frise d'un planning, une colonne par jour, barres, jalons, repères et cases du jour (D-591).

## [1.81.0] — 2026-12-07

### Ajouté
- `List` `dragType` : les éléments se glissent vers une autre zone qui accepte ce type (D-589).
- `TreeView` `dropType` et `onDropItems` : dépôt d'éléments venus d'une autre zone sur un nœud (D-590).

## [1.80.0] — 2026-12-07

### Ajouté
- Impression (D-588) : feuille A4 numérotée, thème clair forcé, coquille masquée, zones qui défilent dépliées, lignes et blocs gardés entiers ; `print:hidden` pour une partie propre à l'app.

## [1.79.0] — 2026-12-07

### Ajouté
- `ProgressBar` `hideLabel` (barre seule, le libellé reste le nom accessible) et `valueText` (avancement dit en clair) (D-586).
- `InlineEdit` générique `<T>`, `children` (affichage au repos fourni) et `renderEditor` (contrôle socle-ui fourni : liste, date, nombre, texte avec mentions), avec le même clavier, le même enregistrement et le même échec (D-587).

## [1.78.0] — 2026-12-07

### Ajouté
- Mise en page sans classe ni CSS de l'app (D-576) : `Stack` (pile en colonne ou en ligne, écarts de l'échelle 0 à 24 px, `fill`, `scroll`, `padding`, `width="reading"`, `divided`, `collapseEmpty`, `height`, `as`, `rootRef`), `Text` (tailles `meta` à `title`, tons, graisses, `breakAnywhere`, `truncate`), `VisuallyHidden` (texte pour les lecteurs d'écran, `live`).
- `BulletList` et `DescriptionList` : liste à puces et paires libellé et valeur en texte courant (D-577).
- `IconButton` `activity` et `level` : l'icône bat pendant une lecture (`playing`) ; un anneau `--danger` suit le niveau du micro (`recording`) (D-578).
- `RegionPicker` : calque plein écran pour tracer une zone sur une capture ; Échap annule, Entrée ou « Toute l'image » prend tout (D-579).
- `FrameView` (iframe qui remplit sa zone, calques `FrameView.Layer`), `FrameDocument` (le document servi prend toute la hauteur de l'iframe) et `OffscreenStage` (vues rendues hors écran pour une capture) (D-580).
- Gabarit `OnboardingPage` : écran d'accueil, panneau de 600 px centré sur `--surface-side`, pied « secondaires à gauche, principal à droite » (D-581).
- `ChatPage` `title`, `layout="container"`, `aside`, `asideLabel`, `rootRef` (D-582).
- `SortableList` : lignes au contenu libre qu'on range à la poignée (souris, doigt, clavier), ordre en direct, retour en arrière si l'app refuse (D-585).
- `socle-ui/base.css`, facultative : la base du document (remise à zéro de Tailwind, `[hidden]` toujours caché), pour une app sans feuille à elle. À importer avant `styles.css` (D-584).

## [1.77.0] — 2026-12-07

### Ajouté
- `WindowFrame` : cadre d'une fenêtre secondaire sans barre native. Titre centré, boutons Windows dessinés, place réservée aux pastilles macOS, glisser pour déplacer, double-clic pour agrandir (D-583). Les boutons de fenêtre d'`AppShell` passent dans un module interne partagé, sans changement de rendu.

## [1.76.0] — 2026-12-07

### Modifié
- `TopBarActionsProvider` : `Page` et `ListPage` ne remettent plus à la barre du haut qu'Actualiser (`kind: "refresh"`). Leurs filtres et leurs actions du contenu (ajouter, exporter, tout replier) restent dans un bandeau gris, filtres à gauche, actions à droite, comme `AppShell contentBar` (D-575, D-553). Sous le fournisseur, la barre d'outils de `Page` prend l'aspect `band` par défaut ; `ListPage` met sa recherche, ses filtres et ses actions dans ce bandeau.
- `Page` `toolbarAppearance="band"` : écarts de 4 px et hauteur de 36 px, ceux du bandeau d'`AppShell` (D-538, D-575).
- Reprise dans la suite des versions de la 1.67.0 publiée sur `main` (bandeau sous `TopBarActionsProvider`, ex-D-562, numéro pris en parallèle par `NodeDiagram`).

## [1.75.1] — 2026-12-07

### Interne
- `AGENTS.md` : règles de performance pour les agents (mesures, écouteurs, montage, `:has()`, `React.memo`, `content-visibility`, React Compiler) (D-574).
- `scripts/check-perf.js`, lancé par `npm run check` : `displayName` obligatoire sur chaque composant exporté ; cliquets par fichier sur les écarts aux règles de React Compiler (`eslint-plugin-react-hooks` 7), les `:has()`, les écouteurs sur `document` et `window`, et les composants hors `React.memo` (D-574).

## [1.75.0] — 2026-12-07

### Modifié
- Sections de page (`Page.Section`, `DetailPage.Section`), sections du panneau de détail (`Drawer.Section`), sections de `SettingsPage` et de `FormPage`, groupes de `List` : `content-visibility: auto`, avec une hauteur estimée de 240 px qui retient ensuite la hauteur réelle. Le navigateur ne calcule plus le style, la mise en page et le dessin des sections hors écran. Les anneaux de focus gardent 8 px de débordement (D-573).

## [1.74.0] — 2026-12-07

### Modifié
- `Table`, `TreeView`, `List`, `TagGroup`, `Select`, `CommandPalette` et `TileGrid` sont exportés sous `React.memo` : un parent qui se redessine avec les mêmes props ne les redessine plus (D-572).
- `TreeView` et `Sidebar.TreeItem` : le contenu d'une ligne est un composant mémoïsé ; changer de sélection ne redessine que les lignes concernées (33 rendus de contenu ramenés à 2 dans la story). `Sidebar.Item` et `Sidebar.TreeItem` sont aussi sous `React.memo` (D-572).
- Pour en profiter, l'app passe des props stables : fonctions (`renderCell`, `rowActions`, `actions`…) et tableaux mémorisés (`useCallback`, `useMemo`, ou définis hors du composant).

## [1.73.0] — 2026-12-07

### Modifié
- Actions de ligne (`Sidebar`, `Table`, `List`, `TreeView`) montées seulement quand la ligne est survolée, contient le focus ou a son menu ouvert (et, pour `Table`, `List` et `TreeView`, tant qu'elle est sélectionnée). Leur place reste réservée : rien ne bouge. Un seul jeu d'écouteurs sur le document pour toutes les lignes. Un clic droit, un appui long ou Maj+F10 montent les actions avant d'ouvrir le menu. Au toucher, elles restent montées (D-571).
- Migration : un test qui cherchait un bouton d'action caché (`hidden: true`) doit d'abord survoler la ligne ou y placer le focus.

## [1.72.1] — 2026-12-07

### Corrigé
- `AppShell` : la poignée du panneau de détail lit sa largeur et sa largeur maximale dans un `ResizeObserver`, plus pendant le rendu ; une navigation ne force plus de mise en page de toute la fenêtre à chaque rendu d'AppShell (D-570).

## [1.72.0] — 2026-12-07

### Modifié
- Info-bulles de texte coupé et indices d'état : un seul écouteur partagé par type sur le document, au lieu de six par texte ; la bulle n'est montée qu'ouverte (aussi pour `SegmentedControl`, `IconPicker`, `ColorPicker`, options de liste) (D-569).
- Actions de ligne (Sidebar, Table, List, TreeView) : `data-menu-open` posé sur la ligne par le menu ouvert, et `:focus-within`, au lieu de sélecteurs `:has()` (D-569).
- `Card` cliquable : survol et appui relevés sur la carte (`data-hovered`, `data-pressed`), anneau de focus sur le pseudo-élément qui la couvre ; plus de `:has()` (D-569).
- Barre de chargement (`socle-reload`) animée sur `transform` : plus de mise en page à chaque image (D-569).

## [1.71.1] — 2026-12-07

### Corrigé
- Chaque composant exporté porte un `displayName` (158 noms, sous-composants compris : « Sidebar.Item », « Drawer.Row »…). Le profileur de React les nomme aussi en build minifiée (D-568).
- Story `Sidebar/PageHorsMenu` : une page sans entrée de menu ne laisse aucune ligne surlignée (D-568).

## [1.71.0] — 2026-12-07

### Ajouté
- `IconPicker` et `HuePicker` : choix d'une icône ou d'une teinte d'identité dans une grille de vignettes (32 px, ou 28 px en `sm`), un arrêt de Tab, nom en info-bulle (D-567).

## [1.70.0] — 2026-12-07

### Ajouté
- `EventTimeline` : frise d'événements sur une période, une ligne par source, un point par événement placé à sa date ; point choisi, flèches entre les points, chargement et erreur par source (D-566).

## [1.69.0] — 2026-12-07

### Modifié
- `TreeView` : au-delà de 100 nœuds, seules les lignes visibles existent dans la page (React Aria `Virtualizer`). Clavier, plage Maj et glisser-déposer inchangés (D-565).
- `Table` : lignes virtuelles dès 51 lignes au lieu de 101 ; apparence inchangée (D-565).

## [1.68.0] — 2026-12-07

### Ajouté
- `LogViewer` : `defaultErrorsOpen`, `status` (texte de l'app dans la barre d'état) et `onFollowChange` (suivi de la fin suspendu ou repris) (D-564).

## [1.67.1] — 2026-12-07

### Corrigé
- `NodeDiagram` vide : la barre d'outils reste, pour ajouter le premier bloc (D-562).

## [1.67.0] — 2026-12-07

### Ajouté
- `NodeDiagram` : schéma de blocs et de flèches (C4, flux), zoom, déplacement, liaison, option `fill` pour la pleine hauteur (D-562).

### Modifié
- Champs : une rangée de champs, une case seule, un interrupteur et un `SegmentedControl` prennent aussi l'écart de 16 px avec le champ voisin (D-563).

## [1.66.0] — 2026-12-07

### Ajouté
- `TopBarActionsProvider` : posé par l'app autour du gabarit, il reçoit les actions de `Page` et `ListPage` pour la barre du haut (`ActionBar` zone `topbar`). Dessous, `Page` n'a plus de barre d'outils sans `toolbar`, et `ListPage` n'a plus d'en-tête. Sans lui, rien ne change (D-561). Pour une page dans une iframe, là où `AppShell.PageBar` (D-498) ne peut pas atteindre la barre. Types `TopBarActionsListener`, `TopBarActionsOptions`, `TopBarActionsProviderProps`. Stories « Actions des gabarits ». Reprend la 1.43.0 publiée à part pour Alfred le 2026-12-03 (branche `barre-du-haut-actions`), hors de la suite des versions. Publiée d'abord en local sous le numéro 1.61.0 (D-555), pris entre-temps par `Modal` xl.

## [1.65.0] — 2026-12-07

### Modifié
- Champs : 16 px entre deux champs qui se suivent, quel que soit leur conteneur (section de `Drawer`, corps de `Modal`…) ; classe `socle-field` sur chaque champ (D-560).

## [1.64.0] — 2026-12-07

### Modifié
- `Fieldset` : 16 px entre deux champs (au lieu de 12) et 8 px sous la légende ; `PageSection` empile ses blocs à 16 px (D-559).

## [1.63.0] — 2026-12-07

### Corrigé
- `DocumentViewer` sous `<Activity>` de React : une vue cachée puis remontrée garde le document ouvert, sans relecture ni retour au chargement ; la page et le défilement restent (D-558).

### Ajouté
- `ChatOptions`, assemblage du choix du modèle : pastille « Harnais » séparée, avant le modèle, pour un nouvel agent ; le menu du modèle ne montre alors que ce harnais (D-557, remplace sur ce point D-450). Story `NouvelAgentHarnais`.

## [1.62.0] — 2026-12-07

### Ajouté
- `Code` `bare` : en ligne, sans fond ni marge, dans la couleur du texte autour (nom de branche d'une carte sélectionnée) (D-556).

## [1.61.0] — 2026-12-07

### Modifié
- `Modal` `size="xl"` : 75 % de la fenêtre en largeur et en hauteur, au moins 1080 × 720 px si la place le permet, suit le redimensionnement (D-555).

## [1.60.0] — 2026-12-07

### Ajouté
- `AppShell` : `contentBarActions`, actions du bandeau de la page calées à droite ; `contentBar` garde à gauche la recherche, les filtres et les sélecteurs (D-553). Story `BandeauDeLaPage`.
- `Table` : `collapsedGroups` et `onCollapsedGroupsChange`, groupes repliés contrôlés par l'app, pour « Tout replier / Tout déplier » dans le bandeau (D-554). Story `GroupesControles`.

## [1.59.0] — 2026-12-07

### Ajouté
- `Avatar` : `onPress` et `label`, l'avatar devient un bouton rond sans fond au survol ni à la pression (D-552).

## [1.58.0] — 2026-12-07

### Modifié
- `Table` : barre de défilement fine qui commence sous l'en-tête fixe, collée au tableau (D-551).

## [1.57.0] — 2026-12-07

### Modifié
- Focus de tous les contrôles : un trait de 1 px à la couleur `--focus`, sur le bord, sans anneau autour (D-550). `--focus-w: 1px`, `--focus-offset: -1px`, `--focus-room: 0px`.

## [1.56.0] — 2026-12-07

### Modifié
- Champs (`TextInput`, `TextArea`, `Select`, `ComboBox`, `NumberField`, `DatePicker`, `SearchInput`, `MentionInput`…) : au focus, le bord prend la couleur `--focus` à la même épaisseur, sans anneau autour ; plus de double cadre (D-549). `fieldFocusBorder` (interne). Story `TextInput/FocusBordure`.

## [1.55.0] — 2026-12-07

### Ajouté
- `Card` : `isSelected`, carte choisie, bord `--accent` de 2 px à l'intérieur, `aria-current` sur la cible (D-539). Story `CarteChoisie`.
- `Card` : `corner` porte aussi les actions d'icône visibles d'une carte (trois au plus) (D-539). Story `ActionsDansLEnTete`.
- `Card` : `meta`, ligne d'informations sous le titre (D-540). Story `LigneDInformations`.
- `Card` : `bottomCorner`, coin bas droit en face de la dernière ligne du contenu (D-541). Story `CoinBasDroit`.
- `CheckboxGroup` : `orientation="grid"`, deux colonnes si la place le permet (D-543). Story `GroupeEnGrille`.
- `DatePicker` : `labelPlacement="side"`, libellé à gauche, champ à droite (D-544). Story `LibelleACote`.
- `Sidebar.TreeItem` : `status="success"`, point vert « Terminé avec succès » (D-545). Story `TermineAvecSucces`.
- `StatusTiles` : pastilles d'état à largeur fixe et segments d'environnement (D-540). Stories `ParDefaut`, `SansEnvironnement`.
- `PageGrid` : `columns="fill"`, tableau de cartes, colonnes de 340 px au moins, 12 px d'écart (D-540). Story `TableauDeCartes`.

### Modifié
- `Table` : ligne de groupe discrète, libellé en `--fg-2` sans gras, nombre de lignes retiré de l'affichage (D-546).
- `List` sans trait (`dividers={false}`) : le fond du survol déborde de 8 px de chaque côté, le texte ne touche plus son bord (D-542). Story `SansTraitSurvol`.

## [1.54.0] — 2026-12-06

### Ajouté
- `AppShell` : `contentBar`, bandeau de la page sous la barre du haut, le même partout (D-533). Story `BandeauDeLaPage`.
- `AppShell` : `search`, la recherche de la liste au centre de la barre du haut (D-531). Story `RechercheAuCentre`.
- `Modal` : `defaultMaximized`, ouverte sur toute la fenêtre (D-536).
- `Card` : `corner`, coin haut droit sur la ligne du titre, hors de la cible (D-534). Story `CoinHautDroit`.
- `DocumentViewer` : zoom « Page entière » et `initialZoom="page"` (D-527). Story `PageEntiere`.
- `Page` : `toolbarAppearance="band"`, barre d'outils en bandeau gris arrondi (D-532). Story `BarreEnBandeau`.
- `Table` : `width="content"`, tableau à la largeur de ses colonnes, première colonne réglable (D-530). Story `LargeurDuContenu`.

### Modifié
- `Fieldset` : avec `isOptional`, ses champs ne répètent plus « (facultatif) » (D-548).
- `TextInput` : `onReveal`, l'œil d'un mot de passe vide lit la valeur enregistrée et l'affiche (D-547).
- `AppShell` : actions de la barre du haut espacées de 12 px, pour que le compteur de la cloche, en pastille sur son coin, ne touche plus l'icône voisine ; bandeau `contentBar` espacé de 4 px (D-538).
- `Modal`, `Popover` : ouverts à la souris, ils prennent le focus sur eux-mêmes, aucun champ n'est sélectionné d'avance ; au clavier, le premier champ comme avant (D-537).
- `Table` : en-tête des colonnes et lignes de groupe sur fond gris (`bg-field`), libellé de groupe centré (D-535).
- `AppShell` : la zone qui défile existe toujours, bandeau ou non : le contenu de la page n'est plus remonté quand le bandeau apparaît.
- `Drawer` : le titre de l'en-tête d'objet passe à `text-md` (D-529) ; avec un en-tête, « Tout replier » se range dans sa ligne (D-528).

## [1.53.0] — 2026-12-05

### Ajouté
- `CommandPalette` : palette de commandes, groupes filtrés ou cherchés par l'app, derniers choix (D-522). Stories `ParDefaut`, `AucunResultat`.
- `DropdownMenu` : `layout="icons"`, rangée d'icônes pour un menu court (D-523). Story `RangeeDIcones`.
- Sous-entrée `socle-ui/mermaid` : `MermaidDiagram` et `mermaidRenderer` ; `mermaid` (^12.3.0) en dépendance facultative, chargée au premier schéma (D-524 à D-526). Stories `ParDefaut`, `ErreurDeSyntaxe`, `CopierLeSource`, `Agrandir`, `DansMarkdown`.
- `socle-ui/markdown` : `registerCodeRenderer` (D-524).

### Modifié
- `Markdown` : un bloc de code sans rendu par `renderCode` utilise le rendu enregistré pour son langage, s'il y en a un (D-524). Sans import de `socle-ui/mermaid`, rien ne change.

### Corrigé
- `MermaidDiagram` : les couleurs lisent les jetons réels (`--surface`, `--field`, `--fg`…), pas les noms `--color-*` de Tailwind, qui ne sont pas des variables CSS : boîtes et textes ne sortent plus en noir (D-525). La story `ParDefaut` le vérifie.

## [1.52.0] — 2026-12-05

### Ajouté
- `Drawer` : `form`, mode formulaire (pied collé en bas, Mod+Entrée, Échap avec confirmation) (D-509) ; « Tout replier » dès 3 sections et `openSectionId` (D-510) ; `form.autosave` (D-511). Stories `FormulaireDansLePanneau`, `ToutReplier`, `EnregistrementAutomatique`.
- `FormPage` : `autosave` (état dans l'en-tête, sans pied) et `draftKey` (brouillon local proposé au retour) (D-511). Stories `EnregistrementAutomatique`, `Brouillon`.
- `Tabs` : `placement="content"`, `meta` et `menu` par onglet (D-512). Story `DansLeContenu`.
- `SegmentedControl` : jusqu'à 7 options, `selectionMode="multiple"`, `meta` par option (D-513). Stories `PlusieursChoix`, `AvecCompteurs`.
- `DropdownMenu` : filtre en tête dès 8 éléments ou avec `searchable`, `meta` par élément (D-514). Story `MenuFiltrable`.
- `Popover` : `anchorRef` à la place de `trigger`, `subtitle` (D-515). Story `AncreExistante`.
- `Modal` : `isMovable`, `isMaximizable`, `storageId` (D-516) ; `toolbar` et `detail` pour `xl` (D-521). Stories `Deplacable`, `ModaleDeTravail`.
- `List` : `onMove`, réordonner à la souris, au doigt et au clavier (D-517). Story `Reordonner`.
- `Highlight` : termes recherchés en gras dans un texte libre (D-518). Stories `TermesEnGras`, `SansTerme`.
- `TextInput` : `type="password"` avec le bouton « Afficher la valeur » (D-519). Story `MotDePasse`.
- `Code` : `wrap` (D-520). Story `RetourALaLigne`.

### Modifié
- `DropdownMenu` : un menu de 8 éléments ou plus a désormais son filtre en tête, qui prend le focus à l'ouverture (D-514, choix validé). `searchable={false}` garde l'ancien comportement.

## [1.51.0] — 2026-12-05

### Ajouté
- `DataGrid` : grille éditable façon tableur. Case active et plage (Maj+flèches, glisser), saisie dans la case (taper remplace ; F2, Entrée, double-clic ; Entrée descend, Tab passe à droite, Échap annule), colonnes `text`, `number`, `select` et `checkbox`, copier-coller en TSV avec Excel, effacement, annulation (Ctrl+Z, Ctrl+Y), un lot par geste à `onChange` avec retour en arrière si sa promesse est rejetée, `validate`, `isCellReadOnly`, `rangeMenu`, lignes enfants, groupes, densité compacte, `cellTone` (D-502 à D-508). Stories `ParDefaut`, `Saisie`, `Choix`, `PlageEtCollage`, `Copie`, `CasesACocher`, `Effacer`, `ValeurRefusee`, `EnregistrementRefuse`, `LignesEnfants`, `MenuDeLaPlage`, `GroupesCompacts`.
- `Table` : lignes enfants. Une ligne avec `children`, ou `hasChildren` et `loadChildren`, se déplie sous un chevron (16 px de retrait par niveau) ; `treegrid`, → déplie, ← replie ou remonte au parent ; `expandedIds`, `defaultExpandedIds`, `onExpandedChange`. Sans enfants, rien ne change (D-506). Story `LignesEnfants`.

### Corrigé
- Stories `ActionsNormees` et `ActualisationEnCours` d'`ActionBar` : Actualiser en tête, la barre d'outils montrant trois icônes au plus.

## [1.50.0] — 2026-12-05

### Ajouté
- `Badge`, `BadgeDot` et `ProgressBar` : ton `running` (« au travail »), couleur `--running` que le thème d'organisation peut redéfinir. Sans lui, rien ne change (D-496). Story `Tons`.
- `Badge` et `BadgeDot` : en couleurs forcées (contraste élevé), la forme du point dit le ton : rond, losange, carré, anneau, creux (D-497). Story `ContrasteEleve`.
- `AppShell.PageBar` : la page remplit la barre du haut (titre, icône, vues, actions, panneau de détail) depuis son propre contenu ; démontée, la barre revient aux valeurs d'AppShell. `pageTitle` devient facultatif (D-498). Story `BarreDeLaPage`.
- `Action.kind` : actions normées `refresh` (F5 et Mod+R, attente avec `isRefreshing`), `copy` (`copyValue`, « Copié » 2 s), `openFolder` et `openEditor`, avec leur icône. `onPress` devient facultatif pour `copy`. Sans `kind`, rien ne change (D-499). Stories `ActionsNormees`, `ActualisationEnCours`.
- `Table` : `rowDescriptionPlacement="inline"`, la précision sur la même ligne que le nom (D-500). Story `PrecisionEnLigne`.
- `ErrorBoundary` : un bloc qui plante devient une alerte « Réessayer », sans montrer le message de l'erreur ; `resetKey`, `onError` (D-501). Stories `BlocEnErreur`, `RemiseAZero`.
- Icône `RefreshCw`.

## [1.49.0] — 2026-12-04

### Ajouté
- `SearchInput` : `value` et `defaultValue`, `inputRef`, `onBlur`, facultatifs. Avec `value`, l'app restaure une recherche enregistrée ou vide le champ depuis ailleurs, sans rappel de `onChange` ; la frappe garde 300 ms et 2 caractères, et l'écho du dernier envoi ne retouche pas le texte. `inputRef` donne l'élément saisi (focus depuis une palette) ; `onBlur` arrive après l'envoi en attente. Sans eux, rien ne change (D-493). Story `PiloteParLApp`.

### Corrigé
- `Markdown` : avec `renderImage`, le paragraphe qui porte une image est un `div` (même marge), jamais un `p` : une vignette faite de `div` (`ImageThumbnail`) ne déclenche plus l'avertissement « <p> cannot contain a nested <div> ». Sans `renderImage`, rien ne change (D-494). Story `ImageEnBloc`.
- `DatePicker` et `DateRangePicker` : le volet fermé (jour choisi, Échap), le focus revient au premier segment au lieu du bouton du calendrier ; Entrée dans un segment, avec ou sans Mod, remonte au formulaire au lieu de rouvrir le calendrier ou d'être arrêtée (D-495). Story `FocusAuChamp`.

## [1.48.0] — 2026-12-04

### Ajouté
- `Button` et `IconButton` : `buttonRef`, facultatif : l'élément bouton, pour que l'app lui rende le focus quand se ferme le panneau qu'il a ouvert, ou s'en serve d'ancre. Gardé à côté de la référence de l'info-bulle (`aria-keyshortcuts`). Sans elle, rien ne change (D-485). Stories `ReferenceDuBouton`.
- `ComboBox` : liste fournie par l'app (`items` de son cache) : `isLoading` (« Recherche… » annoncé), `loadError` et `onRetry` (« Réessayer »), `maxVisibleItems` (« n résultats supplémentaires, affinez la recherche »), `emptyMessage`, et `createAction` (`{ label(text), onAction(text) }`, dernière ligne « Créer … » qui ne choisit rien). Sans elles, rien ne change (D-487). Story `ListeDeLApp`. Type `ComboBoxCreateAction`.
- `TextInput` et `TextArea` : `mentions` (`{ items, isLoading? }`), facultatif : @ en début de mot propose des personnes ; le choix écrit « @Nom » dans la valeur, qui reste un texte. Combobox ARIA, ↑↓ Entrée Tab Échap, curseur suivi ; `label`, `description`, `error`, `isRequired`, `autoFocus`, `inputRef`, `onKeyDown` inchangés. Sans elle, rien ne change (D-488). Stories `Mentions`. Type `TextMentions`.
- `Sidebar.TreeItem` : `onRename` et `renameMaxLength`, facultatifs : F2 sur la ligne ou le bouton « Renommer » (crayon, F2) ouvre le champ d'`InlineEdit` à la place du titre, texte sélectionné ; Entrée ou un clic à côté enregistre, Échap annule, le focus revient à la ligne. « Renommer » compte parmi les deux boutons de la ligne. Sans eux, rien ne change (D-489). Story `RenommerSurPlace`.
- `List` : `itemToggle`, facultatif : un `Toggle` par élément, au bout de la ligne, toujours visible ; il bascule sans sélectionner ni ouvrir l'élément. Type `ListItemToggle`. Sans lui, rien ne change (D-491). Story `Interrupteur`.
- `DragHandle` : poignée de déplacement de 22 px. Glisser à la souris confié à l'app (`onPointerDown`, `isLifted`) ; au clavier, Espace saisit, les flèches déplacent (`onMove`), Entrée dépose, Échap annule ; chaque étape annoncée (D-492). Stories `AuClavier`, `SortieAnnule`, `ALaSouris`, `Desactivee`.

### Modifié
- `AppShell` (spec) : une fenêtre détachée qui montre une page entière avec sa navigation prend AppShell, avec son propre `storageKey` ; `Modal` reste pour une fenêtre secondaire de dialogue. Pas de changement de code (D-490). Story `FenetreDetachee`.

### Corrigé
- Info-bulles, volets, menus, listes (`Select`, `ComboBox`, `SearchInput`, mentions, `MentionInput`) et calendrier ouverts depuis un `<dialog>` natif ouvert par `showModal()` : ils passaient sous le dialog (couche du dessus), sans clic ni focus. Leur portail va maintenant dans un calque fixe de ce dialog : au-dessus, utilisables, jamais rognés par son bord. Ailleurs, rien ne change (D-486). Stories `DansUnDialogNatif` (Tooltip, Popover, ComboBox). Nouvelle dépendance directe : `react-aria` 3.53.1, la version déjà installée par `react-aria-components` (contexte de portail partagé).
- `ComboBox` obligatoire avec `inputValue` : le texte saisi sans choix remplit le champ ; « Choisissez une valeur » seulement sans texte ni choix (D-487, précise D-482). Story `TexteLibreObligatoire`.

## [1.46.0] — 2026-12-04

### Ajouté
- `NumberField` : `id`, `inputRef`, `onFocus`, `onBlur` et `onKeyDown`, facultatifs, portés par l'élément saisi. `onBlur` et Entrée arrivent après la relecture de la saisie, avec la valeur à jour : l'app peut n'enregistrer qu'à ce moment. Sans eux, rien ne change (D-480). Story `PiloteParLApp`.
- `TextArea` : `isCode`, facultatif : chasse fixe, sans correction orthographique, autocorrection ni majuscule automatique, pour un script ou un code source (D-481). Story `Code`.
- `ComboBox` : `inputValue` et `onInputChange` (choix simple), facultatifs : l'app pilote le texte du champ, le pré-remplit et le garde tel quel sans choix ; `autoFocus`. Sans eux, rien ne change (D-482). Story `TexteSaisi`.
- `DatePicker` : `granularity`, `"day"` par défaut ou `"minute"` : date et heure, valeur « AAAA-MM-JJTHH:mm » comme `datetime-local` (D-483). Story `DateEtHeure`.

## [1.45.1] — 2026-12-04

### Corrigé
- `Sidebar` : le contenu d'une ligne est mémorisé ; quand la sélection change, les lignes dont les propriétés ne changent pas ne se redessinent plus. Aucun changement visible ni d'API (D-479).

## [1.45.0] — 2026-12-04

### Ajouté
- `TextInput` et `TextArea` : `id`, `inputRef`, `onKeyDown` et `onFocus`, facultatifs, portés par l'élément saisi ; `TextArea` reçoit aussi `autoFocus`. L'app donne le focus au champ en erreur, pose un raccourci propre au formulaire, sélectionne le texte à l'entrée. Sans eux, rien ne change (D-478). Stories `FocusEtClavier`.

## [1.44.0] — 2026-12-04

### Ajouté
- `Table` : `grow` sur une colonne, facultatif. Les colonnes `grow` se partagent la place restante ; la première colonne prend alors sa `width` (240 px par défaut). Sans `grow`, rien ne change (D-477). Story `ColonnesQuiGrandissent`.

## [1.43.0] — 2026-12-04

### Modifié
- `IconButton` : au survol, l'icône prend la couleur d'accent du thème (`--accent-text`) ; le fond `--hover` ne change pas. Concerne aussi la barre du haut d'`AppShell` et `NotificationCenter`. Aucune option (D-476). Story `SurvolAccent`.

## [1.42.1] — 2026-12-04

### Corrigé
- `Table` : au-delà de 100 lignes affichées, seules les lignes visibles sont rendues (`Virtualizer` et `TableLayout` de React Aria). En dessous, rien ne change. Aucune option (D-474). Story `Volume`.
- `List` : au-delà de 100 éléments, liste sans groupes, seuls les éléments visibles sont rendus (`ListLayout`). Les listes groupées ne changent pas. Aucune option (D-475). Story `Volume`.

## [1.42.0] — 2026-12-03

### Ajouté
- `BackgroundTasks` : `onOpen`, sur une tâche en cours ou finie. La ligne devient un bouton qui ouvre la tâche, le plus souvent dans un `Modal` ; il passe avant `detail` (D-473). Story `Ouverture`.

## [1.41.0] — 2026-12-03

### Ajouté
- `BackgroundTasks` : `step` (étape en cours sous le libellé), `detail` (déroulé de la tâche, au dépli) et `history` (liste des tâches finies, derrière la ligne de résumé). Facultatifs : sans eux, rien ne change (D-472). Type `FinishedBackgroundTask`. Stories `Deroule` et `Historique`.

## [1.40.0] — 2026-12-03

### Modifié
- `ActivityGroup` replié : aucun outil ne se voit, même en échec. Le résumé en `--danger` compte les échecs ; l'outil et sa sortie se voient une fois le groupe déplié. Aucune option ne change (D-471).

## [1.39.0] — 2026-12-03

### Ajouté
- Thème d'organisation : le token `primary-mix`, la couleur mêlée au bouton principal survolé ou pressé. Sans lui, rien ne change (D-470).

### Documentation
- Un thème peut suivre l'objet ouvert, avec l'accent de cet objet dans ses pages (D-470).

## [1.38.0] — 2026-12-03

### Ajouté
- `SocleProvider` : option `color="tinted"` (défaut `neutral`, rendu inchangé). L'accent teinte la sidebar, les survols et les sélections ; le bouton principal passe en accent ; statuts, avatars, ligne choisie et conversation se teintent (D-464 à D-469). Type `ColorMode`.
- Huit teintes d'identité `--hue-*` et le type `Hue` (D-466). `Sidebar.Item` `hue`, `AppShell` `pageIcon` et `pageHue`, `Card` `icon` et `hue`.
- Tokens `--row-selected`, `--bubble` et `--primary-mix`, égaux par défaut aux valeurs d'avant.

### Corrigé
- `SOCLE_VERSION` était restée à 1.36.6 dans la 1.37.0.

## [1.37.0] — 2026-12-03

### Ajouté
- `SettingsPage` : ligne `shortcut`, un raccourci clavier qu'on change en appuyant sur les touches, avec conflit nommé, retrait et retour au défaut (D-463). Story `RaccourciClavier`.
- `shortcutFromEvent`, `matchesShortcut`, `isUsableShortcut`, `formatShortcut` : lire, comparer et afficher un raccourci « Mod+… ».

## [1.36.6] — 2026-12-03

### Corrigé
- `Table` en `selectionMode="none"` : les actions de ligne paraissent au survol et au focus clavier, et les flèches les atteignent. Avant, elles restaient masquées et le focus se perdait (D-066, D-462).

## [1.36.5] — 2026-12-03

### Corrigé
- `ChatMessage` : le fondu de la rangée d'actions suit les tokens de mouvement (`--dur-fast`, `--ease`) et devient immédiat en mouvement réduit. Avant, il durait 150 ms en dur, avec la courbe par défaut de Tailwind (D-461). API inchangée. Vérifié dans `ActionsAuFocus`.

## [1.36.4] — 2026-12-03

### Modifié
- `SegmentedControl` : la carte du segment choisi glisse vers le nouveau choix en `--dur-fast` (120 ms). Le choix reste immédiat. Rien ne bouge au premier affichage ni en mouvement réduit. `Tabs` ne change pas. API inchangée (D-460). Story `Glissement`.

## [1.36.3] — 2026-12-02

### Corrigé
- `AppShell` sous Windows : les actions de la page (cloche, « Agrandir le panneau », panneau de détail) s'arrêtent 8 px avant « Réduire », comme l'écart de la barre ailleurs. Avant, elles le touchaient (D-459).
- `AppShell` sous Windows : la barre se comporte comme la barre native. Glisser une partie vide déplace la fenêtre ; le double-clic l'agrandit ou la restaure ; les boutons de fenêtre ne déplacent pas la fenêtre. Vérifié dans `WindowsFenetre` (D-458, D-459). API inchangée.

## [1.36.2] — 2026-12-02

### Corrigé
- `AppShell`, en Tauri : la barre du haut déplace la fenêtre, et un double-clic l'agrandit, sur toutes ses parties vides (titre, place libre des actions, espaces entre onglets). Le `header` porte seul `data-tauri-drag-region="deep"` ; boutons, onglets et champs gardent le clic ; les boutons Windows ne déplacent jamais la fenêtre (`false`). Avant, l'attribut sans valeur ne comptait que pour un clic direct sur le bloc marqué, et presque toute la barre ne réagissait pas. Demande une version de Tauri qui connaît `deep` (2.11 et 2.12 la connaissent). API inchangée (D-458).

## [1.36.1] — 2026-12-02

### Corrigé
- `ChatMessage` `delivery="sending"` : plus de roue avant `meta`. La bulle garde ses pointillés et la mention d'envoi (« Envoi en cours »). La conversation montre déjà `WorkStatus` : deux roues tournaient pour un seul travail (D-457, remplace ce point de D-442 et D-443). API inchangée. Story `ChatTranscript` › `EnvoiSansRoue`.

## [1.36.0] — 2026-12-02

### Ajouté
- `SettingsSection.statusColumn` : l'étiquette d'état des lignes `item` passe à droite, avant leurs actions, dans une colonne alignée d'une ligne à l'autre. Une seule étiquette par ligne (D-454). Sous 640 px, elle revient sous la description. Sans l'option, rien ne change (D-456).

## [1.35.0] — 2026-12-02

### Ajouté
- `ListPage` : `itemName: { one, other }`, nom de ce que compte le pied (« 6 modules ») ; `summary`, phrases de l'app après le compteur, jointes par « · » : « 6 modules · 1 à configurer · 1 mise à jour ». Sans ces options, le pied ne change pas (D-455).

## [1.34.1] — 2026-12-02

### Corrigé
- `SettingsPage`, ligne `selects` : le menu d'une pastille s'ouvre toujours sous elle (`bottom end`, D-452), sans se retourner au-dessus quand la liste est longue ; il défile dans la place disponible. L'action de pied (`footerAction`) reste visible en bas du menu, sous un trait, pendant le défilement. Story `ListeLongueEnPastilles`. Vu dans Alfred : avec 20 modèles, le menu montait en haut de la fenêtre et « Choisir les modèles affichés… » sortait de la vue.

## [1.34.0] — 2026-12-01

### Ajouté
- `SettingsPage` : type de ligne `choice` (`value`, `options` de 2 à 5 avec `description`, `onChange`) : un `RadioButtonGroup` sous le texte de la ligne, pleine largeur, appliqué à chaque choix. Type `SettingChoiceOption` exporté (D-451).
- `SettingsPage` : type de ligne `selects` (1 ou 2 `SettingSelectPart`) : des pastilles à cadre, sans chevron, chacune ouvre un `DropdownMenu` à choix coché, avec sections, options inactives à raison (`disabledReason`) et action de pied (`footerAction`). Une partie sans option disparaît. Types `SelectsSetting`, `SettingSelectPart`, `SettingMenuOption`, `SettingMenuSection` exportés (D-452).
- `SettingsSection.isLoading` : squelettes à la place des lignes d'une section, titre et actions gardés (D-453).

### Modifié (documentation)
- `layout-rules.md` : section « Quel contrôle pour quelle valeur » (D-454). `SettingsPage` › Contenu : libellé de 4 mots au plus, une phrase de description, une étiquette d'état par ligne. `Slider` : jamais pour des niveaux nommés.
- `ChatOptions` : assemblage du choix du modèle en deux pastilles et deux menus (D-450, remplace D-380). Aucun changement de composant.

## [1.33.0] — 2026-12-01

### Ajouté
- `AgentActivity` : `kind="delegate"`, travail confié à un autre agent. « Confié à **nom** », robot, repliée ; `facts` (mission, cible, modèle) et `onOpenAgent` (« Ouvrir l'agent ») au dépli. Type `ActivityFact` exporté (D-444).
- `AgentMessage` (nouveau) : message entre deux agents, « **émetteur** → destinataire · nature · heure ». Natures `info`, `question`, `answer`, `decision` (en `--warning`). Au dépli : texte, `delivery`, `receipt`. Avec `awaitingReply` et `onReply`, dépliée à l'arrivée avec un champ « Répondre » (Entrée envoie, Échap replie) (D-445).
- `ActivityGroup` : `exchange` (`agents`, `count`, `onStop`) et `children`, échange direct entre deux agents : « Échange **A ⇄ B** · N messages », messages en retrait, « Arrêter l'échange » (carré plein). `items` devient facultatif. Type `ActivityExchange` exporté (D-446).
- `AgentReport` et `AgentReportBatch` (nouveaux) : compte rendu d'un agent, « Retour de **nom** · statut · durée · outils » ; statut Réussi, Partiel, Échec, Arrêté. Au dépli : bilan, questions, commits et pull requests, pièces, modifications, « Ouvrir l'agent », « Reprendre » et sa note. Lot : une ligne par agent, sans cadre (D-447).
- `ChoicePrompt` : `details` (`label`, `content`, `defaultExpanded`), détail repliable au contenu riche sous la question (« Mission proposée »). Type `ChoicePromptDetails` exporté (D-448).
- Messages `agent*` (ouvrir l'agent, natures, réponse, échange, compte rendu).
- Le panneau déplié d'une ligne d'agent est un cadre `--line` sans fond (D-449).

### Corrigé
- `ai/` livre aussi les specs voisines d'un dossier quand elles sont exportées (`AgentMessage`, `AgentReport`, `WorkStatus`, `WorkSummary`, `ChatMessage`, `MessageActions`…) : 80 specs au lieu de 73.

## [1.32.1] — 2026-12-01

### Corrigé
- `MessageQueue` `stack` : pendant un glisser, le texte des cartes ne se sélectionne plus ; la carte modifiée prend bien son filet `--accent` (D-443).
- `MessageQueue` `stack` : après un clic dans la pile (modifier, retirer), elle se replie quand la souris part. Seul le focus clavier la garde dépliée ; le focus perdu avec une carte retirée est relu (D-443).

## [1.32.0] — 2026-12-01

### Ajouté
- `MessageQueue` : `variant="stack"` (facultatif). Pile repliée au-dessus de la saisie : la prochaine carte, « +N », des tranches derrière ; dépliée au survol ou au focus, en cartes qu'on glisse entières (sans poignée), qu'on modifie sur place, qu'on envoie (↑) ou qu'on retire (×), sans pastille. Alt + flèches haut et bas déplacent une carte. `onChangeText(id, text)` (facultatif) pour la modification sur place. Messages `queueMore`, `queueCardHint`, `queueCardEditHint` (D-443).
- `ChatComposer` : `queuePlacement` (`inside` par défaut, `above`) : la file hors du cadre, 8 px au-dessus (D-443).

### Modifié
- `ChatMessage` `delivery="sending"` (envoyé ou reçu, pas encore pris par l'agent) : bulle en pointillés `--line-strong`, sans fond, en plus de la roue. `delivery="queued"` est déconseillé : avec la pile, un message en file n'est plus dans le relevé (D-443).

## [1.31.0] — 2026-11-30

### Ajouté
- `ChatMessage` : `delivery` (facultatif) pour un message de l'utilisateur pas encore remis. `sending` : une roue avant `meta` ; `queued` : bulle en pointillés, sans fond, et horloge ; `failed` : alerte et `meta` en `--danger`. La rangée d'actions reste affichée sans survol. Type `ChatMessageDelivery` exporté (D-442).
- `MessageActions` : `onSendNow` (« Envoyer maintenant ») et `onRemove` (« Retirer le message ») pour un message en file montré dans le relevé. Messages `messageSendNow` et `messageRemove` (D-442).
- Specs : un message en file se place à la fin du relevé ; `MessageQueue` reste le lieu où l'on réordonne (D-442).

## [1.30.1] — 2026-11-30

### Corrigé
- `ActivityGroup` : avec beaucoup d'outils dépliés, le relevé de `ChatTranscript` ne réserve plus la hauteur de toutes les lignes. La liste qui défile garde dedans les textes cachés de ses lignes ; avec 60 outils, la hauteur à faire défiler passe de 1 787 px à 695 px (D-441).

## [1.30.0] — 2026-11-28

### Ajouté
- `Table` : `cellTone` (facultatif). Dans une matrice d'objets, une case en écart prend un fond léger et un trait de son ton (`warning`, `danger`), comme l'Usine de OneApp ; la pastille et le mot de l'état restent. Type `TableCellTone` exporté (D-440, assouplit D-276).

## [1.29.0] — 2026-11-28

### Ajouté
- `Table` : `cellMenu` (facultatif). Dans une matrice d'objets (une case = un objet), la case entière devient un bouton qui ouvre le menu de cet objet sous elle, avec son titre. Sans fond propre au survol : seule la ligne se teinte ; menu ouvert : fond `--selected` sur la case. Entrée ou Espace ouvrent, Échap ferme et rend le focus. Type `TableCellMenu` exporté (D-439, remplace D-277).

## [1.28.0] — 2026-11-28

Corrections du test réel des règles d'Alfred (2026-11-27). Toutes les options sont facultatives ; le rendu par défaut ne change pas, sauf les corrections ci-dessous.

### Ajouté
- `ListPage`, `Table`, `List` : `updatedAt` (facultatif). En erreur avec des résultats, le bandeau dit l'âge des données : « Dernière mise à jour il y a 12 minutes. » (D-434). Message `lastUpdated`.
- `Sparkline` : `formatValue` (dernière valeur et son unité à droite) et `fromZero` (échelle depuis zéro, trait de base) (D-435).
- Token `--segment-selected` (fond du segment choisi de `SegmentedControl`) (D-436).
- layout-rules : règles sur la barre d'avancement, la courbe, l'icône d'arrêt, l'âge des données et la page composée courte (D-432 à D-438).

### Corrigé
- `Drawer` : un champ déclaratif `type: "tags"` se rend en étiquettes (`TagGroup` de lecture), plus en texte « a, b, c » (D-433).
- `SegmentedControl` en sombre : le segment choisi est plus clair que le rail (#474747 au lieu de `--surface`), il ne se lit plus comme un creux (D-436).
- Recette « Tableau de suivi » : la barre d'avancement n'existe que pendant une exécution (D-432) ; « Arrêter » à icône pleine (D-437) ; courbe chiffrée depuis zéro (D-435) ; « Dernières exécutions » sous une grille courte (D-438). Captures refaites.

## [1.27.0] — 2026-11-27

### Ajouté
- `Chart` et `Sparkline` : graphiques en barres, en lignes et petite courbe, dessinés par Socle en SVG aux tokens `--chart-*`, sans dépendance (D-428 à D-430). Légende dès deux séries, étiquette directe, info-bulle au survol et au clavier (un arrêt de Tab, flèches, Début, Fin, Échap), tableau des valeurs pour les lecteurs d'écran.
- `isRefreshing` (facultatif) sur `Page`, `DetailPage`, `PageSection` et `Card variant="metric"` : le contenu reste, une barre de 2 px défile en haut de la zone qui relit, sans rien déplacer, et la zone porte `aria-busy` (D-426).
- `Card variant="metric"` : `isLoading` (squelette à la hauteur du chiffre, à la place d'un « … ») ; `trend` et `trendLabel` (petite courbe sous l'évolution) (D-426, D-428).
- Recette « Tableau de suivi » (`TrackingBoard`) : une grille de `PageSection framed`, un bloc par élément suivi, état et avancement en pied, actions en tête ; captures en clair et en sombre (D-431).
- layout-rules : section « Attente et relecture : UI d'abord » (D-426, D-427) ; ligne « Tableau de suivi » dans le choix des recettes.
- Messages : `refreshing` (« Mise à jour… »), `chartDataTable`, `chartNoData`.

### Corrigé
- Recette « Tableau de bord » : le premier chargement n'utilise plus `Page state="loading"`. La barre et les titres s'affichent tout de suite, chaque carte et chaque bloc attendent à leur place (D-427). Le graphique est un `Chart` ; les cartes ont leur petite courbe ; relecture en `isRefreshing`.
- Captures des recettes refaites : la sidebar du cadre des recettes a l'entrée « Suivi ».

## [1.26.0] — 2026-11-27

### Ajouté
- Token `--focus-room` (`--focus-w` + `--focus-offset`, 3 px) et classes `socle-focus-room` et `socle-focus-scroll` : un conteneur qui défile réserve la place de l'anneau de focus (D-425).
- Story `Fondations/Anneau de focus` : parcours au clavier de tous les contrôles, avec la mesure de l'anneau (un seul, entier, 2 px, `--focus`).

### Corrigé
- Anneau de focus (D-425) : un seul anneau, entier, aux mêmes tokens partout.
  - Barre d'outils de `Page` : l'anneau d'une barre de recherche, d'un `Select` ou d'un bouton n'est plus rogné en haut et en bas (il ne restait que deux traits bleus, à gauche et à droite). Le contrôle atteint au clavier défile jusqu'à la vue.
  - Anneau rogné : barre de `MarkdownEditor`, croix d'une mention dans `MentionInput`. Les zones qui défilent (contenu de `Page`, `DetailPage`, `SettingsPage`, `Modal`, `Popover`, `AppShell`, `Table`, `ChatTranscript`, `ChatPage`, tuiles) arrêtent le contrôle atteint au clavier à 3 px du bord.
  - Anneau absent : `Code` en bloc, aperçu de `MarkdownEditor`, lignes de `LogViewer`, résumé d'erreurs des formulaires et ses liens, alerte de `LoginPage`, tableau de `Markdown`, lien d'évitement d'`AppShell`, groupe d'étiquettes vide.
  - `Table` : la cellule atteinte aux flèches a l'anneau Socle, plus celui du navigateur.
  - `DatePicker` : un seul anneau, sur le cadre ; le bouton calendrier se signale par son fond. `SearchInput` : « Effacer » et « +n » font de même.
  - `Terminal`, `InlineEdit` : anneau commun de 2 px à 1 px du bord, au lieu d'un trait de 1 px collé au bord accent. `AgentActivity` : anneau à 1 px du bord, comme partout.
  - L'anneau ne passe plus par la couleur du texte quand il apparaît (blanc sur une case cochée, noir sur un bouton) : sa couleur est posée au repos.
- Classes internes `nativeFocusRing`, `nativeInsetFocusRing` et `focusWithinRing` dans `lib/cx`, à côté de `focusRing` et `insetFocusRing`.

## [1.25.0] — 2026-11-27

### Ajouté
- `PageSection` : options `framed` (bloc encadré et compact pour une `PageGrid` : trait fin, rayon 12 px, marge `--pad`, titre `--fs-md`) et `footer` (pied collé en bas : les pieds d'une ligne de grille sont alignés ; caché pendant le chargement, l'erreur et l'état vide) (D-423). Sans elles, rien ne change.

### Corrigé
- `Card` : le fond ne passe plus d'un thème à l'autre en fondu ; le fondu ne vaut que pendant le survol d'une carte cliquable. Les textes ne passent plus sous le contraste minimal pendant un changement de thème (D-424).

## [1.24.0] — 2026-11-27

### Ajouté
- `SocleProvider` : option `windowControls` (`onMinimize`, `onToggleMaximize`, `onClose`, `isMaximized`). Sous Windows, l'`AppShell` dessine réduire, agrandir ou restaurer et fermer dans les 138 px réservés à droite de la barre, 46 px chacun, survol rouge sur « Fermer » (D-422). Type `WindowControls` exporté. Libellés `messages.minimizeWindow`, `maximizeWindow`, `restoreWindow`, `closeWindow`. Tokens `--win-close` et `--win-close-fg`. Sans l'option, rien ne change ; hors Windows, elle est ignorée.

## [1.23.1] — 2026-11-26

### Corrigé
- `Sidebar.TreeItem` : le point de non-lu passe de 6 px à 8 px, la taille du point « En cours » (D-395) ; les deux points tombent dans la même colonne (D-421). Les autres points du kit ne changent pas.

## [1.23.0] — 2026-11-26

### Ajouté
- `Sidebar.TreeItem` : option `defaultExpanded`, le parent s'ouvre déplié ; le choix mémorisé de l'utilisateur l'emporte toujours (D-420). Sans elle, rien ne change.

### Corrigé
- `Sidebar` : le trait et le coude de D-042 se dessinent de nouveau sous les enfants dépliés d'un `Sidebar.TreeItem` et sous les sous-pages d'un `Sidebar.Item` (D-420).

## [1.22.0] — 2026-11-26

### Ajouté
- `Page` : dépôt de fichiers sur toute la page, `onDropFiles`, `isDraggingFiles`, `dropLabel` ; même cadre que `ListPage`, posé sur la barre d'outils, le contenu et le pied (D-418). Libellé `messages.pageDropHere`. Sans ces options, rien ne change.

## [1.21.1] — 2026-11-26

### Modifié
- Recettes de pages : la section « Zones » de chaque recette dit, pour chaque zone, sa responsabilité dans la page, son composant, et quand la prendre et pourquoi ; les zones portent les noms de la règle « une zone de l'écran, une responsabilité » (D-417). `check` exige ces colonnes. Captures et stories inchangées.

## [1.21.0] — 2026-11-26

### Ajouté
- Recettes de pages (D-405) : cinq pages complètes, faites seulement avec le socle, chacune avec sa fiche (zones, composants, actions, états, comportement, squelette, à éviter), ses stories (« Recettes/… ») et deux captures de référence, en clair et en sombre. Livrées dans `ai/recipes/` et listées en tête d'`AI.md` ; règle « Recettes de pages » dans `layout-rules.md`.
  - Base de connaissances : questions et réponses avec sources, document ouvert à la page citée dans le panneau, vue des documents (D-406).
  - Tableau de bord : chiffres clés, graphique et tableau côte à côte, ce qui attend une action, tout sur un écran (D-407).
  - File de tri : la file, la décision dans le panneau, la sélection qui passe au suivant (D-408).
  - Liste et fiche : un carnet de contacts (D-409).
  - Catalogue : des vignettes et la fiche du produit (D-410).
- `SourceList` : sources citées d'une réponse, en puces numérotées ; le passage cité en info-bulle, la source ouverte marquée (D-411).
- `ChatMessage` : option `sources`, la `SourceList` d'une réponse, 8 px sous le texte (D-411).
- `DocumentViewer` : option `page`, la page à montrer à l'ouverture puis à chaque nouvelle valeur (D-412).
- `EmptyState` : option `suggestions`, quatre pistes pour commencer au plus (questions d'exemple) (D-413).
- `ListPage` : variante `layout="grid"`, des vignettes avec aperçu 4:3, et option `thumbnail` (aperçu en grille, visuel de 40 px en liste) (D-414).
- `ListPage` : option `advanceOnRemove`, la sélection passe à la ligne suivante à l'écran quand la ligne sélectionnée quitte `rows` (D-415).
- `ListPage` : dépôt de fichiers sur toute la page, `onDropFiles`, `isDraggingFiles`, `dropLabel` (D-416).

### Modifié
- `ChatPage` : le dépôt de fichiers passe par le code partagé avec `ListPage` ; rien ne change à l'usage (D-416).
- `check` : chaque recette doit avoir sa fiche, ses stories (dont `Reference`) et ses deux captures.

## [1.20.0] — 2026-11-26

### Ajouté
- `PageGrid` (aussi `Page.Grid`) : blocs côte à côte dans une page composée, en colonnes égales (`columns` : 2, 3 ou 4 ; défaut 2), à 24 px d'écart ; les blocs d'une ligne prennent la même hauteur. Les colonnes suivent la largeur de la grille : 240 px au moins chacune ; 4 passent à 2, 3 passent à 2, puis une seule sous 504 px (D-403).
- Règle « Vue d'ensemble d'abord » (`layout-rules.md`, spec `Page`) : vues en onglets, actions dans la barre, élément sélectionné au panneau de détail ; une page composée tient ses informations clés sur un écran, blocs côte à côte plutôt qu'une longue pile ; `width="text"` pour un texte à lire seulement (D-404).

### Modifié
- `Card` : sa place est une `PageGrid` (spec, « Placement »).

## [1.19.1] — 2026-11-25

### Corrigé
- `AppShell` : la poignée du panneau de détail ne bloque plus à 480 px ; le panneau s'élargit tant que la zone principale garde 360 px. Si la fenêtre rétrécit, le panneau cède jusqu'à 240 px avant la zone principale (D-402).
- `AppShell` : le glisser de la poignée capture le pointeur et pose un voile transparent sur la fenêtre. Au-dessus d'une iframe, il suit le pointeur ; un relâché perdu (iframe, hors de la fenêtre) ne laisse plus le glisser actif, et le survol suivant ne déplace plus le panneau (D-402).

## [1.19.0] — 2026-11-25

### Ajouté
- `BackgroundTasks` : tâches de fond d'un agent ou de l'app ; une ligne par tâche en cours (icône du type, libellé coupé, durée qui avance, bouton d'arrêt toujours visible), puis « 82 terminées » et « 3 en échec » en `--danger` (D-401).
- Icône `Bot` (sous-agent).

## [1.18.1] — 2026-11-25

### Modifié
- `List` : avec `dividers={false}`, la ligne n'a plus de retrait horizontal ; l'icône s'aligne sur le titre de la section du `Drawer` (D-400).

## [1.18.0] — 2026-11-25

### Ajouté
- `List` : option `dividers` ; `false` retire le trait entre les éléments, pour une courte liste dans une section de `Drawer` (D-400).

## [1.17.1] — 2026-11-25

### Modifié
- `Drawer` : la poignée de rangement des sections passe au bord droit de l'en-tête, après les actions ; le titre reste aligné à gauche. Elle reste invisible sans survol (D-399).

## [1.17.0] — 2026-11-25

Version mineure : options facultatives ; aucune API ne casse.

### Ajouté
- `Drawer` (forme déclarative) : options `reorderable` et `orderKey`, sections rangées par l'utilisateur, au pointeur ou au clavier, ordre mémorisé (D-399). Story `SectionsRangees`.

### Changé
- `MessageQueue` : sa mécanique de rangement est mise en commun (`lib/reorder.ts`) ; comportement inchangé.

## [1.16.0] — 2026-11-24

Version mineure : options facultatives ; aucune API ne casse.

### Ajouté
- `ChatTranscript` : option `scrollKey`, la position de lecture gardée par conversation ; en revenant, au même endroit, ou toujours en bas si l'on y était (D-397).
- `AppShell` : options `isDetailOpen` et `onDetailOpenChange`, ouverture du panneau de détail pilotée par l'app (D-398). Story `PanneauPilote`.

### Corrigé
- `ChatTranscript` : seul un défilement qui suit un geste de l'utilisateur décroche le suivi ; ceux du navigateur (contenu qui se charge, panneau qui s'ouvre) ne le décrochent plus (D-397). Stories `RetourMemeEndroit`, `RetourEnBas`, `LargeurEtNavigateur`.

## [1.15.0] — 2026-11-24

Version mineure : un changement de comportement par défaut ; aucune API ne casse.

### Changé
- `ChatTranscript` : le suivi du bas reprend dans le dernier tiers de la hauteur visible (100 px au moins), au lieu de 100 px fixes (D-396).

## [1.14.0] — 2026-11-24

Version mineure : aucune API ne change ; le dessin de l'indicateur « En cours » change.

### Changé
- Sidebar : l'indicateur `activity` (« En cours ») est un point gris qui pulse, au lieu d'un point vert ; fixe si les animations sont réduites (D-395). Il porte `data-activity`.

## [1.13.3] — 2026-11-24

Correction.

### Corrigé
- Sidebar : le pied a la même marge latérale que la navigation (6 px) ; ses icônes et ses textes tombent sur les colonnes des entrées du haut (D-394). Story `PiedAligne` complétée.
- Sidebar : à droite du pied, le point « En cours », le chevron de l'espace de travail et la roue des réglages tombent sur une même colonne, dans les deux densités (D-394).

## [1.13.2] — 2026-11-24

Correction.

### Corrigé
- Sidebar : l'espace de travail et le compte sont alignés sur les entrées : même colonne d'icônes, même début de texte (D-394). Story `PiedAligne`.

## [1.13.1] — 2026-11-24

Version corrective : aucune API publique ne change ; la hauteur des lignes ne change pas.

### Corrigé
- `Sidebar` : 2 px transparents en haut et en bas de chaque ligne ; deux fonds voisins (survol, sélection) sont séparés de 4 px. L'anneau de focus reste dans la ligne (D-395). Story `EcartEntreLignes`.
- `Sidebar` : l'info-bulle d'un libellé ou d'un titre coupé s'ouvre à droite de la ligne, sans couvrir les lignes voisines (D-395).
- `Tabs`, `Table`, `List`, `Sidebar` : l'anneau de focus intérieur débordait de 1 px sur l'élément voisin (`outline-offset-1` l'emportait sur `-outline-offset-2`). Nouvel utilitaire interne `insetFocusRing` (D-395).

## [1.13.0] — 2026-11-24

Version mineure : un type d'outil et un ajout de rendu ; aucune API ne casse.

### Ajouté
- `AgentActivity` : type `list` (icône dossier) (D-394).
- `ActivityGroup` : la ligne repliée montre une icône par type d'outil appelé, avant le résumé (D-394).

## [1.12.0] — 2026-11-24

Version mineure : aucune API ne change ; l'affichage des actions d'un élément sur deux lignes change.

### Changé
- `Sidebar.TreeItem` : au survol, au focus clavier et menu ouvert, les actions prennent la place des signes d'état (point « En cours », non-lu, alerte) au lieu de s'y ajouter (D-393). Story `ActionsALaPlaceDeLEtat`.

## [1.11.0] — 2026-11-24

Version mineure : une option facultative ; aucune API ne casse.

### Ajouté
- `Sidebar.Section` : option `actions`, boutons-icônes à droite du titre (deux au plus), au survol, au focus clavier et menu ouvert (D-392). Story `ActionDeSection`.

## [1.10.1] — 2026-11-24

Version corrective : documentation et story ; aucune API ne change.

### Documenté
- `ActivityGroup` : `groupAbove={0}` groupe même un outil seul (« 1 outil · 1 en cours »), story `OutilSeulReplie` (D-391).

## [1.10.0] — 2026-11-24

Version mineure : un changement de rendu, sans changement d'API.

### Changé
- `AgentActivity` et `ActivityGroup` : plus de roue pour un outil en cours ni sur le résumé du groupe ; l'icône du type reste, « En cours » est lu, le résumé dit « n en cours » (D-391).

## [1.9.0] — 2026-11-24

Version mineure : une option facultative et une correction ; aucune API ne casse.

### Ajouté
- `ActivityGroup` : option `groupAbove` (défaut 3), seuil au-delà duquel les outils se groupent ; avec `1` et `defaultExpanded={false}`, une seule ligne repliée (D-390).

### Changé
- `ActivityGroup` : le résumé dit « n outils · r en cours » pendant le travail, « n outils exécutés » ensuite (D-390).

### Corrigé
- `ChatTranscript` : le suivi du bas ne décroche plus quand un grand bloc arrive juste après un défilement du relevé ; seul un défilement vers le haut le décroche (D-389).

## [1.8.2] — 2026-11-24

Correction.

### Corrigé
- `ChatComposer` : les boutons de la ligne de saisie sont centrés sur la ligne du texte ; en densité desktop, ils étaient 2 px trop bas (D-388). Stories `BoutonsCentres` et `BoutonsCentresWeb`.

## [1.8.1] — 2026-11-24

Correction.

### Corrigé
- `ChatTranscript` : la zone qui défile est le bloc de référence de ses éléments en position absolue ; un texte pour lecteur d'écran n'allonge plus la page de chat, et la saisie ne défile plus avec le relevé (D-387). Story `SaisieFixe`.

## [1.8.0] — 2026-11-24

Version mineure : aucune API ne change ; l'affichage des actions de la Sidebar change.

### Changé
- Sidebar : les actions et le « … » d'un élément apparaissent au survol, au focus clavier et menu ouvert, plus sur l'élément seulement sélectionné ; son compteur et son état restent visibles (D-386).

## [1.7.0] — 2026-11-24

Version mineure : une option facultative ; aucune API ne casse.

### Ajouté
- `Sidebar.TreeItem` : `indicator="activity"`, le point vert « En cours » de `Sidebar.Item` (D-385). Story `EnCours`.

## [1.6.0] — 2026-11-24

Version mineure : un gabarit, deux composants et des options facultatives ; aucune API ne casse.

### Ajouté
- `AgentActivity` : option `onObjectPress`, l'objet devient un lien en chasse fixe ; avec une sortie, un chevron à part l'ouvre (D-384). Story `ObjetCliquable`.
- `AgentActivity` : option `attachments` (ReactNode), pièces produites par l'outil sous le texte de la sortie ; une pièce seule rend la ligne ouvrable (D-384). Story `Pieces`.
- `AgentActivity` : état `status: "stopped"`, « Arrêté » en `--fg-3` ; `ActivityGroup` ajoute « · n arrêté(s) » au résumé (D-384). Story `Arrete`.
- Messages : `activityStopped`, `activityToggle`, `activityAttachments` ; `activityGroup` reçoit un 4e argument, le nombre d'arrêtés (une fonction à 3 arguments reste acceptée).
- `ImageThumbnail` : vignette d'image cliquable qui s'agrandit dans une `Modal` `xl` avec `DocumentViewer` ; formes `wide` (360 px, 4:3), `square` (160 px) et `page` (160 px, 16:10, haut de l'image) ; chargement, erreur avec « Réessayer » (`onRetry`), « Télécharger » (`onDownload`) (D-383).
- `ImageGallery` : vignettes en groupes (`images` ou `groups`), légendes coupées avec info-bulle, les plus anciennes derrière « + N » (`visible`) ; vue agrandie parcourue avec précédente · « n / N » · suivante et ← →, arrêt aux bornes ; `onView` pour une image à lire (D-383).
- Icône interne `ImageOff` ; libellés `image*` dans `messages`.
- Specs `AttachmentChip` et `DocumentViewer` : renvoi vers `ImageThumbnail` pour l'aperçu en grand et la vignette (code inchangé).
- `ChatPage` : gabarit de page de chat. Barre d'outils de `Page`, le relevé en enfant, pied aligné sur la colonne de 760 px de `ChatTranscript` (`alerts`, `question` bornée en hauteur, `composer`, `options`), cadre de dépôt sur toute la page (`onDropFiles`, `isDraggingFiles` pour un survol signalé par l'app, `dropLabel`) (D-382).
- `ChatTranscript` : options `context` et `contextDetail`, une ligne de contexte en tête du relevé, le détail en info-bulle (D-382).
- i18n : `chatPageDropHere`.

## [1.5.0] — 2026-11-24

Version mineure : une option facultative ; aucune API ne casse.

### Ajouté
- `Sidebar.TreeItem` : option `quickActions`, des actions en bouton-icône avant le « … » (deux boutons au plus en tout), visibles au survol, au focus et à la sélection (D-381). Story `ActionRapide`.

## [1.4.0] — 2026-11-24

Version mineure : de nouveaux composants et des options facultatives ; aucune API ne casse.

### Ajouté — composants de chat
- `ChatComposer`, `ChatOptions` et `ChatOptionButton` : zone de saisie d'un chat avec un agent et sa rangée d'options (D-371).
- `MentionInput` et `MentionText` : texte à pastilles de références avec suggestions fournies par l'app (D-372).
- `MessageQueue` : file de messages réordonnable dans la zone de saisie (D-373).
- `AttachmentChip` et `AttachmentList` : image, fichier, texte collé (D-374).
- `ChatTranscript`, `ChatMessage` et `MessageActions` : conversation collée en bas, « Nouveaux messages », actions près du texte (D-375).
- `AgentActivity`, `ActivityGroup`, `WorkStatus`, `WorkSummary` : travail de l'agent (D-376).
- `ChoicePrompt` : question ou autorisation de l'agent (D-377).
- `UsageRing` et `UsageMeter` : jauge de contexte qui ouvre le volet des limites (D-378).
- Raccourcis : Échap s'affiche « Échap » (`keyEscape`).
- Slider : options facultatives `formatValue` (valeur affichée et lue en mots) et `showSteps` (crans sur la piste) ; choix du modèle en volet de champs, effort en curseur à crans (D-380).

## [1.3.0] — 2026-11-24

Version mineure : une option facultative ; aucune API ne casse.

### Ajouté
- `Sidebar.Workspace` : option `icon` (D-379). Icône interne `Folder` (liste `ICON_NAMES`).

### Changé
- `Sidebar.Workspace` : une icône de dossier précède le nom de l'espace, dans une case de 24 px alignée sur l'avatar du compte. Toujours pas d'avatar ni de repère d'initiale (D-379).

### Corrigé
- `List` : un élément ne grandit plus quand ses actions apparaissent au survol, au focus ou à la sélection (D-379, comme la Sidebar en 1.1.0). Story `HauteurStable`.

## [1.2.0] — 2026-11-23

Version mineure : une option facultative, le défaut ne change pas.

### Ajouté
- `SocleProvider` : option `isFullscreen` (défaut `false`), lue par `useSocle()`. L'app dit que la fenêtre est en plein écran ; Socle ne le détecte pas (D-370).

### Changé
- `AppShell`, macOS en plein écran (`isFullscreen`) : plus de place de 78 px pour les boutons de fenêtre ; le bouton de repli prend la marge du web ; la barre du haut n'est plus une zone de déplacement. Hors plein écran, rien ne change (D-370).

## [1.1.0] — 2026-11-23

Version mineure : aucune API ne casse.

### Corrigé
- `Sidebar.TreeItem` : la ligne ne grandit plus au survol, au focus ni à la sélection quand le « … » (22 px) apparaît ; la ligne du titre a la hauteur d'une ligne de texte, et la ligne compte ses marges dans `--row2-h`, avec ou sans reset CSS dans l'app (D-368). Une ligne avec icône d'état a la même hauteur qu'une ligne sans.
- `Sidebar.TreeItem` : l'icône du « … » s'aligne sur le bord droit de l'étiquette de la ligne 2 ; sa cible finit à 4 px du bord, comme les actions de `Sidebar.Item` (D-368).

### Changé
- `Sidebar.Workspace` : le repère carré d'initiale est retiré ; le nom de l'espace et le chevron restent (D-369). Aucune option ne change.

### Déprécié
- `workspaceInitial` : plus utilisé par `Sidebar.Workspace` (D-369). Toujours exporté ; retrait en 2.0.0.

## [1.0.0] — 2026-11-23

Version majeure. Les composants prennent les noms de Component Gallery (D-336) ; les anciens noms restent exportés, dépréciés, jusqu'à 2.0.0. Avec : le thème d'organisation (D-337, D-338), LoginPage (D-339), la revue UX des groupes A et B (D-340 à D-353) et les nouveaux composants (D-354 à D-367). Deux changements de comportement : `maxLength` ne bloque plus la saisie (D-343) et le message d'un champ obligatoire cite le libellé (D-344).

### Cassé (1.0.0)
Les composants prennent les noms de component.gallery (D-336). Les types de props suivent.
- `Disclosure` → `Accordion`
- `Switch` → `Toggle`
- `Divider` → `Separator`
- `Dialog` → `Modal` (`DialogSize` → `ModalSize` ; `useConfirm` ne change pas)
- `Menu` → `DropdownMenu` (`MenuItemProps`, `MenuSectionProps`, `MenuSubmenuProps` → `DropdownMenu…Props` ; `useContextMenu`, `MenuPoint` ne changent pas)
- `TextField` → `TextInput`
- `SearchField` → `SearchInput`
- `StepList` → `ProgressIndicator`
- `StatusBadge`, `StatusDot` → `Badge`, `BadgeDot` (`StatusTone` ne change pas)
- `DetailPanel` → `Drawer`, `DetailPanel.Section` → `Drawer.Section` (`DetailPanelProps`, `DetailPanelSectionProps`, `DetailPanelComposedProps`, `DetailPanelDeclarativeProps` → `Drawer…Props` ; `DetailHeader`, `DetailSection`, `DetailField`, `SectionSummary`, l'option `detail` d'AppShell et `DetailPage` ne changent pas)
- `RadioGroup` → `RadioButtonGroup`
- Storybook : les stories passent sous les nouveaux titres (`Composants/Modal`, `Patterns/Drawer`…).

**Migration.** Les anciens noms marchent encore : ils sont exportés comme alias dépréciés (`@deprecated`), avec leurs parties (`DetailPanel.Section`, `Menu.Item`). Ils seront retirés en 2.0.0. Pour migrer, chercher et remplacer dans l'app, en mot entier, selon la liste ci-dessus : `Disclosure` → `Accordion`, `Switch` → `Toggle`, `Divider` → `Separator`, `Dialog` → `Modal`, `Menu` → `DropdownMenu`, `TextField` → `TextInput`, `SearchField` → `SearchInput`, `StepList` → `ProgressIndicator`, `StatusBadge` → `Badge`, `StatusDot` → `BadgeDot`, `DetailPanel` → `Drawer`, `RadioGroup` → `RadioButtonGroup`. Ne remplacer que les imports de `socle-ui` et leurs balises.

Mise en conformité avec les specs existantes, après une revue UX comparée à React Bits. Pas de nouvelle décision de design.

### Ajouté
- Tokens `--primary` et `--primary-fg` (défaut : `--fg` et `--surface`, rendu inchangé) : un thème d'organisation peut colorer le bouton principal et l'étape en cours (D-338).
- Thème d'organisation, compléments (D-338), tous facultatifs, rendu neutre inchangé : couleurs des graphiques `--chart-1` à `--chart-8` et `--chart-seq-1` à `--chart-seq-5` (palette neutre par défaut, clair et sombre, utilitaires `bg-chart-1`…) ; `signature.buttonSecondary` (`fill` ou `outline`, attribut `data-button-secondary`) ; `typography.headingWeight` (token `--fw-heading`, utilitaire `font-heading`, lu par les titres de page, section, modale et panneau) ; `icons` (`{ viewBox, paths }`, type `IconName` et liste `ICON_NAMES` exportés) pour remplacer des icônes internes par des tracés pleins ; token `--side-highlight` : le résumé « n non lus » de la sidebar reste lisible sur une sidebar sombre.
- Gabarit `LoginPage` (D-339) : page de connexion centrée, logo, identifiant, mot de passe avec bascule d'affichage, « Se souvenir de moi », « Mot de passe oublié ? », fournisseurs d'identité, message d'échec global focalisé. Types `LoginPageProps`, `LoginValues`, `LoginProvider`, `LoginResult`. Libellés internes `login…`.
- Thème d'organisation (D-337) : option facultative `theme` de `SocleProvider` (type `SocleTheme`, liste `THEME_TOKENS`). Tokens clair et sombre, polices, rayons et trois variantes signature : `navIndicator` (`fill` ou `bar`), `tabs` (`pill` ou `underline`), `tableHeader` (`plain` ou `tinted`). Sans thème, rendu inchangé. Nouveaux tokens, égaux par défaut aux rôles génériques : `--side-bg`, `--side-fg`, `--side-fg-2`, `--side-fg-3`, `--side-hover`, `--side-selected`, `--side-selected-fg`, `--side-indicator`, `--side-line`, `--focus`, `--highlight`, `--table-head-bg` ; utilitaires Tailwind correspondants (`bg-side-bg`, `outline-focus`, `bg-highlight`…). L'anneau de focus lit `--focus` ; les points non lus (Sidebar, List, NotificationCenter) lisent `--highlight`.
- `TabPanel` et `useTabPanelProps` : la zone de contenu reçoit le rôle `tabpanel`, nommée par l'onglet actif ; option facultative `id` sur `Tabs`. `AppShell` les relie tout seul quand il a des vues (Tabs.spec.md).
- Libellés internes `rowAction` et `moreActionsFor`.

### Ajouté — nouveaux composants (revue Component Gallery)
- `DatePicker` et `DateRangePicker` : saisie par segments dans l'ordre de la langue, calendrier d'un mois avec choix du mois et de l'année, jours indisponibles, bornes, raccourcis de période en option ; valeurs ISO `AAAA-MM-JJ` (D-354). Dépendance `@internationalized/date` déclarée.
- `Alert` : encart dans le contenu, carte neutre avec icône de ton, une action, croix facultative (jamais pour une erreur), annonce `status` / `alert` en option (D-355).
- `NumberField` : flèches empilées, Maj et Page haut/bas pour dix pas, molette désactivée, format de la langue, devise, % et unité, bornes vérifiées en quittant le champ (D-356).
- `FileUpload` et `FileList` : dépôt ou choix de fichiers, type et taille vérifiés avant `onAdd`, fichiers refusés listés, état par fichier avec « Réessayer » (D-357).
- `SegmentedControl` : choix exclusif de 2 à 4 options, rôle `radiogroup` (D-358).
- `Pagination` : précédent, numéros avec « … », suivant ; « Page n sur N » sous 641 px ; ListPage l'utilise (D-359).
- `Spinner` : indicateur rotatif de 14 ou 20 px, nommé ou décoratif ; Button, IconButton et SearchInput l'utilisent (D-360).
- `Card` : conteneur neutre, variante `metric`, carte cliquable avec « … » hors de la cible (D-361).
- Icônes internes : calendrier et types de fichier, remplaçables par un thème (D-338).

### Ajouté — lot 4
- `TagGroup` et `Tag` : étiquettes neutres à retirer (croix, Suppr, Retour arrière) ou à choisir pour filtrer ; un seul arrêt de Tab (D-362).
- `CodeField` : code à usage unique de 4 à 8 cases sur un seul vrai champ (`one-time-code`) ; collage, flèches, `onComplete`, code vidé sur une nouvelle erreur, « n sur N » annoncé (D-363).
- FormPage : mode en étapes (`steps`) : ProgressIndicator, « Précédent » et « Suivant », vérification par étape, récapitulatif avec « Modifier », erreurs du serveur renvoyées à leur étape (D-364). ProgressIndicator : l'étape en cours peut être en erreur ; une étape à venir n'est jamais un bouton. Type `FormStep`.
- `SplitButton` : action par défaut et menu des variantes (D-365).
- `Slider` : une ou deux poignées, valeur formatée, Page ×10, `onChangeEnd` au relâché (D-366).
- `ColorPicker` : nuancier prédéfini, choix aux flèches, saisie hexadécimale en option, alerte de contraste (D-367).
- Pas de fil d'Ariane : D-211 est confirmé.

### Ajouté — revue UX, groupe B (options facultatives, défaut inchangé sauf mention)
- `disabledReason` sur Button, IconButton, `DropdownMenu.Item` et `Action` : contrôle focusable, raison en info-bulle et en description (D-340). Tooltip : option `description`.
- FormPage : récapitulatif des erreurs à partir de 2 erreurs, avec un lien par champ (D-341).
- Lecture seule visible sur Checkbox, CheckboxGroup, RadioButtonGroup et Toggle ; Select gagne `isReadOnly` (D-342).
- `maxLength` ne bloque plus la saisie (TextInput, TextArea, InlineEdit, MarkdownEditor) : compteur « n caractères en trop », valeur refusée au-delà (D-343). **Changement de comportement.**
- Message d'un champ obligatoire vide construit à partir du libellé (« Renseignez « Date de début ». ») ; option `requiredMessage` (D-344). **Changement de texte.**
- ListPage : `allowSelectAll` (D-345), `allowColumnChoice` et `TableColumn.required` (D-346), `allowsUnsort` (D-347), `pagination.pageSizes` (D-348), `isForbidden`, `forbidden`, `onRequestAccess` (D-351). `selectionActions` reçoit un second argument `"rows" | "all"`. Table : `allowsUnsort`, `hiddenColumns`.
- Tabs : `TabItem.isDirty` (D-349).
- AppShell : F6 et Maj+F6 entre les zones ; lien « Aller au contenu » en web (D-350).
- EmptyState : `variant="forbidden"` ; Drawer : `isForbidden` (D-351).
- Modal et `useConfirm` : focus de repli quand le déclencheur a disparu ; option `returnFocusTo` (D-352).
- ActionBar : « … » en attente pendant une action lancée depuis son menu (D-353).

### Corrigé
- TreeView : déplacer un nœud au clavier fonctionne aussi quand le focus arrive directement sur la poignée « Déplacer » (lecteur d'écran) ; une seconde Entrée trop rapide ne relance plus le glissement. La poignée sort de l'ordre de tabulation, comme le chevron (D-267).
- ComboBox et TreeView utilisent le Spinner (D-360).
- Toast : au retour sur la fenêtre, la minuterie ne repart plus si la souris ou le focus sont sur un toast (D-153). Échap ferme aussi le toast depuis son action ou sa croix.
- FormattedValue : une valeur négative arrondie à zéro s'affiche « 0 », pas « -0 » (`number`, `money`, `percent`).
- SettingsPage : quand les réponses arrivent dans le désordre, l'échec d'un ancien envoi ne rétablit plus une valeur dépassée (D-204).
- Appui long au doigt ou au stylet (500 ms) : il ouvre le menu « … » des lignes de `List`, `Table`, `TreeView` et `Sidebar`, et le menu de `useContextMenu` (D-007). iOS Safari n'envoie pas `contextmenu`.
- Sidebar : Maj+F10 et la touche Menu ouvrent le menu « … » de l'élément. Table et List : Maj+F10 aussi. Ouvert au clavier, le menu prend toujours le focus.
- AppShell : l'overlay de la sidebar repliée reste ouvert tant que le focus clavier est dedans.
- List : lignes de 44 px au toucher (List.spec.md).
- Table : les actions de ligne sont nommées avec la ligne, « Archiver Budget 2027 », « Plus d'actions pour Budget 2027 » (Table.spec.md).
- ProgressIndicator : le focus reste sur l'étape après un clic ; sous 380 px, une étape garde son nom accessible.
- DocumentViewer, LogViewer, DiffView : leur barre d'outils se parcourt avec les flèches (Toolbar de React Aria) ; dans un champ texte, les flèches déplacent le curseur.
- Select : info-bulle sur une option ou une valeur coupée. SearchInput : info-bulle sur une étiquette coupée, au survol et au clavier, à la place de `title`. Annonce « Recherche en cours » fiable, sans doublon.
- FormattedValue : exemple de statut « En cours » en ton `info` (D-161) ; spec alignée sur le texte masqué de « — ».

- Toast : au-delà de trois toasts, le plus ancien toast à minuterie se ferme d'abord ; une erreur `danger` sans durée n'est plus évincée par des succès (D-153).
- Sidebar : les flèches déplacent le focus sans changer de page ; Entrée, Espace ou un clic sélectionnent. L'élément de la page courante porte `aria-current="page"`.
- AppShell : le panneau de détail en overlay (tablette) ou plein écran (mobile) prend le focus à l'ouverture, le garde avec Tab et le rend au bouton à la fermeture. La sidebar n'est plus un repère `complementary` sans nom.
- ListPage : après une recherche, un filtre ou un rechargement, seules les lignes cochées encore visibles restent cochées. Un changement de page remet la liste en haut.
- Tabs : `onClose` est appelé avant tout changement de vue ; rendre `false` annule la fermeture (option facultative).
- Table : un `BadgeDot` dans une cellule n'ajoute plus d'arrêt de tabulation.
- EmptyState : `description` accepte un `ReactNode` (lien dans la phrase) ; le titre est un vrai titre, option facultative `headingLevel`.
- IconButton : le nom n'est plus lu deux fois (l'info-bulle ne sert de description que si elle ajoute un raccourci).
- Link : `mailto:` et `tel:` s'ouvrent dans le même onglet, sans mention « navigateur ».
- Drawer : le bouton de section est dans un titre `h3` et pilote son contenu par `aria-controls`.

### Interne
- `tsconfig.json` : types `ES2023.Intl`.

## [0.4.0] — 2026-11-23

Retrait de P16 à la relecture. Version qui casse l'existant (en 0.x, la version mineure monte).

> **Changement qui casse l'existant** : `AppShell` perd les options `pageSummary` et `pageStatus`, et le type `PageStatus` n'est plus exporté (D-253).

### Retiré
- `AppShell` : options `pageSummary` (résumé après le titre) et `pageStatus` (indicateur d'état), type `PageStatus` (D-250 à D-252, retirées par D-253). Migration : retirer ces deux options des appels à `AppShell`. Un état durable (lecture seule, hors ligne, données d'exemple) se dit dans le contenu de la page, par un encart local (D-085) ; un chiffre clé va dans l'en-tête du gabarit ou dans le contenu.

### Corrigé
- Tests : le menu de `Sidebar.Workspace` se ferme par un clic à côté ; la poignée du panneau de détail s'élargit à la souris.
- Pages de validation `Sidebar-footer-v1.html` et `AppShell-actions-v1.html` : un menu ouvert se ferme par un clic à côté et par Échap. `DetailPanel-width-v1.html` : la poignée se glisse (240 à 480 px), les flèches la règlent, le double-clic revient au défaut.

## [0.3.0] — 2026-11-23

Lots 2 à 5 de la migration d'Alfred : gabarits de page (ListPage, DetailPanel déclaratif, FormPage, SettingsPage, DetailPage et Page), coquille (actions de page, pied de Sidebar, largeurs du détail, résumé et état), composants spécialisés (TreeView, tableau dense, Terminal, LogViewer, DiffView, Markdown, DocumentViewer, HtmlContent, Disclosure, InlineEdit, StepList, Popover) et garde-fous Biome (décisions D-170 à D-335). Version mineure : tout est nouveau ou facultatif ; les petits changements de l'existant sont listés sous « Modifié ».

### Ajouté
- Config Biome partagée `socle-ui/biome` pour les apps qui lintent avec Biome 2.6 ou plus récent : `"extends": ["socle-ui/biome"]` dans `biome.json` (D-330). Imports interdits (librairie headless, chemins internes) ; `style` et `className` interdits sur un composant Socle, reconnu par son nom (D-331) ; couleurs en dur interdites dans le code et le CSS (D-332).
- `npm run check` teste la config Biome sur des fichiers d'exemple (D-333) et vérifie que `package.json`, la dernière entrée datée du CHANGELOG et `SOCLE_VERSION` ont la même version (D-335).
- README : installation dans une app par yalc, clone neuf compris, et règles de version (D-334).
- `FormattedValue` : une donnée affichée d'après son type (`text`, `longtext`, `number`, `money`, `percent`, `bytes`, `date`, `datetime`, `relative`, `duration`, `boolean`, `status`, `email`, `url`, `code`, `tags`), au format de la langue (D-170). Vide « — », valeur illisible en texte brut (D-171). Le type fixe l'alignement, la largeur de colonne et le tri (D-172). Exports : `useFormatValue`, `valueSortKey`, `valueLayout`, types `ValueType`, `ValueFormat`, `StatusMap`.
- `ListPage` : gabarit déclaratif (titre, lignes, colonnes typées, recherche, filtres, `Action`) qui dessine l'en-tête, la barre, la liste (`Table` ou `List`), le pied et les états chargement, vide, aucun résultat et erreur (D-173). Recherche et filtres locaux, ou `remote` avec `onStateChange` (D-174). Pied « Afficher plus » par défaut, pagination en option (D-175). Vide sans barre ; « Effacer la recherche » vide aussi les filtres (D-176). Filtres et tri mémorisés (D-177). Barre de sélection en sélection multiple (D-178).
- Libellés internes : `locale`, `yes`, `no`, `justNow`, `emptyValue`, `itemCount`, `rangeOf`, `shownOf`, `pagination`, `previousPage`, `nextPage`, `selectedCount`, `clearSelection`.
- `DetailPanel` : forme déclarative, facultative (D-180). L'app passe `header` (titre, sous-titre, statut, actions ; D-181) et `sections` (champs typés rendus par `FormattedValue`, contenu libre, texte vide ; D-182, D-183). Le panneau gère le chargement, l'erreur, l'élément introuvable et le vide (`isLoading`, `hasError`, `onRetry`, `isNotFound`, `emptyMessage` ; D-184). Actions d'en-tête et de section par `ActionBar`, règle de la zone `section` ; `onActionDone` et `onActionError`. Types exportés : `DetailHeader`, `DetailSection`, `DetailField`, `SectionSummary`, `DetailPanelComposedProps`, `DetailPanelDeclarativeProps`.
- `DetailPanel.Section` : options facultatives `summary` (état court lisible même repliée), `actions` et `defaultCollapsed` (D-183).
- `DetailPanel` (forme à composants) : option facultative `emptyMessage`.
- Libellés internes `detailLoadErrorTitle`, `detailLoadErrorText`, `detailNotUpdated`, `detailNotFoundTitle`, `detailNotFoundText`, `detailSectionEmpty`.
- Gabarit `FormPage` (D-022, D-193) : en-tête, sections titrées (titre et aide à gauche à partir de 800 px de conteneur, au-dessus en dessous), pied collé en bas avec l'état d'enregistrement (D-194), « Annuler » (confirmé après une saisie, D-195) et l'action principale, toujours active (D-196). Options `initialValues`, `onDirtyChange`, `isLoading` (squelettes).
- Formulaire en modale : `const openForm = useOpenForm(); const values = await openForm({ title, fields, submitLabel, onSubmit? })` rend les valeurs, ou `null` si l'utilisateur ferme (D-197). Taille automatique `sm` ou `md`, attente et erreur sur place (D-198). L'hôte est dans `SocleProvider`.
- Modèle de champ déclaratif `FormField`, commun aux deux : `text`, `email`, `url`, `tel`, `password`, `number`, `textarea`, `select`, `combobox`, `radio`, `checkbox`, `checkboxGroup` et le groupe `fieldset`, dessinés avec les champs du lot 1 (D-190). Pas d'interrupteur (D-137). Valeurs typées (D-191) ; vérification par les champs, règle croisée `validate(valeur, valeurs)`, erreurs rendues par `onSubmit` (`{ errors, message }`) sous les champs (D-192). Entrée et Mod+Entrée envoient (D-196). Types exportés : `FormField`, `FormValues`, `FormSubmitResult`, etc.
- Libellés du dictionnaire `messages` : `unsavedChanges`, `saving`, `saved`, `saveFailed`, `fixErrors`, `discardTitle`, `discardMessage`, `discard`, `invalidNumber`, `numberTooSmall`, `numberTooLarge`.
- Règles de placement : FormPage et saisie courte en modale (docs/layout-rules.md).
- Gabarit `SettingsPage` (D-015, D-200 à D-209) : API déclarative `groups → categories → sections → settings`. Réglages typés `switch`, `select`, `text`, `action`, `item`, `info`, et contenu libre de section (`content`, par exemple une `Table`). Navigation avec recherche, groupes, icônes et lien externe en pied ; dernière rubrique mémorisée. Application immédiate ; un échec rétablit la valeur et ouvre un toast `danger`. Listes dans une section : code, étiquettes `StatusBadge`, actions de ligne par `ActionBar`. États de chargement et d'erreur d'une rubrique. Tient dans un `Dialog` `xl` comme en pleine page ; sous 640 px de large : liste, puis rubrique avec « Retour ». Types exportés : `SettingsPageProps`, `SettingsGroup`, `SettingsCategory`, `SettingsSection`, `Setting` et un type par réglage.
- Tokens `--settings-nav-w`, `--settings-pad`, `--setting-py` (web et desktop).
- Libellés internes : `settingsSections`, `settingsSearchScope`, `noSettingsFound`, `backToSections`, `settingNotSaved`, `settingsLoadError`, `settingsLoadErrorText`, `loadingSettings`.
- `Table` : options facultatives pour un tableau dense, sans second composant (D-270).
  - `density="compact"` : lignes de 25 px, en-tête de 28 px (D-271).
  - `groupBy` et `defaultCollapsedGroups` : lignes de groupe en texte, repliables au clic, à Entrée et à Espace ; état mémorisé par tableau (D-272).
  - `rowDescription` : lignes doubles, précision sous le nom (D-273).
- Libellé interne `groupCount` (« n lignes ») dans le dictionnaire `messages`.
- `Disclosure` : bloc repliable avec un titre, même forme que les sections de `Sidebar` et `DetailPanel` ; replié par défaut, contenu créé à l'ouverture, état mémorisé avec `id` (D-320, D-321).
- `InlineEdit` : texte modifiable sur place, sur une ou plusieurs lignes ; fin contour au survol (D-322) ; clic, Entrée ou F2 ouvrent, Entrée (ou Mod+Entrée) et clic à côté enregistrent, Échap annule ; promesse rejetée : saisie gardée avec un message (D-323) ; `isRequired`, `validate`, `placeholder`, `isEditing` (D-324).
- `StepList` : étapes numérotées, quatre états (à faire, en cours, fait, erreur), horizontal ou vertical ; retour aux étapes passées avec `onSelect` ; resserrement sous 560 et 380 px (D-325, D-326). Fonction `stepStatus` interne.
- `Popover` : volet flottant ancré à un bouton, sans voile ; titre facultatif avec × ; largeurs `sm`, `md`, `lg` ; placements `bottom start`, `bottom end`, `right start` ; fermeture et focus de la modale, rebond après saisie, `isBusy` (D-328, D-329).
- `Menu` : options facultatives `title`, `anchor` (point ou élément), `isOpen`, `onOpenChange` ; `trigger` devient facultatif avec `anchor`. Crochet `useContextMenu()` : clic droit, Maj+F10 et touche Menu ; un menu ouvert à un point se ferme au défilement (D-327).
- Libellés internes `editValue`, `stepDone`, `stepError` dans le dictionnaire `messages`.
- `DetailPanel` (spec) : la valeur d'une `PropertyRow` peut être un `InlineEdit` (D-324) ; `Disclosure` permis dans une section (D-321).
- Deux sous-entrées, avec des dépendances facultatives (D-300) : `socle-ui/markdown` (`Markdown`) et `socle-ui/markdown-editor` (`MarkdownEditor`). `react-markdown`, `remark-gfm`, `@codemirror/state`, `@codemirror/view`, `@codemirror/commands`, `@codemirror/language`, `@codemirror/lang-markdown` et `@lezer/highlight` sont des peer dependencies facultatives : une app les installe seulement si elle importe ces sous-entrées. `socle-ui` reste l'entrée de tout le reste ; `scripts/check.js` et `socle-ui/eslint-config` autorisent ces deux sous-entrées.
- `Markdown` : rendu de GFM avec la typographie de Socle (D-301) ; `headingLevel` (D-302) ; liens en `Link`, `onLinkPress` qui annule la navigation, adresses dangereuses retirées, HTML ignoré, images seulement par `renderImage` (D-303) ; blocs de code en `Code` avec « Copier le bloc », `renderCode`, tableaux statiques au style de `Table`, cases de tâches statiques (D-304).
- `MarkdownEditor` : champ de formulaire sur CodeMirror 6, chargé à la première ouverture (D-305) ; chasse fixe et coloration aux tokens, en clair et en sombre (D-306) ; barre de mise en forme et raccourcis (D-307) ; images collées ou déposées par `onPasteImage` (D-308) ; aperçu facultatif en bascule ou côte à côte (D-309). États du lot 1 : désactivé, lecture seule, erreur ; compteur avec `maxLength`.
- Libellés internes ajoutés au dictionnaire `messages` : `copyBlock`, `blockCopied`, `copyFailed`, `table`, `taskDone`, `taskTodo`, `image`, `formatting`, `heading`, `bold`, `italic`, `inlineCode`, `link`, `bulletList`, `orderedList`, `quote`, `preview`, `nothingToPreview`, `imageUploading`, `imageNotAdded`, `linkTextPlaceholder`, `linkUrlPlaceholder`.
- `ActionBar`, zone `topbar` : une action principale sans icône devient un bouton à texte, tout à droite (D-220). Dans la barre du haut d'AppShell, repli selon la place : les icônes passent dans « … » depuis la dernière, puis le bouton à texte (D-221). Option `fit` de `arrangeActions`, type `ActionFit`.
- `AppShell` : le slot `actions` prend la place libre de la barre et accepte `ActionBar zone="topbar"` avec les boutons-icônes de l'app (D-222).
- `Sidebar` : option `footer`, des `Sidebar.Item` fixes en bas, au-dessus du compte, hors du défilement (D-230). Nouveau `Sidebar.Workspace` (option `workspace`) : sélecteur d'espace de travail, menu au-dessus, espace ouvert coché, actions de l'app après un trait (D-231). Ordre du pied : entrées fixes, espace, compte (D-232). Fonction `workspaceInitial`, types `SidebarWorkspaceProps` et `SidebarWorkspaceEntry`.
- `AppShell` : option `detailWidth` (`"default"` ou `"form"`), largeur de départ du panneau de détail, largeur réglée mémorisée pour chacune (D-240). Option `detailExpandable` : bouton bascule Agrandir dans la barre du haut, panneau large de 960 px au plus, sans poignée (D-241, D-242). Token `--detail-w-form` (460 px web, 420 px desktop). Libellé interne `expandDetail`.
- `AppShell` : option `pageSummary`, court résumé en texte après le titre, coupé avec info-bulle, masqué sur mobile (D-250). Option `pageStatus` (`{ label, tone?, description?, menu? }`) : indicateur d'état durable après le titre, avec info-bulle ou menu, annoncé quand il change ; un seul à la fois (D-251, D-252). Type `PageStatus`.
- Libellés internes `footerNavigation`, `workspaces`, `workspaceLabel` et `workspaceSwitch` dans le dictionnaire `messages`.

### Modifié
- `Dialog` : un changement fait dans un gabarit à application immédiate (`SettingsPage`) ne compte plus comme une saisie commencée ; le clic hors ferme la modale (D-208). Aucun effet ailleurs.
- `ActionBar` : la fonction interne `confirmRequest` est exportée dans le module (pas dans `index.ts`), pour être réutilisée par `SettingsPage`.
- Gabarit `DetailPage` : un élément ouvert en entier. En-tête fixe avec lien de retour vers la vue principale, titre `h1`, statut, méta et actions en zone `header` ; sections séparées par des traits ; colonne de lecture de 760 px par défaut (D-210 à D-214). États `loading`, `error` et `not-found` rendus par le gabarit, lien de retour toujours visible (D-215).
- Gabarit `Page` (page composée) : barre d'outils sur une ligne (contenu libre et actions en zone `toolbar`), contenu en blocs espacés de 24 px, pied ; options `width`, `fill`, `state` (D-214, D-215, D-217, D-218).
- `PageSection` (aussi `DetailPage.Section` et `Page.Section`) : bloc titré avec description, actions en zone `section`, états `loading`, `error` et `empty` (D-213, D-216).
- Libellés internes `backTo`, `pageLoadErrorTitle`, `pageLoadErrorText`, `sectionLoadError`, `notFoundTitle`.
- Règles de mise en page : DetailPage précisé, section « Page composée » ajoutée dans `docs/layout-rules.md`.
- `TreeView` : arbre de nœuds dépliables dans le contenu d'une page (fichiers, dossiers, hiérarchies), sur autant de niveaux que nécessaire (D-260 à D-268). Un nœud sur une ligne : chevron, icône (`openIcon` une fois déplié), libellé, méta (D-261) ; un trait vertical `--tree-line` par niveau (D-262). Sélection `none`, `single` (défaut) ou `multiple` par Mod et Maj ; double-clic ou Entrée : `onAction`, sinon plie ou déplie (D-263). Clavier du motif `tree` et recherche par frappe (D-264). Actions de nœud par le modèle `Action` et `ActionBar` zone `row`, action `danger` confirmée, clic droit et Maj+F10 (D-265). Enfants chargés à la demande par `loadChildren(node, signal)`, avec « Chargement… » et « Impossible de charger · Réessayer » (D-266). Glisser-déposer facultatif par `onMove(ids, { id, position })` : avant, après, dans (D-267). Arbre vide : `EmptyState` compact (D-268). Types `TreeViewProps`, `TreeNode`, `TreeMoveTarget`.
- Libellés internes `childrenLoadFailed`, `noItems`, `moveItem`, `expand` et `collapse` dans le dictionnaire `messages` (D-089).
- Règle de choix entre `TreeView` et `Sidebar.TreeItem` (D-260), reportée dans la spec `Sidebar`.
- `Dialog` : `useEscapeFlag` et `FocusFirstField` sont exportés du module (interne, non exporté par `index.ts`) pour `Popover`. Aucun changement de comportement.
- Spec `TextArea` : renvoie à `MarkdownEditor` pour un texte mis en forme.
- `ActionBar`, zone `topbar` : une action `primary` **sans icône** était en tête de « … » ; elle est maintenant un bouton à texte (D-220, remplace une partie de D-112). Migration : pour une forme compacte, donner une icône à l’action principale (elle reste alors une icône, en premier, D-112) ; pour la garder dans « … », retirer `primary`.

### Corrigé
- `SOCLE_VERSION` valait encore `0.1.0` dans la 0.2.0 ; elle suit désormais `package.json`.
- `Table` : les cellules se redessinent quand seuls les critères de recherche changent ; le texte trouvé passe bien en gras (D-087).
- `Table` : une colonne déclarée sous 80 px garde sa largeur (D-274).
- `Table` : un en-tête coupé par « … » montre son libellé complet en info-bulle (D-275).
- `Terminal` : terminal interactif sur xterm.js (D-280 à D-284). Branchement générique `connection` `{ send, subscribe }`, taille par `onResize`, état par `state` et `reason`, lecture seule, `fill`. Poignée `ref` : `write`, `clear`, `text`, `selection`, `paste`, `bracketedPaste`, `focus`. Clavier de Windows Terminal ; F6 et Maj+F6 sortent du terminal. Barre d'état : état, aide, taille.
- xterm.js reste côté app (D-280) : `@xterm/xterm` et `@xterm/addon-fit` sont des peer dependencies facultatives ; l'app passe le moteur par `engine` et importe `@xterm/xterm/css/xterm.css`. Une app sans terminal n'a rien à installer.
- `LogViewer` : journal en lignes horodatées, virtualisé jusqu'à 500 000 lignes (D-285). Filtre de niveau par Menu à choix avec compteurs (D-286), liste des erreurs (D-287), Suivre la fin avec pause et « Revenir à la fin » (D-288), recherche, retour à la ligne, horodatage, copie (D-289). Alimenté par `lines` ou par la poignée `ref.append()`.
- Tokens `--ansi-0` à `--ansi-15` : les 16 couleurs ANSI, en clair et en sombre, au moins 4,5:1 sur `--surface` (D-281).
- Libellés du Terminal et du LogViewer dans le dictionnaire `messages` (`terminalOpening`, `logLevel`, `followPaused`…).
- `DiffView` : différences entre deux textes (`before`, `after`, `fileName`) ou lecture d'un diff unifié (`patch`, plusieurs fichiers) (D-290). Vue côte à côte par défaut, unifiée au choix par un `IconButton` à bascule ; unifiée imposée sous 641 px (D-291). Fonds tirés de `--success` et `--danger`, jamais en dur (D-292). Signes + et −, texte caché, `<ins>` et `<del>` (D-293). Mots changés surlignés (D-294). Lignes inchangées repliées, `context` réglable (D-295). En-tête avec nom, résumé et compteurs ; titre par fichier dans un patch (D-296). Navigation F7, Maj+F7, Alt+↓, Alt+↑, annoncée (D-297). Seules les rangées visibles sont dessinées ; option `fill` (D-298). Avis binaire, fins de ligne, diff coupé (D-299).
- `DiffStat` : compteurs « +12 −3 » seuls, avec texte caché (D-290).
- Libellés internes `diff…` dans le dictionnaire `messages` (D-089).
- `DocumentViewer` : aperçu d'un PDF ou d'une image, source `src` (`data:`, `blob:`, `https:`) ou `data` (`Blob`, `ArrayBuffer`, `Uint8Array`) (D-310). Barre d'outils : « Page n / N », page précédente et suivante, zoom −/%/+, « Ajuster à la largeur », « Télécharger » (`onDownload`), actions de l'app (`actions`, zone `toolbar`) (D-312). Zoom par paliers 25 → 400 %, Ctrl/⌘ + molette, Ctrl/⌘ + « + » / « − » / « 0 » (D-313). Pages dessinées à l'approche de la zone visible (D-314). Chargement en squelette, erreurs en `EmptyState` avec « Réessayer », format non pris en charge avec « Télécharger » (D-316). Options `height` (`fixed`, `fill`), `name`, `type`.
- pdf.js en peer dependency facultative (`pdfjs-dist` >= 5) : Socle ne l'importe jamais ; l'app passe `loadPdf={() => import("pdfjs-dist")}` et règle son worker (D-311). Types exportés : `PdfEngine`, `PdfDocumentHandle`, `PdfPageHandle`, `DocumentData`, `DocumentFormat` ; fonction `detectFormat` ; constante `ZOOM_STEPS`.
- `HtmlContent` : HTML reçu (courriel, page) nettoyé par liste blanche et isolé dans une racine fantôme, `contain: content` (D-317). Images distantes masquées par défaut, bandeau « N images masquées » + « Afficher les images » ; `imagesAllowed`, `defaultImagesAllowed`, `onImagesAllowedChange`, `resolveImage` (`cid:`, proxy) (D-318). Liens http, https, mailto interceptés par `onLink`, adresse au survol ; sans `onLink`, texte simple. Surface `paper` (défaut) ou `theme` (D-319).
- Tokens `--paper`, `--paper-fg`, `--paper-link`, identiques en clair et en sombre, et utilitaires `bg-paper`, `text-paper-fg`, `text-paper-link` (D-315).
- Libellés internes ajoutés au dictionnaire `messages` : `documentToolbar`, `pageOf`, `pageNumber`, `documentPages`, `previousPage`, `nextPage`, `zoomIn`, `zoomOut`, `fitWidth`, `zoomPercent`, `download`, `readingDocument`, `documentUnreadable`, `documentReadFailed`, `pdfPassword`, `pdfInvalid`, `pdfUnavailable`, `unsupportedFormat`, `unsupportedFormatText`, `unknownFormat`, `imagesHidden`, `showImages`.

### Interne
- `ActionBar` : la logique de lancement (confirmation, attente, `onDone`, `onError`) passe dans un hook interne `useActionRunner`, réutilisé par les actions de ligne de `ListPage`. Rendu et API inchangés.

## [0.2.0] — 2026-11-23

Lot 1 de la migration d'Alfred : bouton à texte, actions, modale, champs, ComboBox, notifications et petits éléments d'affichage (décisions D-100 à D-169). Version mineure : tout est nouveau ou facultatif, rien ne casse.

### Ajouté
- `Button` : bouton à texte avec icône facultative au début (D-100, D-106). Variantes `primary` monochrome (D-102), `secondary` par défaut sur fond `--field` (D-103), `subtle`, `danger` en rouge plein (D-104). Tailles `md` et `sm` (D-101). Chargement `isPending` : roue, libellé gardé (D-105). Options `type`, `form`, `aria-label`, `autoFocus`.
- `IconButton` : option facultative `isPending` (chargement, par exemple « Actualiser ») (D-107).
- Tokens `--btn-h-sm` (26 px web, 24 px desktop) et `--danger-fg` (D-101, D-104).
- Libellé interne `loading` (« Chargement… », partagé par Button, IconButton et Skeleton) dans le dictionnaire `messages`.
- Modèle `Action` et `ActionBar` : une app décrit ses actions par des données ; la zone (`topbar`, `header`, `toolbar`, `section`, `row`, `empty`) décide de leur forme : bouton à texte, bouton-icône ou entrée du menu « … » (D-110 à D-114, D-117). Action `danger` dans « … », en dernier, toujours confirmée (D-115). Attente pendant la promesse de `onPress`, erreur rendue à `onError`, réussite à `onDone` (D-116, D-118). La règle seule est exportée : `arrangeActions`.
- Libellés internes `moreActions` (« Plus d'actions ») et `confirmQuestion` (« {label} ? »).
- Règles de mise en page : section « Actions » dans `docs/layout-rules.md` (D-111).
- `StatusBadge` (point et libellé, sans fond) et `StatusDot` (point seul, nom obligatoire, info-bulle) ; six tons, dont `pending` à point creux (D-160 à D-162). Type `StatusTone`.
- `Avatar` : image ou initiales sur fond neutre, 24, 32 ou 40 px ; les initiales remplacent une image en erreur (D-163).
- `ProgressBar` : rail de 4 px, libellé au-dessus, valeur à droite, tons `warning` et `danger`, mode indéterminé (D-164).
- `Skeleton` et `SkeletonGroup` : formes immobiles, groupe nommé « Chargement… », affiché après 200 ms (D-165).
- `EmptyState` : icône de 32 px, titre, phrase, action principale ; taille `compact` (D-166).
- `Link` : toujours souligné ; lien externe avec flèche et texte caché ; bouton d'apparence lien sans `href` (D-167).
- `Code` (en ligne ou en bloc) et `Divider` (horizontal ou vertical) (D-168).
- `ComboBox` : champ de formulaire qui propose une liste de choix pendant la saisie. Un seul composant : choix simple ou multiple (`selectionMode`), source locale (`items`) ou asynchrone (`loadItems(texte, signal)`) (D-140).
- Choix multiple en étiquettes, toutes visibles, avec retour à la ligne (D-143) ; élément choisi coché, liste ouverte (D-144).
- Valeur libre facultative : `allowsCustomValue` et `onCreate` (D-142).
- Source asynchrone : 2 caractères, 300 ms, attente et erreur comme `SearchField` (D-145) ; éléments avec icône, description et sections facultatives (D-146).
- Options communes des champs, avec les pièces internes de `Field` : `hideLabel`, `description`, `isRequired`, `validate`, `error`, `isDisabled`, `isReadOnly`, `width`, `name` (D-130 à D-133).
- Libellés ajoutés au dictionnaire `messages` : `showChoices`, `chosenItems`, `removeItem`, `addValue`, `typeMoreChars`, `resultsUnavailable`, `noResults`.
- Règle de choix entre `ComboBox`, `SearchField`, `Select` et filtres de la `toolbar` (D-141), reportée dans la spec `SearchField`.
- Libellés `codeSample` et `progressOf` dans le dictionnaire `messages` (D-089).
- Notifications (D-150 à D-158) : file `createNotifications({ initial?, onChange? })`, passée à `SocleProvider` par l'option facultative `notifications` ; `notify()` sur la file ou par `useNotify()` ; `useNotifications()`. Toasts sur le Toast de React Aria, sans sonner (D-150) : carte neutre (D-151), quatre tons (D-152), 5 s, 8 s avec action, erreur jusqu'à fermeture, pause au survol, au focus et fenêtre inactive (D-153), trois visibles en bas à droite (D-154), une action au plus (D-155). Pattern `NotificationCenter` pour la barre du haut d'`AppShell` : cloche, pastille de non-lus « 9+ », panneau groupé par jour, « Tout effacer », 100 notifications en mémoire (D-156 à D-158).
- Libellés internes des notifications dans le dictionnaire `messages` (`notifications`, `closeNotification`, `toneSuccess`…).
- Règle de placement « Messages » (D-159) : pas de bandeau pleine largeur ; un état durable de la page va dans la barre du haut (docs/layout-rules.md).
- `Dialog` : modale avec titre, description, corps et pied d'actions. Tailles `sm`, `md` (défaut), `lg`, `xl` (corps sans marge, pour SettingsPage) (D-120) ; centrée ou plein écran sur mobile (D-121). Échap, × et clic hors ferment, sauf clic hors après une saisie (rebond) et action en cours `isBusy` (D-122). Traits seulement quand le corps défile (D-123). Focus sur le premier champ, rendu au déclencheur (D-125).
- `useConfirm` : `await confirm({ title, message, confirmLabel, tone, onConfirm })` rend `true` ou `false`. Sans × ni icône (D-126), affichée par `SocleProvider` (D-127), action longue avec chargement et erreur sur place (D-128). Même ordre des boutons partout : « Annuler », puis l'action (D-124).
- Token `--dlg-pad` (20 px web, 16 px desktop). Libellés internes `close`, `cancel` et `actionFailed`.
- Champs de formulaire (D-130 à D-138) : `TextField`, `TextArea`, `Select`, `Checkbox`, `CheckboxGroup`, `RadioGroup`, `Switch`, `Fieldset`. Libellé au-dessus, aide ou erreur en dessous (D-022) ; cadre `--surface` et bord `--line-strong` (D-130) ; lecture seule en cadre gris avec cadenas (D-131) ; vérification par le composant (`isRequired`, `validate`), affichée en quittant un champ modifié ou à l'envoi, et erreur imposée par l'app (`error`) (D-132) ; cinq largeurs `width` et `TextArea` qui grandit de 3 à 10 lignes (D-133) ; `Select` en liste flottante au style du Menu (D-134).
- Anatomie commune interne `Field` (non exportée), reprise par `ComboBox`.
- Libellés du dictionnaire : `optional`, `requiredField`, `requiredChoice`, `requiredCheckbox`, `requiredGroup`, `invalidEmail`, `invalidUrl`, `invalidValue`, `choose`, `charCount` (D-089).
- Règles de placement : interrupteur ou case (D-137), champs (docs/layout-rules.md).

### Modifié
- `List` affiche son statut avec `StatusBadge` ; `ListItemData.status.tone` accepte aussi `pending` (D-169).
- `List` et `Table` dessinent leurs squelettes avec `Skeleton` et leurs messages centrés avec `EmptyState`, sans changement de rendu ; le groupe de squelettes est désormais annoncé « Chargement… » (D-169).
- `Sidebar.Account` dessine l'avatar par défaut avec `Avatar`, masqué aux lecteurs d'écran (le nom est écrit à côté). Les initiales prennent le premier et le dernier mot du nom, au lieu des deux premiers (D-163, D-169).
- `PropertyRow` (`action type "switch"`) utilise le composant `Switch` (D-136). Même rendu, même API.

### Corrigé
- Interrupteur du panneau de détail : la pastille blanche n'apparaissait pas (`bg-white` n'existe pas dans le thème Socle).

## [0.1.0] — 2026-11-22

Première version de Socle, issue de l'init (décisions D-001 à D-089, dans docs/decisions.md).

### Ajouté (P9 — DetailPanel déclaratif)
- `SocleProvider` (D-029) : accent (refusé s'il ne passe pas AA), densité par défaut, plateforme, préfixe des données mémorisées ; choix de l'utilisateur pour le mode et la densité (D-005).
- Libellés internes traduisibles : dictionnaire `messages` de `SocleProvider`, en français par défaut ; `frenchMessages` et le type `SocleMessages` sont exportés (D-089).
- Composants : `Tooltip`, `IconButton`, `Menu`, `Tabs`, `Table`, `List`, `SearchField`.
- Patterns : `AppShell`, `Sidebar`, `DetailPanel`.
- Icônes internes, non exportées (D-028) ; aucune dépendance à Lucide, tailwind-variants ou tailwind-merge.
- Nouveaux tokens : `--tip-*` (D-030), `--icon-btn` (D-035), `--line-strong` et `--tree-line` (D-042, D-073) ; base d'espacement fixe de 4 px.
- Classes de remise à zéro `socle-btn` et `socle-box`, dans la couche `base` de `styles.css`, sans reset global (D-010).
- Documentation pour l'IA livrée avec le package, générée au build : `ai/AI.md` (règles, mise en place, exports et options), `ai/specs/`, `ai/docs/`. Le bloc `CLAUDE.md` des apps y renvoie (docs/claude-md-app.md).
- Stories et tests d'interaction (`play`) pour chaque composant : 75 tests dans Chromium.

### Corrigé
- Tokens sombres de l'info-bulle et du trait des enfants : ils sont aussi appliqués quand l'utilisateur choisit le mode sombre (`data-theme="dark"`), pas seulement le mode du système.

### Fondations
- Tokens du jeu « neutre pur » (D-012) : couleurs par rôle en clair et en sombre, typographie, espacements, rayons, ombres, mouvement (D-014), deux densités (D-004).
- `socle-ui/styles.css` (feuille compilée) et `socle-ui/theme.css` (thème Tailwind) (D-010).
- `socle-ui/eslint-config` et `socle-check-css` : garde-fous pour les apps.
- Storybook : Fondations, Composants, Patterns, Gabarits, Règles ; sélecteurs de mode et de densité.

### Pas encore inclus
- Composants prévus mais non spécifiés : `Button`, `TextField`, `Select`, `Checkbox`, `Switch` (une version interne sert au panneau de détail), `Badge`, `Dialog`, `Popover`, `SettingRow`, palette de commandes (Mod+K).
- Gabarits : `ListPage`, `DetailPage`, `FormPage`, `SettingsPage` (zones décidées dans docs/layout-rules.md, à spécifier avec `define`).
