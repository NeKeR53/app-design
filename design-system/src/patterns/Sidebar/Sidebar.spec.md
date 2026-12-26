# Sidebar
Statut : validé (2026-11-21, v1 et v2) — Version : depuis 0.1.0 ; hauteur des lignes et espace de travail : 1.1.0 (D-368, D-369) ; icône de l'espace : 1.3.0 (D-379), par délégation de l'utilisateur ; renommage sur place : 1.48.0 (D-489) ; section d'entité : 3.15.0 (D-692), arbre commun et actions au survol : 3.16.0 (D-693), sous-pages dépliées par défaut : 3.19.0 (D-696), par délégation de l'utilisateur ; bande ouverte et repliée : 8.0.0 (D-760 à D-768), maquette validée par l'utilisateur le 2026-12-22
Validation : docs/validation/components/Sidebar-v1.html (sections et éléments sur deux lignes), docs/validation/components/Sidebar-v2.html (éléments du haut), docs/validation/components/Sidebar-footer-v1.html (pied : par délégation de l'utilisateur, 2026-11-23), docs/validation/components/Sidebar-v3.html (trait et ouverture dépliée, D-420), docs/validation/components/Sidebar-v4.html (points de même taille, D-421 : par délégation de l'utilisateur, 2026-11-26), docs/validation/components/Sidebar-renommage-v1.html (renommage sur place, D-489), docs/validation/components/Sidebar-entite-v1.html (section d'entité, D-692), docs/validation/components/Sidebar-entite-v2.html (arbre commun, entité vide, D-693), docs/validation/components/Sidebar-sous-pages-v1.html (sous-pages dépliées par défaut, D-696)

## Rôle
Navigation principale d'une app, dans la colonne de gauche d'AppShell. Elle choisit la **page** ; elle n'ouvre ni ne ferme jamais d'onglet de vue (D-021).
Ne pas l'utiliser pour :
- passer d'une vue à l'autre d'une page : prendre `Tabs` (dans AppShell) ;
- des réglages : prendre `SettingsPage` ;
- du contenu de travail (formulaire, filtres) : le mettre dans le gabarit ;
- un arbre de données (fichiers, dossiers, hiérarchies sur plusieurs niveaux) : prendre `TreeView`, dans la zone de contenu (D-260).

## Anatomie
0. **Recherche** (facultative) : option `search`. Un bouton qui ouvre la palette de commandes de l'app. Dans AppShell, il est dans la barre du haut, à côté du bouton de repli ; ailleurs (feuille « Plus »), en tête de la sidebar (D-760).
1. **Navigation** (obligatoire) : éléments de navigation `Sidebar.Item`, sans titre au-dessus.
2. **Sections** (facultatives, autant que nécessaire) : `Sidebar.Section`, titre repliable, qui contient soit des `Sidebar.Item`, soit des `Sidebar.TreeItem` (D-002). Jamais les deux dans la même section. Avec `placement="bottom"`, la section est calée en bas, sous un filet, au-dessus du pied : c'est la place des agents (D-763).
3. **Pied**, collé en bas, hors du défilement, séparé par un seul trait (D-232), dans cet ordre :
   1. **Entrées fixes** (facultatives) : `Sidebar.Item`, 3 au plus, option `footer` (D-230) ;
   2. **Espace de travail** (facultatif) : `Sidebar.Workspace`, option `workspace` (D-231) ;
   3. **Compte** (obligatoire) : `Sidebar.Account`.

### `Sidebar.Item` — élément de navigation, sur une ligne
1. Icône (obligatoire, 17 px dans une colonne de 20 px, D-052). Avec `tile`, `Sidebar.Mark` : l'icône d'un agent, d'une personne ou d'un compte, sans fond, dans une boîte de 20 px (D-764, D-880).
2. Libellé (obligatoire).
3. Indicateur permanent (facultatif, un seul) : `external` (↗), `locked` (verrou), `waiting` (point d'accent, « À traiter ») ou `activity` (point gris `--side-fg-3` qui pulse, fixe si les animations sont réduites, D-395) ; icône en `--fg-3` ; info-bulle ; toujours visible, à gauche des actions ; jamais avec un compteur (D-055). Avec `tile`, `activity` et `waiting` sont un anneau autour de la boîte ; rien à droite, sauf le compteur (D-764).
4. Chevron (si l'élément a des sous-pages) : après le libellé ; il déplie les sous-pages, sur un seul niveau, reliées par le trait de D-042. Une sous-page n'a pas d'icône (D-056).
5. Actions (facultatives, deux au plus) : boutons-icônes de 22 px et de 4 px de rayon (D-040), par exemple « + » et « … » ; elles remplacent le compteur quand elles s'affichent (D-053).

### `Sidebar.TreeItem` — élément sur deux lignes, avec enfants
1. Ligne 1 : titre, chevron s'il a des enfants, icône d'état facultative à droite (alerte, en cours).
2. Ligne 2 : sous-titre en `--fg-2`, coupé ; étiquette facultative à droite en `--fg-3`.
3. Enfants (facultatifs) : des `TreeItem` d'un seul niveau, en retrait. Une fois dépliés, ils sont reliés au parent par un trait vertical de 1 px en `--tree-line` ; le dernier enfant se termine par un coude arrondi de 6 px (D-042). Une fois repliés, ils sont résumés par une ligne de 24 px sous le parent (« 4 éléments · 2 non lus ») ; un clic sur la ligne les déplie (D-043). Par défaut, un parent s'ouvre replié, sauf si un enfant est la page courante ; `defaultExpanded` l'ouvre déplié (D-420).
4. Bouton « … » (automatique si l'app fournit des actions) : visible au survol, au focus et sur l'élément sélectionné ; il ouvre un `DropdownMenu`. Place : ligne 1, tout à droite, après le point non lu et l'icône d'état ; son icône s'aligne sur le bord droit de l'étiquette de la ligne 2 (D-368).
5. Renommage sur place (si l'app fournit `onRename`) : bouton « Renommer » (crayon, F2) en tête des boutons de la ligne ; en saisie, le champ d'`InlineEdit` prend la place de la ligne 1, texte à la même place ; la ligne 2 reste (D-489).

### `Sidebar.Section`
Titre en `--fs-sm`, `--fg-2`, sans majuscules. Un clic sur le titre replie ou déplie la section. Le chevron n'est visible qu'au survol et au focus tant que la section est dépliée ; il reste visible une fois repliée. Les actions du titre, en boutons de 28 px, sont toujours visibles (D-763).

**Section d'entité** (`avatar`, D-692) : les éléments d'une personne, d'un agent ou d'un compte. Le titre devient une ligne d'élément, de la hauteur d'un `Sidebar.Item` : `Avatar` de 24 px (fond `--selected`, D-169 ; masqué aux lecteurs d'écran, le nom est écrit à côté), nom en `--fg`, chevron, puis à droite le compteur (`count`, nommé par `countLabel`) ou le point « En cours » (`indicator`) ; les actions du survol prennent leur place (D-053). Elle reste affichée sans élément, sans chevron (rien à replier) ; ses actions viennent au survol et au focus, comme sur toute ligne (D-693). Les sections d'entité qui se suivent forment un seul arbre, qui défile d'un bloc, nommé par la liste de leurs titres (D-693). Ses éléments sont au premier niveau : un `TreeItem` y garde ses enfants (pas de troisième niveau, D-056).

### `Sidebar.Workspace` (D-231)
Nom de l'espace ouvert, puis chevron haut-bas en `--fg-3`, sans repère ni avatar : l'avatar du compte, juste en dessous, reste le seul du pied (D-369). Il ouvre un `DropdownMenu` au-dessus du pied : section « Espaces de travail » en choix unique, l'espace ouvert coché, puis un trait et les actions de l'app. Un seul espace sans action : simple étiquette.

### Tailles des icônes dans la bande (D-880)
La référence est l'icône des pages. Un trait, page ou agent, a la boîte de 17 px. Un dessin plein (image, logo, visage) a un grand côté de 15 px, marge transparente rattrapée ; une image illisible garde sa taille. Le compte, la lettre d'une ligne repliée et l'avatar d'une section d'entité ont aussi 15 px. Colonnes et départs des textes ne bougent pas ; les anneaux ont la même taille pour tous. Story `TaillesDesIcones`.

### `Sidebar.Mark` (D-764, D-880)
Boîte d'identité de 20 px, sans fond. Un trait en prend 85 % (17 px, comme l'icône d'une page), à la teinte `hue` en couleur `tinted`, sinon à l'encre du texte. Un logo ou une image : son dessin a la même largeur qu'un trait (85 % de la boîte), entier, coins à peine arrondis ; une marge transparente de l'image est rattrapée. Au travail (`indicator="activity"`) : un arc d'accent de 1,5 px tourne autour en 1,2 s, fixe si les animations sont réduites. En attente (`waiting`) : anneau d'accent plein. Une image noire ou blanche, lue à son chargement, est inversée (marque sur fond transparent) ou cernée d'un trait `--line-strong` (image pleine) dans le mode de même ton. La même marque va dans la barre du haut, devant le nom (`pageIcon`).

### Bande repliée (D-761)
La même navigation dans une colonne de 52 px, sans texte. Le centre des icônes reste à 26 px du bord : rien ne se déplace quand la bande se replie.
- Recherche : une icône, en tête.
- `Sidebar.Item` : son icône ou sa marque ; le compteur est un badge de 16 px dans le coin, l'indicateur un point ou une petite icône dans le coin. Une sous-page sans icône montre la première lettre de son nom.
- `Sidebar.TreeItem` : son état (`state`) s'il en a un, sinon la première lettre de son titre ; non lu, alerte et terminé sont un point dans le coin.
- `Sidebar.Section` : toujours dépliée ; ses actions prennent la place du titre ; sans action, un filet. « Afficher plus » devient « … ».
- Pied : entrées fixes, espace et compte en icônes, avec leurs menus ; roue des réglages en dessous. Un compte sans menu n'est pas montré : il n'ouvre rien.
- Chaque ligne a son nom en info-bulle, à droite. Le menu « … » de la ligne reste au clic droit, à l'appui long et à Maj+F10. Les autres actions de ligne et le renommage demandent la bande ouverte.

### `Sidebar.Account`
Carré de 20 px (première lettre du nom, ou l'image de l'app), nom, plan ou rôle en `--fg-3`, puis le bouton Réglages (roue dentée, `IconButton`, Mod+,). Un clic sur l'avatar et le nom ouvre le menu du compte, au-dessus du pied, si l'app fournit des entrées ; un chevron double le signale (D-046).

## Variantes
Aucune.

Variante signature d'un thème d'organisation (`theme.signature.navIndicator`, D-337) ; valeur par défaut : inchangée.
- `fill` (défaut) : l'élément actif a un fond plein (D-039).
- `bar` : le même fond, plus une barre de 3 px à gauche, en `--side-indicator`.

Couleurs : la sidebar lit des rôles dédiés, égaux par défaut aux rôles génériques : `--side-bg`, `--side-fg`, `--side-fg-2`, `--side-fg-3`, `--side-hover`, `--side-selected`, `--side-selected-fg`, `--side-indicator`, `--side-line`. Tout ce qu'elle contient les suit : sections, compteurs, pied, espace de travail, compte. Le point non lu est en `--highlight`. Le texte accentué (« · n non lus » de la ligne résumé, un lien) est en `--side-highlight`, égal par défaut à `--accent-text` : dans la sidebar, `--accent-text` pointe sur `--side-highlight`, pour qu'une sidebar sombre reste lisible (AA, D-338).

## Options
| Option | Type | Défaut | Description |
|---|---|---|---|
| `search` | `{ onPress, label?, shortcut? }` | aucune | Recherche de l'app (D-760). L'app ouvre sa palette dans `onPress` et écoute elle-même le raccourci ; `shortcut` ne fait que le montrer (défaut `Mod+K`, `null` : aucun). |
| `Sidebar.Item` : `tile` | `"hue" \| "logo"` | aucun | Marque d'identité à la place de l'icône nue, pour un agent, une personne ou un compte (D-764, D-880). |
| `Sidebar.Section` : `placement` | `"bottom"` | aucun | Section calée en bas de la bande ; 52 % de la hauteur au plus, puis elle défile seule ; titre et actions restent en place (D-763). |
| `Sidebar.Mark` : `icon`, `hue`, `indicator`, `logo` | `ReactNode`, `Hue`, `"activity" \| "waiting"`, `boolean` | `icon` obligatoire | La marque d'identité seule, pour `pageIcon` d'AppShell et ailleurs (D-764, D-880). |
| `Sidebar.Item` : `id`, `icon`, `label` | — | — (obligatoires) | Élément de navigation. |
| `Sidebar.Item` : `actions` | `{ icon, label, onPress }[]` (2 au plus) | aucune | Actions à droite (D-002, D-007, D-053). « … » ouvre un `DropdownMenu`. |
| `Sidebar.Item` : `hue` | `Hue` | aucune | Teinte de l'icône, propre à la section ; visible avec `SocleProvider color="tinted"` (D-466). |
| `Sidebar.Item` : `count` | `number` | aucun | Compteur à droite, en `--accent-text` et `--fw-semibold` : ce qui attend l'utilisateur (D-766) ; « 99+ » au-delà de 99 (D-044). Exclu avec `indicator`, sauf avec `tile`. |
| `Sidebar.Item` : `indicator` | `"external" \| "locked" \| "activity" \| "waiting"` | aucun | Indicateur permanent à droite, avec info-bulle (D-055). Exclu avec `count`. Avec `tile`, `activity` et `waiting` sont l'anneau de la marque, et `count` reste (D-764). |
| `Sidebar.Item` : `children` | `Sidebar.Item[]` sans icône | aucun | Sous-pages, sur un seul niveau (D-056). |
| `Sidebar.Item` : `defaultExpanded` | `boolean` | `false` | Ouvre l'élément déplié, sous-pages visibles, tant que l'utilisateur ne l'a ni replié ni déplié : son choix, mémorisé, l'emporte toujours. Relu à chaque rendu, jamais mémorisé (D-696). Exemple : un agent principal et les agents qui travaillent sous lui. |
| `Sidebar.Item` : `tabbar` | `boolean` | `false` | L'élément va dans la barre d'onglets mobile (4 au plus) ; sinon dans la feuille « Plus » (D-003, D-019). |
| `Sidebar.Section` : `id`, `title` | — | — (obligatoires) | Section repliable. |
| `Sidebar.Section` : `limit` | `number` | `5` ; aucune limite avec `placement="bottom"` | Nombre d'éléments affichés avant « Afficher plus (n) » (D-045). |
| `Sidebar.Section` : `actions` | `{ icon, label, onPress, menu, pinned }[]` (2 au plus) | aucune | Actions du titre de la section, à droite, en boutons-icônes de 28 px, toujours visibles (D-763). Exemple : « + » pour créer un élément de la section. Sur une section d'entité : 22 px, au survol, au focus clavier et menu ouvert ; `pinned` en garde une visible (D-625). |
| `Sidebar.Section` : `avatar` | `ReactElement<AvatarProps>` | aucun | Section d'entité (D-692) : l'avatar de l'entité, rendu à 24 px. Sa teinte (`hue`, sinon tirée du nom) n'apparaît qu'en `color="tinted"`. |
| `Sidebar.Section` : `count`, `countLabel` | `number`, `string` | aucun | Section d'entité : compteur à droite du titre, en couleur d'accent (D-766), « 99+ » au-delà de 99 ; `countLabel` le nomme (lu, et en info-bulle). Exclu avec `indicator`. |
| `Sidebar.Section` : `indicator` | `"activity"` | aucun | Section d'entité : point gris « En cours » qui pulse, celui de `Sidebar.Item` (D-055). Exclu avec `count`. |
| `Sidebar.Section` : `scroll` | `boolean` | — | Obsolète depuis 2.6.0, sans effet : toute section qui déborde défile seule (D-623). |
| `Sidebar.TreeItem` : `id`, `title` | — | — (obligatoires) | Élément sur deux lignes. |
| `Sidebar.TreeItem` : `subtitle`, `meta`, `status`, `children`, `actions` | — | aucun | Sous-titre, étiquette, icône d'état, enfants, actions du menu « … ». |
| `Sidebar.TreeItem` : `quickActions` | `{ icon, label, onPress }[]` | aucune | Actions en bouton-icône avant le « … », au survol, au focus et sur l'élément sélectionné ; deux boutons au plus en tout (une avec `actions`, deux sans), « Renommer » compris (D-489). Une action rapide n'est pas répétée dans le menu (D-381). |
| `Sidebar.TreeItem` : `indicator` | `"activity"` | aucun | Point gris de 8 px qui pulse, « En cours », à droite du titre, le même que `Sidebar.Item` (D-055, D-385, D-395). |
| `Sidebar.TreeItem` : `defaultExpanded` | `boolean` | `false` | Ouvre le parent déplié, enfants et trait visibles, sans ligne résumé, tant que l'utilisateur ne l'a ni replié ni déplié : son choix, mémorisé, l'emporte toujours. Relu à chaque rendu, jamais mémorisé (D-420). Exemple : des tâches lancées par une conversation, à suivre d'un coup d'œil. |
| `Sidebar.TreeItem` : `onRename` | `(title: string) => void \| Promise` | aucune | Renommage sur place : F2 sur la ligne ou le bouton « Renommer » ouvre un champ à la place du titre, texte sélectionné ; Entrée ou un clic à côté enregistre, Échap annule ; titre vide refusé ; sans changement, pas d'appel ; une promesse rejetée garde le champ ouvert (règles d'`InlineEdit`, D-323). « Renommer » compte parmi les deux boutons de la ligne, en tête : avec `actions`, il reste seul avant le « … » ; sans, une action rapide le suit (D-489). |
| `Sidebar.TreeItem` : `renameMaxLength` | `number` | aucune | Longueur maximale du nom, dépassable comme `InlineEdit` : au-delà, compteur en `--danger`, enregistrement refusé (D-343, D-489). |
| `Sidebar.TreeItem` : `status` | `"warning" \| "success"` | aucun | `warning` : triangle « À traiter ». `success` : point vert de 8 px « Terminé avec succès », à la place du point de non-lu (D-545). |
| `Sidebar.TreeItem` : `unread` | `boolean` | `false` | Point de 8 px en `--highlight` (l'accent par défaut) à droite du titre, de la taille du point « En cours » : les deux tombent dans la même colonne ; compté dans la ligne résumé du parent (D-044, D-421). |
| `Sidebar.TreeItem` : `compact` | `boolean` | `false` | Une seule ligne, à la hauteur d'un `Sidebar.Item` : titre à gauche, `meta` en étiquette grise à droite, puis les signes d'état ; `subtitle` n'est pas affiché. Au survol, les actions prennent la place de l'étiquette et des signes (D-626). Pour une longue liste parcourue du regard, comme les sessions d'agent. |
| `Sidebar.TreeItem` : `state` | `"idle" \| "running" \| "question" \| "done" \| "error"` | aucun | Avec `compact` : icône de 16 px en tête, dans la colonne des icônes de `Sidebar.Item`. `idle` bulle en `--fg-2` « Conversation » ; `running` roue en `--running` « En cours » ; `question` bulle « ? » en `--warning` « À traiter » ; `done` coche en `--success` « Terminé » ; `error` alerte en `--danger` « Arrêté ». Elle remplace les points de droite : `unread`, `indicator` et `status` ne s'affichent plus (D-628). |
| `Sidebar.Account` : `name`, `detail`, `avatar`, `onSettings` | — | — | Compte et accès aux réglages. |
| `Sidebar.Account` : `menu` | entrées de `DropdownMenu` | aucune | Menu du compte ; sans entrée, le nom est une simple étiquette (D-046). |
| `footer` | `Sidebar.Item` (3 au plus) | aucune | Entrées fixes du bas, au-dessus du compte (D-230). |
| `workspace` | `Sidebar.Workspace` | aucun | Sélecteur d'espace de travail, entre les entrées fixes et le compte (D-231). |
| `Sidebar.Workspace` : `workspaces`, `currentId`, `onChange` | `{ id, name }[]`, `string`, `(id) => void` | — (obligatoires) | Espaces proposés, espace ouvert, choix d'un autre espace. |
| `Sidebar.Workspace` : `actions` | entrées de `DropdownMenu` | aucune | Après un trait : « Créer un espace… », « Ouvrir un autre dossier… ». |
| `Sidebar.Workspace` : `isDisabled` | `boolean` | `false` | Désactivé (opacité 40 %), par exemple pendant une ouverture. |
| `Sidebar.Workspace` : `icon` | `ReactNode` | dossier (`Folder`) | Icône de l'espace, dans une case de 24 px alignée sur l'avatar du compte (D-379). Une icône, jamais un avatar. |
| `selectedId` / `onSelectionChange` | — | — (obligatoire) | Élément sélectionné (page courante). |

## Exclus
- Pas de troisième niveau : un `TreeItem` enfant n'a pas d'enfants, et une sous-page n'a pas de sous-pages (D-056).
- Pas d'élément de navigation sans icône.
- L'accent est réservé à ce qui attend l'utilisateur : compteurs, non-lu, anneau (D-044, D-766).
- Pas de champ de saisie dans la sidebar : la recherche est un bouton qui ouvre la palette de commandes (Mod+K, D-006, D-760).
- Pas de réglage par app de la largeur, du repli ni du glissement : la même bande dans toutes les apps.
- Pas de section ni d'élément sur deux lignes dans `footer` : des `Sidebar.Item` seulement, 3 au plus (D-230).
- Pas de raccourci d'ouverture du sélecteur d'espace, ni de pastille d'état à plusieurs tons : solutions locales de l'app (D-232).
- Pas de `className` ni de `style`.

## États
| État | Rendu |
|---|---|
| Par défaut | Sans fond ; libellé et icône en `--fg` (Item, D-624) ; titre `--fg` (TreeItem). |
| Survol | Fond `--hover` ; les actions et le « … » apparaissent ; la hauteur de la ligne ne change pas (D-368). |
| Sélectionné | Fond `--selected`, fixe au survol : un clic sur l'élément sélectionné ne fait rien (D-039). Le texte tertiaire passe en `--fg-2` (contraste AA). |
| Focus clavier | Anneau de focus `--accent`, tracé à l'intérieur de la ligne : il ne touche jamais la ligne voisine (D-395). |
| Section repliée | Chevron vers la droite ; contenu masqué. Bande repliée : la section reste dépliée (D-761). |
| Section vide | La section n'est pas affichée. Une section d'entité reste affichée, sans chevron, ses actions au survol (D-692, D-693). |

## Comportement
| Règle | Niveau de réglage | Test (story) |
|---|---|---|
| Dépliée à l'ouverture, état mémorisé ; repliée, une colonne d'icônes de 52 px (D-016, D-761) | verrouillé | dans `AppShell/Bande` : `Repliee`, `ReplieeAuClavier`, `ReplieeAvecTout` |
| Le fond choisi glisse de l'ancienne ligne à la nouvelle en 240 ms, d'un arbre à l'autre compris ; il repart d'où il est si la sélection change encore ; pas de glissement si une des deux lignes est hors de vue, ni si le système réduit les animations (D-762) | verrouillé | `SelectionQuiGlisse`, `MouvementReduit` |
| Un élément ajouté seul s'ouvre en 420 ms ; plusieurs d'un coup, ou une liste remplacée : aucune animation (D-762) | verrouillé | `Repliee` |
| Section `placement="bottom"` : contre le pied, 52 % au plus, titre et actions fixes pendant le défilement (D-763) | réglable par app (`placement`) | `Ouverte`, `BeaucoupDAgents` |
| Un clic sélectionne l'élément et change de page ; il ne touche pas aux onglets (D-021) | verrouillé | `Selection` |
| Sections : repliées ou dépliées au clic sur le titre ; état mémorisé par section (D-007) | verrouillé | `Sections` |
| Item : le chevron déplie les sous-pages sans sélectionner ; le parent d'une sous-page sélectionnée reste déplié ; état mémorisé (D-056) | verrouillé | `SousPages` |
| Item : `defaultExpanded` ouvre l'élément déplié ; le choix mémorisé de l'utilisateur l'emporte (D-696) | réglable par app (`defaultExpanded`) | `SousPagesDeplieesParDefaut` |
| TreeItem : le chevron replie ou déplie les enfants, sans sélectionner ; la ligne résumé les déplie (D-043) ; état mémorisé ; trait et coude sous les enfants dépliés (D-042) | verrouillé | `Enfants` |
| TreeItem : `defaultExpanded` ouvre le parent déplié ; le choix mémorisé de l'utilisateur l'emporte (D-420) | réglable par app (`defaultExpanded`) | `DeplieParDefaut`, `ChoixMemoriseLEmporte` |
| TreeItem : le point « En cours » et le point de non-lu font 8 px tous les deux, et tombent dans la même colonne, à droite du titre (D-395, D-421) | verrouillé | `PointsDeMemeTaille` |
| TreeItem : `onRename` : F2 sur la ligne ou « Renommer » ouvre le champ à la place du titre, texte sélectionné ; les touches restent dans le champ (flèches, Origine, Fin, lettres) ; Entrée enregistre et rend le focus à la ligne, Échap annule et le rend aussi, un clic à côté enregistre ; titre vide refusé ; la sélection ne change pas (D-489) | réglable par app (`onRename`) | `RenommerSurPlace` |
| Actions et « … » : visibles au survol, au focus clavier et tant que leur menu est ouvert, jamais sur le seul élément sélectionné ; elles remplacent alors le compteur ou les signes d’état ; sur tactile, appui long (D-007, D-053, D-054, D-386, D-393) | verrouillé | `ActionsAuSurvol` |
| Hauteur de ligne fixe au survol, au focus et à la sélection ; icône du « … » alignée sur l'étiquette de la ligne 2 (D-368) | verrouillé | `HauteurStable` |
| Section longue : « Afficher plus (n) » au-delà de `limit` ; choix mémorisé ; l'élément sélectionné reste toujours visible (D-045) | réglable par app (`limit`) | `SectionLongue` |
| Chaque section qui déborde défile en elle-même, avec sa barre ; les entrées hors section restent en place ; une longue section cède plus de hauteur qu'une courte ; des sections d'entité voisines défilent ensemble (D-622, D-623, D-693) | verrouillé | `SectionsQuiDefilent` |
| Actions du titre de section visibles au repos ; elles ne replient pas la section ; l'une peut ouvrir un menu de choix (D-625, D-763) | verrouillé | `ActionsDuTitre`, `ActionDeSection` |
| Élément compact sur une ligne : hauteur d'un élément, étiquette à droite, sous-titre masqué (D-626) | verrouillé | `LigneCompacte` |
| Ligne compacte avec état en tête : icône et couleur par état, plus de points à droite (D-628) | verrouillé | `EtatEnTete` |
| Section d'entité : titre en ligne d'élément (avatar, nom, compteur ou « En cours »), affichée même vide et sans chevron, sections d'entité voisines dans un seul arbre (D-692, D-693) | réglable par app (`avatar`, `count`, `indicator`) | `SectionDEntite` |
| Aucune animation au repli des sections et des enfants (D-026) | verrouillé | `Sections` |
| Entrées fixes : en bas, hors du défilement, même sélection que la navigation (D-230, D-232) | verrouillé | `PiedFixe` |
| Espace de travail : icône de dossier (ou `icon`) puis le nom, sans repère d'initiale (D-369, D-379) ; menu au-dessus, espace ouvert coché ; choisir l'espace ouvert ne fait rien ; un seul espace sans action : étiquette (D-231) | verrouillé | `EspaceDeTravail`, `EspaceUnique` |

## Contenu
- Libellé ou titre trop long : coupé avec une ellipse, et texte complet dans une info-bulle, à droite de la ligne : elle ne couvre pas les lignes voisines (D-395).
- Sous-titre : une seule ligne, coupée.
- Nom d'espace de travail trop long : coupé avec une ellipse, nom complet en info-bulle ; dans le menu, ellipse au-delà de 320 px (spec DropdownMenu).
- Section longue : 5 éléments, puis « Afficher plus (n) » ; ensuite « Afficher moins ». Choix mémorisé par section. Si l'élément sélectionné est au-delà, la section s'affiche en entier (D-045).

## Densité
Dans la bande, `--row-h` vaut 32 px à toutes les densités, et suit la taille du texte (D-760). Hauteurs `--row-h` (Item) et `--row2-h` (TreeItem). La hauteur d'une ligne ne change jamais au survol, au focus ni à la sélection : les actions et le « … » apparaissent sans l'agrandir (D-368). Largeur : celle que donne AppShell (244 px, 208 px en fenêtre étroite, 52 px repliée). Rayon `--radius-md`. 1 px entre deux lignes (D-760).

## Clavier
- Tab entre dans la sidebar sur l'élément sélectionné, puis passe d'une section à la suivante (chaque section est un arbre à part, nommé par son titre, D-623 ; des sections d'entité voisines forment un seul arbre, nommé par leurs titres, D-693), aux entrées fixes, à l'espace de travail et au compte.
- Espace de travail : Entrée, Espace ou flèche bas ouvrent le menu ; Échap le ferme et rend le focus au bouton.
- Flèches haut et bas : élément précédent ou suivant, titre de la section compris, dans la section.
- Flèche droite : déplie (section ou parent) ; flèche gauche : replie, ou remonte au parent.
- Entrée : sélectionne. Maj+F10 ou la touche Menu : ouvre le menu « … ».
- F2 (élément sur deux lignes avec `onRename`) : renomme sur place ; en saisie, Entrée enregistre, Échap annule, et le focus revient à la ligne (D-489).
- Mod+B : replie ou déplie la sidebar (D-006). Repliée, les mêmes touches servent ; l'info-bulle s'ouvre tout de suite sur la ligne qui a le focus (D-761).

## Accessibilité
- Repère `navigation` nommé « Navigation principale ». Les entrées fixes forment un second arbre, nommé « Navigation du bas ».
- Le sélecteur d'espace est un bouton nommé « Espace de travail : {nom}. Changer d'espace » ; le menu a une section de choix unique (`menuitemradio`, `aria-checked`).
- Navigation et sections : rôle `tree` (React Aria `Tree`), avec `aria-expanded` sur les sections et les parents.
- L'élément sélectionné porte `aria-current="page"`.
- Un élément non lu est annoncé « non lu » ; le compteur est annoncé avec son libellé (« À valider, 3 »).
- Les actions et le « … » ont un nom accessible et restent atteignables au clavier.
- « Renommer » se nomme « Renommer {titre} », avec `aria-keyshortcuts="F2"` ; le champ se nomme « Nom de {titre} » (D-489).

## Taille d'écran
Bureau et tablette : colonne de gauche. Mobile : barre d'onglets en bas, avec les éléments marqués `tabbar` (entrées fixes comprises), et feuille « Plus » pour le reste, sans doublons (D-003, D-019) ; le pied reste en bas de la feuille.

## Erreurs
Sans objet : une section qui ne peut pas charger son contenu affiche une ligne « Impossible de charger » avec « Réessayer ».

## Placement
Uniquement dans la zone `sidebar` d'AppShell. Une seule sidebar par fenêtre.

## Composition
Contient `IconButton`, `Tooltip`, `DropdownMenu`, `Avatar` (section d'entité) et le champ d'`InlineEdit` (renommage, D-489). Utilisée par `AppShell`.

## Décisions
D-002, D-003, D-006, D-007, D-016, D-019, D-021, D-026, D-039, D-040, D-042, D-043, D-044, D-045, D-046, D-052, D-053, D-054, D-055, D-056, D-230, D-231, D-232, D-260, D-337, D-338, D-368, D-369, D-381, D-385, D-386, D-392, D-393, D-395, D-420, D-421, D-489, D-692, D-693, D-696, D-760, D-761, D-762, D-763, D-764, D-766

## Questions ouvertes
Aucune.
