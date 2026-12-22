# AppShell
Statut : validé — Version : depuis 0.1.0 ; fenêtre détachée : 1.48.0 (D-490) ; `TopBarActionsProvider` depuis 1.66.0 (D-561), bandeau des gabarits depuis 1.76.0 (D-575), zone sous le bandeau depuis 1.83.0 (D-592), mise en page accolée seule depuis 2.0.0 (D-609), bouton `sm` dans le bandeau depuis 1.84.0 (D-593), contenu sans cadre depuis 1.87.0 (D-599), bande de gauche ouverte ou repliée depuis 8.0.0 (D-760 à D-768, maquette validée par l'utilisateur le 2026-12-22)
Validation : docs/validation/components/AppShell-v1.html ; actions de page : docs/validation/components/AppShell-actions-v1.html ; largeurs du détail : docs/validation/components/DetailPanel-width-v1.html (par délégation de l'utilisateur, 2026-11-23) ; fenêtre détachée : docs/validation/components/AppShell-fenetre-detachee-v1.html (D-490) ; actions des gabarits : docs/validation/components/BarreDuHaut-actions-v1.html (par l'utilisateur, 2026-12-03, Q1 A)

## Rôle
Cadre commun de toutes les apps : barre supérieure, sidebar, zone de contenu, panneau de détail et, sur mobile, barre d'onglets. Chaque écran d'une app est rendu dans un AppShell. On ne l'utilise pas pour une fenêtre secondaire de dialogue ou une modale : dans ce cas, prendre `Modal`.
Une fenêtre détachée qui montre une page entière avec sa navigation (une page ouverte à côté de la fenêtre principale) est un écran : elle prend AppShell, avec son propre `storageKey` dans son `SocleProvider` (repli de la sidebar et largeur du détail mémorisés à part) et, sans historique, `history={false}`. Sa sidebar garde le pied et le compte ; Réglages s'ouvre là où l'app le décide, par exemple dans la fenêtre principale (D-490).

## Anatomie
1. `topbar` (obligatoire) :
   - au-dessus de la bande : bouton de repli, puis la recherche de l'app si la `Sidebar` a `search` (D-760) ;
   - précédent/suivant (facultatifs), avant le nom (D-768) ;
   - icône et nom de la page (obligatoire) : le nom s'écrit ici, une seule fois ;
   - réglages de l'objet affiché (facultatif, `pageSettings`), contre son nom (D-765) ;
   - onglets des vues de la page, à partir de deux vues (facultatifs, D-021, D-767) ;
   - actions de la page (facultatives) : boutons-icônes de l'app (cloche), puis `ActionBar` `zone="topbar"` : icônes, « … », action principale à texte (D-220 à D-222) ;
   - bouton Agrandir (facultatif, `detailExpandable`, bureau, panneau ouvert, D-241) ;
   - boutons d'affichage des zones d'un `Workspace` dans la page (zone bas, puis zone droite), tout à droite des actions (D-598) ;
   - bouton du panneau de détail, avec l'icône liste (présent si `detail` est fourni) ;
   - en Tauri, la place réservée aux boutons de fenêtre (D-020) ; sur macOS en plein écran, aucune place (D-370) ; sous Windows, les boutons réduire, agrandir et fermer si l'app donne `windowControls` (D-422).
2. `sidebar` (obligatoire sur bureau et tablette) : la bande de gauche, ouverte (244 px) ou repliée en colonne d'icônes (52 px, D-761). Navigation, sections, agents en bas, puis le pied : entrées fixes, espace de travail, compte (voir `Sidebar`, D-230 à D-232, D-763).
3. `main` (obligatoire) : le gabarit de la page.
4. `detail` (facultatif) : panneau de détail (D-018). Une nouvelle page prend plutôt un `Workspace` et pose un `Drawer` dans sa zone droite (D-598).
5. `tabbar` (mobile uniquement) : quatre entrées au plus, puis « Plus » (D-003, D-019).

## Variantes
Aucune variante visuelle. La disposition dépend de la largeur (D-013) et de la plateforme (`web`, `macos`, `windows`).

## Options
| Option | Type | Défaut | Description |
|---|---|---|---|
| `pageTitle` | `string` | — (obligatoire sans `AppShell.PageBar`) | Nom de la page, dans la barre supérieure. |
| `pageIcon` / `pageHue` | `ReactNode` / `Hue` | aucun | Icône de 17 px avant le nom, décorative, et sa teinte, visible avec `SocleProvider color="tinted"` (D-466). Pour un agent, une personne ou un compte : `Sidebar.Mark` (D-764). |
| `pageSettings` | `{ onPress, label?, isOpen? }` | aucun | Bouton de réglage de l'objet affiché, contre son nom. `label` : « Réglages : {nom} » par défaut. `isOpen` : le bouton devient une bascule, marquée quand les réglages sont affichés (D-765). |
| `views` | `{ id, label, closable?, isDirty? }[]` | aucune | Vues de la page en onglets (D-021), à partir de deux : une vue seule répéterait le nom (D-767) ; `isDirty` : vue modifiée (Tabs, D-349). |
| `activeView` / `onViewChange` / `onViewClose` | — | — | Vue active et ses événements. |
| `actions` | slot `ReactNode` : `ActionBar` `zone="topbar"` et boutons-icônes `IconButton` | aucune | Actions de la page (D-222). Le slot prend la place libre ; `ActionBar` y replie ses actions selon la place (D-221). |
| `search` | slot `SearchInput` | aucune | Recherche de la liste affichée, au centre de la place libre de la barre, entre les onglets et les actions ; masquée sous 768 px. Pour une page dont le contenu est une seule liste ou un seul tableau ; sinon, la recherche reste dans la barre d'outils de `Page` (D-531). |
| `contentBar` | slot `ReactNode` (recherche `SearchInput`, filtres `Select`, `SegmentedControl`, onglets de contenu) | aucun | Bandeau de la page sous la barre du haut : un bandeau gris carré, sur toute la largeur du contenu, un filet dessous, le même sur toutes les pages (D-608). Ce slot en tient la **partie gauche** : recherche, filtres et sélecteurs (portée, environnement, période). La barre du haut garde la navigation et les actions de l'app. Le contenu défile sous le bandeau (D-533) et le touche, contre le menu de gauche et les bords, sans cadre ni vide (D-608). Ses contrôles gardent le rayon standard du socle ; seul le bandeau est carré (D-621). |
| `contentBarActions` | slot `ReactNode` (`IconButton`, `ActionBar zone="toolbar"`, `DropdownMenu`) | aucun | **Partie droite** du bandeau : les actions sur le contenu affiché (ajouter, tout replier ou déplier, exporter, corriger). Seul, il affiche aussi le bandeau (D-553). |
| `contentFrame` | `"frame" \| "none"` | `"frame"` | Contenu de la page (D-599, D-608). `frame` : le contenu touche le bandeau et les bords, sans cadre ni vide (tableau, schéma). `none` : la page pose ses propres blocs (cartes, colonnes d'un tableau Kanban) ; une marge `--pad` les entoure ; dans un `Workspace`, le centre la pose. Une page le publie aussi par `AppShell.PageBar`. |
| `sidebar` | slot `Sidebar` | — (obligatoire) | Contenu de la sidebar. |
| `detail` | slot `ReactNode` | aucun | Contenu du panneau de détail ; s'il est absent, ni la colonne ni le bouton ne s'affichent. |
| `detailWidth` | `"default" \| "form"` | `"default"` | Largeur de départ du panneau : sections (`--detail-w`) ou formulaire (`--detail-w-form`) (D-240). |
| `detailExpandable` | `boolean` | `false` | Bouton Agrandir dans la barre du haut, sur bureau : panneau large (D-241). |
| `isDetailOpen` | `boolean` | aucun | Ouverture du panneau pilotée par l'app : `true` l'ouvre (colonne, ou overlay sur tablette et mobile), `false` le ferme ; absent, l'état mémorisé (D-018, D-398). |
| `onDetailOpenChange` | `(isOpen) => void` | aucune | Appelée quand l'utilisateur ouvre ou ferme le panneau (bouton, Mod+., Échap, fermeture de l'overlay) (D-398). |
| `tabbar` | `{ id, label, icon }[]` (4 au plus) | les 4 premières entrées de navigation | Entrées de la barre d'onglets mobile. Les entrées fixes du bas de la Sidebar peuvent y aller (`tabbar`, D-230). |
| `history` | `boolean` | `true` | Affiche précédent/suivant, avant le nom de la page (D-768). `false` dans une app sans historique du navigateur. |
| `TopBarActionsProvider` : `onChange` | `(actions: Action[] \| null, { subject? }) => void` | aucun | Composant à poser autour du gabarit (page dans un cadre, que `AppShell.PageBar` n'atteint pas). `Page` et `ListPage` remettent à la barre du haut Actualiser (`kind: "refresh"`), que l'app rend dans `actions` en `ActionBar` `zone="topbar"` ; leurs filtres et leurs actions du contenu restent dans un bandeau gris, filtres à gauche, actions à droite, même aspect que `contentBar` (D-561, D-575, D-553). |

### `AppShell.PageBar` (D-498)
La page remplit elle-même la barre : elle rend `<AppShell.PageBar …/>` n'importe où dans son contenu. Ses valeurs remplacent `pageTitle`, `pageIcon`, `pageHue`, `pageSettings`, `views`, `activeView`, `onViewChange`, `onViewClose`, `detail`, `detailWidth`, `detailExpandable`, `isDetailOpen`, `onDetailOpenChange` et `contentFrame` donnés à AppShell ; ses `actions` passent avant celles d'AppShell (la cloche reste au bout). Démontée avec la page, la barre revient aux valeurs d'AppShell. Hors d'AppShell, elle ne rend rien.

| Option | Type | Défaut | Description |
|---|---|---|---|
| `title` | `string` | — (obligatoire) | Nom de la page. |
| `icon` / `hue` | `ReactNode` / `Hue` | aucun | Comme `pageIcon` et `pageHue`. |
| `settings` | `{ onPress, label?, isOpen? }` | aucun | Comme `pageSettings` (D-765). |
| `views`, `activeView`, `onViewChange`, `onViewClose` | — | aucune | Comme sur AppShell. |
| `actions` | `ReactNode` | aucune | `ActionBar zone="topbar"` de la page. |
| `detail`, `detailWidth`, `detailExpandable`, `isDetailOpen`, `onDetailOpenChange` | — | aucun | Panneau de la page, comme sur AppShell. |

## Exclus
- Pas de deuxième barre d'outils sous la barre supérieure : les filtres vont dans la `toolbar` du gabarit.
- Pas de pied de page global.
- Pas de résumé ni d'indicateur d'état après le titre : un état durable se dit dans le contenu, par un encart local (D-085, D-253). Pas de bandeau sous la barre (D-159).
- Pas de bascule de vue à boutons accolés dans `actions` : les vues passent par `views` (D-021, D-222).
- Pas de `className` ni de `style`.

## États
- Sidebar : dépliée (244 px, ou la largeur réglée) ou repliée (52 px).
- Panneau de détail : visible, masqué, ou affiché en overlay (tablette) ou en plein écran (mobile).
- Feuille « Plus » (mobile) : ouverte ou fermée.

## Comportement
| Règle | Niveau de réglage | Test (story) |
|---|---|---|
| Sidebar dépliée à l'ouverture, état mémorisé (D-016) | verrouillé | `SidebarMemorisee` |
| Sidebar : largeur réglable sur bureau en tirant son bord droit, de 200 à 480 px, mémorisée ; flèches gauche et droite par 16 px ; double-clic pour la largeur de départ : 244 px, 208 px dans une fenêtre de 1180 px au plus. La barre au-dessus suit (D-624, D-760) | verrouillé | `MenuRedimensionnable` |
| La page remplit la barre par `AppShell.PageBar` ; changer de page remplace titre, vues, actions et panneau (D-498) | verrouillé | `BarreDeLaPage` |
| Fenêtre détachée (page entière avec sa navigation) : même AppShell, même bouton de repli, Mod+B et même bande repliée ; état mémorisé sous le `storageKey` de la fenêtre (D-490) | réglable par app (`storageKey`, `history`) | `FenetreDetachee` |
| Avec `TopBarActionsProvider`, Actualiser de `Page` et `ListPage` monte dans la barre du haut, les autres actions vont à droite de leur bandeau gris ; une action montée appelle sa dernière version, puis `onActionDone` ou `onActionError` du gabarit ; le gabarit parti, elle s'en va (D-561, D-575) | réglable par app (`TopBarActionsProvider`) | `PageComposee`, `EchecDuneAction`, `PageQuittee` |
| Une seule mise en page, accolée (D-608) : bandeau gris carré sur toute la largeur, un filet dessous ; sous lui, le contenu touche le bandeau, le menu de gauche et les bords, sans cadre, coins ni écart ; les zones d'un `Workspace` sont séparées par des filets. Pareil pour `contentBar`, `Page` et `ListPage` en bandeau | verrouillé | `BandeauDeLaPage`, `Accolee`, `PageComposee`, `ListeSansEnTete` |
| Une page qui pose ses propres blocs (cartes, colonnes Kanban) prend `contentFrame="none"` : une marge `--pad` les entoure, jamais de cadre autour (D-599, D-608) | verrouillé | `BandeauSansCadre`, `AccoleeSansCadre` |
| Repliée, la bande reste là : 52 px, pages, agents, recherche et « + » en icônes, avec info-bulle ; rien ne s'ouvre au survol ; un clic sur le bouton, Mod+B ou Entrée la redéplie (D-761) | verrouillé | `Bande` : `Repliee`, `ReplieeAuClavier` |
| La largeur de la bande change en 240 ms, sans animation si le système les réduit ni pendant le glisser de la poignée (D-761) | verrouillé | `SidebarMemorisee`, `MenuRedimensionnable` |
| Recherche de l'app à côté du bouton de repli ; le raccourci, puis le texte, s'effacent quand la bande est étroite (D-760) | réglable par app (`search` de `Sidebar`) | `Bande` : `Ouverte` |
| Réglages de l'objet affiché, à 8 px de son nom (D-765) | réglable par page (`pageSettings`, `settings`) | `Bande` : `ReglagesDeLObjet`, `ReglagesParLaPage` |
| Panneau de détail : colonne mémorisée sur bureau, overlay sur tablette, plein écran sur mobile (D-018) | verrouillé | `PanneauDetail` |
| Panneau de détail : largeur réglable sur bureau de 240 px jusqu'à laisser 360 px au contenu, mémorisée ; le glisser capture le pointeur, même au-dessus d'une iframe (D-402) ; double-clic pour revenir au défaut ; flèches au clavier par pas de 16 px (D-025, D-402) | verrouillé | `DetailRedimensionnable`, `DetailGlisserSurIframe` |
| Panneau de détail : largeur de départ `default` ou `form`, largeur réglée mémorisée pour chacune (D-240) | réglable par page (`detailWidth`) | `DetailFormulaire` |
| Agrandir : bouton bascule, panneau de 960 px au plus, contenu d'au moins 360 px, sans poignée, état mémorisé ; deux états (D-241, D-242) | réglable par page (`detailExpandable`) | `DetailLarge` |
| Onglets de vues : chaque page retient sa dernière vue, Mod+1 à 9 (D-021) | verrouillé | `OngletsDeVues` |
| Panneau de détail : affichage immédiat, sans animation (D-026) | verrouillé | `PanneauDetail` |
| Trop de vues : la rangée défile et un chevron liste toutes les vues ; l'onglet actif reste visible ; sur mobile, le titre de la vue ouvre la liste ; un seul chevron visible (D-027) | verrouillé | `VuesEnDebordement` |
| Actions de la page : principale à texte si elle n'a pas d'icône ; repli en « … » selon la place, icônes puis texte, avant les onglets de vues ; la cloche et le bouton du détail restent (D-220, D-221) | verrouillé | `ActionsDePage` |
| Échap ferme ce qui flotte : panneau de détail en overlay, feuille « Plus » | verrouillé | `Echap` |
| F6 et Maj+F6 : zone suivante ou précédente (barre supérieure, sidebar, contenu, détail, barre d'onglets mobile), en sautant les zones masquées ; le focus va au dernier élément focalisé de la zone, sinon au premier atteignable, sinon à la zone (D-350) | verrouillé | `ZonesF6` |
| Web : lien « Aller au contenu », premier élément atteignable, caché jusqu'au focus ; il envoie le focus sur `main`. En bureau (Tauri), pas de lien (D-350, WCAG 2.4.1) | verrouillé | `LienEvitement`, `SansLienEnBureau` |
| Mobile : barre d'onglets, feuille « Plus » sans doublons (D-003, D-019) | verrouillé | `Mobile` |
| macOS : 78 px réservés aux boutons de fenêtre avant le bouton de repli ; la barre déplace la fenêtre, et un double-clic sur ses parties vides (titre, place libre des actions, espaces entre onglets) l'agrandit ; boutons, onglets et champs restent cliquables. Une seule zone, `data-tauri-drag-region="deep"` sur le `header` (D-020, D-458). En plein écran (`isFullscreen` du provider) : aucune place réservée, le bouton de repli prend la place du web, la barre ne déplace plus la fenêtre (D-370). Bande repliée : le bouton de repli reste après les boutons de fenêtre, la colonne d'icônes commence sous la barre (D-761) | réglable par app (`SocleProvider` `isFullscreen`) | `MacFenetre`, `MacPleinEcran`, `Bande` : `ReplieeSurMac` |
| Windows : 138 px réservés à droite de la barre (D-020), plus l'écart de 8 px de la barre : les actions de la page s'arrêtent 8 px avant « Réduire » (D-459). Avec `windowControls` du provider : réduire, agrandir (« Restaurer » quand `isMaximized`) et fermer y sont dessinés, 46 px chacun, toute la hauteur de la barre, glyphes de 10 px à trait de 1 px ; survol gris (`--hover`), survol de « Fermer » rouge de Windows (`--win-close`, glyphe `--win-close-fg`) ; ce ne sont pas des zones de déplacement (`data-tauri-drag-region="false"` sur leur conteneur, D-458) ; comme la barre native qu'ils remplacent, glisser une partie vide de la barre déplace la fenêtre et le double-clic l'agrandit ou la restaure (script de Tauri, D-459) ; hors de la tabulation, comme ceux du système. Les actions viennent de l'app, Socle n'appelle aucune API de fenêtre. Sans l'option, la place reste vide. Ignorée hors Windows (D-422) | réglable par app (`SocleProvider` `windowControls`) | `WindowsFenetre`, `WindowsSansBoutons`, `MacIgnoreWindowControls` |

## Contenu
- Nom de page trop long : il est tronqué, avec une info-bulle.
- Trop de vues pour la largeur : défilement et chevron « Toutes les vues » (D-027).
- Trop d'actions pour la largeur : elles passent dans « … », puis seulement les vues défilent (D-221).

## Densité
`--detail-w`, `--detail-w-form` et `--row-h` suivent la densité (D-004, D-240). AppShell fixe à toutes les densités la barre du haut à 44 px (`--bar-h`) et la bande à 244, 208 ou 52 px (`--side-w`, D-760, D-761) ; la barre suit la taille du texte.

## Clavier
Ordre de tabulation : lien « Aller au contenu » (web seulement), barre supérieure (vues, actions), sidebar, contenu, poignée du détail, panneau de détail. Raccourcis : Mod+B (sidebar), Mod+. (détail), Mod+1 à 9 (vues), Mod+, (réglages), Mod+K (commandes) (D-006). F6 / Maj+F6 : zone suivante / précédente, comme les apps de bureau (D-350). F6 ne fait rien quand le focus est dans une fenêtre hors du cadre (dialogue).

## Accessibilité
- Repères : `banner` (barre supérieure), `navigation` (sidebar, barre d'onglets), `main`, `complementary` (détail).
- Les onglets de vues ont le rôle `tablist`.
- Web : le lien d'évitement « Aller au contenu » répond à WCAG 2.4.1 ; il devient visible en haut à gauche quand il prend le focus.
- Chaque bouton-icône a un nom accessible.
- Windows : les boutons de fenêtre se nomment « Réduire », « Agrandir » ou « Restaurer », « Fermer » (`messages.minimizeWindow`, `maximizeWindow`, `restoreWindow`, `closeWindow`). Ils sont hors de la tabulation et de F6, comme ceux du système : au clavier, Alt+F4 et Win+flèches (D-422).
- La poignée du détail a le rôle `separator`, avec `aria-valuenow`, `aria-valuemin` et `aria-valuemax`.
- Le bouton Agrandir est un bouton bascule (`aria-pressed`), nommé « Agrandir le panneau de détail ».

## Taille d'écran
Points de rupture à 640 et 1024 px (D-013). Voir Comportement.

## Erreurs
Sans objet : les erreurs sont gérées par les gabarits et les composants.

## Placement
Racine de chaque écran, à l'intérieur du `SocleProvider` de l'app (D-029) ; un seul AppShell par fenêtre, fenêtre détachée comprise (D-490). La plateforme et le préfixe de mémorisation viennent du provider.

Options du `SocleProvider` : `accent`, `density`, `platform`, `isFullscreen` (plein écran macOS, piloté par l'app, défaut `false`, D-370), `windowControls` (boutons de fenêtre Windows : `onMinimize`, `onToggleMaximize`, `onClose`, `isMaximized`, D-422), `storageKey` (D-029), `messages` (D-089), `notifications` (D-154) et `theme`, le thème d'une organisation (D-337). Sans `theme`, le rendu est neutre et inchangé. Avec `theme`, seuls les tokens et les variantes signature changent ; le conteneur de la sidebar et la feuille « Plus » suivent les rôles `--side-*`. Le thème peut aussi fixer les couleurs des graphiques (`--chart-*`), la graisse des titres (`typography.headingWeight`), le bouton secondaire (`signature.buttonSecondary`) et un jeu d'icônes pour les icônes internes (`icons`, D-338).

## Composition
Contient les icônes internes de Socle (D-028), `Sidebar`, `IconButton`, `Tabs` (onglets de vues), `Tooltip` et un gabarit (`ListPage`, `DetailPage`, `FormPage`). `SettingsPage` s'ouvre dans un `Modal` par-dessus l'AppShell (D-015).

## Décisions
Libellés internes : dictionnaire `messages` de SocleProvider (D-089).
D-003, D-004, D-006, D-013, D-015, D-016, D-018, D-019, D-020, D-021, D-025, D-026, D-027, D-028, D-029, D-220, D-221, D-222, D-240, D-241, D-242, D-253, D-337, D-338, D-370, D-422, D-458, D-459, D-490, D-498, D-533, D-553, D-561, D-575, D-760, D-761, D-764, D-765, D-767, D-768

## Questions ouvertes
Aucune.
