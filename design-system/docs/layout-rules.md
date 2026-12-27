# Règles de mise en page — « où va une information »

Ces règles s'appliquent à toutes les apps. Si aucune règle ne couvre un cas, on pose la question avant d'inventer, puis on ajoute la règle ici.

## AppShell

| Zone | Ce qui y va | Ce qui n'y va pas |
|---|---|---|
| `topbar` | Bouton de repli de la sidebar et recherche de l'app (D-760), précédent/suivant, icône et **nom de la page**, écrit ici une seule fois, réglages de l'objet affiché contre son nom (`pageSettings`, D-765), **onglets des vues de la page** à partir de deux (D-021, D-767), au centre, la recherche de la liste affichée quand le contenu est une seule liste ou un seul tableau (`AppShell` `search`, D-531), actions de la page (`ActionBar` `topbar` : icônes, « … », action principale à texte, D-220), Actualiser remis par le gabarit sous un `TopBarActionsProvider` (D-561, D-575 ; ses autres actions restent dans son bandeau), cloche du centre de notifications (D-157), bouton du panneau de détail (icône liste), commandes (Mod+K). En Tauri, la place des boutons de fenêtre (D-020). | Les filtres et les actions du contenu affiché (dans le bandeau `contentBar`, D-533), la recherche d'une page à plusieurs zones, les actions sur un élément précis. Aucun bandeau pleine largeur dessous (D-159). |
| `content-bar` (bandeau de la page, `AppShell` `contentBar` / `contentBarActions`) | **À gauche** (`contentBar`) : la recherche du contenu, puis les filtres et les sélecteurs qui choisissent ce qui est montré (portée, environnement, période, regroupement). **À droite** (`contentBarActions`) : les actions sur le contenu affiché (ajouter, tout replier ou déplier, exporter, corriger), en `IconButton` ou `ActionBar zone="toolbar"` (D-533, D-553). La même règle que la barre d'outils de `Page` (D-217). | Les actions de l'app ou de l'objet de la page (barre du haut), une action entre deux filtres, un filtre à droite. |
| `sidebar` → navigation | Les pages principales, tout en haut, sans titre au-dessus : une icône, puis un libellé. Une action facultative peut apparaître au survol (D-002). | Les vues d'une page : elles sont dans les onglets (D-021). |
| `sidebar` → sections | Des sections repliables, qui contiennent soit des éléments de navigation, soit des éléments sur deux lignes avec enfants (D-002). | Des réglages, ou du contenu de travail. |
| `sidebar` → section du bas (`placement="bottom"`) | Les agents, chacun dans un carré à sa couleur (`tile`), et un « + » toujours visible pour en créer un (D-763, D-764). | Des pages : elles sont en haut. |
| `sidebar` → `footer` | Trois pages fixes au plus (assistant, aide, corbeille), toujours visibles (D-230). | Des sections, du contenu qui s'allonge. |
| `sidebar` → `workspace` | L'espace de travail ouvert et le menu pour en changer (D-231). | Le compte de la personne. |
| `sidebar` → `account` | L'avatar, le nom et le plan ; le bouton Réglages (roue dentée). Tout en bas, sous les entrées fixes et l'espace de travail (D-232). | Toute autre action. |
| `main` | Le gabarit de la page (ListPage, DetailPage, FormPage…). | La navigation globale. |
| `detail` (panneau de droite) | Ce qui sert **à côté** du contenu, un seul usage, choisi d'après le besoin (« Panneau de droite », plus bas) : le détail de l'élément choisi, un assistant, des outils, un aperçu ou une activité. Facultatif (D-018). Une nouvelle page le pose dans la zone droite d'un `Workspace` (D-598, D-648). | Le contenu principal, un formulaire, et les actions destructrices sans confirmation. |
| `workspace` (zones de la page, D-598) | Une page en zones : `center` (toujours là, l'objet principal), `right` (le panneau de droite), `bottom` (terminaux, journaux, un onglet chacun). Chaque zone a un en-tête facultatif : onglets ou titre à gauche, actions de la zone à droite. Voir « Zones d'une page ». | Des blocs côte à côte d'une page qui défile (`PageGrid`), une fenêtre posée par-dessus (`Modal`). |
| `tabbar` (mobile) | Quatre entrées principales au plus, puis « Plus » (D-003). | Les vues d'une page. |

## Comportements globaux

- **Sidebar** : dépliée à l'ouverture, état mémorisé (D-016). Repliée, elle devient une colonne d'icônes de 52 px, avec info-bulles : rien n'est caché, rien ne s'ouvre au survol (D-761). Le fond choisi glisse d'une ligne à l'autre (D-762).
- **Panneau de détail** : colonne sur bureau, état mémorisé ; overlay à droite sur tablette ; plein écran sur mobile (D-018). La page choisit sa largeur de départ : `default` pour des sections, `form` pour un formulaire (D-240). Agrandir, facultatif, l'ouvre en grand : 960 px au plus, le contenu garde 360 px (D-241).
- **Onglets de vues** : chaque page déclare ses vues, et retient la dernière vue ouverte. Ouvrir un élément ajoute une vue fermable (D-021).
- **Mobile** : barre d'onglets en bas. « Plus » ouvre une feuille sans les entrées déjà présentes dans les onglets (D-003, D-019).
- **Réglages** : toute la fenêtre, à la place de l'app (`Modal` `window`) ; la flèche ou Échap ramène où l'on était (D-015, D-825).
- **Points de rupture** : 640 et 1024 px (D-013).
- **Messages** (D-159) : le résultat d'une action va dans un toast (D-154), avec « Annuler » si l'action se défait (D-007) ; un événement passé va dans le centre de notifications (D-156) ; un état durable de la page ou de l'app (hors ligne, lecture seule) se dit dans le contenu, par un encart local (D-085, D-253) ; rien après le titre de la barre du haut, sauf les vues ; un message local reste un encart dans la zone concernée (D-085). Jamais de bandeau pleine largeur.
- **Échap** ferme ce qui flotte (feuille, détail en overlay, modale, menu).
- **Fenêtre secondaire** : `Modal`, au-dessus de l'AppShell. Pied calé à droite : « Annuler », puis l'action (D-124). Sur mobile, `sm` et `md` centrées, `lg` et `xl` en plein écran (D-121).
- **Confirmation** : seulement avant une action irréversible (D-007), par `useConfirm` : titre en question, phrase de conséquence, bouton au verbe de l'action (D-126 à D-128).

## Zones d'une page : `Workspace` (D-598, D-648)
Une page qui a plus d'un objet à montrer à la fois se compose en zones, jamais en blocs empilés.

| Zone (`placement`) | Ce qui y va | Ce qui n'y va pas |
|---|---|---|
| `center` | L'objet principal : ce que l'utilisateur regarde 80 % du temps (une liste, un document, une conversation, un tableau de bord). Un seul gabarit. | Une seconde tâche, des onglets de vues (ils sont dans la barre du haut). |
| `right` | Le panneau de droite, avec un seul usage (tableau suivant). | Le contenu principal, une liste à parcourir pour elle-même. |
| `bottom` | Ce qui se surveille en travaillant : terminaux, journaux, sorties ; un onglet chacun. | L'objet principal, des réglages. |

- En-tête de zone : seulement s'il sert (D-781). Onglets (`Tabs placement="content"`) à partir de deux (D-780), ou titre, à gauche ; actions de la zone à droite (`IconButton`, `ActionBar zone="section"`). Pas de filet dessous.
- La zone du bas est fermée la première fois ; la zone droite est ouverte (D-781). Les actions de toute la page vont dans la barre du haut ou dans le bandeau (D-575).
- Une zone en ouvre une autre (`useWorkspace().open("right")`) : une pièce jointe de la conversation ouvre l'aperçu.
- Les boutons d'affichage des zones sont dans la barre du haut d'AppShell. Une page rendue hors de l'arbre d'AppShell (cadre isolé) n'a pas ces boutons : ses zones droite et bas sont `display="fixed"`, ou pilotées par `isOpen`.

### Panneau de droite : un usage, choisi d'après le besoin (D-648)
Le panneau de droite (`detail` d'AppShell, ou zone `right` d'un `Workspace`) sert ce que l'utilisateur fait à côté du contenu. Le détail de l'élément choisi est un usage parmi cinq, pas le défaut.

| Usage | Quand le prendre | Contenu |
|---|---|---|
| `detail` | L'utilisateur choisit un élément et veut voir ou modifier ses propriétés sans quitter sa tâche | `Drawer` : `header` de l'élément, `sections` de propriétés. Affiché seulement quand un élément est choisi. |
| `assistant` | Il parle à un agent de ce que la page montre ; l'objet reste l'essentiel | Une conversation (`ChatTranscript`, `ChatComposer`) dans une section du `Drawer` |
| `tools` | Il règle l'objet affiché : inspecteur, calques, légende, options d'affichage | Sections du `Drawer`, un réglage par ligne ; `TreeView`, `SortableList` |
| `preview` | Il veut voir à côté le rendu de ce que la page produit ou édite | `ArtifactPreview`, `DocumentViewer`, `Markdown` |
| `activity` | Il suit ce qui arrive à l'objet : tâches, automatisations et fichiers d'une conversation ; historique, commentaires, journal | `ActivityPanel` à côté d'une conversation (D-783) ; sinon `EventTimeline`, `List`, `LogViewer` |

À côté d'une conversation avec un **interlocuteur** (un agent, une personne), le panneau montre d'office le suivi, `ActivityPanel` (D-783). Un fichier produit s'ouvre à côté, dans un onglet (D-782). La fiche, `ProfilePanel`, s'ouvre par le bouton à côté du nom et se règle sur place (D-785).

Rien ne sert à côté du contenu (une page de lecture, un formulaire) : pas de panneau. Une page a un panneau au plus.

## Actions (D-111)

Une app décrit ses actions par des données (`Action`) et les passe à `ActionBar` avec la zone. La forme suit la zone, jamais la page.

| Zone | Où | Action principale | Icônes visibles | Reste |
|---|---|---|---|---|
| `topbar` | `actions` d'AppShell | Première icône (D-112) ; sans icône, bouton à texte (D-220) | 3, puis selon la place (D-221) | « … » |
| `header` | En-tête de ListPage, DetailPage | Bouton à texte, à droite | 3 | « … » |
| `toolbar` | Barre d'outils (sélection) | Bouton à texte, à droite | 3 | « … » |
| `section` | Titre de section | Bouton secondaire `sm` (D-113) | 2 | « … » |
| `bar` | Barre du haut des Réglages | Bouton à texte, au bout (D-825) | 3 boutons à texte en tout | « … » |
| `row` | Ligne de Table, List | Sans effet | 2 si la ligne n'a pas d'autre action, sinon 1 (D-114, D-807) | « … » |
| `panel` | Sous le nom d'une fiche (`Drawer`) | Bouton à texte, en premier | 2 boutons à texte en tout ; une suppression seule, à icône, au bord droit (D-811) | « … » |
| `empty` | État vide | Bouton à texte, seul | 0 | rien |

- Ordre : icônes, « … », action principale à droite.
- Action `danger` : dans « … », en dernier, après un trait, confirmée (D-115). Dans une ligne qui n'a que deux actions, elle se voit, en dernier (D-807). Elle ne se confirme pas quand l'app sait l'annuler (`confirm: false`).
- Sous 640 px : les icônes de `topbar`, `header` et `toolbar` passent dans « … » (D-117).
- Barre du haut : quand la place manque, les icônes passent dans « … » depuis la dernière, puis le bouton à texte ; ensuite seulement les vues défilent (D-221).
- Un seul bouton plein par écran : une action principale à texte dans la barre du haut exclut celle de l'en-tête du gabarit (D-220).

## Gabarits

### ListPage
- `header` : le titre, sans phrase dessous (D-810). Sous un `TopBarActionsProvider`, pas d'en-tête : le titre est celui de la barre du haut (D-561).
- `actions` : une action principale au plus, les autres en secondaire. Sous un `TopBarActionsProvider`, Actualiser monte dans la barre du haut et les autres restent à droite du bandeau gris (D-575).
- `toolbar` : recherche et filtres (D-174) ; dans le bandeau gris, à gauche. Lignes cochées : barre de sélection à la place (D-178).
- Barre d'états (`states`) : quand chaque élément a un état et un montant, ou que le nombre par état compte. Elle filtre (D-809).
- Pas d'en-têtes pour une liste simple, quatre colonnes au plus ; le tri est dans « Trier » (D-806).
- Actions de ligne : toujours visibles, deux au plus (D-806, D-807).
- Ce qu'un agent propose sur un élément : sous sa ligne (`rowNotice`, D-808).
- Une ligne par élément, par défaut : le sous-titre suit le nom, en plus pâle, et se coupe le premier (D-646). Deux lignes seulement sur demande (`lines="two"`, `rowDescriptionPlacement="below"`).
- `list` : lignes, ou vignettes pour des éléments qu'on reconnaît à leur image (`layout="grid"`, D-414). On sélectionne au clic ou aux flèches, on ouvre au double-clic ou avec Entrée. L'ouverture ajoute une vue fermable.
- File de tri : l'élément traité quitte la liste, la sélection passe au suivant (`advanceOnRemove`, D-415).
- Fichiers déposés : sur toute la page, jamais dans un bloc de dépôt (D-416).
- `footer` : compteur et « Afficher plus » ; pagination en option (D-175).
- `empty` : icône, titre, phrase d'explication et action principale (D-176).
- Les cellules suivent le type de leur colonne (D-170 à D-172).

### DetailPage (D-210 à D-216)
- `header` : lien de retour vers la vue principale, titre, statut, méta, actions (zone `header`). Il reste fixe ; seul le contenu défile.
- `content` : sections titrées, sans phrase sous le titre (D-810), séparées par des traits. Colonne de lecture de 760 px par défaut.
- Les propriétés vont dans le panneau de détail. Le total, la répartition et l'échéance y sont dessinés (D-811).
- États : chargement, erreur et introuvable sont rendus par le gabarit ; le lien de retour reste visible.

### Page composée (D-217, D-218, D-403, D-404)
- Seulement quand aucun gabarit ne convient : tableau de bord, éditeur, graphique.
- `toolbar` : une ligne fixe ; contenu libre à gauche, actions (zone `toolbar`) à droite.
- `content` : blocs (`PageSection` ou composants du socle) espacés de 30 px, empilés ou côte à côte dans `PageGrid` (2 à 4 colonnes égales, 240 px au moins chacune) ; seule zone qui défile.
- Objet principal et colonne latérale (D-595) : `PageGrid columns="main-side"`. L'objet que l'utilisateur regarde le plus (un aperçu, un document, un schéma) prend la colonne fluide ; son assistant ou ses outils, une colonne latérale de 360 à 420 px, à droite. Dans une `Page fill`, les deux remplissent la hauteur, séparées par un trait. Sous 840 px, la colonne latérale passe dessous.
- `footer` : pied fixe, contenu libre (total, sélection).
- Un bloc qui se comprend seul n'a pas de titre. Un fait court va sur la ligne du titre (`meta`), une explication dans le « ? » (`hint`) (D-810).
- Pas d'en-tête : le nom de la page est dans la barre du haut. Aucun HTML stylé côté app.
- Toute la largeur : `width="text"` (760 px) reste pour un texte à lire, jamais pour un tableau de bord.
- Fichiers déposés : sur toute la page, jamais dans un bloc de dépôt ; le survol vu par le système (Tauri) passe par `isDraggingFiles` (D-418).

## Vue d'ensemble d'abord (D-404)
Une page se comprend d'un coup d'œil. Avant de poser des blocs, on répartit ce qui a déjà sa zone :
- les vues de la page (« À faire », « Questions », « Documents ») : les onglets de la barre du haut (D-021), jamais des blocs l'un sous l'autre ;
- les actions de la page (importer, ajouter, exporter, actualiser) : la barre du haut ou l'en-tête du gabarit (D-111), jamais un bloc qui ne porte qu'une action ;
- l'élément sélectionné : le panneau de droite, usage `detail` (D-018, D-648), jamais une seconde zone de la page ;
- un assistant, des outils, un aperçu ou une activité de l'objet affiché : le panneau de droite avec cet usage, ou une zone d'un `Workspace` (D-598) ;
- un élément à lire ou traiter en entier : une vue fermable (D-021).

Ce qui reste va dans le gabarit. Une collection est une `ListPage` qui prend toute la page. Une page composée tient ses informations clés sur un écran : des blocs courts côte à côte (`PageGrid`) plutôt qu'une longue pile. Une colonne étroite centrée ne sert qu'à lire (DetailPage, texte) ou à converser (ChatPage). Une colonne étroite **à côté** de l'objet principal est permise pour son assistant secondaire (une conversation, des outils de l'objet) : `PageGrid columns="main-side"`, recette « Atelier » (D-595, D-597). Un objet et l'assistant qui le crée sont un seul usage : une seule page, l'objet domine. Des exemples (questions types, premiers pas) vont dans l'état vide de la zone, et disparaissent avec lui.

### ChatPage (D-382)
- Page de chat avec un agent : barre d'outils de `Page` (titre de la conversation, actions), puis le relevé (`ChatTranscript`), seule zone qui défile.
- Plusieurs agents dans une conversation : tout se dit dans le relevé, sur des lignes d'activité de 28 px, repliées, à la place où cela arrive : le travail confié (`AgentActivity kind="delegate"`), les messages entre agents (`AgentMessage`), un échange direct entre deux agents (`ActivityGroup exchange`), les comptes rendus (`AgentReport`, `AgentReportBatch` s'ils arrivent ensemble). Seule une décision qui attend l'utilisateur reste dépliée, avec son champ « Répondre ». Proposer de lancer un agent passe par `ChoicePrompt` dans le pied, la mission dans `details` (D-444 à D-448).
- Le travail de l'agent tient sur une ligne, à sa place dans le relevé (`ActivityGroup`). Ce qu'une action a donné s'ouvre dessous, dans la conversation, jamais dans un panneau ni un onglet (D-741, D-743).
- Pied aligné sur la colonne de 720 px du relevé, dans cet ordre : alertes liées à la saisie ; puis, d'un seul tenant, le plan de l'agent (une ligne ; tout le plan au survol, par-dessus le relevé), les messages en attente, sa question (40 % de la hauteur au plus, 360 px au plus) et la saisie ; les options juste dessous, à gauche où l'agent travaille, à droite comment (D-742, D-744, D-746). La question est au plus près de la saisie : elle attend une réponse.
- Les messages de l'utilisateur ont leurs repères dans la marge de gauche ; « Revenir en bas » est dans la marge de droite (D-747, D-748).
- Ligne de contexte (origine, date, modèle en info-bulle) : en tête du relevé, option `context` de `ChatTranscript`, jamais dans la barre d'outils.
- Dépôt de fichiers : toute la page sous la barre ; le survol vu par le système (Tauri) passe par `isDraggingFiles`.

### FormPage (D-022)
- `header` : titre et phrase d'intention.
- `sections` : sections titrées. Sur bureau, le titre et l'aide sont à gauche ; ailleurs, ils passent au-dessus. Chaque champ a son libellé au-dessus et son aide ou son erreur en dessous.
- `footer` : barre d'actions collée en bas, avec l'état d'enregistrement, « Annuler » et l'action principale.
- Les champs se décrivent par des données (`FormField`) ; le gabarit les dessine, l'un sous l'autre (D-190, D-191). Sections sur deux colonnes à partir de 800 px de conteneur (D-193). « Annuler » après une saisie est confirmé (D-195).
- Saisie courte (six champs au plus) : `useOpenForm`, en modale, avec le même modèle de champ (D-197, D-198).

### SettingsPage (D-015, D-825)
- `nav` : retour et recherche, groupes, rubriques (icône, nom, ce qui attend l'utilisateur), lien externe en pied. La recherche trouve chaque réglage et l'entoure (D-826).
- Barre du haut : le nom de la rubrique, écrit là seulement, ses onglets, puis au bout ses boutons et son interrupteur.
- `content` : sections sans cadre. Un interrupteur est à gauche de son nom ; un champ est sous le sien ; une liste a ses valeurs et ses actions au bout, avec un trait entre deux lignes (D-827). Aucun contrôle seul au bord droit. Les changements s'appliquent immédiatement (D-007).
- Un élément qui a ses propres réglages (un module) ouvre sa page dans la rubrique (`page`), avec une flèche de retour ; pas de panneau à droite.
- L'app décrit ses réglages par des données ; le gabarit choisit le contrôle (D-200). Un texte s'applique à Entrée ou en quittant le champ (D-204).
- Une liste gérée dans les réglages (environnements, clés) : lignes `item`, actions de ligne par `Action` (D-206).
- Conteneur : `Modal` `window`, ou une fenêtre à part ; sous 640 px de large, liste puis rubrique (D-208).

### LoginPage (D-339)
- Seule dans la fenêtre, avant AppShell : panneau centré de 464 px au plus sur `--surface-side`.
- `header` : logo de l'app, titre, sous-titre. Puis les fournisseurs d'identité et « ou », s'il y en a.
- Champs : identifiant, mot de passe ; libellés visibles. Puis « Se souvenir de moi » et « Mot de passe oublié ? », puis « Se connecter » en pleine largeur.
- Un échec de connexion est un seul message en haut du panneau, jamais sous un champ.

## Recettes de pages (D-405)
Avant d'écrire une page, partir de la recette la plus proche (`ai/recipes/`) : ses zones, ses composants, ses états et sa capture de référence, en clair et en sombre. Pour chaque zone, la recette dit sa responsabilité, quand la prendre et pourquoi (D-417).

| La page… | Recette |
|---|---|
| cherche des réponses dans des documents, avec leurs sources | Base de connaissances (D-406) |
| donne une vue d'ensemble chiffrée sur un écran | Tableau de bord (D-407) |
| traite des éléments un par un jusqu'à vider la file | File de tri (D-408) |
| montre une collection et la fiche de l'élément choisi | Liste et fiche (D-409) |
| montre des éléments qu'on reconnaît à leur image | Catalogue (D-410) |
| surveille des éléments qui tournent seuls (tâches, jobs, déploiements) : état, dernière exécution, actions | Tableau de suivi (D-431) |
| crée un assistant ou un objet à partir d'une phrase | Création par la conversation (D-814) |

Une page qui ne ressemble à aucune recette suit les gabarits et la règle « Vue d'ensemble d'abord ».

## Attente et relecture : UI d'abord (D-426, D-427)
- Premier chargement : la structure s'affiche tout de suite (barre d'outils, titres des blocs, libellés des cartes, en-tête). Seul ce qui attend montre son attente, à sa place : `PageSection state="loading"`, `Card` `isLoading`, squelettes de `Table`, `List`, `ListPage`, `Drawer`.
- L'état `loading` d'une page entière (`Page`, `DetailPage`) est réservé au cas où rien ne peut se dessiner avant la lecture : l'élément ouvert lui-même est inconnu.
- Relecture : ce qui est affiché reste. Une barre de 2 px défile en haut de la zone qui relit (`isRefreshing` de `Page`, `DetailPage`, `PageSection`, `Card`, `isLoading` de `Table`, `List`, `Drawer` avec des données) ; jamais de squelettes ni de page vide.
- Graphiques : `Chart` et `Sparkline` (D-428) ; un autre type de graphique est hors design.

## Quel contrôle pour quelle valeur (D-137, D-454)
| La valeur… | Contrôle |
|---|---|
| oui / non, appliqué tout de suite | interrupteur (`Toggle`, ligne `switch`) ; dans un formulaire qu'on envoie : case (D-137) |
| un choix parmi quelques-uns, dont la différence se dessine (jusqu'où va un agent, un thème) | tuiles dessinées (`ChoiceTiles`, ligne `choice` en `tiles` ou `pictures`, D-829) |
| un choix parmi 2 à 5 avec une phrase chacun, sans dessin possible | choix radio (`RadioButtonGroup`, ligne `choice`) |
| un choix parmi 2 à 7 mots courts | `SegmentedControl`, ligne `choice` en `segments` (D-827, D-829) |
| un choix parmi plus de 5, ou des valeurs courtes connues (langue, fuseau) | `Select` (ligne `select`) ; plus de 15 : `ComboBox` |
| une échelle de niveaux nommés (Faible, Moyen, Élevé) | `LevelScale` (ligne `level`, ou `scale` d'une ligne `selects`, D-831) ; jamais un curseur |
| l'endroit où un travail se fait (ici, en ligne), puis avec quoi | ligne `place` de `SettingsPage` (D-833) |
| une clé qui manque | `KeyForm`, sous la ligne qui en a besoin (D-832) ; pas une autre page |
| une valeur qu'un autre a choisie | la valeur et un cadenas, avec qui l'a choisie (`lockedReason`, D-834) ; pas un contrôle grisé |
| une valeur continue, approximative (volume, seuil, opacité, taille du texte) | `Slider`, ligne `slider` (D-835) |
| un silence avant d'agir, en secondes ; plusieurs à comparer | `PauseScale` (D-837) |
| un raccourci clavier | ligne `shortcut` de `SettingsPage` (D-463), avec le clavier dessiné au-dessus (ligne `keyboard`, D-838) |
| plusieurs choix à la fois, courts | `CheckTiles`, ligne `checks` (D-845) |
| une durée de conservation | `RetentionBars` (D-843) ; `SegmentedControl` si rien ne se dessine |
| un jour où revenir | `HistoryBars` (D-844) |
| des travaux qui partent seuls | `JobList` (D-842) |
| un compte, une clé, un skill | ligne `item` : `detail`, `usedBy`, `status`, `toggle` ; réparée dessous par `error` et `below` (D-846) |
| un programme de l'ordinateur | `ProgramList` ; `ProgramCards` s'il a ses propres réglages (D-847) |
| une commande à taper | `CopyCommand` (D-847) |
| des dossiers à ouvrir | `FolderCards` (D-848) |
| des modules, des agents | `TileGrid` (D-849) |
| ce qu'un élément peut toucher | `AccessList` ; `AccessChips` sur sa page (D-850) |
| une voix | `VoicePreview` pour l'écouter, puis des tuiles (`ChoiceTiles`, D-836) |
| une valeur exacte (quantité, montant, durée) | `NumberField` |

- Un contrôle par idée. Une valeur faite de plusieurs parties (modèle et effort, date et heure) est un seul contrôle, le même partout où elle se règle (ligne `selects` dans les réglages, D-452).
- Une ligne montre un seul état (`Badge`), le plus grave : `danger`, `warning`, `pending`, `info`, `success`, `neutral`. Le détail va dans la description ou dans la fiche ; une version va dans `code`.
- Une section qui attend garde sa place : voir « Attente et relecture » (D-426, D-453).

## Hors de la fenêtre de l'app (D-683 à D-687, D-690, D-707)

Une app qui parle à l'utilisateur sans sa grande fenêtre (assistant, dictée, agent) utilise deux fenêtres à part, transparentes, sans bordure, toujours au premier plan.

| Besoin | Où | Composant |
|---|---|---|
| Écouter, réfléchir, confirmer, demander une action | Pastille en bas au centre de l'écran actif | `FloatingPill` |
| Poser une question avec des éléments ou des choix | La même place ; la carte grandit vers le haut | `FloatingCard` |
| Montrer un contenu avant d'agir | Calque plein écran, feuille centrée, pastille en bas | `PreviewOverlay` |
| Montrer un ou plusieurs contenus à lire, sans bouton | Calque plein écran, une feuille par contenu ; la pastille de l'app reste par-dessus (D-718) | `PreviewOverlay` avec `sheets` |
| Suivre une réunion en grand | Une feuille `fill` : titre et ruban fixes, les phrases défilent ; après, le compte rendu à gauche, les phrases à droite (D-860) | `PreviewOverlay` avec `sheets` et `MeetingTranscript variant="sheet"` |
| Montrer une suite à parcourir (photos, diapositives, plus de contenus que l'écran n'en tient côte à côte) | Un élément en grand, la bande des numéros, « 4 / 10 » (D-720) | `PreviewOverlay` avec `sheets` et `arrangement="present"` |
| Montrer un travail en arrière-plan | Deux étages de 400 px : un avatar par agent en haut, l'activité de l'assistant en bas ; elle monte en haut quand on parle à l'assistant (D-707). Un clic sur un avatar montre ses tâches (D-709) | `FloatingAgents`, `FloatingPill`, `FloatingTasks` |

Une app qui a une icône près de l'heure utilise `Companion` à la place de la pastille du bas de l'écran (D-728) : une seule fenêtre, autour de l'icône.

| Besoin | Où | Composant |
|---|---|---|
| Écouter, écrire, dire une phrase | Dans la barre du système, à gauche de l'icône ; sans place, à côté de la barre | `Companion` : `listening`, `typing`, `saying` |
| Demander un accord ou un choix, montrer une réponse longue | Bulle près de l'icône, réponses hors du cadre (D-730) | `Companion` : `asking` |
| Montrer que c'est parti | Un des six gestes, sur l'objet de la demande (D-731) | `Companion` : `gesture` |
| Montrer les agents | Sur une ligne, dans la barre ou juste à côté ; en arc autour de l'icône si l'utilisateur l'a choisi (D-898) | `Companion` : `agents` |
| Dire que le son s'enregistre | Un signe permanent près de l'icône : arrêter, durée, onde ; à côté de tout le reste (D-861) | `Companion` avec `recording` |
| Montrer un contenu en grand | Calque plein écran | `PreviewOverlay` |

- Une seule question à la fois ; les suivantes attendent, comptées par « +n » sur la pastille ou la carte.
- Le texte d'une carte n'est jamais coupé : l'app refuse un texte trop long et le fait reformuler ; le détail va dans le calque.
- Une question, la dictée ou une réponse prennent la place du bas ; l'activité monte dans la pastille du haut, puis redescend. Rien n'est masqué (D-707). La pastille d'activité ne prend pas le focus.
- Le flou derrière le calque vient de l'effet natif de la fenêtre, jamais d'un filtre CSS.
- Une action qui s'annule garde « Annuler » quelques secondes dans la pastille (`done`) ; une action irréversible attend un accord explicite (`ask`).

## Petites règles

- Sur un fond de sélection, le texte tertiaire passe en texte secondaire (contraste AA).
- Une barre d'avancement montre un travail en cours : jamais pleine après coup pour dire « fini » ; l'état le dit (`Badge`) (D-432).
- Une courbe (`Sparkline`) porte au moins sa valeur courante et son unité : dans `Card metric`, le chiffre de la carte ; ailleurs, `formatValue`. Une durée, une taille, un compte partent de zéro (`fromZero`). Sinon, pas de courbe (D-435).
- Arrêter une exécution : icône d'arrêt pleine (carré plein), libellé en info-bulle ; jamais un carré vide, qui se lit comme une case à cocher (D-437).
- Des données gardées après un échec de lecture disent leur âge : « Dernière mise à jour il y a 12 minutes » (`updatedAt` de `ListPage`, `Table`, `List`) (D-434).
- Une page composée courte (deux lignes de blocs au plus) ne laisse pas la moitié de l'écran vide : un bloc pleine largeur utile dessous (les derniers événements, les dernières exécutions), jamais des blocs étirés ou des graphiques grossis pour remplir (D-438).
- Une info-bulle se place du côté où il y a de la place ; elle n'est jamais coupée par un bord.
- Un chiffre et son graphique sont un seul bloc : `Chart figure`, pas une carte à côté (D-815).
- Une ombre est réservée à ce qui flotte ; le reste se sépare par des traits.
- Rayons (D-040) : `--radius-md` pour un contrôle (bouton, bouton-icône, onglet, élément de sidebar ou de menu, champ, info-bulle) ; `--radius-sm` pour un petit contrôle placé dans un autre (× d'un onglet, case à cocher) ; le rayon `--radius-lg` pour un conteneur (carte, menu flottant, modale). Depuis 8.0.0, les trois rayons valent 4, 6 et 8 px (D-800). Dans une conversation, les cadres du relevé et ceux posés au-dessus de la saisie (question, autorisation, plan, file d'attente) ont le rayon du champ de saisie (D-726). Aucun autre rayon ; ni un thème ni une app ne les change (D-654). Seule exception, hors de la fenêtre de l'app : les surfaces flottantes ont 20 px (`--radius-float`, D-685, D-709).
- Champs (D-130, D-133) : libellé au-dessus, aide ou erreur en dessous ; la largeur du champ annonce la longueur attendue (`xs` à `lg`), sinon toute la colonne.
