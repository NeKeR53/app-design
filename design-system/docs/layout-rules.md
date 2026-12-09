# Règles de mise en page — « où va une information »

Ces règles s'appliquent à toutes les apps. Si aucune règle ne couvre un cas, on pose la question avant d'inventer, puis on ajoute la règle ici.

## AppShell

| Zone | Ce qui y va | Ce qui n'y va pas |
|---|---|---|
| `topbar` | Bouton de repli de la sidebar, précédent/suivant, **nom de la page**, **onglets des vues de la page** (D-021), au centre, la recherche de la liste affichée quand le contenu est une seule liste ou un seul tableau (`AppShell` `search`, D-531), actions de la page (`ActionBar` `topbar` : icônes, « … », action principale à texte, D-220), Actualiser remis par le gabarit sous un `TopBarActionsProvider` (D-561, D-575 ; ses autres actions restent dans son bandeau), cloche du centre de notifications (D-157), bouton du panneau de détail (icône liste), commandes (Mod+K). En Tauri, la place des boutons de fenêtre (D-020). | Les filtres et les actions du contenu affiché (dans le bandeau `contentBar`, D-533), la recherche d'une page à plusieurs zones, les actions sur un élément précis. Aucun bandeau pleine largeur dessous (D-159). |
| `content-bar` (bandeau de la page, `AppShell` `contentBar` / `contentBarActions`) | **À gauche** (`contentBar`) : la recherche du contenu, puis les filtres et les sélecteurs qui choisissent ce qui est montré (portée, environnement, période, regroupement). **À droite** (`contentBarActions`) : les actions sur le contenu affiché (ajouter, tout replier ou déplier, exporter, corriger), en `IconButton` ou `ActionBar zone="toolbar"` (D-533, D-553). La même règle que la barre d'outils de `Page` (D-217). | Les actions de l'app ou de l'objet de la page (barre du haut), une action entre deux filtres, un filtre à droite. |
| `sidebar` → navigation | Les pages principales : une icône, puis un libellé. Une action facultative peut apparaître au survol (D-002). | Les vues d'une page : elles sont dans les onglets (D-021). |
| `sidebar` → sections | Des sections repliables, qui contiennent soit des éléments de navigation, soit des éléments sur deux lignes avec enfants (D-002). | Des réglages, ou du contenu de travail. |
| `sidebar` → `footer` | Trois pages fixes au plus (assistant, aide, corbeille), toujours visibles (D-230). | Des sections, du contenu qui s'allonge. |
| `sidebar` → `workspace` | L'espace de travail ouvert et le menu pour en changer (D-231). | Le compte de la personne. |
| `sidebar` → `account` | L'avatar, le nom et le plan ; le bouton Réglages (roue dentée). Tout en bas, sous les entrées fixes et l'espace de travail (D-232). | Toute autre action. |
| `main` | Le gabarit de la page (ListPage, DetailPage, FormPage…). | La navigation globale. |
| `detail` | Les propriétés de l'élément courant, modifiables sur place ; l'aide contextuelle ; les pièces jointes. Ce panneau est facultatif (D-018). | Le contenu principal, et les actions destructrices sans confirmation. |
| `tabbar` (mobile) | Quatre entrées principales au plus, puis « Plus » (D-003). | Les vues d'une page. |

## Comportements globaux

- **Sidebar** : dépliée à l'ouverture, état mémorisé (D-016). Une fois repliée, elle revient en overlay au survol du bouton ; un clic la redéplie (D-017).
- **Panneau de détail** : colonne sur bureau, état mémorisé ; overlay à droite sur tablette ; plein écran sur mobile (D-018). La page choisit sa largeur de départ : `default` pour des sections, `form` pour un formulaire (D-240). Agrandir, facultatif, l'ouvre en grand : 960 px au plus, le contenu garde 360 px (D-241).
- **Onglets de vues** : chaque page déclare ses vues, et retient la dernière vue ouverte. Ouvrir un élément ajoute une vue fermable (D-021).
- **Mobile** : barre d'onglets en bas. « Plus » ouvre une feuille sans les entrées déjà présentes dans les onglets (D-003, D-019).
- **Réglages** : modale sur bureau et tablette, plein écran sur mobile (D-015).
- **Points de rupture** : 640 et 1024 px (D-013).
- **Messages** (D-159) : le résultat d'une action va dans un toast (D-154), avec « Annuler » si l'action se défait (D-007) ; un événement passé va dans le centre de notifications (D-156) ; un état durable de la page ou de l'app (hors ligne, lecture seule) se dit dans le contenu, par un encart local (D-085, D-253) ; rien après le titre de la barre du haut, sauf les vues ; un message local reste un encart dans la zone concernée (D-085). Jamais de bandeau pleine largeur.
- **Échap** ferme ce qui flotte (overlay, feuille, détail en overlay, modale, menu).
- **Fenêtre secondaire** : `Modal`, au-dessus de l'AppShell. Pied calé à droite : « Annuler », puis l'action (D-124). Sur mobile, `sm` et `md` centrées, `lg` et `xl` en plein écran (D-121).
- **Confirmation** : seulement avant une action irréversible (D-007), par `useConfirm` : titre en question, phrase de conséquence, bouton au verbe de l'action (D-126 à D-128).

## Actions (D-111)

Une app décrit ses actions par des données (`Action`) et les passe à `ActionBar` avec la zone. La forme suit la zone, jamais la page.

| Zone | Où | Action principale | Icônes visibles | Reste |
|---|---|---|---|---|
| `topbar` | `actions` d'AppShell | Première icône (D-112) ; sans icône, bouton à texte (D-220) | 3, puis selon la place (D-221) | « … » |
| `header` | En-tête de ListPage, DetailPage | Bouton à texte, à droite | 3 | « … » |
| `toolbar` | Barre d'outils (sélection) | Bouton à texte, à droite | 3 | « … » |
| `section` | Titre de section | Bouton secondaire `sm` (D-113) | 2 | « … » |
| `row` | Ligne de Table, List | Sans effet | 1 (D-114) | « … » |
| `empty` | État vide | Bouton à texte, seul | 0 | rien |

- Ordre : icônes, « … », action principale à droite.
- Action `danger` : dans « … », en dernier, après un trait, confirmée (D-115).
- Sous 640 px : les icônes de `topbar`, `header` et `toolbar` passent dans « … » (D-117).
- Barre du haut : quand la place manque, les icônes passent dans « … » depuis la dernière, puis le bouton à texte ; ensuite seulement les vues défilent (D-221).
- Un seul bouton plein par écran : une action principale à texte dans la barre du haut exclut celle de l'en-tête du gabarit (D-220).

## Gabarits

### ListPage
- `header` : titre et description courte.
- `actions` : une action principale au plus, les autres en secondaire.
- `toolbar` : recherche et filtres (D-174). Lignes cochées : barre de sélection à la place (D-178).
- `list` : lignes, ou vignettes pour des éléments qu'on reconnaît à leur image (`layout="grid"`, D-414). On sélectionne au clic ou aux flèches, on ouvre au double-clic ou avec Entrée. L'ouverture ajoute une vue fermable.
- File de tri : l'élément traité quitte la liste, la sélection passe au suivant (`advanceOnRemove`, D-415).
- Fichiers déposés : sur toute la page, jamais dans un bloc de dépôt (D-416).
- `footer` : compteur et « Afficher plus » ; pagination en option (D-175).
- `empty` : icône, titre, phrase d'explication et action principale (D-176).
- Les cellules suivent le type de leur colonne (D-170 à D-172).

### DetailPage (D-210 à D-216)
- `header` : lien de retour vers la vue principale, titre, statut, méta, actions (zone `header`). Il reste fixe ; seul le contenu défile.
- `content` : sections titrées, séparées par des traits. Colonne de lecture de 760 px par défaut.
- Les propriétés vont dans le panneau de détail.
- États : chargement, erreur et introuvable sont rendus par le gabarit ; le lien de retour reste visible.

### Page composée (D-217, D-218, D-403, D-404)
- Seulement quand aucun gabarit ne convient : tableau de bord, éditeur, graphique.
- `toolbar` : une ligne fixe ; contenu libre à gauche, actions (zone `toolbar`) à droite.
- `content` : blocs (`PageSection` ou composants du socle) espacés de 24 px, empilés ou côte à côte dans `PageGrid` (2 à 4 colonnes égales, 240 px au moins chacune) ; seule zone qui défile.
- Objet principal et colonne latérale (D-595) : `PageGrid columns="main-side"`. L'objet que l'utilisateur regarde le plus (un aperçu, un document, un schéma) prend la colonne fluide ; son assistant ou ses outils, une colonne latérale de 360 à 420 px, à droite. Dans une `Page fill`, les deux remplissent la hauteur, séparées par un trait. Sous 840 px, la colonne latérale passe dessous.
- `footer` : pied fixe, contenu libre (total, sélection).
- Pas d'en-tête : le nom de la page est dans la barre du haut. Aucun HTML stylé côté app.
- Toute la largeur : `width="text"` (760 px) reste pour un texte à lire, jamais pour un tableau de bord.
- Fichiers déposés : sur toute la page, jamais dans un bloc de dépôt ; le survol vu par le système (Tauri) passe par `isDraggingFiles` (D-418).

## Vue d'ensemble d'abord (D-404)
Une page se comprend d'un coup d'œil. Avant de poser des blocs, on répartit ce qui a déjà sa zone :
- les vues de la page (« À faire », « Questions », « Documents ») : les onglets de la barre du haut (D-021), jamais des blocs l'un sous l'autre ;
- les actions de la page (importer, ajouter, exporter, actualiser) : la barre du haut ou l'en-tête du gabarit (D-111), jamais un bloc qui ne porte qu'une action ;
- l'élément sélectionné : le panneau de détail (D-018), jamais une seconde zone de la page ;
- un élément à lire ou traiter en entier : une vue fermable (D-021).

Ce qui reste va dans le gabarit. Une collection est une `ListPage` qui prend toute la page. Une page composée tient ses informations clés sur un écran : des blocs courts côte à côte (`PageGrid`) plutôt qu'une longue pile. Une colonne étroite centrée ne sert qu'à lire (DetailPage, texte) ou à converser (ChatPage). Une colonne étroite **à côté** de l'objet principal est permise pour son assistant secondaire (une conversation, des outils de l'objet) : `PageGrid columns="main-side"`, recette « Atelier » (D-595, D-597). Un objet et l'assistant qui le crée sont un seul usage : une seule page, l'objet domine. Des exemples (questions types, premiers pas) vont dans l'état vide de la zone, et disparaissent avec lui.

### ChatPage (D-382)
- Page de chat avec un agent : barre d'outils de `Page` (titre de la conversation, actions), puis le relevé (`ChatTranscript`), seule zone qui défile.
- Plusieurs agents dans une conversation : tout se dit dans le relevé, sur des lignes d'activité de 28 px, repliées, à la place où cela arrive : le travail confié (`AgentActivity kind="delegate"`), les messages entre agents (`AgentMessage`), un échange direct entre deux agents (`ActivityGroup exchange`), les comptes rendus (`AgentReport`, `AgentReportBatch` s'ils arrivent ensemble). Seule une décision qui attend l'utilisateur reste dépliée, avec son champ « Répondre ». Proposer de lancer un agent passe par `ChoicePrompt` dans le pied, la mission dans `details` (D-444 à D-448).
- Pied aligné sur la colonne de 760 px du relevé, dans cet ordre : alertes liées à la saisie, plan de l'agent (`PlanTracker`, une ligne ; tout le plan au survol, par-dessus le relevé, D-601), question de l'agent (bornée à 40 % de la hauteur de la page de chat, 360 px au plus ; elle défile), saisie, options juste dessous. La question est au plus près de la saisie : elle attend une réponse, le plan ne fait qu'informer.
- Ligne de contexte (origine, date, modèle en info-bulle) : en tête du relevé, option `context` de `ChatTranscript`, jamais dans la barre d'outils.
- Dépôt de fichiers : toute la page sous la barre ; le survol vu par le système (Tauri) passe par `isDraggingFiles`.

### FormPage (D-022)
- `header` : titre et phrase d'intention.
- `sections` : sections titrées. Sur bureau, le titre et l'aide sont à gauche ; ailleurs, ils passent au-dessus. Chaque champ a son libellé au-dessus et son aide ou son erreur en dessous.
- `footer` : barre d'actions collée en bas, avec l'état d'enregistrement, « Annuler » et l'action principale.
- Les champs se décrivent par des données (`FormField`) ; le gabarit les dessine, l'un sous l'autre (D-190, D-191). Sections sur deux colonnes à partir de 800 px de conteneur (D-193). « Annuler » après une saisie est confirmé (D-195).
- Saisie courte (six champs au plus) : `useOpenForm`, en modale, avec le même modèle de champ (D-197, D-198).

### SettingsPage (D-015)
- `nav` : recherche, groupes séparés par un trait, éléments de navigation (icône et libellé), lien externe en pied.
- `content` : titre de section, puis lignes de réglage pleine largeur. Le libellé et la description sont à gauche, le contrôle calé à droite. Les changements s'appliquent immédiatement (D-007).
- L'app décrit ses réglages par des données ; le gabarit choisit le contrôle (D-200). Un texte s'applique à Entrée ou en quittant le champ (D-204).
- Une liste gérée dans les réglages (environnements, clés) : lignes `item`, actions de ligne par `Action` (D-206).
- Conteneur : `Modal` `xl` sans pied, ou zone `main` ; sous 640 px de large, liste puis rubrique (D-208).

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
| un choix parmi 2 à 5, qu'on compare, ou avec une phrase chacun | choix radio (`RadioButtonGroup`, ligne `choice`) |
| un choix parmi 2 à 4 options courtes qui change une vue ou un mode | `SegmentedControl` (jamais dans `SettingsPage`) |
| un choix parmi plus de 5, ou des valeurs courtes connues (langue, fuseau) | `Select` (ligne `select`) ; plus de 15 : `ComboBox` |
| une échelle de niveaux nommés (Faible, Moyen, Élevé) | comme un choix ci-dessus ; jamais un curseur |
| une valeur continue, approximative (volume, seuil, opacité) | `Slider` |
| un raccourci clavier | ligne `shortcut` de `SettingsPage` (D-463) |
| une valeur exacte (quantité, montant, durée) | `NumberField` |

- Un contrôle par idée. Une valeur faite de plusieurs parties (modèle et effort, date et heure) est un seul contrôle, le même partout où elle se règle (ligne `selects` dans les réglages, D-452).
- Une ligne montre un seul état (`Badge`), le plus grave : `danger`, `warning`, `pending`, `info`, `success`, `neutral`. Le détail va dans la description ou dans la fiche ; une version va dans `code`.
- Une section qui attend garde sa place : voir « Attente et relecture » (D-426, D-453).

## Petites règles

- Sur un fond de sélection, le texte tertiaire passe en texte secondaire (contraste AA).
- Une barre d'avancement montre un travail en cours : jamais pleine après coup pour dire « fini » ; l'état le dit (`Badge`) (D-432).
- Une courbe (`Sparkline`) porte au moins sa valeur courante et son unité : dans `Card metric`, le chiffre de la carte ; ailleurs, `formatValue`. Une durée, une taille, un compte partent de zéro (`fromZero`). Sinon, pas de courbe (D-435).
- Arrêter une exécution : icône d'arrêt pleine (carré plein), libellé en info-bulle ; jamais un carré vide, qui se lit comme une case à cocher (D-437).
- Des données gardées après un échec de lecture disent leur âge : « Dernière mise à jour il y a 12 minutes » (`updatedAt` de `ListPage`, `Table`, `List`) (D-434).
- Une page composée courte (deux lignes de blocs au plus) ne laisse pas la moitié de l'écran vide : un bloc pleine largeur utile dessous (les derniers événements, les dernières exécutions), jamais des blocs étirés ou des graphiques grossis pour remplir (D-438).
- Une info-bulle se place du côté où il y a de la place ; elle n'est jamais coupée par un bord.
- Une ombre est réservée à ce qui flotte ; le reste se sépare par des traits.
- Rayons (D-040) : 8 px pour un contrôle (bouton, bouton-icône, onglet, élément de sidebar ou de menu, champ, info-bulle) ; 4 px pour un petit contrôle placé dans un autre (× d'un onglet, case à cocher) ; 12 px pour un conteneur (carte, menu flottant, modale). Aucun autre rayon.
- Champs (D-130, D-133) : libellé au-dessus, aide ou erreur en dessous ; la largeur du champ annonce la longueur attendue (`xs` à `lg`), sinon toute la colonne.
