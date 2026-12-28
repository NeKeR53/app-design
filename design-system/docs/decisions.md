# Journal des décisions

## D-001 — Ton visuel : sobre fidèle
- Date : 2026-11-21
- Portée : global
- Décision : direction A, « sobre fidèle » : neutres légèrement chauds, rayons moyens (~10 px), respiration confortable. Monochrome, la couleur d'accent ne porte que du sens.
- Raison : c'est la direction décrite par l'utilisateur à partir de l'app desktop Claude, et elle tient dans les deux densités.
- Options écartées : B « compact technique » (gris froids, rayons 6 px) ; C « doux aéré » (fonds crème, rayons 14 px).
- Validation : docs/validation/02-principes.html

## D-002 — Sections de sidebar : deux types d'éléments
- Date : 2026-11-21
- Portée : Sidebar
- Décision : une section repliable de la sidebar peut contenir soit des éléments de navigation (icône + libellé, avec action facultative au survol), soit des éléments sur deux lignes avec enfants.
- Raison : l'utilisateur veut des sections qui ne servent pas seulement à des listes de type conversation.
- Options écartées : sections réservées aux éléments sur deux lignes.
- Validation : docs/validation/02-principes.html

## D-003 — Navigation mobile : barre d'onglets en bas avec « Plus »
- Date : 2026-11-21
- Portée : AppShell
- Décision : en largeur mobile, la sidebar est remplacée par une barre d'onglets en bas d'écran (variante M1). Un dernier onglet « Plus » ouvre le menu complet dans une feuille montant du bas : navigation, sections, profil et réglages. La variante M2 (action centrale) reste une option facultative du composant. Sur tablette et bureau, la sidebar est conservée.
- Raison : une sidebar cachée est difficile à utiliser au doigt ; M1 garde tout accessible en deux touches avec une seule structure pour toutes les apps.
- Options écartées : sidebar en overlay sur mobile ; M2 comme comportement par défaut.
- Validation : docs/validation/02-principes.html

## D-004 — Deux densités : web confortable, desktop compact
- Date : 2026-11-21
- Portée : tokens
- Décision : deux densités portées par les tokens. « Web » (confortable) est la densité par défaut des apps web, « desktop » (compacte) celle des apps Tauri. Les composants sont identiques, seuls les espacements, les hauteurs de ligne et les tailles de texte changent.
- Raison : la densité web convient au tactile sur tablette et mobile, la densité compacte à la saisie intensive sur desktop.
- Options écartées : une seule densité partout.
- Validation : docs/validation/02-principes.html

## D-005 — Mode clair / sombre : suivre le système
- Date : 2026-11-21
- Portée : global
- Décision : clair et sombre sont tous deux pris en charge. Par défaut, l'app suit le réglage du système. Un choix manuel « Système / Clair / Sombre » est proposé dans les réglages, et il est mémorisé.
- Raison : c'est le comportement attendu sur toutes les plateformes, sans effort pour l'utilisateur.
- Options écartées : clair par défaut ; un seul mode.
- Validation : docs/validation/02-principes.html

## D-006 — Clavier : raccourcis multiplateformes et palette de commandes
- Date : 2026-11-21
- Portée : global
- Décision : la souris suffit partout, et tout est aussi faisable au clavier.
  - La navigation se fait entièrement au clavier : Tab, flèches, Entrée, Échap.
  - Les raccourcis sont déclarés une fois avec le modificateur « Mod », qui vaut ⌘ sur macOS et Ctrl sur Windows.
  - Leur affichage suit le système : « ⌘K », « ⌥ », « ⇧ » sur macOS ; « Ctrl+K », « Alt », « Maj » sur Windows.
  - Sur le web, aucun raccourci ne prend la place d'un raccourci du navigateur ou du système (Ctrl+N, Ctrl+T, Ctrl+W…).
  - Une palette de commandes commune s'ouvre avec Mod+K.
- Raison : ce sont des apps de travail à saisie intensive, utilisées sur macOS et Windows, sur le web comme en desktop.
- Options écartées : pas de palette ; raccourcis écrits en dur pour un seul système.
- Validation : docs/validation/02-principes.html

## D-007 — Réduction des clics : quatre règles
- Date : 2026-11-21
- Portée : global
- Décision :
  1. Les actions fréquentes d'un élément apparaissent au survol. Sur tactile, elles restent accessibles par un appui long ou par le menu « … ».
  2. Un réglage s'applique dès qu'on le change, sans bouton « Enregistrer ». La validation explicite est réservée aux formulaires longs et aux actions risquées.
  3. Chaque option a une valeur par défaut raisonnable, et les derniers choix de l'utilisateur sont mémorisés (sidebar repliée, sections ouvertes, filtres).
  4. On ne demande confirmation que pour l'irréversible (supprimer, envoyer). Le reste agit immédiatement et peut être annulé depuis une notification.
- Raison : des apps de travail où chaque clic évité compte ; ces règles reprennent les comportements appréciés dans l'inspiration.
- Options écartées : enregistrement explicite partout ; confirmations systématiques.
- Validation : docs/validation/02-principes.html

## D-008 — Librairie headless : React Aria Components
- Date : 2026-11-21
- Portée : global
- Décision : les comportements et l'accessibilité des composants reposent sur React Aria Components (`react-aria-components`, licence Apache 2.0). Le design system en contrôle seul l'apparence.
- Raison : c'est la meilleure prise en charge du tactile (appui, appui long, survol contre toucher), des langues et de l'accessibilité AA pour les listes, arborescences et menus.
- Options écartées : Radix (licence MIT), plus simple et répandu, mais moins complet sur le tactile et les langues.
- Validation : aucune page (décision technique).

## D-009 — Méthode de style : Tailwind sur des tokens en variables CSS
- Date : 2026-11-21
- Portée : global
- Décision : les composants sont stylés avec Tailwind. Les tokens restent des variables CSS (rôles de surface, densités, accent, clair et sombre), exposées à Tailwind comme thème. Les états de React Aria (`data-hovered`, `data-pressed`, `data-focus-visible`…) se ciblent avec des variantes Tailwind.
- Raison : choix de l'utilisateur ; Tailwind est aussi utilisé pour assembler les écrans des apps, ce qui donne un seul langage de style.
- Options écartées : CSS Modules avec variables CSS (recommandés pour l'autonomie du package).
- Validation : aucune page (décision technique).

## D-010 — Distribution des styles : CSS compilé et thème Tailwind partagé
- Date : 2026-11-21
- Portée : global
- Décision : le package livre deux éléments.
  - `@moi/ui/styles.css` : la feuille déjà compilée de tous les composants, importée une fois par l'app.
  - `@moi/ui/theme.css` : le thème Tailwind des tokens, importé par les apps qui utilisent Tailwind pour assembler leurs écrans.
  Les apps ne scannent jamais le code du package.
- Raison : les composants s'affichent de la même façon dans toutes les apps, quelle que soit leur version ou configuration de Tailwind, et les apps partagent les mêmes noms de tokens.
- Options écartées : scan du package par la configuration Tailwind de chaque app.
- Validation : aucune page (décision technique).

## D-011 — Icônes : ReactNode, Lucide recommandée
- Date : 2026-11-21
- Portée : global
- Décision : les composants reçoivent leurs icônes en `ReactNode` et ne dépendent d'aucune librairie. Le design system fixe la taille (16 px, 20 px dans la barre d'onglets mobile), l'épaisseur du trait et la couleur au moyen des tokens. Lucide (`lucide-react`, licence ISC) est la librairie recommandée aux apps, sans être obligatoire.
- Raison : son style au trait fin correspond à l'inspiration, son catalogue est large, et l'épaisseur de son trait se règle.
- Options écartées : icônes intégrées au package ; Phosphor ou Tabler par défaut.
- Validation : aucune page (décision technique).

## D-012 — Jeu de tokens : neutre pur
- Date : 2026-11-21
- Portée : tokens
- Décision : jeu T2 « neutre pur » : des gris sans teinte pour toutes les surfaces et tous les textes ; du texte en 14 px (web) et 13 px (desktop) ; des rayons de 4, 8 et 12 px ; un accent bleu `#1d4ed8` en clair et `#5b8def` en sombre. Sur un fond de sélection, le texte tertiaire passe en secondaire, pour respecter le niveau AA.
- Raison : choix de l'utilisateur ; le rendu est plus « outil », et tous les contrastes passent le niveau AA dans les deux modes.
- Options écartées : T1 « chaud discret » (recommandé) ; T3 « chaud contrasté ».
- Note : ce choix nuance D-001, qui reste valable pour la sobriété, la structure et la respiration ; seuls les gris deviennent neutres au lieu de chauds.
- Assouplie par D-676 (2026-12-17) : en couleur `tinted`, les tuiles d'icône des Réglages sont pleines de leur teinte. Les surfaces et les textes restent neutres.
- Validation : docs/validation/04-tokens.html

## D-013 — Points de rupture
- Date : 2026-11-21
- Portée : tokens
- Décision : trois formats.
  - Mobile, jusqu'à 640 px : barre d'onglets en bas (D-003).
  - Tablette, de 641 à 1024 px : la sidebar reste, et le panneau de détail passe en overlay.
  - Bureau, au-delà de 1024 px : trois colonnes.
  Une fenêtre desktop Tauri rétrécie suit les mêmes règles.
- Raison : ces valeurs couvrent les téléphones en portrait, les tablettes en portrait et en paysage (768 et 1024 px) et les fenêtres d'ordinateur.
- Options écartées : aucune proposée.
- Validation : docs/validation/04-tokens.html

## D-014 — Mouvement
- Date : 2026-11-21
- Portée : tokens
- Décision : trois durées, toutes avec la courbe `cubic-bezier(.2, 0, 0, 1)`.
  - `dur-fast`, 120 ms : survol, interrupteur, pression.
  - `dur-base`, 180 ms : repli de section, menus.
  - `dur-slow`, 260 ms : sidebar en overlay, feuille mobile, modale.
  Avec `prefers-reduced-motion: reduce`, toutes les durées passent à 0.
- Raison : une interface vive pour des apps de travail ; le respect de la préférence système est attendu par le niveau AA.
- Options écartées : aucune proposée.
- Validation : docs/validation/04-tokens.html

## D-015 — Réglages : modale sur bureau et tablette, plein écran sur mobile
- Date : 2026-11-21
- Portée : SettingsPage
- Décision : sur bureau et tablette, les réglages s'ouvrent dans une grande modale posée sur l'app : titre, bouton de fermeture, navigation à gauche avec recherche et groupes, lignes de réglage pleine largeur. Sur mobile, ils s'ouvrent en plein écran, avec la navigation sous forme de liste puis le détail d'une section. Le gabarit `SettingsPage` est le même dans les deux cas ; seul son conteneur change.
- Raison : les réglages restent un espace à part sans faire perdre l'écran de travail, ce qui correspond à l'inspiration et au souhait de l'utilisateur.
- Options écartées : page dédiée dans le contenu principal.
- Validation : docs/validation/05-layout.html

## D-016 — Sidebar à l'ouverture : dépliée, état mémorisé
- Date : 2026-11-21
- Portée : AppShell
- Décision : sur bureau et tablette, la sidebar est dépliée par défaut. L'état choisi par l'utilisateur (dépliée ou repliée) est mémorisé pour chaque app et restauré au lancement suivant. Sur mobile, la barre d'onglets la remplace (D-003).
- Raison : la navigation est visible au premier lancement, et le choix de l'utilisateur est respecté ensuite (D-007, règle 3).
- Options écartées : repliée par défaut sur tablette.
- Validation : docs/validation/05-layout.html

## D-017 — Overlay de la sidebar repliée
> Remplacée par D-761 (2026-12-22) : repliée, la bande est une colonne d'icônes.

- Date : 2026-11-21
- Portée : AppShell
- Décision : quand la sidebar est repliée, elle s'affiche en overlay au survol du bouton de repli, sans déplacer le contenu. Elle se referme 250 ms après que la souris a quitté le bouton et la sidebar, ou avec Échap. Un clic sur le bouton, Mod+B ou Entrée au clavier la redéplie pour de bon ; ce nouvel état est mémorisé (D-016).
- Raison : c'est le comportement observé et apprécié dans l'inspiration ; le délai pardonne les mouvements imprécis, et le clavier garde un équivalent.
- Options écartées : overlay ouvert seulement au clic.
- Validation : docs/validation/05-layout.html

## D-018 — Panneau de détail selon la largeur
- Date : 2026-11-21
- Portée : AppShell
- Décision :
  - Bureau : colonne à droite, visible par défaut. Elle s'affiche ou se masque avec le bouton à icône liste ou Mod+., et ce choix est mémorisé.
  - Tablette : fermé par défaut. Il s'ouvre en overlay à droite, avec un titre et un bouton ×, et Échap le ferme.
  - Mobile : il s'ouvre en plein écran sous la barre supérieure, avec un bouton ×.
  Le panneau est facultatif : sans contenu de détail, ni la colonne ni le bouton ne s'affichent. Les éléments visuels du repli et du dépli (animation, poignée, largeur réglable) seront définis dans la spec de l'AppShell.
- Raison : le contenu garde sa place sur les écrans étroits, et le détail reste à un clic partout.
- Options écartées : colonne permanente quelle que soit la largeur.
- Validation : docs/validation/05-layout.html

## D-019 — Feuille « Plus » sans doublons
- Date : 2026-11-21
- Portée : AppShell
- Décision : sur mobile, la feuille « Plus » n'affiche pas les entrées de navigation déjà présentes dans la barre d'onglets. Elle contient le reste de la navigation, les sections, puis le profil et les réglages en pied. L'app déclare ses entrées une seule fois et indique celles qui vont dans les onglets ; le composant en déduit le contenu de la feuille.
- Raison : la feuille reste courte et ne montre que ce qu'on ne trouve pas ailleurs.
- Options écartées : feuille identique à la sidebar complète.
- Validation : docs/validation/05-layout.html

## D-020 — Tauri : barre de titre personnalisée
- Date : 2026-11-21
- Portée : AppShell
- Décision : dans les apps Tauri, la barre supérieure de l'AppShell sert aussi de barre de fenêtre.
  - Sur macOS, les trois boutons du système restent en haut à gauche ; l'AppShell leur réserve leur place avant le bouton de repli.
  - Sur Windows, réduire, agrandir et fermer sont dessinés en haut à droite, après les actions de la page, aux dimensions de Windows ; le survol de « fermer » passe au rouge.
  - Toute zone vide de la barre déplace la fenêtre, et un double-clic l'agrandit ; les boutons restent cliquables. Mise en œuvre corrigée par D-458.
  Sur le web, aucune place n'est réservée.
- Raison : une seule bande en haut, comme dans l'inspiration, tout en respectant les conventions de chaque système.
- Options écartées : barre de titre native au-dessus de l'app.
- Validation : docs/validation/05-layout.html
- Boutons Windows : dessinés depuis la 1.24.0, avec l'option `windowControls` (D-422).

## D-021 — Onglets de vues dans la barre de titre
- Date : 2026-11-21
- Portée : AppShell
- Décision :
  - La barre de titre affiche le nom de la page courante, puis ses vues sous forme d'onglets. Exemple : Documents │ Tous les documents · Créer un rapport · Édition du rapport.
  - La sidebar choisit la page ; elle n'ouvre ni ne ferme jamais d'onglet.
  - Chaque page déclare ses vues, qui sont fixes et sans ×.
  - Le × est facultatif : ouvrir un élément ajoute une vue fermable à son nom, ou active celle qui le montre déjà.
  - Chaque page retient sa dernière vue. Mod+1 à 9 passent d'une vue à l'autre.
  - Sur mobile, la barre affiche le nom de la page, puis la vue courante avec un chevron qui ouvre la liste des vues.
- Raison : l'utilisateur veut naviguer entre plusieurs vues d'une même page (créer, éditer…) sans passer par le menu.
- Options écartées : onglets de pages façon navigateur, liés à la navigation de la sidebar.
- Validation : docs/validation/05-layout.html

## D-022 — Formulaires
- Date : 2026-11-21
- Portée : FormPage
- Décision :
  - Le libellé est au-dessus de chaque champ, l'aide ou l'erreur en dessous. Un champ facultatif est marqué « (facultatif) », sans astérisques.
  - Les champs sont regroupés en sections titrées. Sur bureau, le titre et l'aide de la section sont à gauche et les champs à droite ; sur tablette et mobile, ils passent au-dessus.
  - Une barre d'actions reste collée en bas : état d'enregistrement à gauche, « Annuler » et l'action principale à droite.
  - Une erreur s'affiche sous le champ concerné, avec une bordure rouge et une phrase qui dit quoi corriger. Elle apparaît quand on quitte le champ ou qu'on valide, jamais pendant la saisie.
  Ces règles valent pour les formulaires longs ; les réglages restent à application immédiate (D-007).
- Raison : c'est la disposition la plus lisible ; elle tient sur mobile et supporte des libellés plus longs dans d'autres langues.
- Options écartées : libellés à gauche des champs ; astérisques sur les champs obligatoires.
- Validation : docs/validation/05-layout.html

## D-023 — Nom : Socle (`socle-ui`)
- Date : 2026-11-21
- Portée : global
- Décision : le design system s'appelle « Socle » ; son package s'appelle `socle-ui` (nom vérifié libre sur npm le 2026-11-21). Les apps importent `socle-ui`, `socle-ui/styles.css` et `socle-ui/theme.css`.
- Raison : choix de l'utilisateur ; c'est la base commune de toutes les apps.
- Options écartées : Établi, Ardoise, Trame ; un nom à portée (`@…/ui`), qui reste possible plus tard.
- Validation : aucune page.

## D-024 — Base de code : starter Tailwind officiel de React Aria
- Date : 2026-11-21
- Portée : global
- Décision : pour coder chaque composant, on part du fichier correspondant du starter Tailwind officiel de React Aria (`adobe/react-spectrum`, dossier `starters/tailwind`, licence Apache 2.0). On le copie dans Socle, puis on l'adapte aux tokens et à la spec ; on retire `className` et `style` de l'API publique (API fermée). La mention de licence Apache 2.0 est conservée en tête des fichiers repris.
- Raison : le gain de temps est comparable à celui de shadcn, sans abandonner React Aria (D-008).
- Options écartées : shadcn/ui (Radix, `className` partout, rendu par défaut reconnaissable) ; écrire chaque composant à partir de zéro.
- Validation : aucune page.

## D-025 — Panneau de détail : largeur réglable
- Date : 2026-11-21
- Portée : AppShell
- Décision : sur bureau, l'utilisateur règle la largeur du panneau de détail avec une poignée, entre 240 et 480 px. La largeur est mémorisée. Un double-clic sur la poignée revient à la largeur par défaut (`--detail-w`). Au clavier, la poignée a le rôle `separator` et les flèches changent la largeur par pas de 16 px. Sur tablette et sur mobile, il n'y a pas de poignée.
- Raison : le contenu du détail varie selon l'app ; l'app Claude permet aussi ce réglage.
- Options écartées : largeur fixe ; largeur choisie par l'app seulement.
- Validation : docs/validation/components/AppShell-v1.html
- Note : la borne de 480 px est remplacée par D-402 (largeur libre) ; le reste tient.

## D-026 — Panneaux sans animation
- Date : 2026-11-21
- Portée : AppShell
- Décision : le panneau de détail et l'overlay de la sidebar s'ouvrent et se ferment sans animation, sur toutes les tailles d'écran. Les durées de D-014 restent pour les autres éléments (survol, menus, info-bulles).
- Raison : choix de l'utilisateur après essai ; l'affichage immédiat est plus direct dans une app de travail.
- Options écartées : glissement de 260 ms à l'ouverture et à la fermeture.
- Validation : docs/validation/components/AppShell-v1.html

## D-027 — Trop de vues : défilement et chevron
- Date : 2026-11-21
- Portée : AppShell
- Décision : sur bureau et sur tablette, quand les onglets de vues dépassent la largeur, la rangée défile. Un chevron « Toutes les vues » s'affiche alors en fin de rangée et ouvre la liste de toutes les vues. L'onglet actif reste toujours visible. Sur mobile, il n'y a pas d'onglets : le titre de la vue, avec son chevron, ouvre la même liste. Un seul chevron est visible à la fois.
- Raison : une seule rangée reste lisible, et chaque vue s'atteint en un clic depuis la liste.
- Options écartées : onglets sur deux lignes ; onglets réduits jusqu'à l'illisible ; menu « Plus » qui regroupe seulement les vues cachées.
- Validation : docs/validation/components/AppShell-v1.html

## D-028 — Icônes internes : jeu intégré
- Date : 2026-11-21
- Portée : global
- Décision : Socle contient son propre petit jeu d'icônes internes en SVG (chevrons, ×, repli de la sidebar, liste du détail, plus, précédent, suivant, engrenage), dessinées dans le style de Lucide (grille 24, trait 1,5 à 2, `currentColor`). Ces icônes ne servent qu'aux composants de Socle et ne sont pas exportées. Socle ne dépend pas de Lucide ; les apps restent libres de leurs icônes (D-011).
- Raison : aucune dépendance imposée aux apps, et un rendu identique partout.
- Options écartées : dépendance à `lucide-react` dans Socle.
- Validation : docs/validation/components/AppShell-v1.html

## D-029 — Réglages par app : `SocleProvider`
- Date : 2026-11-21
- Portée : global
- Décision : chaque app place un seul `SocleProvider` à sa racine. Il accepte quatre options facultatives : `accent` (couleur de marque ; défaut : bleu T2, D-012), `density` (`web` ou `desktop` par défaut ; défaut : `desktop` en Tauri, `web` sinon), `platform` (`web`, `macos`, `windows` ; défaut : détection automatique) et `storageKey` (préfixe des données mémorisées ; défaut : nom de l'app). L'accent sombre est calculé à partir de l'accent clair, et les deux paires de contraste doivent passer AA ; sinon le provider garde le défaut et avertit en console. Les choix de l'utilisateur (mode, densité, animations réduites) passent avant les défauts de l'app. Tout le reste est verrouillé.
- Raison : ces quatre réglages varient vraiment d'une app à l'autre ; le préfixe évite que deux apps du même domaine écrasent leurs données.
- Options écartées : réglages passés à chaque composant ; variables CSS modifiées par l'app ; aucun réglage par app.
- Validation : docs/validation/components/AppShell-v1.html

## D-030 — Info-bulle : sombre constant
- Date : 2026-11-21
- Portée : Tooltip, tokens
- Décision : la bulle reste sombre dans les deux modes. Nouveaux tokens : `--tip-bg`, `--tip-fg`, `--tip-fg-2` (raccourci) et `--tip-line`. Clair : #1f1f1f, #f2f2f2, #a8a8a8, sans bord. Sombre : #3a3a3a, #f2f2f2, #b5b5b5, avec un bord #4a4a4a. Contrastes : au moins 5,5:1 pour le raccourci, 10:1 pour le texte.
- Raison : la bulle se distingue toujours du contenu, sans éblouir en mode sombre ; c'est le rendu déjà validé dans l'AppShell.
- Options écartées : B inversée (claire en mode sombre) ; C flottante comme les menus.
- Validation : docs/validation/components/Tooltip-v1.html

## D-031 — Info-bulle : délai de 500 ms (fenêtre de passage remplacée par D-088)
- Date : 2026-11-21
- Portée : Tooltip
- Décision : au premier survol, l'info-bulle apparaît après 500 ms. D'un élément à l'autre, elle apparaît tout de suite, tant que la souris ne quitte pas les éléments plus de 600 ms. Au focus clavier, elle apparaît tout de suite. Elle se ferme dès que la souris quitte l'élément. Réglages React Aria : `delay={500}`, `closeDelay={0}` ; la fenêtre de 600 ms est réglée dans `TooltipTrigger` de Socle.
- Raison : les boutons-icônes se lisent vite, sans bulles qui s'ouvrent quand la souris ne fait que passer.
- Options écartées : aucun délai ; 1 s ; 1,5 s (défaut de React Aria).
- Validation : docs/validation/components/Tooltip-v1.html

## D-032 — Info-bulle : raccourci clavier affiché
- Date : 2026-11-21
- Portée : Tooltip
- Décision : l'option facultative `shortcut` (par exemple `"Mod+K"`) affiche le raccourci après le texte, en `--tip-fg-2`. Socle le convertit selon la plateforme du `SocleProvider` (D-006, D-029) : « ⌘K » sur macOS, « Ctrl+K » sur Windows et sur le web hors macOS. Le raccourci est aussi ajouté à l'élément avec `aria-keyshortcuts`.
- Raison : c'est le seul endroit où l'on découvre les raccourcis sans ouvrir de menu.
- Options écartées : texte seul ; raccourcis listés seulement dans la palette de commandes.
- Validation : docs/validation/components/Tooltip-v1.html

## D-033 — Info-bulle : sans flèche
- Date : 2026-11-21
- Portée : Tooltip
- Décision : la bulle n'a pas de flèche. Elle est placée à 6 px de l'élément.
- Raison : la bulle reste proche de son élément, et une flèche alourdit le dessin des petites bulles (D-001).
- Options écartées : flèche de 8 px vers l'élément.
- Validation : docs/validation/components/Tooltip-v1.html

## D-034 — Bouton-icône sélectionné : le survol reste visible
- Date : 2026-11-21
- Portée : IconButton
- Décision : un bouton-icône sélectionné (bascule) a un fond clair `--hover`. Au survol, son fond fonce en `--selected`. Au repos, un bouton sélectionné ressemble donc à un bouton non sélectionné survolé ; l'icône en `--fg` et `aria-pressed` marquent la sélection.
- Raison : demande de l'utilisateur ; avec le fond `--selected` au repos, le survol d'un bouton sélectionné ne se voyait pas.
- Options écartées : fond `--selected` au repos, sans changement au survol.
- Validation : docs/validation/components/IconButton-v1.html

## D-035 — Bouton-icône : 28 px en web, 24 px en desktop
- Date : 2026-11-21
- Portée : IconButton, tokens
- Décision : nouveau token de densité `--icon-btn` : 28 px en web, 24 px en desktop, 44 px sur écran tactile (`pointer: coarse`). L'icône garde 16 px.
- Raison : c'est la taille déjà validée dans l'AppShell ; elle passe le minimum de 24 px (WCAG 2.2) et reste légère en desktop.
- Options écartées : B, 32 px en web et 28 px en desktop.
- Validation : docs/validation/components/IconButton-v1.html

## D-036 — Bouton-icône : rayon de 8 px
- Date : 2026-11-21
- Portée : IconButton
- Décision : le bouton-icône a le rayon `--radius-md` (8 px), dans tous les états et sur toutes les tailles.
- Raison : même forme au survol que les éléments de la sidebar et les onglets.
- Options écartées : bouton rond.
- Validation : docs/validation/components/IconButton-v1.html

## D-037 — Bouton-icône : une seule variante
- Date : 2026-11-21
- Portée : IconButton
- Décision : le bouton-icône n'a qu'une variante, transparente : il n'a de fond qu'au survol, à la pression ou quand il est sélectionné. Une variante avec fond pourra être ajoutée plus tard comme option facultative, en version mineure.
- Raison : les apps de travail placent rarement un bouton sur une image ; une seule variante garde l'API simple.
- Options écartées : variante avec fond `--field` pour un bouton isolé.
- Validation : docs/validation/components/IconButton-v1.html

## D-038 — Onglet actif : fond plein
- Date : 2026-11-21
- Portée : Tabs
- Décision : l'onglet actif a un fond plein et un texte `--fg`, comme l'élément actif de la sidebar. La barre garde le fond du contenu ; pas de trait accent.
- Raison : la sidebar et les onglets utilisent le même signe de sélection, et l'accent reste rare (D-001).
- Options écartées : B soulignement accent de 2 px ; C onglet relié au contenu, façon navigateur (proche des onglets de pages écartés par D-021).
- Validation : docs/validation/components/Tabs-v1.html

## D-039 — Onglet actif : fond fixe au survol
- Date : 2026-11-21
- Portée : Tabs
- Décision : l'onglet actif garde le fond `--selected` au repos comme au survol. Les autres onglets prennent `--hover` au survol.
- Raison : un clic sur l'onglet actif ne fait rien, donc le survol n'annonce aucune action ; et l'onglet actif reste distinct d'un onglet survolé. La règle D-034 ne vaut que pour un élément dont le clic change l'état.
- Options écartées : fond clair `--hover` qui fonce en `--selected` au survol (comme D-034).
- Validation : docs/validation/components/Tabs-v1.html

## D-040 — Rayons : une règle pour tous les contrôles
- Date : 2026-11-21
- Portée : global
- Décision : le rayon dépend du rôle de l'élément, avec les trois rayons de D-012.
  - 8 px (`--radius-md`) : tout contrôle qui prend un fond au survol ou à la sélection (bouton, bouton-icône, onglet, élément de sidebar, élément de menu, champ, liste déroulante). L'info-bulle prend aussi 8 px.
  - 4 px (`--radius-sm`) : un petit contrôle placé dans un autre (× d'un onglet, action au survol d'un élément de sidebar, case à cocher, pastille).
  - 12 px (`--radius-lg`) : un conteneur (carte, liste encadrée, menu flottant, modale).
  Aucun autre rayon n'est permis. Le rayon de 6 px de l'info-bulle (spec de Tooltip) est remplacé par 8 px.
- Raison : demande de l'utilisateur ; des contrôles homogènes ont la même forme au survol, côte à côte dans une barre.
- Options écartées : rayon choisi composant par composant ; onglets à 4 px ; info-bulle à 6 px.
- Validation : docs/validation/components/Tabs-v1.html

## D-041 — Onglets : × au survol et sur l'onglet actif
- Date : 2026-11-21
- Portée : Tabs
- Décision : sur un onglet fermable, le × n'apparaît qu'au survol de l'onglet, au focus clavier et sur l'onglet actif. Sa place reste réservée, pour que la largeur de l'onglet ne change pas. Le clic du milieu et Suppr ferment aussi la vue.
- Raison : une rangée de × charge la barre et réduit la place des libellés.
- Options écartées : × toujours visible.
- Validation : docs/validation/components/Tabs-v1.html

## D-042 — Enfants dépliés : trait et coude
- Date : 2026-11-21
- Portée : Sidebar, tokens
- Décision : les enfants dépliés d'un élément sont reliés au parent par un trait vertical de 1 px ; le dernier enfant se termine par un coude arrondi de 8 px, et chaque autre enfant par un petit trait horizontal. Nouveau token `--tree-line` : #cfcfcf en clair, #4a4a4a en sombre.
- Raison : l'utilisateur tient aux éléments imbriqués ; le trait montre à quel parent appartient chaque enfant, même dans une longue liste.
- Options écartées : simple retrait, sans trait.
- Validation : docs/validation/components/Sidebar-v1.html

## D-043 — Enfants repliés : ligne résumé
- Date : 2026-11-21
- Portée : Sidebar
- Décision : sous un parent replié, une ligne résumé de 24 px affiche le nombre d'enfants et, s'il y en a, le nombre de non-lus (« 4 éléments · 2 non lus »), avec le même coude que les enfants. Un clic sur la ligne déplie les enfants ; le chevron du titre reste aussi disponible. Texte en `--fs-sm`, `--fg-3` ; le compte des non-lus suit la règle du non-lu.
- Raison : on voit ce qui attend sans rien déplier ; c'est le comportement apprécié dans l'inspiration.
- Options écartées : chevron seul.
- Validation : docs/validation/components/Sidebar-v1.html

## D-044 — Sidebar : point de non-lu et compteur
- Date : 2026-11-21
- Portée : Sidebar
- Décision : deux signes facultatifs.
  - Non-lu : un point `--accent` de 6 px (8 px depuis D-421) à droite du titre d'un `TreeItem` (option `unread`). Dans la ligne résumé, le nombre de non-lus est en `--accent-text`. Le lecteur d'écran annonce « non lu ».
  - Compteur : un nombre en `--fs-sm`, `--fg-3` (`--fg-2` sur l'élément sélectionné), à droite d'un `Sidebar.Item` (option `count`). Au-delà de 99, il affiche « 99+ ».
- Raison : ce sont des signes de sens (D-001) ; le bleu reste réservé au non-lu, et le compteur reste gris pour ne pas charger la navigation.
- Options écartées : aucun signe ; compteur en pastille colorée.
- Validation : docs/validation/components/Sidebar-v1.html

## D-045 — Section longue : 5 éléments, puis « Afficher plus »
- Date : 2026-11-21
- Portée : Sidebar
- Décision : une section affiche ses 5 premiers éléments, puis une ligne « Afficher plus (n) ». Un clic affiche le reste, et la ligne devient « Afficher moins ». Ce choix est mémorisé par section (D-007). Si l'élément sélectionné est au-delà du 5ᵉ, la section s'affiche en entier. L'app peut changer le nombre avec l'option facultative `limit` de `Sidebar.Section`.
- Raison : une section longue ne repousse pas les autres hors de l'écran ; les éléments placés en premier par l'app restent visibles.
- Options écartées : tout afficher.
- Validation : docs/validation/components/Sidebar-v1.html

## D-046 — Menu du compte
- Date : 2026-11-21
- Portée : Sidebar
- Décision : un clic sur l'avatar et le nom, en pied de sidebar, ouvre un menu au-dessus du pied. L'app fournit ses entrées avec l'option facultative `menu` de `Sidebar.Account` (par exemple « Profil », « Changer de compte », « Se déconnecter »). Un chevron double signale que le nom est cliquable. Sans entrée, le nom est une simple étiquette, sans chevron. Le bouton Réglages reste à part, à droite (Mod+,).
- Raison : changer de compte ou se déconnecter se fait en deux clics, sans ouvrir les réglages ; c'est le comportement de l'inspiration.
- Options écartées : nom non cliquable, accès au compte seulement par les réglages.
- Validation : docs/validation/components/Sidebar-v1.html

## D-047 — Menu : icônes facultatives, libellés alignés
- Date : 2026-11-21
- Portée : Menu
- Décision : l'icône d'un élément de menu est facultative (16 px, `--fg-2`). Si au moins un élément du menu a une icône, les éléments sans icône gardent une place vide de 16 px, et tous les libellés restent alignés. Un menu sans aucune icône n'a pas de colonne vide.
- Raison : une icône aide à repérer une action fréquente, mais toutes les actions n'en ont pas d'évidente ; la place réservée garde l'alignement.
- Options écartées : B jamais d'icône ; C icône obligatoire.
- Validation : docs/validation/components/Menu-v1.html

## D-048 — Menu : raccourci affiché à droite
- Date : 2026-11-21
- Portée : Menu
- Décision : l'option facultative `shortcut` d'un élément de menu (par exemple `"Mod+N"`) affiche le raccourci à droite, en `--fs-sm`, `--fg-3`, au format de la plateforme : « ⌘N » sur macOS, « Ctrl+N » sur Windows (D-006). Même option et même conversion que l'info-bulle (D-032) ; l'élément reçoit `aria-keyshortcuts`. Le raccourci lui-même est déclaré par l'app.
- Raison : avec les info-bulles, le menu est l'endroit où l'on découvre les raccourcis ; le gris ne gêne pas la lecture.
- Options écartées : pas de raccourci dans les menus.
- Validation : docs/validation/components/Menu-v1.html

## D-049 — Menu : élément danger en rouge, en dernier
- Date : 2026-11-21
- Portée : Menu
- Décision : l'option facultative `danger` d'un élément de menu met son libellé et son icône en `--danger`. Un élément danger est toujours le dernier du menu, après un séparateur. Il est réservé aux actions destructrices (supprimer, retirer l'accès) ; son clic ouvre une confirmation (D-007). Contraste vérifié sur `--surface-raised` et sur `--hover`, en clair et en sombre (au moins 4,5:1).
- Raison : le rouge porte un sens (D-001) : l'action est irréversible.
- Options écartées : élément danger neutre, distingué seulement par sa place.
- Validation : docs/validation/components/Menu-v1.html

## D-050 — Menu : coche à droite
- Date : 2026-11-21
- Portée : Menu
- Décision : dans une section de choix (`selectionMode`), la coche de l'élément choisi s'affiche en fin de ligne, en `--fg`, 16 px. La colonne de gauche reste réservée aux icônes (D-047). Choix unique : rôle `menuitemradio` ; choix multiple : `menuitemcheckbox`. Un choix ne ferme pas le menu en sélection multiple ; il le ferme en sélection unique.
- Raison : un menu peut mélanger actions avec icône et choix ; les libellés restent alignés.
- Options écartées : coche à gauche, à la place de l'icône.
- Validation : docs/validation/components/Menu-v1.html

## D-051 — Menu : sous-menu sur un seul niveau
- Date : 2026-11-21
- Portée : Menu
- Décision : un élément de menu peut ouvrir un sous-menu, signalé par « › » en fin de ligne. Le sous-menu s'ouvre au survol après 200 ms, au clic, ou avec flèche droite ; flèche gauche ou Échap le referment et rendent le focus à l'élément parent. Il se place à droite du menu, ou à gauche si la place manque. Un sous-menu ne contient pas d'autre sous-menu.
- Raison : ranger un élément se fait en deux clics, sans fenêtre ; un seul niveau reste simple au clavier et à la souris.
- Options écartées : aucun sous-menu (fenêtre de choix « Déplacer vers… ») ; sous-menus sur plusieurs niveaux.
- Validation : docs/validation/components/Menu-v1.html

## D-052 — Éléments du haut : icône obligatoire
- Date : 2026-11-21
- Portée : Sidebar
- Décision : chaque élément du haut de la sidebar (`Sidebar.Item`) a une icône de 16 px à gauche ; TypeScript refuse un élément sans `icon`. Les sous-éléments n'ont pas d'icône.
- Raison : l'icône sert de repère rapide, et la colonne d'icônes donne un rythme régulier en haut de la sidebar.
- Options écartées : icône facultative avec place gardée.
- Validation : docs/validation/components/Sidebar-v2.html

## D-053 — Éléments du haut : deux actions au plus
- Date : 2026-11-21
- Portée : Sidebar
- Décision : un élément du haut peut avoir jusqu'à deux actions à droite, chacune un bouton-icône de 22 px et de 4 px de rayon (D-040), avec info-bulle. La seconde est en général « … », qui ouvre un `Menu` avec les autres actions. Quand les actions s'affichent, elles remplacent le compteur, pour garder la place du libellé. Remplace l'action unique de la v1 (option `action` devient `actions`).
- Raison : l'action la plus fréquente reste à un clic, les autres sont dans « … » ; au-delà de deux icônes, le libellé se coupe trop tôt.
- Options écartées : une seule action ; plus de deux actions.
- Validation : docs/validation/components/Sidebar-v2.html

## D-054 — Éléments du haut : actions au survol
- Date : 2026-11-21
- Portée : Sidebar
- Décision : les actions d'un élément du haut apparaissent au survol, au focus clavier et sur l'élément sélectionné ; le reste du temps, la ligne montre son compteur ou rien. Sur écran tactile, elles passent par un appui long ou par le « … » (D-007). Confirme la règle de la v1.
- Raison : la sidebar reste calme ; c'est le comportement apprécié dans l'inspiration.
- Options écartées : actions toujours visibles.
- Validation : docs/validation/components/Sidebar-v2.html

## D-055 — Éléments du haut : un indicateur permanent
- Date : 2026-11-21
- Portée : Sidebar
- Décision : un élément du haut peut avoir un seul indicateur permanent à droite (option `indicator`), parmi une liste fermée : `external` (↗, s'ouvre dans le navigateur), `locked` (verrou, lecture seule) et `activity` (point de 8 px, activité en cours). Les icônes sont en `--fg-3` (14 px) ; le point d'activité est en `--success`. Chaque indicateur a une info-bulle et un nom accessible (« Lecture seule »). Il reste visible au survol, à gauche des actions. Un élément ne peut pas avoir à la fois un indicateur et un compteur.
- Raison : l'état de la page se voit sans l'ouvrir ; une liste fermée garde la sidebar homogène entre les apps.
- Options écartées : aucun indicateur ; indicateurs libres fournis par l'app ; plusieurs indicateurs par élément.
- Validation : docs/validation/components/Sidebar-v2.html

## D-056 — Éléments du haut : sous-pages sur un niveau
- Date : 2026-11-21
- Portée : Sidebar
- Décision : un élément du haut peut se déplier sur des sous-pages (option `children`), sur un seul niveau, avec un chevron après le libellé. Les sous-pages sont reliées au parent par le trait et le coude de D-042. Une sous-page a un libellé, et peut avoir un compteur, un indicateur et des actions, mais pas d'icône. Le dépliage est mémorisé (D-007) ; quand une sous-page est sélectionnée, son parent reste déplié. Un clic sur le parent ouvre sa propre page ; seul le chevron déplie. Les vues d'une page restent dans les onglets (D-021).
- Raison : une app avec beaucoup de pages garde un haut de sidebar court, avec le même signe de liaison que les éléments sur deux lignes.
- Options écartées : aucun sous-élément ; plusieurs niveaux.
- Validation : docs/validation/components/Sidebar-v2.html

## D-057 — Panneau de détail : icônes facultatives, alignées par section
- Date : 2026-11-21
- Portée : DetailPanel
- Décision : l'icône d'une ligne de propriété est facultative (16 px, `--fg-2`). Si au moins une ligne d'une section a une icône, les lignes sans icône de cette section gardent une place vide, et les libellés restent alignés. Une section sans aucune icône n'a pas de colonne vide. Même règle que le Menu (D-047), appliquée section par section.
- Raison : une icône aide à repérer une propriété, mais toutes n'en ont pas d'évidente.
- Options écartées : B jamais d'icône ; C icône obligatoire.
- Validation : docs/validation/components/DetailPanel-v1.html

## D-058 — Panneau de détail : deux colonnes alignées
- Date : 2026-11-21
- Portée : DetailPanel
- Décision : dans une ligne de propriété, le libellé occupe une colonne de 96 px (`--fg-2`), puis la valeur commence au même endroit sur toutes les lignes du panneau. Un libellé ou une valeur trop longs passent à la ligne (valeur : trois lignes au plus, puis ellipse et info-bulle). Le haut du libellé et le haut de la valeur sont alignés.
- Raison : on parcourt les valeurs d'un coup d'œil, de haut en bas.
- Options écartées : A valeur collée à droite ; C valeur sous le libellé.
- Validation : docs/validation/components/DetailPanel-v1.html

## D-059 — Panneau de détail : une action par ligne, bouton à texte en pied de section
- Date : 2026-11-21
- Portée : DetailPanel
- Décision : une ligne de propriété a au plus une action à droite, parmi trois types : lien court d'un mot (`--accent-text`, `--fs-sm`), interrupteur (`Switch`), ou bouton-icône (`IconButton` de 22 px, rayon 4 px, D-040), qui peut ouvrir un `Menu`. Un bouton à texte (« Exporter l'historique ») ne va jamais dans une ligne : il va en pied de section, sous les lignes (option `footer` de `DetailPanel.Section`). Le nom accessible de l'action reprend le libellé de la ligne.
- Raison : dans un panneau d'environ 300 px, la valeur garde sa place, et chaque ligne garde le même rythme.
- Options écartées : plusieurs actions par ligne ; bouton à texte dans la ligne.
- Validation : docs/validation/components/DetailPanel-v1.html

## D-060 — Panneau de détail : ligne qui s'ouvre, sur place
- Date : 2026-11-21
- Portée : DetailPanel
- Décision : une ligne de propriété qui a du contenu caché affiche « › » comme action ; toute la ligne est cliquable (fond `--hover` au survol). Un clic, Entrée ou Espace déplie le contenu sous la ligne, sur place, et le chevron pivote vers le bas ; un second clic replie. L'état est mémorisé (D-007), sans animation (D-026). Un contenu trop riche pour se déplier s'ouvre dans une vue fermable (D-021). Dans toute ligne, l'action est centrée sur la première ligne de texte.
- Raison : on garde le contexte de l'élément, et un clic suffit pour replier.
- Options écartées : sous-niveau qui remplace le panneau, avec retour.
- Validation : docs/validation/components/DetailPanel-v1.html

## D-061 — Panneau de détail : sections repliables
- Date : 2026-11-21
- Portée : DetailPanel
- Décision : un clic sur le titre d'une section la replie ou la déplie ; un chevron de 12 px suit le titre. L'état est mémorisé par section et reste le même d'un élément à l'autre (D-007). Sans animation (D-026). Le titre est un bouton avec `aria-expanded`.
- Raison : on garde en vue les sections utiles ; même geste que les sections de la sidebar.
- Options écartées : sections toujours ouvertes.
- Validation : docs/validation/components/DetailPanel-v1.html

## D-062 — Tableau : pleine largeur, sans cadre
- Date : 2026-11-21
- Portée : Table
- Décision : le tableau occupe toute la largeur de la zone `list`, sans bord ni rayon. L'en-tête est séparé des lignes par un trait `--line` ; il reste collé en haut quand le tableau défile.
- Raison : plus sobre (D-001), et toute la largeur sert aux données.
- Options écartées : tableau encadré (bord, rayon 12 px).
- Validation : docs/validation/components/Table-v1.html

## D-063 — Tableau : lignes compactes
- Date : 2026-11-21
- Portée : Table
- Décision : une ligne du tableau a la hauteur `--row-h` : 34 px en web, 28 px en desktop. L'en-tête a la même hauteur. Une cellule ne passe jamais à la ligne : le texte se coupe avec une ellipse et une info-bulle.
- Raison : plus de lignes visibles sans défiler, et le même rythme que la sidebar et les menus ; la densité règle déjà l'écart entre web et desktop (D-004).
- Options écartées : lignes confortables (44 px en web, 36 px en desktop).
- Validation : docs/validation/components/Table-v1.html

## D-064 — Tableau : traits horizontaux
- Date : 2026-11-21
- Portée : Table
- Décision : chaque ligne du tableau est séparée de la suivante par un trait horizontal de 1 px en `--line`. Pas de trait vertical entre les colonnes ; pas de zébrage.
- Raison : c'est le signe de séparation déjà utilisé partout (layout-rules) ; un zébrage se confondrait avec le survol et demanderait un token de plus.
- Options écartées : lignes zébrées.
- Validation : docs/validation/components/Table-v1.html

## D-065 — Tableau : case de sélection au survol
- Date : 2026-11-21
- Portée : Table
- Décision : en sélection multiple, la case d'une ligne apparaît au survol de la ligne et au focus clavier. Dès qu'une ligne est cochée, les cases de toutes les lignes restent visibles. La case « Tout sélectionner » de l'en-tête est toujours visible, avec un état mixte quand une partie est cochée. Sur écran tactile, les cases sont toujours visibles. Espace coche la ligne.
- Raison : le tableau reste calme à la lecture ; même règle que les actions au survol (D-007, D-054) ; la case de l'en-tête signale la sélection multiple.
- Options écartées : cases toujours visibles.
- Validation : docs/validation/components/Table-v1.html

## D-066 — Tableau : actions de ligne au survol
- Remplacée en partie par D-806 (8.0.0).
- Date : 2026-11-21
- Portée : Table
- Décision : une ligne a deux actions au plus, à droite, dans une colonne réservée. Elles apparaissent au survol, au focus et sur la ligne sélectionnée (même règle que la sidebar, D-053, D-054). La seconde est en général « … », qui ouvre un `Menu` ; un clic droit sur la ligne ou Maj+F10 ouvrent le même menu. Sur écran tactile : appui long ou « … » (D-007).
- Raison : une seule règle d'actions dans toute l'app ; le tableau reste calme à la lecture.
- Options écartées : colonne « … » toujours visible.
- Validation : docs/validation/components/Table-v1.html

## D-067 — Tableau : colonnes redimensionnables
- Date : 2026-11-21
- Portée : Table
- Décision : le bord droit de chaque en-tête se glisse pour régler la largeur de la colonne, de 80 à 480 px. La largeur est mémorisée par tableau (D-007). Un double-clic sur le bord rend la largeur par défaut. Au clavier, la poignée a le rôle `separator`, et les flèches changent la largeur de 16 px. La colonne principale prend la place restante. Même geste que le panneau de détail (D-025).
- Raison : dans un tableau de travail, chacun ajuste les colonnes à son contenu.
- Options écartées : largeurs fixées par l'app.
- Validation : docs/validation/components/Table-v1.html

## D-068 — Liste : traits horizontaux
- Date : 2026-11-21
- Portée : List
- Décision : les éléments d'une liste sont séparés par un trait horizontal de 1 px en `--line`, sans rayon, comme les lignes du tableau (D-064). Le survol et la sélection remplissent toute la largeur de l'élément. Les coins arrondis restent le signe de la navigation (sidebar, menus).
- Raison : la liste et le tableau occupent la même zone et s'échangent sur mobile ; ils doivent se ressembler.
- Options écartées : éléments arrondis sans trait.
- Validation : docs/validation/components/List-v1.html

## D-069 — Liste : visuel à gauche facultatif, un type par liste
- Date : 2026-11-21
- Portée : List
- Décision : une liste peut avoir un visuel à gauche de chaque élément (option `leading` de la liste), d'un seul type pour toute la liste : `icon` (16 px, `--fg-2`), `avatar` (32 px, rond, initiales sur `--field`, ou photo) ou `thumbnail` (40 px, rayon 8 px, D-040). Sur une seule ligne, l'avatar et la vignette passent à 24 px. Un élément sans visuel garde la place vide.
- Raison : l'app choisit le visuel adapté à son contenu ; un seul type garde les titres alignés.
- Options écartées : jamais de visuel ; types mélangés dans une même liste.
- Validation : docs/validation/components/List-v1.html

## D-070 — Liste : groupes avec en-têtes collés
- Date : 2026-11-21
- Portée : List
- Décision : une liste peut ranger ses éléments en groupes (option facultative `groups`), avec un en-tête en `--fs-sm`, `--fg-3`, sans chevron : un groupe de liste ne se replie pas. L'en-tête du groupe en cours reste collé en haut pendant le défilement. L'en-tête n'est pas focusable ; il nomme le groupe pour le lecteur d'écran.
- Raison : une longue liste se parcourt plus vite, et on sait où l'on se trouve.
- Options écartées : pas de groupes ; groupes repliables.
- Validation : docs/validation/components/List-v1.html

## D-071 — Barre de recherche : suggestions et étiquettes
- Date : 2026-11-21
- Portée : SearchField
- Décision : la barre de recherche propose des suggestions pendant la frappe, dans une liste sous le champ. Entrée transforme le texte saisi, ou la suggestion choisie, en étiquette placée dans la barre, avant le texte en cours. Chaque étiquette a un × pour la retirer. Le contenu est filtré par toutes les étiquettes. Remplace les exclusions de la v1 (« pas de suggestions », « pas de filtres dans le champ »).
- Raison : demande de l'utilisateur ; on construit une recherche précise sans quitter le clavier.
- Options écartées : champ de texte simple sans suggestions ni étiquettes (v1).
- Validation : docs/validation/components/SearchField-v2.html

## D-072 — Barre de recherche : suggestions et étiquettes facultatives
- Date : 2026-11-22
- Portée : SearchField
- Décision : les suggestions et les étiquettes sont deux options facultatives et indépendantes de la barre de recherche (`suggestions`, `tagMode`). Sans elles, la barre est un champ simple : le texte filtre la page, et Entrée ne crée rien. Par défaut, les deux sont désactivées ; l'app les active selon son besoin. Complète D-071.
- Raison : demande de l'utilisateur ; toutes les pages n'ont pas besoin d'une recherche à critères.
- Options écartées : suggestions et étiquettes toujours présentes.
- Validation : docs/validation/components/SearchField-v2.html

## D-073 — Barre de recherche : bord fin
- Date : 2026-11-22
- Portée : SearchField, tokens
- Décision : la barre de recherche a un fond `--surface` et un bord de 1 px en `--line-strong`, nouveau token (#cfcfcf en clair, #4a4a4a en sombre). Au survol, le bord passe en `--fg-3` ; au focus, l'anneau `--accent` s'ajoute. `--tree-line` (D-042) reprend la valeur de `--line-strong`.
- Raison : choix de l'utilisateur ; le champ se distingue des boutons de la barre d'outils.
- Options écartées : fond `--field` sans bord.
- Validation : docs/validation/components/SearchField-v2.html

## D-074 — Barre de recherche : suggestions d'éléments
- Date : 2026-11-22
- Portée : SearchField
- Décision : la liste de suggestions affiche d'abord « Rechercher « texte » », puis, sous le titre « Éléments », jusqu'à 5 éléments de la page dont le titre contient le texte (sans casse ni accents). Choisir un élément ajoute une étiquette de texte avec son titre si les étiquettes sont activées ; sinon, le titre remplace le texte du champ. Il n'y a pas d'étiquettes typées (« Statut : … ») : l'option `types` est retirée de la spec.
- Raison : choix de l'utilisateur ; les suggestions montrent directement ce qu'on cherche.
- Options écartées : A, valeurs rangées par type avec étiquettes typées.
- Validation : docs/validation/components/SearchField-v2.html

## D-075 — Barre de recherche : étiquettes combinées en ET
- Date : 2026-11-22
- Portée : SearchField
- Décision : un élément est affiché seulement s'il contient le texte de toutes les étiquettes (et le texte en cours, si l'aperçu est actif). Chaque étiquette ajoutée réduit donc les résultats.
- Raison : c'est le comportement attendu d'une recherche : on ajoute un mot pour préciser ; les filtres de la `toolbar` servent à élargir.
- Options écartées : combinaison en OU.
- Validation : docs/validation/components/SearchField-v2.html

## D-076 — Barre de recherche : source locale ou API (remplacée par D-077)
- Date : 2026-11-22
- Portée : SearchField
- Décision : la barre de recherche fonctionne avec deux sources. Locale : elle filtre le contenu déjà chargé. API : l'app fournit des fonctions asynchrones pour les suggestions et pour les résultats ; la barre gère l'attente, l'erreur et l'abandon des requêtes devenues inutiles (seule la réponse à la dernière saisie est affichée). L'apparence et le clavier sont les mêmes pour les deux sources.
- Raison : demande de l'utilisateur ; certaines recherches portent sur des données qui ne sont pas affichées.
- Options écartées : recherche locale seulement.
- Validation : docs/validation/components/SearchField-v2.html

## D-077 — Barre de recherche : la barre seule, qui transmet des critères
- Date : 2026-11-22
- Portée : SearchField
- Décision : le composant couvre la barre seule : champ, étiquettes, liste de suggestions. Il transmet ses critères à l'app (texte en cours et étiquettes) par `onChange` ; il n'affiche ni ne filtre de résultats. Le chargement, les erreurs, l'état « aucun résultat », le compteur et le surlignage des résultats relèvent du composant qui les affiche (`Table`, `List`) et du gabarit `ListPage`. Seules les suggestions peuvent venir d'une API : la barre gère leur attente, leur erreur et l'abandon des requêtes périmées. Remplace D-076.
- Raison : demande de l'utilisateur ; la barre sert à filtrer ou trier un tableau ou une liste dont les données viennent d'une API : ce sont deux composants distincts.
- Options écartées : barre qui gère aussi les résultats (D-076).
- Validation : docs/validation/components/SearchField-v3.html

## D-078 — Barre de recherche : largeur fixe, « +n » pour le débordement
- Date : 2026-11-22
- Portée : SearchField
- Décision : la barre a une largeur fixe de 320 px (toute la largeur de la `toolbar` sur mobile) ; elle ne s'élargit jamais. Quand les étiquettes ne tiennent plus à côté d'un texte de 80 px au moins, une pastille « +n » résume les plus anciennes ; les plus récentes restent visibles, jamais coupées. L'info-bulle de « +n » les nomme ; un clic sur « +n » les affiche toutes, sur plusieurs lignes, tant que le champ garde le focus.
- Raison : choix de l'utilisateur ; la barre d'outils garde une mise en page stable.
- Options écartées : champ qui s'élargit jusqu'à 560 px ; champ toujours sur plusieurs lignes.
- Validation : docs/validation/components/SearchField-v3.html

## D-079 — Barre de recherche : critères envoyés pendant la frappe
- Date : 2026-11-22
- Portée : SearchField
- Décision : la barre appelle `onChange({ text, tags })` après une pause dans la frappe (délai : voir la spec) ; un ajout ou un retrait d'étiquette, × « Tout effacer » et Échap qui vide le champ envoient tout de suite. Les mêmes critères ne sont jamais envoyés deux fois de suite.
- Raison : le tableau ou la liste réagit sans geste de plus ; le délai évite une requête par lettre.
- Options écartées : envoi seulement à Entrée et à chaque étiquette.
- Validation : docs/validation/components/SearchField-v3.html

## D-080 — Barre de recherche : 2 caractères, 300 ms
- Date : 2026-11-22
- Portée : SearchField
- Décision : les suggestions sont demandées, et le texte est envoyé à l'app, à partir de 2 caractères et après 300 ms sans frappe. En dessous de 2 caractères, le texte est transmis vide et la liste de suggestions reste fermée. Verrouillé, identique pour toutes les apps.
- Raison : une seule lettre donne trop de résultats ; 300 ms suit le rythme normal de la frappe.
- Options écartées : 1 caractère et 150 ms ; 3 caractères et 500 ms.
- Validation : docs/validation/components/SearchField-v3.html

## D-081 — Barre de recherche : attente montrée dans le champ et dans la liste
- Date : 2026-11-22
- Portée : SearchField
- Décision : pendant le chargement des suggestions, un indicateur rotatif de 14 px (`--line-strong`, segment `--fg-2`) s'affiche dans le champ, avant le × ; dans la liste, la ligne « Recherche… » s'affiche sous « Rechercher « texte » ». Si l'utilisateur réduit les animations, l'indicateur tourne trois fois plus lentement. Le lecteur d'écran annonce « Recherche en cours ».
- Raison : l'indicateur du champ reste visible liste fermée ; la ligne explique pourquoi la liste est vide.
- Options écartées : indicateur dans le champ seul ; ligne dans la liste seule.
- Validation : docs/validation/components/SearchField-v3.html

## D-082 — Barre de recherche : erreur des suggestions en une ligne
- Date : 2026-11-22
- Portée : SearchField
- Décision : si les suggestions ne peuvent pas être chargées, la liste garde « Rechercher « texte » », puis affiche sous « Éléments » la ligne « Suggestions indisponibles » en `--fg-3`, avec le lien « Réessayer » (`--accent`) à droite. « Réessayer » relance la même demande. La ligne est annoncée au lecteur d'écran (`role="alert"`). La recherche par le texte reste possible.
- Raison : l'utilisateur comprend pourquoi les éléments manquent, et réessaie sans retaper.
- Options écartées : liste fermée sans message.
- Validation : docs/validation/components/SearchField-v3.html

## D-083 — Barre de recherche : raccourci Mod+F
- Date : 2026-11-22
- Portée : SearchField
- Décision : Mod+F (⌘F sur macOS, Ctrl+F sur Windows, D-006) place le curseur dans la barre de recherche de la page et sélectionne son texte. Le raccourci est affiché dans le champ vide (« ⌘F »). Il n'est actif que sur une page qui a une barre de recherche ; ailleurs, la recherche du navigateur reste disponible. Le champ porte `aria-keyshortcuts`.
- Raison : c'est le geste « chercher » que tout le monde connaît.
- Options écartées : « / » ; aucun raccourci.
- Validation : docs/validation/components/SearchField-v3.html

## D-084 — Résultats : squelettes au premier chargement, barre fine ensuite
- Date : 2026-11-22
- Portée : Table, List
- Décision : au premier chargement, 6 lignes squelettes (`--field`) remplacent les résultats. Lors d'une nouvelle recherche, les anciens résultats restent affichés, avec leur surlignage et leur compteur, jusqu'à la réponse ; une barre de 2 px en `--accent` défile en haut de la zone ; la zone porte `aria-busy="true"`. Si l'utilisateur réduit les animations, la barre reste fixe, à demi opaque.
- Raison : l'écran ne clignote pas à chaque requête, et l'utilisateur garde ses repères ; la barre suffit à montrer l'attente.
- Options écartées : squelettes à chaque recherche.
- Validation : docs/validation/components/Results-states-v1.html

## D-085 — Résultats : erreur de rechargement en bandeau
- Date : 2026-11-22
- Portée : Table, List
- Décision : si une nouvelle recherche échoue, les anciens résultats restent affichés, avec leur compteur. Au-dessus, un bandeau `--field`, rayon 8 px, icône d'alerte `--warning`, texte `--fg-2` : « Résultats non mis à jour : le service ne répond pas. », et le lien « Réessayer » (`--accent`) à droite. Le bandeau est annoncé (`role="alert"`) et disparaît à la réponse suivante. Au premier chargement, l'erreur reste un message centré à la place des résultats, avec « Réessayer ».
- Raison : l'utilisateur garde ce qu'il avait, et sait que la liste n'est pas à jour.
- Options écartées : message à la place des résultats à chaque erreur.
- Validation : docs/validation/components/Results-states-v1.html

## D-086 — Résultats : aucun résultat, avec rappel des critères
- Date : 2026-11-22
- Portée : Table, List
- Décision : quand une recherche ne donne rien, la zone affiche au centre « Aucun résultat pour « critère 1 », « critère 2 » » (`--fg`, critères entre guillemets), la phrase « Vérifiez l'orthographe ou retirez un critère. » (`--fg-2`, `--fs-sm`) et le bouton « Effacer la recherche » (option `onClearSearch`). Ce message se distingue de l'état vide du gabarit (aucune donnée, action principale).
- Raison : l'utilisateur voit ce qui a bloqué et en sort en un clic.
- Options écartées : message simple « Aucun résultat ».
- Validation : docs/validation/components/Results-states-v1.html

## D-087 — Résultats : texte cherché en gras
- Date : 2026-11-22
- Portée : Table, List
- Décision : dans les résultats, le texte qui correspond à un critère de recherche (sans casse ni accents) passe en `--fw-semibold`, sans changer de couleur. Le titre d'un élément non lu ne passe pas en gras : le non-lu reste signalé par le point accent (D-044). Aucun nouveau token.
- Raison : choix de l'utilisateur ; mise en avant sobre, sans nouvelle couleur.
- Options écartées : fond jaune pâle (`--mark-bg`) ; aucune mise en avant.
- Validation : docs/validation/components/Results-states-v1.html

## D-088 — Info-bulle : fenêtre de passage de 500 ms
- Date : 2026-11-22
- Portée : Tooltip
- Décision : d'un élément à l'autre, l'info-bulle apparaît tout de suite tant que la souris ne quitte pas les éléments plus de 500 ms, valeur fixe de React Aria. Remplace les 600 ms de D-031 ; le reste de D-031 (500 ms au premier survol, apparition immédiate au focus, fermeture immédiate) est inchangé.
- Raison : React Aria fixe cette fenêtre à 500 ms ; la changer obligerait à retarder la fermeture des bulles. L'écart de 100 ms est presque imperceptible.
- Options écartées : 600 ms, au prix d'une fermeture retardée.
- Validation : aucune page (alignement technique).

## D-089 — Libellés internes : dictionnaire `messages` dans SocleProvider
- Date : 2026-11-22
- Portée : global
- Décision : tous les libellés internes des composants (noms accessibles, textes d'état, texte d'aide, noms des touches de raccourci) viennent d'un dictionnaire unique, avec les valeurs françaises par défaut. Une app les remplace par l'option facultative `messages` de `SocleProvider` (traductions partielles permises ; une entrée absente garde la valeur française). Aucun composant n'écrit de texte en dur. Précise le principe « Langues » (docs/principles.md) : les libellés passent par le provider plutôt que par une prop dans chaque composant.
- Raison : plus de 40 libellés ; une app les traduit une seule fois, au même endroit, et l'API des composants reste simple.
- Options écartées : une prop par libellé dans chaque composant.
- Validation : aucune page (règle technique).

## D-100 — Bouton à texte : un composant `Button`, quatre variantes
- Date : 2026-11-23
- Portée : Button
- Décision : `Button` affiche un libellé texte (`children: string`) et une icône facultative. Il a quatre variantes : `primary`, `secondary` (par défaut), `subtle` et `danger`. `subtle` a un fond transparent et un texte `--fg-2`, avec un fond `--hover` au survol, comme IconButton. Un `aria-label` facultatif précise le nom accessible et commence par le libellé visible. Pas de `className`, pas de pleine largeur, pas de lien.
- Raison : toute app a besoin d'un bouton à texte ; le pied de section du panneau de détail en attend un (D-059).
- Options écartées : contenu libre (`ReactNode`) dans le bouton ; variante « lien ».
- Validation : docs/validation/components/Button-v1.html

## D-101 — Bouton à texte : deux tailles, `md` et `sm`
- Date : 2026-11-23
- Portée : Button, tokens
- Décision : `md` (par défaut) a la hauteur d'une ligne, `--row-h` (34 px web, 28 px desktop). `sm` a la hauteur du nouveau token `--btn-h-sm` (26 px web, 24 px desktop), pour le pied de section du panneau de détail et les zones denses. Sur mobile, la hauteur minimale passe à `--target-min` (44 px).
- Raison : le bouton s'aligne sur les champs ; le rendu de 26 px du pied de section est déjà validé (D-059).
- Options écartées : une seule taille.
- Validation : docs/validation/components/Button-v1.html

## D-102 — Bouton à texte : principale monochrome
- Date : 2026-11-23
- Portée : Button
- Décision : la variante `primary` a un fond `--fg` et un texte `--surface` : noir en mode clair, clair en mode sombre.
- Raison : le principe monochrome réserve l'accent au sens (sélection, lien, non-lu).
- Options écartées : fond `--accent`.
- Validation : docs/validation/components/Button-v1.html

## D-103 — Bouton à texte : secondaire sur fond, sans contour
- Remplacée en partie par D-804 (8.0.0).
- Date : 2026-11-23
- Portée : Button
- Décision : la variante `secondary` a un fond `--field` et un texte `--fg`, sans contour ; `--hover` au survol, `--selected` à la pression.
- Raison : même rendu que le pied de section validé (D-059), sans trait décoratif.
- Options écartées : fond `--surface` avec contour `--line-strong`.
- Validation : docs/validation/components/Button-v1.html

## D-104 — Bouton à texte : danger en rouge plein
- Date : 2026-11-23
- Portée : Button, tokens
- Décision : la variante `danger` a un fond `--danger` et un texte `--danger-fg`, nouveau token : blanc en clair, #1f0a08 en sombre (le rouge du mode sombre est clair). Elle sert au bouton qui exécute l'action destructrice, en général dans la confirmation.
- Raison : l'action destructrice doit se voir, et c'est la confirmation qui porte le rouge (spec IconButton).
- Options écartées : texte rouge sur fond `--field` ; contour rouge.
- Validation : docs/validation/components/Button-v1.html

## D-105 — Bouton à texte : chargement avec roue et libellé
- Date : 2026-11-23
- Portée : Button
- Décision : avec `isPending`, une roue remplace l'icône, ou se place devant le libellé ; le libellé reste. Avec une icône, la largeur ne change pas ; sans icône, le bouton s'élargit de la place de la roue (22 px). Le bouton garde le focus, ignore les clics, porte `aria-disabled` et annonce l'attente (`progressbar` nommé par le dictionnaire `messages`). Pas de libellé de remplacement.
- Précision au codage (2026-11-23) : la page de validation montrait déjà l'élargissement sans icône ; React Aria ne pose pas `aria-busy`, il pose `aria-disabled` et annonce l'attente.
- Raison : le libellé reste lisible et le bouton ne saute pas.
- Options écartées : roue seule au centre, libellé caché ; libellé de remplacement (`loadingLabel`).
- Validation : docs/validation/components/Button-v1.html

## D-106 — Bouton à texte : icône au début seulement
- Date : 2026-11-23
- Portée : Button
- Décision : l'icône facultative se place avant le libellé. Pas d'icône en fin, pas de chevron.
- Raison : un chevron de menu relève du déclencheur de `Menu`, pas du bouton.
- Options écartées : option `iconPosition` (début ou fin).
- Validation : docs/validation/components/Button-v1.html

## D-107 — Bouton-icône : état de chargement facultatif
- Date : 2026-11-23
- Portée : IconButton
- Décision : `IconButton` gagne l'option facultative `isPending`. L'icône devient une roue ; le bouton garde le focus, ignore les clics, porte `aria-disabled` et garde son info-bulle. Elle sert par exemple à « Actualiser ». Cela retire l'exclusion « pas d'état de chargement » de la spec.
- Raison : la barre d'outils n'accepte que des boutons-icônes, et une action « Actualiser » doit montrer son attente.
- Options écartées : un `Button` discret « Actualiser » avec icône ; un composant `RefreshButton` dédié.
- Validation : docs/validation/components/Button-v1.html

## D-160 — Statut : point et libellé, sans fond
- Date : 2026-11-23
- Portée : StatusBadge
- Décision : un statut s'affiche avec un point de 7 px coloré par le ton, suivi de son libellé en `--fs-xs` et `--fg-2`, sans fond ni contour. C'est le dessin du statut de List (D-044), qui devient le composant `StatusBadge`. Le libellé est obligatoire : un état n'est jamais une couleur seule.
- Raison : sobre, monochrome hors du point, et tient dans une ligne dense.
- Options écartées : pastille neutre `--field` avec point ; pastille teintée par ton (dessin d'Alfred).
- Validation : par délégation de l'utilisateur, 2026-11-23 — docs/validation/components/Display-v1.html

## D-161 — Statut : six tons, dont « en attente » à point creux
- Date : 2026-11-23
- Portée : StatusBadge, StatusDot
- Décision : six tons : `neutral` (`--fg-3`), `pending` (point creux, contour `--fg-3`), `info`, `success`, `warning`, `danger`. `pending` sert à ce qui n'a pas commencé ou reste à configurer ; `warning` est réservé à un vrai avertissement.
- Raison : sans ton « en attente », les apps détournent `warning` pour ce qui reste simplement à faire.
- Options écartées : cinq tons seulement.
- Validation : par délégation de l'utilisateur, 2026-11-23 — docs/validation/components/Display-v1.html

## D-162 — Point de statut seul : nom obligatoire et info-bulle
- Date : 2026-11-23
- Portée : StatusDot
- Décision : `StatusDot` affiche le point seul, là où le libellé ne tient pas (colonne étroite, sidebar). Son option `label` est obligatoire : elle donne le nom accessible (`role="img"`) et le texte d'une info-bulle, montrée au survol et au focus. Le point est donc joignable au clavier, dans une cible de 24 px.
- Raison : un état n'est jamais une couleur seule, même sans libellé visible.
- Options écartées : point toujours décoratif ; `label` facultatif.
- Validation : par délégation de l'utilisateur, 2026-11-23 — docs/validation/components/Display-v1.html

## D-163 — Avatar : fond neutre, trois tailles
- Date : 2026-11-23
- Portée : Avatar
- Décision : l'avatar est un cercle de 24, 32 ou 40 px (`sm`, `md`, `lg`, défaut `md`) : l'image fournie, ou à défaut les initiales en `--fw-semibold` sur fond neutre (`--field`, `--selected` dans la sidebar). Initiales : première lettre du premier et du dernier mot qui commencent par une lettre ; « ? » sinon. Une image qui ne charge pas laisse la place aux initiales.
- Raison : style monochrome ; la couleur ne porte que du sens, pas l'identité d'une personne.
- Options écartées : fond teinté calculé à partir du nom.
- Validation : par délégation de l'utilisateur, 2026-11-23 — docs/validation/components/Display-v1.html

## D-164 — Barre de progression : 4 px, libellé au-dessus
- Date : 2026-11-23
- Portée : ProgressBar
- Décision : rail de 4 px en `--field`, rayon plein, remplissage `--accent`. Le libellé est au-dessus, la valeur à droite (« 60 % », ou « 18 / 30 » si `max` n'est pas 100). Ton facultatif `warning` ou `danger` pour un seuil franchi. Sans `value`, la barre est indéterminée : un segment défile, fixe à demi opaque si l'utilisateur réduit les animations (comme D-084).
- Raison : discrète, proche de la barre de 2 px des résultats (D-084).
- Options écartées : rail de 6 px.
- Validation : par délégation de l'utilisateur, 2026-11-23 — docs/validation/components/Display-v1.html

## D-165 — Squelette : fixe, affiché après 200 ms
- Date : 2026-11-23
- Portée : Skeleton
- Décision : un squelette est une forme immobile en `--field` : ligne (10 px de haut, rayon 4 px), cercle, ou bloc (rayon 8 px). Un groupe de squelettes (`SkeletonGroup`) porte `aria-busy` et le nom « Chargement… », et n'apparaît qu'après 200 ms (option `delay`) pour éviter un clignotement quand la réponse est rapide.
- Raison : pas d'animation de résultats (D-026, D-084) ; le délai évite un flash inutile.
- Options écartées : pulsation douce ; affichage sans délai par défaut.
- Validation : par délégation de l'utilisateur, 2026-11-23 — docs/validation/components/Display-v1.html

## D-166 — État vide : icône de 32 px, titre, phrase, action
- Date : 2026-11-23
- Portée : EmptyState
- Décision : l'état vide est centré : icône facultative de 32 px en `--fg-3`, sans fond ; titre en `--fg`, `--fw-medium` ; phrase facultative en `--fg-2`, `--fs-sm` ; action principale facultative (emplacement `action`, qui reçoit un `Button` variante `primary`). La taille `compact` retire l'icône et réduit les marges, pour un panneau. Les messages centrés de Table et List (D-085, D-086) utilisent ce composant sans icône.
- Raison : c'est la règle `empty` de ListPage ; l'icône seule reste sobre.
- Options écartées : icône dans un cercle `--field` de 48 px.
- Validation : par délégation de l'utilisateur, 2026-11-23 — docs/validation/components/Display-v1.html

## D-167 — Lien : toujours souligné
- Date : 2026-11-23
- Portée : Link
- Décision : un lien est en `--accent-text`, souligné (1 px, 2 px au survol). Une adresse externe (`http:`, `https:`, `mailto:`) s'ouvre hors de l'app, porte une flèche de 12 px et le texte caché « S'ouvre dans le navigateur ». Sans `href`, `Link` est un bouton à l'apparence de lien, pour une action secondaire dans une phrase.
- Raison : WCAG 1.4.1 : dans un texte, un lien ne se distingue pas par la couleur seule.
- Options écartées : souligné au survol seulement.
- Validation : par délégation de l'utilisateur, 2026-11-23 — docs/validation/components/Display-v1.html

## D-168 — Code : fond `--field` ; séparateur d'un trait
- Date : 2026-11-23
- Portée : Code, Divider
- Décision : `Code` en ligne est en `--font-mono` à 0,92 em, sur fond `--field`, rayon 4 px. En bloc (`block`), fond `--field`, rayon 8 px, retours à la ligne gardés, défilement horizontal, joignable au clavier avec un nom accessible. `Divider` est un trait `--line` de 1 px, horizontal (marges de 12 px) ou vertical, décoratif (`role="separator"`).
- Raison : une valeur technique se distingue du texte qui l'entoure.
- Options écartées : chasse fixe seule, sans fond ; option `plain`.
- Validation : par délégation de l'utilisateur, 2026-11-23 — docs/validation/components/Display-v1.html

## D-169 — List, Table et Sidebar reprennent ces composants
- Date : 2026-11-23
- Portée : List, Table, Sidebar
- Décision : le statut de List est rendu par `StatusBadge` ; le compte de la Sidebar par `Avatar` (taille `sm`, fond `--selected`) quand l'app ne fournit pas de visuel ; les squelettes de List et Table par `Skeleton`, sans délai, comme avant (D-084) ; les messages centrés de Table et List par `EmptyState`. Le rendu ne change pas. Dans un `Table`, une cellule de statut reçoit un `StatusBadge` ou un `StatusDot`.
- Raison : un seul dessin par élément, sans doublon.
- Options écartées : garder des copies internes.
- Validation : par délégation de l'utilisateur, 2026-11-23 — docs/validation/components/Display-v1.html

## D-110 — Modèle Action : les champs
- Date : 2026-11-23
- Portée : ActionBar
- Décision : une action est une donnée `{ id, label, icon?, onPress, primary?, danger?, confirm?, shortcut?, isDisabled?, isHidden? }`. `confirm` est un texte (la question) ou `{ title, message?, confirmLabel? }`. `shortcut` est seulement affiché (info-bulle, menu) ; l'app déclare le raccourci elle-même. `onPress` peut rendre une promesse.
- Raison : l'app décrit ce que fait l'action ; Socle choisit sa forme. Les noms suivent Socle (`onPress`, `isDisabled`).
- Options écartées : bascule de vue dans le modèle (`group`, `selected` : les vues vont dans `Tabs`, D-021) ; message de réussite (`success` : les notifications restent au gabarit, D-115).
- Validation : docs/validation/components/ActionBar-v1.html

## D-111 — Modèle Action : six zones et une règle par zone
- Date : 2026-11-23
- Portée : ActionBar, layout-rules
- Décision : `ActionBar` reçoit une `zone` parmi `topbar`, `header`, `toolbar`, `section`, `row` et `empty`. La règle de la zone décide de la forme : action principale en `Button` à texte, actions à icône en `IconButton` (3 au plus en `topbar`, `header`, `toolbar` ; 2 en `section` ; voir D-113 pour `row`), le reste dans le menu « … ». Ordre : icônes, « … », action principale tout à droite. Une seule action principale par zone (la première marquée) ; une action `danger` n'est jamais principale ni icône. `isHidden` retire l'action ; `isDisabled` la garde à sa place. En `empty`, seule l'action principale s'affiche.
- Raison : les gabarits ne posent plus de boutons ; la même donnée prend la bonne forme partout.
- Options écartées : fusionner `header` et `toolbar`.
- Validation : docs/validation/components/ActionBar-v1.html

## D-112 — Modèle Action : action principale en icône dans la barre du haut
- Date : 2026-11-23
- Portée : ActionBar (zone `topbar`)
- Décision : dans la zone `topbar`, l'action principale reste un bouton-icône, placé en premier. Sans icône, elle va en tête du menu « … » (partie remplacée par D-220 : sans icône, elle est à texte). La spec AppShell (boutons-icônes uniquement) ne change pas.
- Raison : respecter AppShell aujourd'hui ; P13 pourra ajouter le texte en option, sans casser cette règle.
- Options écartées : bouton à texte dans la barre du haut dès maintenant.
- Validation : docs/validation/components/ActionBar-v1.html

## D-113 — Modèle Action : action principale d'une section en bouton secondaire
- Date : 2026-11-23
- Portée : ActionBar (zone `section`)
- Décision : dans la zone `section`, l'action principale est un `Button` `secondary` de taille `sm`.
- Raison : un seul bouton plein par écran reste lisible ; un panneau a souvent plusieurs sections.
- Options écartées : bouton principal plein.
- Validation : docs/validation/components/ActionBar-v1.html

## D-114 — Modèle Action : une icône puis « … » dans une ligne
- Remplacée en partie par D-807 (8.0.0).
- Date : 2026-11-23
- Portée : ActionBar (zone `row`)
- Décision : dans la zone `row`, deux contrôles au plus (D-066) : une icône, puis « … » s'il reste des actions. Si la ligne n'a que deux actions, toutes deux à icône et sans danger, elles s'affichent en deux icônes. `primary` n'a pas d'effet dans une ligne. Le gabarit (Table, List) garde la règle d'apparition au survol et le clic droit (D-066).
- Raison : respecter D-066 ; une ligne reste calme.
- Options écartées : deux icônes puis « … » (trois contrôles).
- Validation : docs/validation/components/ActionBar-v1.html

- Assouplie par D-679 : dans une ligne `item` de `SettingsPage`, l’action `primary` devient un bouton à texte visible.
## D-115 — Modèle Action : danger dans « … », après un trait, confirmé
- Remplacée en partie par D-807 (8.0.0).
- Date : 2026-11-23
- Portée : ActionBar
- Décision : une action `danger` va toujours dans le menu « … », en dernier, après un séparateur, en rouge (D-049), sans titre de groupe. Elle est toujours confirmée ; une action non danger l'est si elle a `confirm`. La question par défaut est « {label} ? » ; le bouton de confirmation reprend le libellé de l'action.
- Raison : suivre D-049 ; le rouge et la confirmation suffisent à signaler le risque.
- Options écartées : titre « Actions définitives » au-dessus des actions danger.
- Validation : docs/validation/components/ActionBar-v1.html

## D-116 — Modèle Action : exécution (confirmation, attente, erreur)
- Date : 2026-11-23
- Portée : ActionBar
- Décision : au clic, `ActionBar` confirme si besoin (D-115), appelle `onPress`, puis montre l'attente tant que la promesse court (`isPending` du bouton). Une erreur, levée ou rejetée, est rendue à `onError(action, error)` ; `onDone(action)` est appelé après une réussite. `ActionBar` n'affiche aucune notification : le gabarit les branche (P6). Pendant l'attente, l'action ne se relance pas.
- Raison : aucune dépendance aux notifications ; les gabarits du lot 2 gardent la main sur le message.
- Options écartées : notifications de réussite et d'échec dans `ActionBar` (champ `success`).
- Validation : docs/validation/components/ActionBar-v1.html

## D-117 — Modèle Action : petit écran
- Date : 2026-11-23
- Portée : ActionBar
- Décision : sous 640 px (D-013), dans les zones `topbar`, `header` et `toolbar`, les icônes passent dans « … » ; l'action principale reste visible (bouton à texte, ou icône en `topbar`). Les zones `section`, `row` et `empty` ne changent pas.
- Raison : la barre tient sur un téléphone, et l'action attendue reste en vue.
- Options écartées : garder une icône avant « … » sur mobile.
- Validation : docs/validation/components/ActionBar-v1.html

## D-118 — Modèle Action : attente d'une action à icône
- Date : 2026-11-23
- Portée : ActionBar
- Décision : une action à icône qui attend sa promesse prend l'état `isPending` d'`IconButton` (D-107) : roue, focus gardé, `aria-busy`. Une entrée du menu « … » ferme le menu tout de suite ; l'attente n'y est pas montrée.
- Raison : une seule règle d'attente pour `Button` et `IconButton`. La question posée proposait « désactivé et `aria-busy` », car `IconButton` n'avait pas de chargement ; P1 l'a ajouté le même jour (D-107).
- Options écartées : bouton-icône désactivé sans roue.
- Validation : docs/validation/components/ActionBar-v1.html

## D-150 — Toasts : moteur React Aria, sans sonner
- Date : 2026-11-23
- Portée : Toast
- Décision : les toasts reposent sur le Toast de React Aria (`UNSTABLE_ToastRegion`, `UNSTABLE_ToastQueue`), déjà dans les dépendances. Socle l'enveloppe : les apps n'importent jamais React Aria ni le préfixe `UNSTABLE_`. La librairie sonner n'entre pas dans socle-ui.
- Raison : React Aria gère déjà la file, la minuterie, la pause, la région F6 et le retour du focus ; sonner ajouterait une dépendance à restyler.
- Options écartées : garder sonner ; tout écrire nous-mêmes.
- Validation : par délégation de l'utilisateur, 2026-11-23 — docs/validation/components/Notifications-v1.html

## D-151 — Toasts : carte neutre, l'icône porte le ton
- Date : 2026-11-23
- Portée : Toast
- Décision : un toast est une carte `--surface-raised`, trait `--line`, rayon 12 px (D-040), ombre `--shadow-lg`, 360 px de large au plus. Seule l'icône de 16 px prend la couleur du ton. Titre en `--fw-semibold`, texte en `--fs-sm` `--fg-2`.
- Raison : style monochrome (D-001) ; même surface que tout ce qui flotte.
- Options écartées : fond teinté par le ton ; sombre constant comme l'info-bulle.
- Validation : par délégation de l'utilisateur, 2026-11-23 — docs/validation/components/Notifications-v1.html
- Complétée par D-820 : un anneau autour de la croix montre le temps restant ; `mark` remplace l'icône.

## D-152 — Notifications : quatre tons
- Date : 2026-11-23
- Portée : Toast, NotificationCenter
- Décision : quatre tons, `success`, `info` (par défaut), `warning` et `danger`, avec les tokens `--success`, `--info`, `--warning`, `--danger` et une icône propre à chacun. Le ton est aussi dit au lecteur d'écran (« Succès », « Information », « Alerte », « Erreur »).
- Raison : les tokens existent déjà ; une alerte n'est ni un succès ni une erreur.
- Options écartées : trois tons, sans alerte.
- Validation : par délégation de l'utilisateur, 2026-11-23 — docs/validation/components/Notifications-v1.html

## D-153 — Toasts : durée
- Date : 2026-11-23
- Portée : Toast
- Décision : un toast reste 5 s, ou 8 s s'il porte une action. Un toast `danger` reste jusqu'à sa fermeture. L'option `duration` le règle par appel (5 s au minimum ; `null` : jusqu'à fermeture). La minuterie s'arrête au survol, au focus et quand la fenêtre perd le focus.
- Raison : temps de lecture suffisant (WCAG 2.2.1) ; une erreur ne disparaît pas avant d'être lue.
- Options écartées : 8 s pour toute erreur (Alfred).
- Validation : par délégation de l'utilisateur, 2026-11-23 — docs/validation/components/Notifications-v1.html
- Remplacée en partie par D-820 : 12 s pour une erreur, 8 s pour une alerte, arrêt vrai quand la fenêtre est inactive.

## D-154 — Toasts : pile de trois, en bas à droite
- Date : 2026-11-23
- Portée : Toast
- Décision : les toasts s'empilent en bas à droite, à 16 px des bords, 8 px entre eux, le plus récent en bas. Trois sont visibles au plus : au-delà, le plus ancien se ferme (il reste dans le centre). Sur mobile, la pile prend la largeur, au-dessus de la barre d'onglets. Entrée par un fondu et un glissement de 8 px (`--dur-base`) ; sortie immédiate, car React Aria retire le toast ; rien ne bouge si l'utilisateur réduit les animations.
- Raison : une pile courte ne cache pas le contenu ; le centre garde ce qui sort.
- Options écartées : quatre ou cinq visibles ; file d'attente qui ressort les anciens toasts.
- Validation : par délégation de l'utilisateur, 2026-11-23 — docs/validation/components/Notifications-v1.html
- Remplacée en partie par D-820 : la sortie est animée.

## D-155 — Toasts : une action au plus
- Date : 2026-11-23
- Portée : Toast
- Décision : un toast a une action texte au plus (« Annuler », « Réessayer »), un `Button` petit et secondaire, et toujours la croix « Fermer la notification ». Choisir l'action ferme le toast.
- Raison : un toast reste lisible d'un coup d'œil ; plus d'actions demandent une page ou un dialogue.
- Options écartées : deux actions (Alfred).
- Validation : par délégation de l'utilisateur, 2026-11-23 — docs/validation/components/Notifications-v1.html
- Complétée par D-822 : une seconde action existe, au centre seulement.

## D-156 — Notifications : toast et centre liés
- Date : 2026-11-23
- Portée : Toast, NotificationCenter
- Décision : par défaut, `notify()` montre un toast et ajoute une ligne au centre. `history: false` donne un toast seul (confirmation triviale : « Lien copié ») ; `toast: false` donne une ligne seule (événement de fond). L'action d'un toast expire avec lui et ne passe pas dans le centre ; une ligne du centre peut s'ouvrir (option `onOpen`).
- Raison : une seule fonction pour l'app ; un « Annuler » tardif depuis le centre serait trompeur.
- Options écartées : reprendre l'action dans le centre ; deux fonctions séparées.
- Validation : par délégation de l'utilisateur, 2026-11-23 — docs/validation/components/Notifications-v1.html
- Remplacée en partie par D-822 : la ligne du centre garde l'action.

## D-157 — Centre de notifications : cloche, compteur et panneau
- Date : 2026-11-23
- Portée : NotificationCenter
- Décision : le centre s'ouvre depuis un bouton-icône cloche dans les `actions` de la barre du haut. Une pastille `--accent` (texte `--accent-fg`, `--fs-xs`, rayon plein) montre le nombre de non-lus, « 9+ » au-delà de 9, et disparaît à 0. Le panneau est ancré sous la cloche, 380 px de large, sur `--surface-raised` avec rayon 12 px et `--shadow-md` ; il est plein écran sur mobile. L'ouvrir marque tout comme lu ; les points de non-lu restent visibles jusqu'à sa fermeture.
- Raison : le nombre dit l'urgence ; la couleur d'accent signale le non-lu (D-044).
- Options écartées : simple point ; panneau dans la colonne de détail.
- Validation : par délégation de l'utilisateur, 2026-11-23 — docs/validation/components/Notifications-v1.html

## D-158 — Centre de notifications : contenu et mémoire
- Date : 2026-11-23
- Portée : NotificationCenter
- Décision : en-tête « Notifications » et « Tout effacer ». Lignes groupées par jour (« Aujourd'hui », « Hier », puis la date), la plus récente en haut. Une ligne : icône du ton, titre, texte, « heure · source » en `--fg-3`, point de non-lu de 6 px, et × au survol ou au focus pour la retirer. État vide : « Aucune notification ». La file garde 100 notifications en mémoire ; l'app peut fournir `initial` et suivre `onChange` pour les garder entre deux ouvertures.
- Raison : l'historique se lit comme une liste ; la persistance dépend de chaque app.
- Options écartées : persistance intégrée au stockage local.
- Validation : par délégation de l'utilisateur, 2026-11-23 — docs/validation/components/Notifications-v1.html

## D-159 — Pas de bandeau pleine largeur ; avenir de FeedbackBanner
- Date : 2026-11-23
- Portée : global (layout-rules)
- Décision : aucune app n'affiche de bandeau pleine largeur sous la barre du haut. Un état durable de la page ou de l'app (hors ligne, lecture seule) se signale dans la barre du haut, par un indicateur compact. Un message local reste un encart dans le contenu (comme D-085). Le résultat d'une action va dans un toast. L'indicateur de barre du haut et l'encart feront chacun une proposition à part ; l'apparence `bar` de `FeedbackBanner` (Alfred) n'a pas d'équivalent. L'indicateur de barre du haut, défini par D-251, est retiré par D-253 : la partie « indicateur compact » de cette décision est remplacée par D-253.
- Raison : choix de l'utilisateur ; un bandeau décale tout le contenu et se confond avec la barre.
- Options écartées : bandeau pleine largeur.
- Validation : par délégation de l'utilisateur, 2026-11-23 — docs/validation/components/Notifications-v1.html

## D-120 — Dialog : quatre tailles fixes
- Date : 2026-11-23
- Portée : Dialog
- Décision : la largeur d'une modale suit le type de contenu, avec quatre tailles fixes : `sm` 400 px (question courte, confirmation), `md` 560 px par défaut (formulaire court), `lg` 800 px (tableau, aperçu), `xl` 1080 × 720 px. En `xl`, le corps n'a pas de marge intérieure, pour recevoir un gabarit (SettingsPage, D-015). Toutes les tailles restent à 32 px au moins des bords de la fenêtre et le corps défile au-delà.
- Raison : une largeur fixe ne saute pas pendant la saisie, et quatre tailles couvrent les usages relevés dans Alfred.
- Options écartées : largeur au contenu (320 à 800 px) ; deux largeurs (480 et 880 px).
- Validation : docs/validation/components/Dialog-v1.html
- Note : la taille fixe `xl` est remplacée par D-555 (75 % de la fenêtre) ; le reste tient.

## D-121 — Dialog : petit écran, centrée ou plein écran
- Date : 2026-11-23
- Portée : Dialog
- Décision : sur mobile (≤ 640 px, D-013), `sm` et `md` restent centrées, sur toute la largeur moins 16 px de marge ; `lg` et `xl` passent en plein écran, sans rayon. Les boutons du pied se partagent alors la largeur.
- Raison : c'est la règle déjà prise pour les Réglages (D-015), et une petite question n'a pas besoin de tout l'écran.
- Options écartées : feuille qui monte du bas pour toutes ; tout en plein écran.
- Validation : docs/validation/components/Dialog-v1.html

## D-122 — Dialog : clic hors de la modale, sauf saisie commencée
- Date : 2026-11-23
- Portée : Dialog
- Décision : un clic sur le fond ferme la modale, sauf si une saisie a commencé depuis son ouverture : la modale fait alors un court rebond et reste ouverte. Échap et le × ferment toujours. Pendant une action en cours (`isBusy`), rien ne la ferme.
- Raison : un clic égaré ne fait jamais perdre une saisie, et une modale de consultation se ferme vite.
- Options écartées : le clic hors ferme toujours ; le clic hors ne ferme jamais.
- Validation : docs/validation/components/Dialog-v1.html

## D-123 — Dialog : traits seulement quand le corps défile
- Date : 2026-11-23
- Portée : Dialog
- Décision : aucun trait entre l'en-tête, le corps et le pied quand tout tient. Quand le corps défile, un trait `--line` apparaît sous l'en-tête dès qu'on a défilé, et au-dessus du pied tant qu'il reste du contenu en dessous. En `xl`, le trait sous l'en-tête est toujours là (le gabarit a sa propre navigation).
- Raison : pas de décoration inutile (principes), et le trait garde son sens « il y a plus ».
- Options écartées : traits toujours présents.
- Validation : docs/validation/components/Dialog-v1.html

## D-124 — Dialog : même ordre des boutons partout
- Date : 2026-11-23
- Portée : Dialog, confirmation
- Décision : le pied est calé à droite, avec « Annuler » (`secondary`) puis l'action (`primary` ou `danger`) tout à droite, sur macOS, Windows et le web.
- Raison : les apps web et multiplateformes, dont l'inspiration, gardent cet ordre partout, et une même app ne change pas d'un poste à l'autre.
- Options écartées : ordre selon le système (action principale à gauche sous Windows).
- Validation : docs/validation/components/Dialog-v1.html

## D-125 — Dialog : focus à l'ouverture
- Date : 2026-11-23
- Portée : Dialog, confirmation
- Décision : à l'ouverture, le focus va à l'élément marqué `autoFocus`, sinon au premier champ du corps, sinon à la modale elle-même (le lecteur d'écran lit le titre). Dans une confirmation, il va à « Annuler ». À la fermeture, il revient à l'élément qui a ouvert la modale.
- Raison : on tape tout de suite dans un formulaire, et Entrée ne déclenche jamais une suppression par erreur.
- Options écartées : premier élément focusable (souvent le ×) ; action principale.
- Validation : docs/validation/components/Dialog-v1.html

## D-126 — Confirmation : sobre, sans × ni icône
- Date : 2026-11-23
- Portée : confirmation
- Décision : une confirmation est une modale `sm` avec un titre, une phrase facultative et deux boutons. Elle n'a ni × ni icône d'alerte : seul le bouton `danger` porte le danger. Rôle `alertdialog`.
- Raison : monochrome et sans décoration (principes), et « Annuler » rend le × inutile.
- Options écartées : icône d'alerte rouge ; Dialog `sm` ordinaire avec ×.
- Validation : docs/validation/components/Dialog-v1.html

## D-127 — Confirmation : affichée par `SocleProvider`
- Date : 2026-11-23
- Portée : confirmation, SocleProvider
- Décision : `SocleProvider` affiche la confirmation. `useConfirm()` renvoie seulement la fonction `confirm(options)`, qui rend une promesse de `true` (confirmé) ou `false` (annulé). Une seule confirmation est ouverte à la fois : une nouvelle demande annule la précédente (`false`).
- Raison : l'app n'a rien à placer dans chaque écran, et deux confirmations ne peuvent pas s'empiler par erreur.
- Options écartées : le hook renvoie aussi un élément que l'écran doit rendre.
- Validation : docs/validation/components/Dialog-v1.html

## D-128 — Confirmation : action longue et erreur sur place
- Date : 2026-11-23
- Portée : confirmation
- Décision : l'option facultative `onConfirm` (fonction asynchrone) garde la confirmation ouverte pendant l'action : le bouton passe en chargement (D-105), « Annuler », Échap et le clic hors sont bloqués. Si l'action échoue, son message s'affiche en rouge au-dessus du pied, annoncé au lecteur d'écran, et le bouton redevient actif pour réessayer. Si elle réussit, la confirmation se ferme et la promesse rend `true`. Sans `onConfirm`, la confirmation se ferme tout de suite.
- Raison : l'utilisateur voit le résultat là où il a agi, sans dépendre des notifications.
- Options écartées : fermer tout de suite et montrer la suite par une notification.
- Validation : docs/validation/components/Dialog-v1.html

## D-130 — Champs : surface et bord marqué ; libellé, aide et erreur
- Date : 2026-11-23
- Portée : Field (TextField, TextArea, Select, ComboBox)
- Décision :
  - Le cadre d'un champ a le fond `--surface` et un bord de 1 px `--line-strong` ; au survol, le bord passe en `--fg-3` ; au focus, anneau `--accent` de 2 px (comme la barre de recherche, D-073). En erreur, le bord passe en `--danger`.
  - Le libellé est en `--fs-sm`, `--fw-medium`, `--fg`. L'aide est en `--fs-sm`, `--fg-3`. L'erreur est en `--fs-sm`, `--danger`, et prend la place de l'aide : une seule ligne sous le champ.
- Raison : un champ se distingue d'un bouton secondaire (fond `--field`) et garde la forme de la barre de recherche ; un libellé net mais discret.
- Options écartées : fond `--field` sans bord (ressemble à un bouton) ; fond `--field` et bord `--line` (contraste du bord sous 3:1) ; libellé `--fs-md` en `--fg-2` ; aide gardée sous l'erreur.
- Validation : docs/validation/components/FormFields-v1.html

## D-131 — Champs : lecture seule en cadre gris, avec cadenas
- Date : 2026-11-23
- Portée : Field (TextField, TextArea, Select, ComboBox)
- Décision : un champ en lecture seule garde son cadre, avec le fond `--surface-side`, le bord `--line` et un cadenas de 14 px en `--fg-3` à droite. Le texte reste en `--fg` et se sélectionne. Il prend le focus, sans anneau de modification, et n'a pas d'état de survol.
- Raison : on voit que c'est un champ figé, et on peut copier sa valeur.
- Options écartées : texte nu sans cadre ; bord en pointillé.
- Validation : docs/validation/components/FormFields-v1.html

## D-132 — Champs : le composant vérifie, au moment fixé par D-022
- Date : 2026-11-23
- Portée : Field (TextField, TextArea, Select, ComboBox)
- Décision : un champ accepte `isRequired` et `validate`, et vérifie seul. L'erreur s'affiche quand on quitte un champ qu'on a modifié, ou à l'envoi du formulaire ; jamais pendant la frappe. Elle se met à jour quand on quitte à nouveau le champ. À l'envoi, le focus va au premier champ en erreur. L'app peut aussi imposer une erreur (option `error`, par exemple une réponse du serveur) ; elle s'affiche tout de suite. Un champ obligatoire vide reçoit le message « Ce champ est obligatoire. » du dictionnaire (D-089). Précise D-022 : un champ quitté sans modification n'affiche pas d'erreur avant l'envoi.
- Raison : la règle de D-022 est écrite une fois, dans Socle, au lieu d'une fois par app.
- Options écartées : l'app seule passe le message d'erreur.
- Validation : docs/validation/components/FormFields-v1.html

## D-133 — Champs : cinq largeurs ; TextArea qui grandit
- Date : 2026-11-23
- Portée : Field (TextField, TextArea, Select, ComboBox)
- Décision :
  - Option `width` : `xs` 96 px (code, nombre), `sm` 160 px, `md` 240 px, `lg` 360 px, `full` (défaut : toute la largeur du conteneur). Un champ n'est jamais plus large que son conteneur.
  - `TextArea` commence à 3 lignes, grandit avec le texte jusqu'à 10 lignes, puis défile. Les deux bornes sont réglables par l'app (`minRows`, `maxRows`). Pas de poignée de redimensionnement.
- Raison : la largeur annonce la longueur attendue ; pas de défilement interne pour un texte court, pas de poignée à viser.
- Options écartées : champs toujours pleine largeur ; TextArea de hauteur fixe avec poignée.
- Validation : docs/validation/components/FormFields-v1.html

## D-134 — Select : liste flottante au style du Menu
- Date : 2026-11-23
- Portée : Select (et la liste de ComboBox)
- Décision : `Select` est un bouton au style du champ (D-130), avec la valeur à gauche et un chevron à droite, qui ouvre une liste flottante React Aria au style du Menu : rayon 12 px, éléments de `--row-h`, élément mis en avant en `--hover`, coche à droite sur la valeur choisie (D-050). La liste est au moins aussi large que le bouton. Taper des lettres saute à l'option qui commence par elles.
- Raison : même rendu sur macOS, Windows et web ; même liste que ComboBox.
- Options écartées : `<select>` natif (rendu propre à chaque système, peu stylable).
- Validation : docs/validation/components/FormFields-v1.html

## D-135 — Case et bouton radio : accent quand c'est coché
- Date : 2026-11-23
- Portée : Checkbox, CheckboxGroup, RadioGroup
- Décision : une case fait 16 px, rayon 4 px (D-040) ; un bouton radio fait 16 px, rond. Non coché : fond `--surface`, bord 1 px `--line-strong` (`--fg-3` au survol, `--danger` en erreur). Coché : fond et bord `--accent`, coche (ou point de 6 px) en `--accent-fg`. État mixte d'une case : un trait à la place de la coche. Le libellé est à droite, en `--fs-md`, `--fg`, avec une description facultative en dessous en `--fs-sm`, `--fg-3` ; un clic sur le libellé coche.
- Raison : l'accent porte l'état choisi, comme l'interrupteur actif ; le principe « l'accent ne porte que du sens » le permet.
- Options écartées : fond `--fg` (monochrome).
- Validation : docs/validation/components/FormChoices-v1.html — par délégation de l'utilisateur, 2026-11-23.

## D-136 — Interrupteur : une seule taille ; libellé selon le contexte
- Date : 2026-11-23
- Portée : Switch, PropertyRow, SettingsPage
- Décision : l'interrupteur fait 30 × 18 px, rond, partout (celui du panneau de détail). Éteint : fond `--selected` ; allumé : fond `--accent` ; pastille blanche de 14 px qui glisse en `--dur-fast`. Dans un formulaire, l'interrupteur est à gauche et son libellé à droite, comme une case. Dans une ligne (ligne de réglage, `PropertyRow`), le libellé est masqué et l'interrupteur calé à droite ; son nom accessible reprend le libellé de la ligne. `PropertyRow` (`action type "switch"`) utilise le composant `Switch`, sans changer son rendu.
- Raison : un seul interrupteur, partout le même ; la ligne donne déjà le libellé.
- Options écartées : 36 × 20 px dans un formulaire ; libellé toujours à gauche.
- Validation : docs/validation/components/FormChoices-v1.html — par délégation de l'utilisateur, 2026-11-23.

## D-137 — Interrupteur ou case : selon le moment où ça s'applique
- Date : 2026-11-23
- Portée : Switch, Checkbox
- Décision : un interrupteur s'applique tout de suite (D-007) : réglage, ligne du panneau de détail. Une case fait partie d'un formulaire qu'on envoie, ou d'une sélection (lignes d'un tableau). On ne met jamais un interrupteur dans un formulaire qui a un bouton d'envoi pour une valeur qui attend cet envoi.
- Raison : l'utilisateur sait si son geste agit tout de suite.
- Options écartées : laisser le choix à l'app.
- Validation : docs/validation/components/FormChoices-v1.html — par délégation de l'utilisateur, 2026-11-23.

## D-138 — Groupes de choix et Fieldset
- Date : 2026-11-23
- Portée : CheckboxGroup, RadioGroup, Fieldset
- Décision :
  - `RadioGroup` et `CheckboxGroup` portent leur propre libellé (au style de D-130), leurs options, puis l'aide ou l'erreur du groupe. Les options sont l'une sous l'autre par défaut, avec 4 px d'écart ; l'option `orientation="horizontal"` les met côte à côte (20 px d'écart), avec retour à la ligne, pour 2 ou 3 options courtes.
  - `Fieldset` regroupe des champs différents qui forment un tout (une adresse) : légende au style d'un libellé, champs avec 12 px d'écart, aide ou erreur du groupe en dessous. Il n'enveloppe pas un `RadioGroup` ou un `CheckboxGroup` seul.
- Raison : le rôle accessible du groupe (`radiogroup`, `group`) vient avec le composant ; une liste verticale se lit d'un coup d'œil.
- Options écartées : un seul `Fieldset` pour tous les groupes.
- Validation : docs/validation/components/FormChoices-v1.html — par délégation de l'utilisateur, 2026-11-23.

## D-140 — ComboBox : un seul composant, choix simple ou multiple, source locale ou asynchrone
- Date : 2026-11-23
- Portée : ComboBox
- Décision : un seul composant `ComboBox` couvre les trois cas. `selectionMode="single" | "multiple"` choisit le choix simple ou multiple (`"single"` par défaut). La source est soit locale (`items`), soit asynchrone (`loadItems(texte, signal)`). L'anatomie et le clavier sont les mêmes dans tous les cas.
- Raison : choix de l'utilisateur ; trois composants voisins dériveraient ; React Aria gère déjà le choix multiple dans un seul ComboBox, comme `selectionMode` du Menu.
- Options écartées : trois composants (`Combobox`, `MultiSelectCombobox`, `SearchCombobox`, comme dans Alfred).
- Validation : docs/validation/components/ComboBox-v1.html

## D-141 — ComboBox, SearchField, Select : choisir par le résultat
- Date : 2026-11-23
- Portée : ComboBox, SearchField, Select
- Décision : on choisit le composant par ce qu'il produit.
  - `SearchField` produit des critères (`{ text, tags }`) qui filtrent ou trient le tableau ou la liste de la page ; il va dans la `toolbar` (D-077).
  - Un filtre par propriété (statut, type, personne) est un bouton de filtre avec un `Menu` à choix, dans la `toolbar` (D-074).
  - `Select` choisit une valeur dans une liste fermée et courte (15 options environ), sans taper (spec Select).
  - `ComboBox` sert au-delà, ou dès qu'il faut chercher dans les options ou en choisir plusieurs.
  - `ComboBox` choisit une ou plusieurs valeurs d'un formulaire dans une liste plus longue, connue ou distante ; la valeur (un id ou une liste d'ids) est enregistrée avec le formulaire. Il va là où vont les champs (spec Field : `FormPage`, formulaire en modale, ligne de réglage), jamais dans la `toolbar`.
- Raison : choix de l'utilisateur ; deux règles nettes évitent deux composants pour le même besoin.
- Options écartées : ComboBox multiple autorisé comme filtre dans la `toolbar` (mode `compact` d'Alfred).
- Validation : docs/validation/components/ComboBox-v1.html

## D-142 — ComboBox : valeur libre en option
- Date : 2026-11-23
- Portée : ComboBox
- Décision : l'option facultative `allowsCustomValue` (désactivée par défaut) permet d'ajouter une valeur absente de la liste. Activée, la ligne « Ajouter « texte » » s'affiche en tête de liste quand aucun élément n'a exactement ce libellé (sans casse ni accents). Le premier élément trouvé reste mis en avant, et Entrée le choisit ; « Ajouter » est mis en avant seulement s'il n'y a aucun élément. Choisir « Ajouter » appelle `onCreate(texte)` : l'app crée l'élément (en local ou par son API) et le renvoie ; le ComboBox le choisit. Désactivée, seuls des éléments de la liste sont acceptés.
- Raison : choix de l'utilisateur ; même forme que « Rechercher « texte » » (D-074), et par défaut on ne garde que des valeurs connues.
- Options écartées : aucune valeur libre.
- Validation : docs/validation/components/ComboBox-v1.html

## D-143 — ComboBox : étiquettes toutes visibles, retour à la ligne
- Date : 2026-11-23
- Portée : ComboBox
- Décision : en choix multiple, chaque élément choisi est une étiquette dans le champ, avant le texte en cours (rayon de 4 px, D-040 ; × « Retirer <libellé> »). Quand elles ne tiennent plus sur une ligne, elles passent à la ligne et le champ grandit en hauteur ; toutes restent visibles. Le texte en cours garde au moins 60 px. Une étiquette trop longue est coupée à 200 px, avec une info-bulle.
- Raison : choix de l'utilisateur ; dans un formulaire, on doit voir tout ce qu'on enregistre ; « +n » (D-078) sert une barre d'outils à largeur fixe.
- Options écartées : « +n » comme la barre de recherche.
- Validation : docs/validation/components/ComboBox-v1.html

## D-144 — ComboBox : élément choisi coché, liste ouverte en choix multiple
- Date : 2026-11-23
- Portée : ComboBox
- Décision : un élément choisi reste dans la liste, avec la coche en fin de ligne (D-050). En choix multiple, un clic ou Entrée ajoute ou retire l'élément ; la liste reste ouverte et le texte en cours se vide. En choix simple, le choix remplace le texte du champ et ferme la liste.
- Raison : choix de l'utilisateur ; même règle que le Menu à choix (D-050) ; on retire aussi un choix depuis la liste.
- Options écartées : élément choisi retiré de la liste.
- Validation : docs/validation/components/ComboBox-v1.html

## D-145 — ComboBox : source locale filtrée à chaque lettre, source asynchrone au rythme de la recherche
- Date : 2026-11-23
- Portée : ComboBox
- Décision : source locale (`items`) : la liste se filtre à chaque lettre, sans délai ; un élément reste s'il contient le texte (sans casse ni accents, D-074) ; la liste montre 8 lignes, puis défile. Source asynchrone (`loadItems(texte, signal)`) : la demande part à partir de 2 caractères, après 300 ms sans frappe (D-080) ; seule la réponse à la dernière saisie s'affiche, et les demandes périmées sont abandonnées par `signal` ; l'attente se montre dans le champ et par la ligne « Recherche… » (D-081) ; une erreur se montre par la ligne « Résultats indisponibles » avec « Réessayer » (D-082). Sous 2 caractères, la liste ouverte affiche « Tapez au moins 2 caractères ». Le texte cherché passe en gras dans les éléments (D-087).
- Raison : choix de l'utilisateur ; un seul rythme pour toutes les recherches distantes du design system.
- Options écartées : appel de l'API dès l'ouverture, sans texte.
- Validation : docs/validation/components/ComboBox-v1.html

## D-146 — ComboBox : un élément sur une ligne
- Date : 2026-11-23
- Portée : ComboBox
- Décision : un élément de la liste tient sur une ligne de `--row-h`, au style du Menu : icône facultative de 16 px à gauche (place réservée si un autre élément en a une, D-047), libellé, description courte facultative en `--fs-sm` et `--fg-3` juste après le libellé, coche en fin de ligne (D-050). Le libellé et la description se coupent avec « … » ; la description se coupe d'abord. Un élément peut être désactivé (opacité 40 %). Les éléments peuvent être groupés en sections titrées, comme le Menu.
- Raison : choix de l'utilisateur ; la description distingue deux homonymes sans doubler la hauteur de la liste.
- Options écartées : description sur une deuxième ligne ; libellé seul.
- Validation : docs/validation/components/ComboBox-v1.html

## D-147 — ComboBox : ouverture, clavier et sortie du champ
- Date : 2026-11-23
- Portée : ComboBox
- Décision : un chevron à droite du champ montre que c'est une liste ; il l'ouvre et la ferme. La liste s'ouvre aussi à la frappe et avec flèche bas ; elle ne s'ouvre pas au simple focus. Flèches haut et bas parcourent les éléments ; Entrée choisit ; Échap ferme la liste, puis rétablit le texte de la valeur choisie. En choix simple, quitter le champ avec un texte qui ne correspond à aucun élément rétablit le texte de la valeur choisie (ou vide le champ) : la valeur ne change jamais sans un choix. En choix multiple, Retour arrière dans un texte vide met en avant la dernière étiquette, un second appui la retire (comme D-071). La liste se place sous le champ, ou au-dessus si la place manque ; elle est au moins aussi large que le champ (D-134).
- Raison : comportements montrés dans la page de validation v1 et repris de la barre de recherche (D-071) et du Menu, pour un seul clavier dans le design system.
- Options écartées : liste ouverte au focus (Alfred) ; champ sans chevron (Combobox d'Alfred).
- Validation : docs/validation/components/ComboBox-v1.html

## D-330 — Garde-fous pour Biome : config partagée `socle-ui/biome`
- Date : 2026-11-23
- Portée : global (apps qui lintent avec Biome)
- Décision : socle-ui livre une config Biome dans `biome/` (export `socle-ui/biome`). L'app l'étend par le nom du package : `"extends": ["socle-ui/biome"]` dans son `biome.json`. Elle reprend les règles de `socle-ui/eslint-config` : imports interdits par `noRestrictedImports` (`react-aria-components`, `react-aria`, `@react-aria/*`, `@react-stately/*`, et tout chemin `socle-ui/…` sauf `styles.css`, `theme.css`, `eslint-config` et `biome`), puis deux règles en plugins GritQL (D-331, D-332). Les plugins se résolvent depuis le dossier de la config partagée (`resolutionKind: "config"`) : Biome 2.6 ou plus récent est requis. La config ne touche ni au formateur ni aux autres règles de l'app.
- Raison : Alfred lint avec Biome, pas ESLint ; une app ne doit pas recopier les garde-fous à la main, ni les voir dériver d'une version à l'autre.
- Options écartées : plugin Biome publié par manifeste (`biome-manifest.json`) : l'app devrait lister chaque règle en plus de l'`extends` ; ESLint en plus de Biome dans l'app : deux linters pour un seul besoin.
- Validation : par délégation de l'utilisateur, 2026-11-23

## D-331 — Biome : `style` et `className` interdits sur un composant Socle, reconnu par son nom
- Date : 2026-11-23
- Portée : global (config `socle-ui/biome`)
- Décision : le plugin `no-socle-override.grit` signale `style` et `className` posés directement sur une balise JSX dont le nom est un composant exporté par socle-ui (`Button`, `Sidebar.Item`…). La liste des noms est générée par `scripts/build-biome.js` à chaque build, depuis `src/index.ts` ; le fichier généré n'est pas suivi par git. Limites, connues et acceptées : un import renommé (`import { Button as B }`) échappe à la règle ; un composant d'une autre librairie qui porte le même nom qu'un composant Socle est signalé, et l'app écrit alors `// biome-ignore lint/plugin: <raison>`. Un attribut posé sur un élément passé en option (`icon={<span className="…" />}`) n'est pas signalé.
- Raison : un plugin GritQL de Biome ne voit pas le module entier : il ne relie pas une balise à son import, contrairement à la règle ESLint. La liste des exports est le meilleur substitut, et elle suit les versions toute seule.
- Options écartées : signaler tout composant en PascalCase (faux positifs sur les composants de l'app) ; plugin JavaScript de Biome (encore en préversion) ; script à part `socle-check-ts` : Biome couvre le besoin, un second outil serait oublié.
- Validation : par délégation de l'utilisateur, 2026-11-23

## D-332 — Biome : couleurs en dur dans le code et dans le CSS
- Date : 2026-11-23
- Portée : global (config `socle-ui/biome`)
- Décision : deux plugins reprennent le motif de `socle/no-hardcoded-color` et de `socle-check-css` (hex, `rgb()`, `rgba()`, `hsl()`, `hsla()`, `oklch()`, `oklab()`) : `no-hardcoded-color.grit` sur les chaînes, les attributs JSX et les gabarits du code ; `no-hardcoded-color-css.grit` sur les déclarations CSS. Une app sous Biome n'a donc pas besoin de `socle-check-css` ; les apps sous ESLint le gardent.
- Raison : Biome lit aussi le CSS ; un seul outil, une seule commande (`biome check`) dans l'app.
- Options écartées : garder `socle-check-css` à côté de Biome.
- Validation : par délégation de l'utilisateur, 2026-11-23

## D-333 — La config Biome est testée par `npm run check`
- Date : 2026-11-23
- Portée : dépôt de référence
- Décision : `scripts/check-biome.js` crée une app de test temporaire, y relie socle-ui dans `node_modules`, étend `socle-ui/biome` par le nom du package et lance `biome lint` sur `scripts/biome-fixtures/`. Chaque garde-fou doit se déclencher à la ligne attendue dans `bad.tsx` et `bad.css`, et rien ne doit être signalé dans `good.tsx` et `good.css`. Biome devient une dépendance de développement du dépôt.
- Raison : les noms de nœuds GritQL peuvent changer d'une version de Biome à l'autre ; une règle qui ne se déclenche plus doit faire échouer le check, pas passer en silence.
- Options écartées : test à la main dans Alfred.
- Validation : par délégation de l'utilisateur, 2026-11-23

## D-334 — Installation locale par yalc ; le `package.json` de l'app pointe sur `.yalc`
- Date : 2026-11-23
- Portée : global (installation)
- Décision : tant que le package n'est pas publié, une app l'installe par yalc : `npm run publish:local` ici, puis `npx yalc add socle-ui` dans l'app. `.yalc` et `yalc.lock` restent hors git ; le `package.json` de l'app se commite avec `"socle-ui": "file:.yalc/socle-ui"`. Un clone neuf de l'app refait d'abord `npm run publish:local` dans ce dépôt, puis `npx yalc add socle-ui` dans l'app. La marche à suivre est dans le README.
- Raison : yalc copie le package au lieu de le lier : une seule copie de React. Sans `.yalc` dans git, l'app ne commite pas de build.
- Options écartées : `.yalc` commité dans l'app (build dans l'historique, conflits) ; `yalc link` (lien symbolique, mêmes défauts que `npm link`) ; dépendance git par tag, gardée pour quand une CI devra installer l'app.
- Validation : par délégation de l'utilisateur, 2026-11-23

## D-335 — `npm run check` vérifie que les versions concordent
- Date : 2026-11-23
- Portée : dépôt de référence
- Décision : `scripts/check.js` échoue si la version de `package.json` diffère de celle de la dernière entrée datée de `CHANGELOG.md` (`## [x.y.z] — AAAA-MM-JJ`, la section `[Non publié]` n'est pas datée), ou de la constante `SOCLE_VERSION` de `src/index.ts`. Chaque version publiée a son tag `v<version>` sur `main`.
- Raison : la version de l'app se lit dans `package.json`, l'IA la lit dans `AI.md`, l'humain dans le CHANGELOG : elles doivent dire la même chose. Le contrôle a trouvé `SOCLE_VERSION` restée à 0.1.0.
- Options écartées : contrôle du tag git dans le check (un clone sans tags échouerait).
- Validation : par délégation de l'utilisateur, 2026-11-23

## D-170 — Valeurs typées : un type par donnée, format fixé par Socle
- Date : 2026-11-23
- Portée : FormattedValue, ListPage, DetailPanel
- Décision : une donnée s'affiche par son type : `text`, `longtext`, `number`, `money`, `percent`, `bytes`, `date`, `datetime`, `relative`, `duration`, `boolean`, `status`, `email`, `url`, `code`, `tags`. Socle fixe le format de la langue (« 1 234,50 € », « 20 nov. 2026 », « il y a 3 jours », « 1 h 5 min », « Oui »). Le statut devient un `StatusBadge` d'après une table clé → libellé et ton ; `email` et `url` deviennent des `Link` ; `code` un `Code` ; `tags` un texte « a, b, c ».
- Raison : l'app déclare ce qu'est la donnée, jamais comment l'écrire ; toutes les apps affichent alors les mêmes formats.
- Options écartées : fonction de rendu libre par colonne ; pastilles pour `tags` (aucun composant d'étiquette en lecture seule, et un texte suffit en liste).
- Validation : par délégation de l'utilisateur, 2026-11-23 — docs/validation/components/ListPage-v1.html

## D-171 — Valeurs typées : vide « — », illisible en texte brut
- Date : 2026-11-23
- Portée : FormattedValue
- Décision : une valeur vide (`null`, `undefined`, `""`, liste vide) s'affiche « — » en `--fg-3`, lu « vide ». Une valeur illisible pour son type (date invalide, nombre en texte libre) s'affiche telle quelle, sans erreur.
- Raison : une donnée imparfaite ne doit jamais casser une liste ni cacher l'information.
- Options écartées : cellule vide ; message d'erreur dans la cellule.
- Validation : par délégation de l'utilisateur, 2026-11-23 — docs/validation/components/ListPage-v1.html

## D-172 — Valeurs typées : le type fixe l'alignement, la largeur et le tri
- Date : 2026-11-23
- Portée : FormattedValue, ListPage
- Décision : nombres, montants, pourcentages, tailles, dates et durées sont alignés à droite en chiffres de largeur égale ; le reste à gauche. Chaque type a une largeur de colonne par défaut (de 80 à 160 px) ; texte, liens et étiquettes prennent la place restante. Le tri se fait sur la valeur (nombre, horodatage), jamais sur le texte affiché ; une valeur vide va toujours en dernier.
- Raison : l'app n'a plus à régler de largeur ni d'alignement, et « 9 » ne passe pas après « 10 ».
- Options écartées : largeur fixée par l'app à chaque colonne.
- Validation : par délégation de l'utilisateur, 2026-11-23 — docs/validation/components/ListPage-v1.html

## D-173 — ListPage : gabarit déclaratif qui dessine tous les états
- Date : 2026-11-23
- Portée : ListPage
- Décision : l'app passe des données (titre, lignes, colonnes typées, filtres, recherche, `Action`) ; le gabarit dessine l'en-tête, la barre, la liste (`Table` ou `List`), le pied, et les états chargement, vide, aucun résultat et erreur. Les lignes `undefined` signifient « premier chargement ».
- Raison : une page de liste se décrit en quelques lignes, et toutes les listes de toutes les apps se ressemblent.
- Options écartées : gabarit à zones libres (`header`, `toolbar`… en `ReactNode`), qui laisse chaque app réinventer les états ; chargement par une fonction `load` dans le gabarit, qui lie le gabarit à une façon de charger.
- Validation : par délégation de l'utilisateur, 2026-11-23 — docs/validation/components/ListPage-v1.html

## D-174 — ListPage : recherche et filtres dans la barre ; local par défaut, distant en option
- Date : 2026-11-23
- Portée : ListPage
- Décision : la barre porte la recherche (`SearchField`), puis trois filtres au plus en `Select`, première entrée « Tous les … ». Par défaut, le gabarit cherche, filtre, trie et découpe lui-même les lignes reçues. Avec `remote`, il ne touche à rien et signale `{ query, filters, sort, page }` à `onStateChange` ; l'app recharge.
- Raison : la plupart des listes tiennent en mémoire ; une grosse liste garde la même page en passant par son API.
- Options écartées : recherche dans la barre du haut (layout-rules : la recherche d'une liste n'y va pas) ; filtres en étiquettes dans la recherche.
- Validation : par délégation de l'utilisateur, 2026-11-23 — docs/validation/components/ListPage-v1.html

## D-175 — ListPage : pied à compteur, « Afficher plus » par défaut, pagination en option
- Date : 2026-11-23
- Portée : ListPage
- Décision : le pied montre le compteur à gauche. Par défaut (`more`), 50 lignes, « 50 sur 312 » et « Afficher plus » qui ajoute 50 lignes. En `pages`, « 1–50 sur 312 » et les boutons page précédente et suivante. Si tout tient, seulement « 12 éléments ». Une recherche ou un filtre ramène au début.
- Raison : c'est la règle `footer` de layout-rules ; « Afficher plus » garde la sélection et la position, la pagination sert aux très longues listes.
- Options écartées : défilement infini (pas de pied joignable, compteur caché) ; numéros de page.
- Validation : par délégation de l'utilisateur, 2026-11-23 — docs/validation/components/ListPage-v1.html

## D-176 — ListPage : vide sans barre ; aucun résultat avec « Effacer la recherche »
- Date : 2026-11-23
- Portée : ListPage
- Décision : sans aucune ligne ni critère, le gabarit montre l'en-tête puis un `EmptyState` (icône, titre, phrase, action `primary` de la page), sans barre ni pied. Avec des critères et aucun résultat, la barre reste et le message de `Table` ou `List` propose « Effacer la recherche », qui vide aussi les filtres.
- Raison : une barre de recherche sur une liste vide n'a rien à chercher ; un résultat vide doit se défaire en un clic.
- Options écartées : compteurs à zéro dans le pied ; bouton « Effacer les filtres » séparé.
- Validation : par délégation de l'utilisateur, 2026-11-23 — docs/validation/components/ListPage-v1.html

## D-177 — ListPage : filtres et tri mémorisés, recherche oubliée
- Date : 2026-11-23
- Portée : ListPage
- Décision : les filtres et le tri sont mémorisés par page (`storageId`, défaut : le titre), comme les largeurs de `Table` (D-067). La recherche repart vide à chaque ouverture.
- Raison : un filtre traduit une habitude de travail ; une recherche répond à un besoin du moment, et une recherche oubliée cacherait des lignes sans qu'on le voie.
- Options écartées : tout mémoriser ; ne rien mémoriser.
- Validation : par délégation de l'utilisateur, 2026-11-23 — docs/validation/components/ListPage-v1.html

## D-178 — ListPage : barre de sélection à la place de la barre d'outils
- Date : 2026-11-23
- Portée : ListPage
- Décision : en `selectionMode="multiple"`, dès qu'une ligne est cochée, la barre d'outils devient la barre de sélection : « 3 sélectionnés », bouton « Tout désélectionner », puis les actions de `selectionActions(rows)` en `ActionBar` zone `toolbar`, à droite. Décocher tout rend la barre d'outils.
- Raison : c'est la barre de sélection prévue par `Table` (anatomie, pièce 6), au même endroit que les outils, sans décaler la liste.
- Options écartées : barre flottante en bas de l'écran ; actions groupées dans l'en-tête.
- Validation : par délégation de l'utilisateur, 2026-11-23 — docs/validation/components/ListPage-v1.html

## D-180 — DetailPanel : forme déclarative, à côté de la forme à composants
- Date : 2026-11-23
- Portée : DetailPanel
- Décision : `DetailPanel` accepte, en option, des données au lieu d'enfants : `header` (en-tête de l'objet) et `sections` (sections et champs typés), plus les états `isLoading`, `hasError`, `onRetry`, `isNotFound` et `emptyMessage`. Le panneau dessine tout avec les pièces existantes (`DetailPanel.Section`, `PropertyRow`, `ActionBar`, `StatusBadge`, `Skeleton`, `EmptyState`). La forme à composants reste. Les deux formes s'excluent : avec `header` ou `sections`, les enfants ne sont pas acceptés (types TypeScript). Le panneau ne charge rien : l'app lit la sélection, charge l'objet et passe les états.
- Raison : une app « liste + détail » décrit son objet sans recomposer le panneau ; le chargement reste à l'app, qui seule connaît sa source. Validation : par délégation de l'utilisateur, 2026-11-23.
- Options écartées : nouveau composant `DetailView` (deux noms pour un seul panneau) ; fonction qui renvoie des éléments ; option `load(id)` dans le panneau (lié au transport de l'app).
- Validation : docs/validation/components/DetailPanel-v2.html

## D-181 — DetailPanel : en-tête de l'objet
- Remplacée en partie par D-811 (8.0.0).
- Date : 2026-11-23
- Portée : DetailPanel
- Décision : `header` = `{ title, subtitle?, status?, actions? }`. En haut du panneau, collé en haut pendant le défilement, séparé des sections par un trait `--line`. Ligne 1 : titre en `--fs-lg`, gras, sur deux lignes au plus (puis « … » et info-bulle) ; actions à droite, dessinées par `ActionBar` avec la règle de la zone `section` (2 icônes au plus, « … », action principale en `Button` `secondary` `sm`, D-113). Ligne 2 : statut en `StatusBadge`, puis sous-titre en `--fs-sm`, `--fg-2`, sur une ligne avec « … ». Le groupe d'actions est nommé « Actions sur {title} ».
- Raison : à 320 px, la règle `header` (3 icônes et bouton à texte) écrase le titre ; la zone `section` garde le titre lisible. Validation : par délégation de l'utilisateur, 2026-11-23.
- Options écartées : règle de la zone `header` ; actions sur une ligne à part sous le titre (plus haut, pour rien) ; actions dans l'en-tête d'AppShell (changerait AppShell).
- Validation : docs/validation/components/DetailPanel-v2.html

## D-182 — DetailPanel : champ typé
- Date : 2026-11-23
- Portée : DetailPanel
- Décision : un champ = `{ id?, label, value, type?, hideEmpty?, icon?, action?, details? }`, plus les options de format `ValueFormat` (D-170). La valeur est rendue par `FormattedValue`, comme les colonnes de ListPage : un type rend la même chose dans une liste et dans le panneau. Valeur vide : « — » (D-058), ou ligne masquée avec `hideEmpty`. `icon`, `action` (un des trois types de D-059) et `details` (ligne qui s'ouvre, D-060) sont ceux de `PropertyRow`. Le champ devient une `PropertyRow`.
- Raison : une seule définition des types pour tout le design system ; aucune mise en forme dans l'app. Validation : par délégation de l'utilisateur, 2026-11-23.
- Options écartées : formateur propre au panneau ; valeur `ReactNode` seule (l'app formate elle-même).
- Validation : docs/validation/components/DetailPanel-v2.html

## D-183 — DetailPanel : section déclarative ; résumé et section repliée par défaut
- Date : 2026-11-23
- Portée : DetailPanel
- Décision : une section = `{ id, title, fields?, content?, empty?, actions?, summary?, defaultCollapsed? }`. Elle montre ses champs, puis son contenu libre (un texte devient un paragraphe en `--fg`). Sans champ visible ni contenu, elle affiche `empty` en `--fg-3` (défaut : « Aucune information »). `actions` va à droite de la ligne du titre, hors du bouton qui replie, par `ActionBar` zone `section` (D-113). `summary` (`string` ou `{ label, tone }`) est un état court après le chevron, lisible même section repliée, en `StatusBadge`. `defaultCollapsed` replie la section tant que l'utilisateur ne l'a pas ouverte ; le choix de l'utilisateur est mémorisé (D-061). `summary`, `actions` et `defaultCollapsed` sont aussi ajoutés à `DetailPanel.Section`.
- Raison : les mêmes sections dans les deux formes ; le résumé évite d'ouvrir une section pour lire son état. Validation : par délégation de l'utilisateur, 2026-11-23.
- Options écartées : actions en pied de section (le pied garde le bouton à texte de la forme à composants, D-059) ; résumé en couleur seule.
- Validation : docs/validation/components/DetailPanel-v2.html

## D-184 — DetailPanel : chargement, erreur, introuvable, vide
- Date : 2026-11-23
- Portée : DetailPanel
- Décision : priorité, de haut en bas. (1) `hasError` sans données : message centré « Impossible de charger le détail », phrase, bouton « Réessayer » (`onRetry`) (comme D-085). (2) `isLoading` sans données : squelettes d'un titre et de six lignes à deux colonnes (`SkeletonGroup`, après 200 ms, D-165). (3) `isNotFound` : `EmptyState` compact « Élément introuvable », « Il a peut-être été supprimé. ». (4) Ni `header` ni `sections` : la phrase vide existante, ou `emptyMessage`. Avec des données : `isLoading` ajoute la barre fine de 2 px en haut (D-084) ; `hasError` ajoute sous l'en-tête le bandeau « Le détail n'a pas pu être mis à jour » avec « Réessayer » (D-085). « Données » = `header` ou `sections` fournis.
- Raison : les mêmes états que Table et List ; l'ancien détail reste lisible pendant un rechargement. Validation : par délégation de l'utilisateur, 2026-11-23.
- Options écartées : bandeau `danger` en rouge (Alfred) ; état introuvable laissé à l'app.
- Validation : docs/validation/components/DetailPanel-v2.html

## D-185 — DetailPanel : pas de déplacement des sections
- Date : 2026-11-23
- Portée : DetailPanel
- Décision : l'utilisateur replie les sections, mais ne les déplace pas (ni poignée, ni Alt+↑/↓). L'ordre est celui que donne l'app.
- Raison : besoin rare, coût élevé (glisser, clavier, mémoire de l'ordre) ; à revoir si une deuxième app le demande. Validation : par délégation de l'utilisateur, 2026-11-23.
- Options écartées : sections déplaçables comme dans Alfred (`PanelSections`).
- Validation : docs/validation/components/DetailPanel-v2.html

## D-190 — Formulaire déclaratif : l'app décrit les champs, Socle les dessine
- Date : 2026-11-23
- Portée : FormPage, formulaire en modale (`useOpenForm`)
- Décision : `FormPage` et `openForm` reçoivent les champs sous forme de données (`FormField`) : `type`, `name`, `label`, `description`, `isRequired`, `validate`, `defaultValue`, et les options propres au type. Types : `text`, `email`, `url`, `tel`, `password`, `number`, `textarea` (→ `TextField`, `TextArea`), `select` (→ `Select`), `combobox` (→ `ComboBox`), `radio` (→ `RadioGroup`), `checkbox` (→ `Checkbox`), `checkboxGroup` (→ `CheckboxGroup`), et le groupe `fieldset` (→ `Fieldset`, qui contient d'autres champs). Pas de type `switch` (D-137). Pas de date ni d'heure tant que Socle n'a pas de sélecteur. Pas de champ dessiné par l'app.
- Raison : deux apps qui décrivent le même formulaire obtiennent le même écran ; les règles de D-022 et D-130 à D-138 s'appliquent sans effort.
- Options écartées : composants enfants libres dans le gabarit ; type `custom` avec une fonction de rendu.
- Validation : docs/validation/components/FormPage-v1.html — par délégation de l'utilisateur, 2026-11-23.

## D-191 — Formulaire déclaratif : valeurs, largeurs et disposition
- Date : 2026-11-23
- Portée : FormPage, formulaire en modale
- Décision :
  - Valeur rendue par type : texte (`string`, sans espaces autour, sauf `password` ; `""` si vide) ; `number` (`number` ou `null`, virgule acceptée) ; `select`, `radio`, `combobox` simple (`string` ou `null`) ; `combobox` multiple et `checkboxGroup` (`string[]`) ; `checkbox` (`boolean`).
  - Valeur de départ : `initialValues[name]` (l'objet lu en base convient), sinon `defaultValue` du champ, sinon vide.
  - Largeur : celle du champ (`width`, D-133) ; par défaut `sm` pour `number`, toute la colonne pour les autres.
  - Chaque champ est sur sa ligne, l'un sous l'autre, avec 16 px d'écart. Des champs qui vont ensemble passent par `fieldset`.
- Raison : des valeurs typées évitent les conversions dans chaque app ; une colonne unique se lit et se parcourt au clavier sans surprise.
- Options écartées : valeurs toujours en texte (« 1 » / « 0 ») ; deux champs courts consécutifs sur une ligne (Alfred).
- Validation : docs/validation/components/FormPage-v1.html — par délégation de l'utilisateur, 2026-11-23.

## D-192 — Formulaire déclaratif : vérification et erreurs de l'envoi
- Date : 2026-11-23
- Portée : FormPage, formulaire en modale
- Décision : chaque champ vérifie seul, au moment fixé par D-132 (`isRequired`, format, puis `validate(valeur, valeurs)`, qui reçoit aussi les autres valeurs pour une règle croisée). L'envoi est bloqué tant qu'un champ est en erreur ; le focus va au premier. `onSubmit` peut rendre `{ errors: { champ: "phrase" }, message? }` : les phrases s'affichent sous les champs (D-132, option `error`) et disparaissent dès que le champ change. Une exception levée par `onSubmit` affiche son message sur place.
- Raison : l'erreur du serveur reste à côté de ce qu'il faut corriger (D-159).
- Options écartées : notification de l'échec par un toast.
- Validation : docs/validation/components/FormPage-v1.html — par délégation de l'utilisateur, 2026-11-23.

## D-193 — FormPage : mise en page
- Date : 2026-11-23
- Portée : FormPage
- Décision : en-tête (titre en `--fs-xl` semibold, phrase d'intention en `--fg-2`), puis les sections séparées par un trait. Quand le gabarit a au moins 800 px de large (requête de conteneur, donc juste même à côté d'une sidebar ou d'un panneau), la section a deux colonnes : titre et aide sur 240 px à gauche, champs sur 560 px au plus à droite, 32 px d'écart ; en dessous, le titre passe au-dessus des champs. Contenu sur 880 px au plus, calé à gauche, marges `--pad`. Pied collé en bas de la zone qui défile (`sticky`), fond `--surface`, trait au-dessus. Sur mobile, les boutons du pied prennent toute la largeur et l'état passe au-dessus. Pendant le chargement (`isLoading`), des `Skeleton` remplacent les champs.
- Raison : D-022 ; la requête de conteneur suit la place réelle, pas la fenêtre.
- Options écartées : points de rupture de la fenêtre (640 / 1024 px) ; contenu centré.
- Validation : docs/validation/components/FormPage-v1.html — par délégation de l'utilisateur, 2026-11-23.

## D-194 — FormPage : état d'enregistrement dans le pied
- Date : 2026-11-23
- Portée : FormPage
- Décision : à gauche du pied, une phrase en `--fs-sm` : rien tant que rien ne change ; « Modifications non enregistrées » après une saisie ; « Enregistrement… » pendant l'envoi (l'action principale en chargement, D-105) ; « Enregistré » après la réussite ; en `--danger`, la phrase d'erreur après un échec (annoncée, `role="alert"`). La phrase est annoncée poliment aux lecteurs d'écran. Après la réussite, les valeurs envoyées deviennent la référence.
- Raison : l'utilisateur sait toujours si son travail est en sûreté, sans icône d'ornement.
- Options écartées : pastille seule ; aucun état.
- Validation : docs/validation/components/FormPage-v1.html — par délégation de l'utilisateur, 2026-11-23.

## D-195 — FormPage : « Annuler » après une saisie
- Date : 2026-11-23
- Portée : FormPage
- Décision : « Annuler » appelle `onCancel` tout de suite si rien n'a changé. Après une saisie, il demande d'abord « Abandonner les modifications ? » par `useConfirm` (« Les modifications non enregistrées seront perdues. », bouton « Abandonner », ton `danger`). L'option `onDirtyChange` prévient l'app pour qu'elle protège aussi la navigation. Sans `onCancel`, pas de bouton « Annuler ». Le formulaire en modale garde D-122 (saisie courte, Échap ferme).
- Raison : un long formulaire perdu coûte cher ; D-007 réserve la confirmation à l'irréversible, et l'abandon d'une saisie l'est.
- Options écartées : quitter sans demander.
- Validation : docs/validation/components/FormPage-v1.html — par délégation de l'utilisateur, 2026-11-23.

## D-196 — Formulaire déclaratif : action principale toujours active ; Mod+Entrée envoie
- Date : 2026-11-23
- Portée : FormPage, formulaire en modale
- Décision : l'action principale n'est jamais grisée ; un envoi incomplet montre les erreurs. Entrée dans un champ d'une ligne envoie (comportement natif) ; Mod+Entrée envoie de partout, zone de texte comprise. Pendant l'envoi, l'action est en chargement et « Annuler » désactivé.
- Raison : un bouton grisé n'explique pas ce qui manque.
- Options écartées : bouton grisé tant que rien ne change ou qu'un champ obligatoire est vide.
- Validation : docs/validation/components/FormPage-v1.html — par délégation de l'utilisateur, 2026-11-23.

## D-197 — Formulaire en modale : `useOpenForm`, une promesse des valeurs
- Date : 2026-11-23
- Portée : formulaire en modale
- Décision : `const openForm = useOpenForm();` puis `const values = await openForm({ title, description?, fields, initialValues?, submitLabel, cancelLabel?, onSubmit? })`. La promesse rend les valeurs (D-191) une fois le formulaire envoyé, ou `null` si l'utilisateur ferme. Avec `onSubmit`, la modale reste ouverte et attend la promesse ; elle se ferme à la réussite seulement. L'hôte est dans `SocleProvider`, comme la confirmation (D-127) ; une nouvelle demande ferme la précédente (qui rend `null`).
- Raison : rien à poser dans la page ; même forme que `useConfirm`.
- Options écartées : `true` / `false` (Alfred) ; composant `FormDialog` piloté par l'app.
- Validation : docs/validation/components/FormPage-v1.html — par délégation de l'utilisateur, 2026-11-23.

## D-198 — Formulaire en modale : taille, attente et erreur
- Date : 2026-11-23
- Portée : formulaire en modale
- Décision : la modale prend `sm` (400 px) jusqu'à quatre champs sans zone de texte ni groupe, sinon `md` (560 px). Six champs au plus : au-delà, une FormPage. Pied : « Annuler », puis l'action (D-124), qui envoie le formulaire. Pendant `onSubmit`, la modale est occupée (`isBusy`, D-122) et l'action en chargement. Une erreur s'affiche en `--danger` à la fin du corps, juste au-dessus du pied (D-128) ; les erreurs de champ vont sous les champs (D-192).
- Raison : une saisie courte tient dans une petite fenêtre ; l'erreur reste dans la modale.
- Options écartées : toujours `md` ; taille au choix de l'app.
- Validation : docs/validation/components/FormPage-v1.html — par délégation de l'utilisateur, 2026-11-23.

## D-200 — SettingsPage : API déclarative, réglages typés
- Date : 2026-11-23
- Portée : SettingsPage
- Décision : l'app décrit ses réglages par des données : des groupes de rubriques (`groups`), chaque rubrique avec ses sections, chaque section avec ses réglages typés. Sept types : `switch` (interrupteur), `select` (liste, toujours un `Select`, même pour deux ou trois choix), `text` (champ d'une ligne), `action` (bouton), `item` (élément d'une liste), `info` (valeur en lecture seule) ; une section peut aussi recevoir un contenu libre (`content`, par exemple une `Table`). Le gabarit choisit le contrôle, sa place et son comportement.
- Raison : toutes les apps ont des réglages ; décrits par des données, ils gardent partout le même rendu, sans ligne recomposée à la main.
- Options écartées : composants à assembler (`SettingsPage.Nav`, `SettingRow`) ; contrôle segmenté pour un choix court (nouveau composant, à proposer à part).
- Validation : docs/validation/components/SettingsPage-v1.html — par délégation de l'utilisateur, 2026-11-23.

## D-201 — SettingsPage : navigation
- Date : 2026-11-23
- Portée : SettingsPage
- Décision : à gauche, sur `--surface-side`, 220 px en web et 200 px en desktop : la recherche en tête, puis les groupes séparés par un trait, chacun avec un titre facultatif (`--fs-sm`, `--fg-3`) ; chaque rubrique est une ligne de `--row-h` avec une icône (obligatoire) et un libellé, au style d'un élément de Sidebar (survol `--hover`, rubrique courante `--selected`, `aria-current="page"`). Un lien externe facultatif se cale en pied, avec la flèche externe. Sans `selectedId` fourni par l'app, la dernière rubrique ouverte est mémorisée (D-007).
- Raison : la même navigation que la Sidebar, pour un espace à part (D-015).
- Options écartées : onglets en haut ; arbre à plusieurs niveaux.
- Validation : docs/validation/components/SettingsPage-v1.html — par délégation de l'utilisateur, 2026-11-23.

## D-202 — SettingsPage : recherche
- Date : 2026-11-23
- Portée : SettingsPage
- Décision : la recherche est le `SearchField` de Socle, à son rythme (2 caractères, 300 ms, D-080 ; Mod+F y place le focus, D-083), sur toute la largeur de la navigation (et non 320 px, D-078). Elle filtre les rubriques sans casse ni accents (D-074). Une rubrique reste si son libellé, ses mots-clés (`keywords`), le titre d'une de ses sections ou le libellé d'un de ses réglages contient le texte. Un groupe sans rubrique restante disparaît avec son trait. Entrée ouvre la première rubrique trouvée. Sans résultat : « Aucune rubrique trouvée. » en `--fg-3`.
- Raison : on cherche un réglage par son nom, pas seulement par sa rubrique.
- Options écartées : filtre des lignes dans le contenu ; recherche sur le libellé de rubrique seul (Alfred) ; champ de recherche propre au gabarit, filtré à chaque lettre.
- Validation : docs/validation/components/SettingsPage-v1.html — par délégation de l'utilisateur, 2026-11-23.

## D-203 — SettingsPage : ligne de réglage (remplacée par D-674)
- Date : 2026-11-23
- Portée : SettingsPage
- Décision : une ligne prend toute la largeur. À gauche : le libellé (`--fs-md`, `--fg`), puis la description (`--fs-sm`, `--fg-2`, 72 caractères par ligne au plus) ; à droite : le contrôle, centré en hauteur. Marge verticale de 12 px en web, 10 px en desktop ; un trait `--line` sous chaque ligne. Le libellé passe à la ligne ; il n'est jamais coupé. Le contrôle porte le libellé de la ligne comme nom accessible (D-136). `select` et `text` prennent la largeur `md` (240 px) par défaut, réglable par `width` (D-133).
- Raison : le rendu de l'inspiration et des Réglages d'Alfred ; une ligne lisible d'un coup d'œil.
- Options écartées : libellé au-dessus du contrôle (formulaire, D-022).
- Validation : docs/validation/components/SettingsPage-v1.html — par délégation de l'utilisateur, 2026-11-23.

## D-204 — SettingsPage : application immédiate et échec
- Date : 2026-11-23
- Portée : SettingsPage
- Décision : `switch` et `select` s'appliquent dès qu'ils changent : la nouvelle valeur s'affiche tout de suite et `onChange` est appelé. `text` s'applique à Entrée ou en quittant le champ, si la valeur a changé et passe la vérification (`isRequired`, `validate`, format `email` ou `url`) ; sinon l'erreur s'affiche sous le champ (D-132) ; Échap rétablit la valeur enregistrée. Si `onChange` rejette sa promesse, la valeur précédente revient et un toast `danger` dit « Le réglage n'a pas été enregistré. », avec le message de l'erreur en description. Pas de toast de réussite. Pas de bouton « Enregistrer ».
- Raison : D-007 ; une saisie validée à Entrée ou à la sortie du champ évite deux clics et une ligne qui bouge.
- Options écartées : boutons « Annuler » et « Enregistrer » qui apparaissent à la modification (Alfred) ; toast « Réglage enregistré ».
- Validation : docs/validation/components/SettingsPage-v1.html — par délégation de l'utilisateur, 2026-11-23.

## D-205 — SettingsPage : réglage « action »
- Date : 2026-11-23
- Portée : SettingsPage
- Décision : un réglage `action` reçoit une `Action` (D-110) et l'affiche en `Button` secondaire, à droite de la ligne. Une action `danger` ou avec `confirm` est confirmée par `useConfirm`, et le bouton rouge n'apparaît que dans la confirmation (D-104, D-115). Pendant sa promesse, le bouton est en chargement (D-116) ; un échec ouvre un toast `danger`.
- Raison : une seule façon d'exécuter une action dans Socle ; le rouge reste réservé au geste qui détruit.
- Options écartées : bouton `primary` ou `danger` directement dans la ligne.
- Validation : docs/validation/components/SettingsPage-v1.html — par délégation de l'utilisateur, 2026-11-23.

## D-206 — SettingsPage : listes dans une section
- Date : 2026-11-23
- Portée : SettingsPage
- Décision : un réglage `item` est un élément d'une liste gérée dans les réglages (un environnement, une clé). Il a un libellé, un `Code` court facultatif à côté, une description facultative et des étiquettes d'état facultatives (`StatusBadge`) sous la description. Ses actions passent par `ActionBar` en zone `row` (D-114) : une icône, puis « … » ; une action `danger` va dans « … », en dernier, confirmée (D-115). Les actions de la section (« Nouvel environnement ») passent par `ActionBar` en zone `section` (D-113), à droite du titre. Une section sans ligne affiche `emptyMessage` en `--fg-3`, à la place des lignes.
- Raison : Alfred et d'autres apps gèrent des listes courtes dans leurs réglages ; le modèle Action garde la règle des lignes.
- Options écartées : corbeille rouge visible sur la ligne (Alfred) ; `EmptyState` centré dans une section.
- Validation : docs/validation/components/SettingsPage-v1.html — par délégation de l'utilisateur, 2026-11-23.

## D-207 — SettingsPage : contenu d'une rubrique (remplacée par D-673 et D-675)
- Date : 2026-11-23
- Portée : SettingsPage
- Décision : le contenu défile seul, avec une marge de 28 px sur les côtés en web, 24 px en desktop. En tête : le libellé de la rubrique (`h2`, `--fs-lg`, `--fw-semibold`). Puis les sections, à 28 px l'une de l'autre : titre facultatif (`h3`, `--fs-md`, `--fw-semibold`), description facultative (`--fs-sm`, `--fg-2`), actions à droite, un trait dessous, puis les lignes. Le contenu libre d'une section (`content`) prend toute la largeur, sous le titre. Changer de rubrique remonte le contenu en haut.
- Raison : une hiérarchie simple : rubrique, section, ligne.
- Options écartées : titre de rubrique absent (le titre de section seul) ; sections en cartes.
- Validation : docs/validation/components/SettingsPage-v1.html — par délégation de l'utilisateur, 2026-11-23.

## D-208 — SettingsPage : conteneur et petite largeur
- Date : 2026-11-23
- Portée : SettingsPage, Dialog
- Décision : le gabarit remplit son parent : le corps d'un `Dialog` `xl` (sans marge, D-120) ou la zone `main` d'AppShell. Il n'a pas de titre propre : celui du `Dialog` ou de la barre du haut suffit. Sous 640 px de large (requête de conteneur sur le gabarit, pas sur l'écran), il montre la navigation en liste, avec un chevron à droite de chaque rubrique ; choisir une rubrique montre son contenu, avec une flèche « Retour aux rubriques » devant son titre (D-015). Dans un `Dialog`, un réglage changé ne compte pas comme une saisie commencée : le clic hors ferme toujours la modale (D-122), car tout est déjà appliqué.
- Raison : D-015 ; la largeur du conteneur décide, car la même modale est plein écran sur mobile (D-121).
- Options écartées : requête média sur l'écran ; navigation repliée en menu.
- Validation : docs/validation/components/SettingsPage-v1.html — par délégation de l'utilisateur, 2026-11-23.

## D-209 — SettingsPage : chargement et erreur d'une rubrique
- Date : 2026-11-23
- Portée : SettingsPage
- Décision : une rubrique peut être en chargement (`isLoading`) : des squelettes de lignes prennent la place des sections, après 200 ms (D-165). Elle peut avoir échoué (`hasError`, `onRetry`) : un message centré prend la place des sections, comme pour les résultats (D-085) : « Impossible de charger ces réglages », une phrase, puis « Réessayer ». La navigation reste utilisable.
- Raison : les réglages viennent souvent d'un serveur ; on reprend les états des résultats déjà décidés.
- Options écartées : chargement de toutes les rubriques d'un coup ; bandeau d'erreur.
- Validation : docs/validation/components/SettingsPage-v1.html — par délégation de l'utilisateur, 2026-11-23.

## D-210 — DetailPage : en-tête fixe, contenu qui défile ; propriétés au panneau
- Date : 2026-11-23
- Portée : DetailPage
- Décision : DetailPage remplit la zone `main` d'AppShell. L'en-tête (retour, titre, statut, méta, actions) reste fixe, séparé du contenu par un trait ; seul le contenu défile. Le contenu est une suite de sections. Les propriétés de l'élément vont dans le panneau de détail (D-018), jamais dans la page.
- Raison : les actions restent à portée quand on lit une longue fiche ; même découpe que les autres gabarits.
- Options écartées : en-tête qui défile avec le contenu ; propriétés dans une section de la page.
- Validation : par délégation de l'utilisateur, 2026-11-23 — docs/validation/components/DetailPage-v1.html

## D-211 — DetailPage : lien de retour en texte, au-dessus du titre
- Date : 2026-11-23
- Portée : DetailPage
- Décision : le retour est un lien texte « ‹ Demandes » au-dessus du titre, en `--fs-sm` et `--fg-2`, souligné au survol. Il nomme la vue principale où il mène (`back.label`) ; son nom accessible est « Retour à Demandes ». Il reste visible dans tous les états de la page. Il est facultatif.
- Raison : il dit où il mène, et le titre reste aligné sur les sections.
- Options écartées : bouton-icône à gauche du titre (Alfred) ; fil d'Ariane qui répète le titre.
- Validation : par délégation de l'utilisateur, 2026-11-23 — docs/validation/components/DetailPage-v1.html

## D-212 — DetailPage : titre, statut et méta
- Date : 2026-11-23
- Portée : DetailPage
- Décision : le titre est le `h1` de la page, en `--fs-xl`, semi-gras ; un titre long passe à la ligne, il n'est jamais tronqué. Le statut est un `StatusBadge` juste après le titre. La méta tient sur une ligne sous le titre, en `--fs-sm` et `--fg-2` ; ses éléments sont séparés par « · » et passent à la ligne si la place manque. Les actions (`ActionBar`, zone `header`) sont calées en haut à droite.
- Raison : le titre est l'identité de l'élément ; la méta le situe sans prendre la place des propriétés.
- Options écartées : titre tronqué avec info-bulle ; statut sous le titre.
- Validation : par délégation de l'utilisateur, 2026-11-23 — docs/validation/components/DetailPage-v1.html

## D-213 — Sections de page : titre, description, actions ; séparées par un trait
- Remplacée en partie par D-810 (8.0.0).
- Date : 2026-11-23
- Portée : PageSection (DetailPage, Page)
- Décision : `PageSection` a un titre `h2` en `--fs-lg`, semi-gras, une description facultative en `--fs-sm` et `--fg-2`, et des actions facultatives (`ActionBar`, zone `section`) à droite du titre. Dans DetailPage, deux sections sont séparées par un trait `--line`, avec 20 px au-dessus et au-dessous. Dans Page, les blocs sont espacés de 24 px, sans trait. Une section ne se replie pas.
- Raison : une page se lit en entier ; le repli est réservé au panneau de détail (D-061).
- Options écartées : sections repliables ; sections en cartes.
- Validation : par délégation de l'utilisateur, 2026-11-23 — docs/validation/components/DetailPage-v1.html

## D-214 — Largeur : colonne de lecture pour DetailPage, pleine largeur pour Page
- Date : 2026-11-23
- Portée : DetailPage, Page
- Décision : option `width` : `"text"` limite la colonne à 760 px, centrée ; `"full"` prend toute la largeur. Défaut `"text"` pour DetailPage, `"full"` pour Page. L'en-tête suit la même colonne que le contenu.
- Raison : une fiche se lit ; une page composée porte souvent un tableau ou un graphique.
- Options écartées : colonne calée à gauche ; même défaut pour les deux gabarits.
- Validation : par délégation de l'utilisateur, 2026-11-23 — docs/validation/components/DetailPage-v1.html

## D-215 — États de la page : chargement, erreur, introuvable
- Date : 2026-11-23
- Portée : DetailPage, Page
- Décision : option `state` : `"loading"` montre des squelettes après 200 ms (D-165), à la place du titre et de la méta si le titre n'est pas encore connu, et à la place du contenu ; `"error"` montre « Impossible de charger » avec « Réessayer » (`onRetry`) à la place du contenu (D-085) ; `"not-found"` montre l'`EmptyState` décrit par `notFound` (titre, phrase, action en zone `empty`). Dans ces trois états, les actions de l'en-tête sont masquées et le lien de retour reste. Un rechargement garde le contenu : l'attente se voit sur l'action (« Actualiser »), par `ActionBar` (D-116).
- Raison : le gabarit rend chaque état, et l'utilisateur peut toujours revenir à la liste.
- Options écartées : spinner plein écran ; squelettes à chaque rechargement.
- Validation : par délégation de l'utilisateur, 2026-11-23 — docs/validation/components/DetailPage-v1.html

## D-216 — États d'une section : chargement, erreur, vide
- Date : 2026-11-23
- Portée : PageSection
- Décision : une section qui charge ses données à part prend `state="loading"` (deux lignes de squelette), `state="error"` (message compact avec « Réessayer ») ou `empty` (`EmptyState` compact, avec action facultative en zone `empty`). Le titre de la section reste visible ; le reste de la page n'est pas touché.
- Raison : une partie lente (historique, pièces jointes) ne bloque pas toute la fiche.
- Options écartées : état géré par l'app avec ses propres composants.
- Validation : par délégation de l'utilisateur, 2026-11-23 — docs/validation/components/DetailPage-v1.html

## D-217 — Page composée : barre d'outils, contenu, pied
- Date : 2026-11-23
- Portée : Page
- Décision : `Page` sert quand aucun gabarit ne convient. Elle pose trois zones : `toolbar` (fixe, une ligne : contenu libre à gauche, qui défile à l'horizontale si la place manque ; `actions` en zone `toolbar` à droite), le contenu (blocs empilés à 24 px, seule zone qui défile), `footer` (fixe, trait au-dessus, `--fs-sm`, `--fg-3`). Elle n'a pas d'en-tête : le nom de la page est dans la barre du haut ; un élément ouvert prend DetailPage. L'app pose des composants du socle dans les zones, sans HTML stylé.
- Raison : une page hors gabarit garde les mêmes marges, la même barre et le même pied que les autres.
- Options écartées : en-tête libre dans Page (Alfred) ; barre d'outils sur plusieurs lignes.
- Validation : par délégation de l'utilisateur, 2026-11-23 — docs/validation/components/DetailPage-v1.html

## D-218 — Page : contenu qui remplit la hauteur
- Date : 2026-11-23
- Portée : Page
- Décision : option `fill` : le contenu prend la hauteur disponible sans défiler et sans marge basse ; son unique enfant (un éditeur, un grand tableau) gère son propre défilement.
- Raison : un tableau garde son en-tête visible et un éditeur tient dans la fenêtre.
- Options écartées : hauteur fixe en pixels.
- Validation : par délégation de l'utilisateur, 2026-11-23 — docs/validation/components/DetailPage-v1.html

## D-260 — TreeView ou Sidebar.TreeItem : choisir par la zone et la profondeur
- Date : 2026-11-23
- Portée : TreeView, Sidebar
- Décision : `TreeView` sert le contenu de travail (explorer, choisir et agir sur une hiérarchie de données), dans une zone de contenu, sur autant de niveaux que nécessaire, une ligne par nœud. `Sidebar.TreeItem` reste la navigation, dans la Sidebar seulement, sur deux lignes et un niveau d'enfants (D-056). La navigation de l'app va dans la Sidebar, même hiérarchique ; un arbre de données ne va jamais dans la Sidebar. Les deux ne partagent pas de rendu, seulement les tokens et React Aria `Tree`.
- Raison : validation par délégation de l'utilisateur, 2026-11-23 ; deux rôles nets évitent deux composants pour le même besoin.
- Options écartées : étendre `Sidebar.TreeItem` à plusieurs niveaux ; un seul composant d'arbre avec une variante « navigation ».
- Validation : docs/validation/components/TreeView-v1.html

## D-261 — TreeView : un nœud sur une ligne
- Date : 2026-11-23
- Portée : TreeView
- Décision : un nœud tient sur une ligne de `--row-h`, rayon de 8 px : retrait de 16 px par niveau, chevron de 16 px (place gardée sans enfants), icône facultative de 16 px (`openIcon` une fois déplié), libellé coupé, méta courte à droite en `--fs-sm`, `--fg-3`.
- Raison : validation par délégation de l'utilisateur, 2026-11-23 ; densité d'un explorateur, colonnes d'icônes alignées.
- Options écartées : deux lignes par nœud ; retrait qui suit la densité.
- Validation : docs/validation/components/TreeView-v1.html

## D-262 — TreeView : un trait vertical par niveau, sans coude
- Date : 2026-11-23
- Portée : TreeView
- Décision : sous un nœud déplié, chaque niveau parent est marqué par un trait vertical de 1 px en `--tree-line`, aligné sur le chevron du parent, sans coude ni trait horizontal.
- Raison : validation par délégation de l'utilisateur, 2026-11-23 ; on repère la profondeur sans bruit, même à cinq niveaux ; le coude de D-042 sert un seul niveau.
- Options écartées : coude de D-042 (B) ; aucun trait (C).
- Validation : docs/validation/components/TreeView-v1.html

## D-263 — TreeView : sélection et ouverture
- Date : 2026-11-23
- Portée : TreeView
- Décision : un clic sélectionne le nœud (`selectionMode` `single` par défaut, `multiple` ou `none`). En `multiple`, Mod+clic ajoute ou retire, Maj+clic prend la plage ; pas de case à cocher. Le chevron plie ou déplie sans sélectionner. Double-clic ou Entrée appellent `onAction` ; sans `onAction`, ils plient ou déplient le nœud.
- Raison : validation par délégation de l'utilisateur, 2026-11-23 ; c'est le geste d'un explorateur de fichiers ; une case par nœud appelle la sélection en cascade, hors de ce besoin.
- Options écartées : case au survol comme la liste (D-065) ; sélection en cascade.
- Validation : docs/validation/components/TreeView-v1.html

## D-264 — TreeView : clavier du motif tree et recherche par frappe
- Date : 2026-11-23
- Portée : TreeView
- Décision : clavier du motif `tree` de l'ARIA (React Aria `Tree`) : flèches haut et bas, droite (déplie, puis premier enfant), gauche (replie, puis parent), Origine, Fin, Page haut et bas, Entrée, Espace, Maj+flèches en `multiple`. Des lettres tapées vont au nœud visible dont le libellé commence par elles. Maj+F10 ou la touche Menu ouvrent le menu « … ».
- Raison : validation par délégation de l'utilisateur, 2026-11-23 ; même clavier que la Sidebar et que tout arbre du système.
- Options écartées : touche `*` (déplier les frères), absente de React Aria.
- Validation : docs/validation/components/TreeView-v1.html

## D-265 — TreeView : actions de nœud par le modèle Action
- Date : 2026-11-23
- Portée : TreeView
- Décision : `actions(node)` rend des `Action` ; la ligne les dessine avec `ActionBar` zone `row` (D-114) : une icône puis « … », l'action `danger` en dernier dans « … », confirmée (D-115). Les actions apparaissent au survol, au focus et sur la ligne sélectionnée, à la place de la méta ; un clic droit ou Maj+F10 ouvrent « … » (D-066).
- Raison : validation par délégation de l'utilisateur, 2026-11-23 ; une seule règle d'actions de ligne dans tout le système.
- Options écartées : boutons-icônes libres en bout de ligne (Alfred).
- Validation : docs/validation/components/TreeView-v1.html

## D-266 — TreeView : enfants chargés à la demande
- Date : 2026-11-23
- Portée : TreeView
- Décision : un nœud `hasChildren` sans `children` demande ses enfants à `loadChildren(node, signal)` à sa première ouverture. Pendant l'attente, une ligne « Chargement… » avec la roue s'affiche sous lui, et il porte `aria-busy`. En cas d'échec, la ligne devient « Impossible de charger » avec le lien « Réessayer ». Les enfants chargés sont gardés ; replier puis déplier ne relance pas la demande. Replier pendant l'attente abandonne la demande (`signal`).
- Raison : validation par délégation de l'utilisateur, 2026-11-23 ; un grand arbre reste léger, et l'erreur reste au nœud concerné.
- Options écartées : squelettes à la place des enfants ; erreur en notification.
- Validation : docs/validation/components/TreeView-v1.html

## D-267 — TreeView : glisser-déposer facultatif
- Date : 2026-11-23
- Portée : TreeView
- Décision : avec `onMove(ids, target)`, les nœuds se déplacent au glisser-déposer. Cible : avant ou après un nœud (trait d'insertion de 2 px en `--accent`, au retrait de la cible), ou dans un nœud qui peut avoir des enfants (fond `--selected` encadré d'`--accent`). Jamais dans le nœud glissé ni ses descendants. La ligne glissée passe à 50 % d'opacité. Le composant ne change pas `nodes` : l'app applique le déplacement. Au clavier, React Aria fournit le bouton « Déplacer », visible au focus.
- Raison : validation par délégation de l'utilisateur, 2026-11-23 ; c'est le besoin le plus courant d'un arbre de fichiers, sans imposer de règle métier.
- Options écartées : réordonner seulement entre frères ; poignée toujours visible.
- Validation : docs/validation/components/TreeView-v1.html

## D-268 — TreeView : arbre vide
- Date : 2026-11-23
- Portée : TreeView
- Décision : sans nœud, l'arbre affiche `EmptyState` compact, avec le titre et la phrase de `emptyState` (défaut : « Aucun élément »). Un dossier vide se déplie sans ligne sous lui.
- Raison : validation par délégation de l'utilisateur, 2026-11-23 ; même état vide que le reste du système (D-166).
- Options écartées : ligne « Dossier vide » sous chaque dossier vide.
- Validation : docs/validation/components/TreeView-v1.html

## D-270 — Table dense : des options de Table, pas de second composant
- Date : 2026-11-23
- Portée : Table
- Décision : le tableau dense d'Alfred (`DataGrid`, `DataTable`) devient un jeu d'options facultatives de `Table` : `density` (D-271), `groupBy` (D-272), `rowDescription` (D-273). Deux corrections s'y ajoutent : largeur étroite respectée (D-274) et info-bulle d'en-tête (D-275). Les cases de sélection (D-065), les séparateurs d'en-tête (D-067) et l'absence de cadre (D-062) existent déjà. Sans ces options, `Table` ne change pas. L'édition dans la case, les colonnes figées et la virtualisation restent exclues.
- Raison : un seul tableau à apprendre et à maintenir ; les besoins d'Alfred sont des réglages, pas un autre composant.
- Options écartées : un composant `DataGrid` séparé ; une variante `appearance="plain"` (c'est déjà le seul rendu).
- Validation : par délégation de l'utilisateur, 2026-11-23 — docs/validation/components/Table-v2.html

## D-271 — Table : densité compacte
- Date : 2026-11-23
- Portée : Table
- Décision : `density="compact"` donne des lignes de 25 px, un en-tête de 28 px et une marge de case de 8 px, en web comme en desktop. Le texte garde sa taille (`--fs-md`, en-tête `--fs-sm`). Par défaut (`"default"`), la ligne reste à `--row-h` (D-063).
- Raison : journaux, variables et inventaires montrent beaucoup de lignes ; 25 px reste lisible et cliquable à la souris.
- Options écartées : réduire aussi le texte ; une densité par plateforme seulement.
- Validation : par délégation de l'utilisateur, 2026-11-23 — docs/validation/components/Table-v2.html

## D-272 — Table : lignes de groupe en texte, repliables
- Date : 2026-11-23
- Portée : Table
- Décision : `groupBy(row)` range les lignes sous une ligne de groupe, dans l'ordre de leur première apparition ; l'ordre des lignes dans un groupe suit `rows` (l'app trie). La ligne de groupe occupe toute la largeur : chevron de 12 px en `--fg-3`, nom en `--fw-semibold`, puis « · n lignes » en `--fg-3`, sans fond (D-064). Clic, Entrée ou Espace replient ou déplient le groupe, sans animation (D-026). Un groupe replié garde sa ligne de titre. `defaultCollapsedGroups` replie des groupes au départ ; l'état replié est mémorisé par tableau (D-007). La ligne de groupe ne se sélectionne pas et ne s'ouvre pas.
- Raison : forme A de la page de validation ; le chevron montre qu'on peut replier, sans fond de ligne.
- Options écartées : B, bande teintée (fond de ligne, contre D-064) ; C, texte sans chevron (Alfred : rien n'indique le repli).
- Validation : par délégation de l'utilisateur, 2026-11-23 — docs/validation/components/Table-v2.html

## D-273 — Table : lignes doubles
- Date : 2026-11-23
- Portée : Table
- Décision : `rowDescription(row)` ajoute une précision sous le nom, dans la colonne principale, en `--fs-sm` et `--fg-3`, coupée par « … » avec info-bulle. Toutes les lignes passent alors à `--row-h` + 12 px (46 px web, 40 px desktop, 37 px compact). Les autres colonnes restent sur une ligne, centrées en hauteur.
- Raison : nom et courriel, fichier et chemin : deux informations d'un même élément, sans colonne de plus.
- Options écartées : deux lignes dans n'importe quelle case (Alfred) ; hauteur double fixe de 44 px.
- Validation : par délégation de l'utilisateur, 2026-11-23 — docs/validation/components/Table-v2.html

## D-274 — Table : une largeur étroite déclarée est respectée
- Date : 2026-11-23
- Portée : Table
- Décision : une colonne déclarée sous 80 px (une pastille de statut, par exemple) garde sa largeur : sa largeur minimale devient sa largeur déclarée, sans descendre sous 32 px. Les autres règles de largeur ne changent pas (D-067).
- Raison : une colonne de pastilles à 80 px gaspille la place d'un tableau dense.
- Options écartées : des largeurs fixes, non redimensionnables.
- Validation : par délégation de l'utilisateur, 2026-11-23 — docs/validation/components/Table-v2.html

## D-275 — Table : en-tête coupé, libellé en info-bulle
- Date : 2026-11-23
- Portée : Table
- Décision : un libellé d'en-tête trop long se coupe par « … » ; le libellé complet s'affiche en info-bulle au survol (500 ms, D-031) et au focus clavier, seulement s'il est coupé. C'est la règle « Contenu » de la spec, appliquée aussi à l'en-tête.
- Raison : correction ; sans elle, une colonne étroite cache son nom.
- Options écartées : libellé sur deux lignes.
- Validation : par délégation de l'utilisateur, 2026-11-23 — docs/validation/components/Table-v2.html

## D-276 — Table : pas de case teintée
- Date : 2026-11-23
- Portée : Table
- Décision : `Table` ne teinte pas le fond d'une case selon sa ligne. Une case qui signale un état reçoit un `StatusDot` ou un `StatusBadge` par `renderCell` (D-160).
- Raison : un fond de couleur par case contredit D-064 et la règle « la couleur sert aux pastilles ».
- Options écartées : `tone` avec `fill` ou `frame` (Alfred).
- Validation : par délégation de l'utilisateur, 2026-11-23 — docs/validation/components/Table-v2.html

## D-277 — Table : pas de menu propre à une case (remplacée par D-439)
- Remplacée par D-439.
- Date : 2026-11-23
- Portée : Table
- Décision : un clic de case n'ouvre pas de menu. Les actions d'un élément passent par le menu « … » de la ligne et le clic droit (D-066). Une matrice d'actions (une case = un objet) est une solution locale de l'app.
- Raison : échoue au test du générique : propre à la matrice de déploiement d'Alfred ; une ligne a déjà son menu.
- Options écartées : `column.menu` (Alfred).
- Validation : par délégation de l'utilisateur, 2026-11-23 — docs/validation/components/Table-v2.html

## D-280 — Terminal : xterm.js reste côté app, peer dependency facultative
- Date : 2026-11-23
- Portée : Terminal
- Décision : Socle n'importe jamais xterm.js. `@xterm/xterm` et `@xterm/addon-fit` sont des peer dependencies facultatives (`peerDependenciesMeta.optional`) : elles fixent les versions prises en charge, sans être installées d'office. L'app qui affiche un terminal installe xterm, importe `@xterm/xterm/css/xterm.css` et passe le moteur par l'option `engine` : `() => Promise<{ Terminal, FitAddon }>` (chargé à l'ouverture) ou l'objet lui-même. Socle décrit les types dont il a besoin, sans dépendre de ceux d'xterm.
- Raison : une app sans terminal ne télécharge ni ne résout xterm (un `import()` dans Socle casserait sa compilation) ; l'app choisit quand charger les 300 ko d'xterm.
- Options écartées : dépendance directe (poids pour toutes les apps) ; peer dependency importée par Socle (échec de compilation des apps sans xterm) ; point d'entrée `socle-ui/terminal` (contraire au point d'entrée unique).
- Validation : docs/validation/components/Terminal-LogViewer-v1.html (par délégation de l'utilisateur, 2026-11-23)

## D-281 — Couleurs ANSI : seize tokens, lisibles en clair et en sombre
- Date : 2026-11-23
- Portée : tokens, Terminal, LogViewer
- Décision : les 16 couleurs ANSI sont des tokens `--ansi-0` à `--ansi-15` (noir, rouge, vert, jaune, bleu, magenta, cyan, blanc, puis leurs versions vives), redéfinis en sombre. Chacun atteint au moins 4,5:1 sur `--surface`. « Noir » et « blanc » deviennent des gris lisibles sur le fond du mode ; « blanc vif » vaut `--fg`. Aucune couleur ANSI n'est écrite en dur dans un composant : le Terminal lit les tokens calculés, le LogViewer les applique par `var(--ansi-n)`. Une couleur 256 ou RVB est ramenée à la plus proche des 16 dans le journal ; xterm garde un contraste minimum de 4,5:1 (`minimumContrastRatio`). Curseur : `--accent` ; sélection : `--accent` à 30 %.
- Raison : une couleur d'un programme pensé pour un fond noir doit rester lisible sur le fond clair ; un token se recale avec le thème.
- Options écartées : palette xterm d'origine (illisible en clair) ; terminal toujours sombre (ne suit pas le mode, demande refusée par le besoin).
- Validation : docs/validation/components/Terminal-LogViewer-v1.html (par délégation de l'utilisateur, 2026-11-23)

## D-282 — Terminal : écran, cadre et barre d'état
- Date : 2026-11-23
- Portée : Terminal
- Décision : l'écran est sur `--surface`, dans un cadre de 1 px `--line` au rayon de 8 px ; police `--font-mono` à 13 px, interligne 1,2, 5 000 lignes d'historique. Une barre d'état de 28 px, sur `--surface-side`, donne l'état (`StatusDot` et texte : « Ouverture du terminal… », « Connecté », « Session terminée », « Connexion interrompue » avec la raison), une aide (« F6 pour sortir », « Lecture seule », « Sélection copiée ») et la taille « 120 × 32 ». Tant que le terminal a le focus, le cadre passe à `--accent`. Hauteur par défaut : entre 280 et 560 px ; `fill` occupe la hauteur restante.
- Raison : le terminal garde le clavier ; l'utilisateur doit voir quand il est dedans et comment en sortir.
- Options écartées : sans barre d'état (état et sortie invisibles) ; barre d'outils intégrée (les actions sont celles de la page, par la poignée).
- Validation : docs/validation/components/Terminal-LogViewer-v1.html (par délégation de l'utilisateur, 2026-11-23)

## D-283 — Terminal : clavier, copier et coller
- Date : 2026-11-23
- Portée : Terminal
- Décision : raccourcis de Windows Terminal. Ctrl+C copie quand du texte est choisi, sinon il part au programme (interruption) ; Ctrl+Maj+C copie toujours ; Ctrl+V et Ctrl+Maj+V collent ; F6 et Maj+F6 sortent du terminal vers le contrôle suivant ou précédent (WCAG 2.1.2). Sur macOS, ⌘C et ⌘V restent ceux du système. Le collage suit le collage encadré quand le programme l'a demandé : un texte sur plusieurs lignes ne s'exécute pas d'office. Mode lecteur d'écran d'xterm actif ; le champ caché porte le nom et une description des raccourcis.
- Raison : mêmes gestes que le terminal du système ; aucun piège au clavier.
- Options écartées : Tab pour sortir (Tab sert à la complétion du shell) ; Ctrl+C toujours copie (empêche d'interrompre un programme).
- Validation : docs/validation/components/Terminal-LogViewer-v1.html (par délégation de l'utilisateur, 2026-11-23)

## D-284 — Terminal : branchement générique et poignée
- Date : 2026-11-23
- Portée : Terminal
- Décision : le terminal ne connaît aucun protocole. L'app branche une `connection` `{ send(data), subscribe(write) }`, reçoit la taille par `onResize` (la première tout de suite, puis une seule à la fin d'un redimensionnement, 120 ms) et donne l'état par `state` (`connecting`, `open`, `closed`, `error`) et `reason`. La poignée (`ref`) offre `write`, `clear`, `text(lignes?)`, `selection`, `paste`, `bracketedPaste` et `focus` ; ses méthodes ne font rien tant que le moteur n'est pas chargé, et `write` met en attente ce qui arrive avant. Les actions « Effacer », « Copier la session », « Coller une commande » sont des actions de la page (ActionBar), qui appellent la poignée.
- Raison : un canal WebSocket, un processus Tauri ou un faux terminal de démonstration se branchent de la même façon.
- Options écartées : lecture d'un canal propre à une app (solution locale dans Alfred : un adaptateur vers `connection`) ; boutons intégrés au terminal.
- Validation : docs/validation/components/Terminal-LogViewer-v1.html (par délégation de l'utilisateur, 2026-11-23)

## D-285 — LogViewer : anatomie
- Date : 2026-11-23
- Portée : LogViewer
- Décision : dans un cadre de 1 px `--line` au rayon de 8 px : une barre d'outils (réglages de l'app `tools`, filtre de niveau, `SearchField`, « n sur N », résultat précédent et suivant, puis à droite : Suivre, Retour à la ligne, Horodatage, Liste des erreurs, Copier, actions de l'app en `IconButton`), la zone des lignes, puis une barre d'état de 28 px sur `--surface-side` (« n lignes », erreurs en `--danger`, alertes en `--warning`, « En direct » pour un journal en direct, « Suivi en pause » avec « Revenir à la fin »). Une ligne : numéro en `--fg-3` dans une gouttière, heure en `--fg-3` (HH:MM:SS.mmm), texte en `--font-mono` 12,5 px. Une erreur a une marque de 3 px `--danger` au bord de la gouttière, une alerte `--warning` (jamais la couleur seule : le niveau est aussi lu par les lecteurs d'écran). La liste est virtualisée : seules les lignes visibles sont dans la page, jusqu'à 500 000 lignes gardées.
- Raison : reprend le journal d'Alfred, éprouvé sur des journaux de build et de conteneur.
- Options écartées : lignes en `Table` (trop lourd au-delà de quelques milliers) ; barre d'outils sous le journal.
- Validation : docs/validation/components/Terminal-LogViewer-v1.html (par délégation de l'utilisateur, 2026-11-23)

## D-286 — LogViewer : filtre de niveau par Menu à choix, avec compteurs
- Date : 2026-11-23
- Portée : LogViewer
- Décision : avec `levels`, un bouton « Niveau : Tous » ouvre un Menu à choix : « Toutes les lignes », « Alertes et erreurs », « Erreurs », chacun avec son compteur. Les compteurs d'erreurs et d'alertes restent visibles dans la barre d'état. Le niveau d'une ligne vient de l'app (`level` de la ligne) ou, à défaut, du texte : `ERROR`, `FATAL`, `WARN`, `level=error`, `[warn]`, une exception, un code de sortie non nul. Une ligne `stderr` sans autre indice n'est pas une erreur.
- Raison : même geste que les filtres par propriété des listes (D-141), sans composant nouveau ; un contrôle segmenté pourra le remplacer quand Socle en aura un.
- Options écartées : boutons segmentés (composant absent de Socle) ; compteurs de la barre d'état cliquables (peu découvrables).
- Validation : docs/validation/components/Terminal-LogViewer-v1.html (par délégation de l'utilisateur, 2026-11-23)

## D-287 — LogViewer : liste des erreurs en panneau à droite
- Date : 2026-11-23
- Portée : LogViewer
- Décision : avec `levels`, le bouton « Liste des erreurs » ouvre un panneau de 260 px à droite des lignes, titré « Erreurs · n ». Chaque erreur montre « Ligne n » et son texte sur une ligne (« … »). Un clic remet le filtre sur « Toutes les lignes », suspend le suivi, centre la ligne et la marque (`--selected`). Les 200 premières erreurs sont listées ; au-delà, une phrase le dit. Sans erreur : `EmptyState` compact. Sous 640 px de large, le panneau passe sous les lignes.
- Raison : on garde la liste ouverte pendant qu'on lit le contexte de chaque erreur.
- Options écartées : Menu des erreurs (se ferme à chaque clic) ; saut à l'erreur suivante seul (pas de vue d'ensemble).
- Validation : docs/validation/components/Terminal-LogViewer-v1.html (par délégation de l'utilisateur, 2026-11-23)

## D-288 — LogViewer : Suivre la fin
- Date : 2026-11-23
- Portée : LogViewer
- Décision : un journal en direct (`live`) suit la fin au départ : chaque nouvelle ligne fait défiler. Le suivi se met en pause dès qu'on remonte (molette, flèche haut, Page haut, Début, recherche, clic dans la liste des erreurs) ; la barre d'état dit « Suivi en pause · n nouvelles lignes » et propose « Revenir à la fin ». Le suivi reprend en arrivant en bas, par la touche Fin, par « Revenir à la fin » ou par la bascule « Suivre » (`IconButton` sélectionnable) de la barre d'outils. Un journal terminé n'a pas de bascule Suivre.
- Raison : on lit un passage sans que le journal parte ; on sait toujours ce qu'on manque.
- Options écartées : suivi qu'il faut couper à la main (la lecture saute) ; bouton flottant sur les lignes (cache du texte).
- Validation : docs/validation/components/Terminal-LogViewer-v1.html (par délégation de l'utilisateur, 2026-11-23)

## D-289 — LogViewer : recherche, retour à la ligne, horodatage et copie
- Date : 2026-11-23
- Portée : LogViewer
- Décision : la recherche passe par `SearchField` (à partir de 2 caractères, 300 ms, D-080) et garde les lignes : celles qui contiennent le texte (sans casse) sont teintées `--field`, le texte trouvé est surligné, la ligne courante est en `--selected` et centrée. « n sur N » ou « Aucune ligne » à côté. Entrée et F3 vont au résultat suivant, Maj+Entrée et Maj+F3 au précédent ; une nouvelle recherche mène au plus récent résultat si le journal suivait la fin, sinon au premier sous la lecture. Retour à la ligne : coupé au départ (`wrap`), les longues lignes défilent à l'horizontale. Horodatage : affiché au départ (`timestamps`), bascule présente seulement si des lignes ont une heure ; une heure ISO en tête de ligne passe dans la colonne. Copier : la sélection faite dans le journal, sinon toutes les lignes affichées (filtre compris), sans séquences ANSI ; l'icône devient une coche et l'info-bulle « Copié » 1,6 s, annoncé aux lecteurs d'écran. Les séquences ANSI sont lues sans jamais produire de HTML.
- Raison : on cherche dans un journal pour voir le contexte, pas pour le réduire ; la copie colle du texte propre.
- Options écartées : recherche qui filtre les lignes ; copie qui garde les couleurs.
- Validation : docs/validation/components/Terminal-LogViewer-v1.html (par délégation de l'utilisateur, 2026-11-23)

## D-290 — DiffView : un composant, deux sources, et DiffStat
- Date : 2026-11-23
- Portée : DiffView, DiffStat
- Décision : `DiffView` montre les différences entre deux textes (`before`, `after`, avec `fileName` facultatif), ou lit un diff unifié (`patch`, un ou plusieurs fichiers, format de `git diff` et de `diff -u`). `DiffStat` montre seul les compteurs « +12 −3 », par exemple dans une ligne de liste de fichiers. Le composant compare et affiche ; il ne colore pas la syntaxe et ne modifie rien (pas d'acceptation ni de rejet de changement).
- Raison : test du générique réussi (code, Markdown, configuration, réglages versionnés) ; Alfred écrit aujourd'hui ses compteurs en hexadécimal dans `agent.css`.
- Options écartées : deux composants (texte et patch) ; coloration syntaxique ; fusion à trois voies.
- Validation : docs/validation/components/DiffView-v1.html (par délégation de l'utilisateur, 2026-11-23)

## D-291 — DiffView : côte à côte par défaut, bascule par bouton-icône
- Date : 2026-11-23
- Portée : DiffView
- Décision : la vue côte à côte est celle par défaut ; l'unifiée est au choix (`mode`, `defaultMode`, `onModeChange`). La bascule est un `IconButton` à bascule « Côte à côte » dans l'en-tête (D-034). Sous 641 px (D-013), la vue unifiée s'impose et la bascule disparaît.
- Raison : option A de la page de validation ; rien de nouveau à créer, et la bascule tient dans une barre étroite.
- Options écartées : contrôle segmenté (absent de Socle, spec RadioGroup) ; Menu « Affichage » (un clic de plus).
- Validation : docs/validation/components/DiffView-v1.html (par délégation de l'utilisateur, 2026-11-23)

## D-292 — DiffView : couleurs tirées de --success et --danger
- Date : 2026-11-23
- Portée : DiffView, DiffStat
- Décision : une ligne ajoutée a un fond `--success` à 12 % sur `--surface` ; une ligne retirée, `--danger` à 10 %. Les mots changés et la colonne des numéros de ces lignes ont le même ton à 32 % et 30 %. Signes et compteurs sont écrits en `--success` et `--danger`. Les mélanges sont calculés dans le composant (`color-mix`) : pas de nouveau token global, aucune couleur en dur. Le changement courant a un trait de 3 px `--accent` à gauche. La demi-ligne vide d'un côté est hachurée `--surface-side`.
- Raison : les tons suivent le mode sombre et un thème d'app sans réglage de plus ; le texte reste `--fg` sur ces fonds (AA).
- Options écartées : tokens `--diff-*` globaux (aucun autre composant n'en a l'usage) ; texte coloré au lieu de fonds.
- Validation : docs/validation/components/DiffView-v1.html (par délégation de l'utilisateur, 2026-11-23)

## D-293 — DiffView : le sens ne passe pas par la couleur seule
- Date : 2026-11-23
- Portée : DiffView, DiffStat
- Décision : chaque ligne a son signe visible (« + », « − », espace) et un texte caché au début (« Ajoutée : », « Retirée : »). Les mots changés sont dans `<ins>` et `<del>`. Les compteurs ont un texte caché (« 12 lignes ajoutées, 3 retirées »). En contraste élevé (`forced-colors`), les mots retirés sont barrés, les ajoutés soulignés, et les signes en gras.
- Raison : principe « jamais une couleur seule » (D-160) et WCAG 1.4.1.
- Options écartées : couleur seule, comme les compteurs actuels d'Alfred.
- Validation : docs/validation/components/DiffView-v1.html (par délégation de l'utilisateur, 2026-11-23)

## D-294 — DiffView : mots changés dans une ligne
- Date : 2026-11-23
- Portée : DiffView
- Décision : une ligne retirée et la ligne ajoutée qui la remplace (appariées dans l'ordre) sont comparées par mots, espaces et signes. Les parties changées sont surlignées. Si les deux lignes ont moins de 40 % de texte commun, ou plus de 2 000 caractères, rien n'est surligné : toute la ligne a changé.
- Raison : surligner presque toute une ligne n'aide pas à la lecture ; la règle vient d'Alfred, éprouvée.
- Options écartées : comparaison caractère par caractère (trop de fragments).
- Validation : docs/validation/components/DiffView-v1.html (par délégation de l'utilisateur, 2026-11-23)

## D-295 — DiffView : lignes inchangées repliées
- Date : 2026-11-23
- Portée : DiffView
- Décision : seules `context` lignes inchangées (3 par défaut) restent visibles autour d'un changement. Au-delà, une suite d'au moins 4 lignes devient une rangée « N lignes inchangées » avec un `Button` `subtle` `sm` « Afficher N lignes ». Un `IconButton` à bascule de l'en-tête, « Afficher les lignes inchangées », ouvre ou referme tous les replis. Dans un patch, les lignes absentes du diff sont dites (« N lignes inchangées, à partir de la ligne X ») sans bouton. Un nouveau contenu repart replié.
- Raison : le changement reste au centre ; une suite de moins de 4 lignes coûte plus à replier qu'à montrer.
- Options écartées : tout montrer par défaut ; replis sans bouton global.
- Validation : docs/validation/components/DiffView-v1.html (par délégation de l'utilisateur, 2026-11-23)

## D-296 — DiffView : en-tête et fichiers
- Date : 2026-11-23
- Portée : DiffView
- Décision : l'en-tête (fond `--surface-side`, hauteur `--bar-h`) montre le nom du fichier en chasse fixe (`fileName`, si fourni), le résumé (« 3 changements », « Aucune différence », « Fichier binaire ») et `DiffStat`, puis à droite les boutons-icônes : vue, lignes inchangées, changement précédent, changement suivant. Dans un patch à plusieurs fichiers, chaque fichier a sa rangée de titre (nom, statut « Ajouté », « Supprimé » ou « Renommé », `DiffStat`), et l'en-tête montre le total. Deux textes identiques montrent un `EmptyState` compact « Aucune différence ».
- Raison : le nom et l'ampleur du changement se lisent avant le contenu ; le reste réutilise des composants existants.
- Options écartées : compteurs en bas ; bouton à texte pour la vue.
- Validation : docs/validation/components/DiffView-v1.html (par délégation de l'utilisateur, 2026-11-23)

## D-297 — DiffView : navigation de changement en changement
- Date : 2026-11-23
- Portée : DiffView
- Décision : la zone du diff est joignable au clavier (une tabulation) et défile aux flèches. F7 ou Alt+↓ va au changement suivant, Maj+F7 ou Alt+↑ au précédent, en boucle ; les boutons de l'en-tête font de même. Le changement courant est marqué (D-292), placé au tiers haut de la zone et annoncé : « Changement 2 sur 3 : avant, ligne 7 ; après, lignes 7 à 8 ». Le focus de la zone se voit sur le cadre du diff (anneau `--accent`).
- Raison : un long diff se parcourt sans souris ; F7 suit l'usage des éditeurs de code.
- Options écartées : touches N et P (prises par la frappe d'un lecteur d'écran).
- Validation : docs/validation/components/DiffView-v1.html (par délégation de l'utilisateur, 2026-11-23)

## D-298 — DiffView : rangées de hauteur fixe, seules les visibles dessinées
- Date : 2026-11-23
- Portée : DiffView
- Décision : une rangée de code fait 20 px, en `--font-mono` à `--fs-sm`, dans les deux densités ; repli et titre de fichier, 32 px. Seules les rangées visibles sont dessinées. La hauteur du diff suit son contenu jusqu'à 720 px puis défile ; avec `fill`, il prend la hauteur de son conteneur. Les lignes longues ne passent pas à la ligne : le diff défile à l'horizontale, d'un seul bloc.
- Raison : un fichier de dizaines de milliers de lignes reste fluide ; le code se lit mieux sans retour à la ligne.
- Options écartées : retour à la ligne (hauteurs variables, alignement côte à côte perdu).
- Validation : docs/validation/components/DiffView-v1.html (par délégation de l'utilisateur, 2026-11-23)

## D-299 — DiffView : avis sur le contenu
- Date : 2026-11-23
- Portée : DiffView
- Décision : une rangée d'avis, en `--fg-2`, dit ce qui ne se compare pas ligne à ligne : « Fichier binaire : contenu non comparé » (octet nul dans les 8 000 premiers caractères, ou patch binaire), « Fins de ligne converties : CRLF → LF » (une fois pour le fichier), « Diff coupé : la suite n'est pas affichée » (`truncated`). Une ligne dont seule la fin de ligne change, ou sans fin de ligne finale, porte une petite étiquette « LF », « CRLF » ou « sans fin de ligne ».
- Raison : un diff vide ou étrange s'explique au lieu de tromper.
- Options écartées : avis en `Toast` (perdu au défilement).
- Validation : docs/validation/components/DiffView-v1.html (par délégation de l'utilisateur, 2026-11-23)

## D-310 — DocumentViewer : rôle, sources et formats
- Date : 2026-11-23
- Portée : DocumentViewer
- Décision : `DocumentViewer` affiche l'aperçu d'un document dans une page : PDF (dessiné par pdf.js) et image. La source est une adresse (`src` : `data:`, `blob:` ou `https:`) ou des octets (`data` : `Blob`, `File`, `Uint8Array`, `ArrayBuffer`). Le format vient du type MIME (`type`, ou celui du `Blob`), puis de l'extension de `name`. Tout autre format montre « Format non pris en charge » avec « Télécharger » si l'app le permet. Le texte brut et le Markdown ne sont pas pris en charge : l'app compose `Code` ou `Markdown`.
- Raison : PDF et image couvrent l'aperçu de pièces jointes dans toute app ; le texte a déjà ses composants.
- Options écartées : source « fichier du module » (propre à Alfred) ; rendu du texte et du Markdown dans la visionneuse.
- Validation : docs/validation/components/Documents-v1.html (par délégation de l'utilisateur, 2026-11-23)

## D-311 — DocumentViewer : pdf.js en peer dependency facultative, chargée par l'app
- Date : 2026-11-23
- Portée : DocumentViewer
- Décision : Socle n'importe jamais pdf.js. `pdfjs-dist` (>= 5) est une peer dependency facultative. L'app passe `loadPdf={() => import("pdfjs-dist")}` et règle elle-même le worker (`GlobalWorkerOptions.workerSrc`, ou faux worker quand le cadre interdit les workers). Sans `loadPdf`, un PDF montre l'erreur « Aperçu PDF indisponible ».
- Raison : une app sans PDF n'installe rien et son bundler n'a rien à résoudre ; le réglage du worker dépend de l'hôte (CSP), donc de l'app.
- Options écartées : import dynamique de `pdfjs-dist` dans Socle ; dépendance directe (~1,7 Mo pour toutes les apps).
- Validation : docs/validation/components/Documents-v1.html (par délégation de l'utilisateur, 2026-11-23)

## D-312 — DocumentViewer : barre d'outils
- Date : 2026-11-23
- Portée : DocumentViewer
- Décision : une barre de `--bar-h` au-dessus du document, `role="toolbar"`. À gauche : « Page n / N » pour un PDF, sinon le nom du fichier, coupé par « … ». À droite, en `IconButton` : page précédente et suivante (PDF) ; zoom arrière, pourcentage, zoom avant, « Ajuster à la largeur » (bascule) ; « Télécharger » si `onDownload` ; puis les `actions` de l'app, rangées par `ActionBar` en zone `toolbar`. Un trait vertical sépare les groupes. Télécharger reste à l'app : Socle ne crée aucun fichier.
- Raison : les commandes d'une visionneuse courante, en boutons-icônes avec info-bulle comme toute barre d'outils de Socle (D-035).
- Options écartées : champ de saisie du numéro de page ; menu de zoom ; impression.
- Validation : docs/validation/components/Documents-v1.html (par délégation de l'utilisateur, 2026-11-23)

## D-313 — DocumentViewer : zoom
- Date : 2026-11-23
- Portée : DocumentViewer
- Décision : à l'ouverture, le document est ajusté à la largeur de la zone ; une image n'est jamais agrandie au-delà de 100 % en mode ajusté. Paliers : 25, 50, 75, 100, 125, 150, 200, 300, 400 %. Ctrl ou ⌘ + molette zoome en continu autour du pointeur. Ctrl/⌘ + « + » et « − » passent au palier suivant, Ctrl/⌘ + « 0 » ajuste à la largeur, quand le focus est dans la visionneuse. Un zoom par bouton garde en haut la page qui y était.
- Raison : comportement repris d'Alfred, éprouvé ; les raccourcis sont ceux des navigateurs.
- Options écartées : ajuster à la page entière ; zoom par pincement géré à part (le navigateur l'envoie comme Ctrl + molette).
- Validation : docs/validation/components/Documents-v1.html (par délégation de l'utilisateur, 2026-11-23)

## D-314 — DocumentViewer : pages d'un PDF
- Date : 2026-11-23
- Portée : DocumentViewer
- Décision : les pages sont l'une sous l'autre, centrées, espacées de 12 px, sur le fond `--surface-side`. Chaque page garde sa place dès l'ouverture et n'est dessinée qu'à moins de 600 px de la zone visible ; pendant un zoom, le dessin précédent reste jusqu'au nouveau. La page courante est celle qui occupe le tiers haut de la zone. La zone de défilement est focusable : flèches et Page préc./suiv. défilent.
- Raison : un long document reste fluide et la barre dit toujours où l'on est.
- Options écartées : une page à la fois ; vignettes dans une colonne.
- Validation : docs/validation/components/Documents-v1.html (par délégation de l'utilisateur, 2026-11-23)

## D-315 — Tokens « papier » : le rendu d'un document reste blanc
- Date : 2026-11-23
- Portée : tokens
- Décision : trois tokens, identiques en clair et en sombre : `--paper` (#ffffff, fond d'une page de document), `--paper-fg` (#1a1a1a, texte sur papier), `--paper-link` (#1d4ed8, lien sur papier). La page d'un PDF et la surface papier de `HtmlContent` les utilisent. Tout le reste de la visionneuse suit les tokens du thème.
- Raison : une page de PDF ou un courriel est un rendu du document, pas de l'interface ; il garde ses couleurs dans les deux thèmes, sans couleur en dur dans les composants.
- Options écartées : couleurs `#fff` et repli `rgba(...)` en dur dans le composant (Alfred) ; page inversée en sombre.
- Validation : docs/validation/components/Documents-v1.html (par délégation de l'utilisateur, 2026-11-23)

## D-316 — DocumentViewer : chargement et erreurs
- Date : 2026-11-23
- Portée : DocumentViewer
- Décision : pendant la lecture, la zone montre un `SkeletonGroup` en forme de page, nommé « Lecture du document… » (après 200 ms, D-165). Une erreur remplace la zone par un `EmptyState` compact « Document illisible » avec la cause (PDF protégé par mot de passe, PDF invalide ou abîmé, aperçu PDF indisponible, lecture impossible) et « Réessayer ». La barre reste affichée, avec le nom et « Télécharger ».
- Raison : mêmes états que le reste de Socle ; le téléchargement reste possible quand l'aperçu échoue.
- Options écartées : notification d'erreur (Alfred `PdfPreview`) ; barre masquée en erreur.
- Validation : docs/validation/components/Documents-v1.html (par délégation de l'utilisateur, 2026-11-23)

## D-317 — HtmlContent : HTML nettoyé dans une racine fantôme
- Date : 2026-11-23
- Portée : HtmlContent
- Décision : le HTML est lu dans un document inerte (`DOMParser`), puis recopié par liste blanche de balises et d'attributs. Sont retirés : scripts, gestionnaires `on…`, formulaires, cadres, SVG, MathML, médias, `<base>`, `<meta>`, `<link>`, liens autres que http, https, mailto. Dans les styles : `url()`, `@import`, `expression()`, `behavior`, `-moz-binding` et les règles `:host`. Le résultat vit dans une racine fantôme (shadow DOM) : ses styles ne débordent pas sur l'app. L'hôte a `contain: content` : un élément `position: fixed` reste dans la zone. La zone prend la hauteur de son contenu ; un contenu trop large défile dans la zone.
- Raison : sûr sans iframe, donc utilisable dans un hôte qui interdit les cadres, avec une hauteur naturelle.
- Options écartées : iframe `sandbox` (hauteur à mesurer, interdite par certaines CSP) ; DOMPurify (dépendance de plus pour le même résultat).
- Validation : docs/validation/components/Documents-v1.html (par délégation de l'utilisateur, 2026-11-23)

## D-318 — HtmlContent : images distantes bloquées par défaut
- Date : 2026-11-23
- Portée : HtmlContent
- Décision : une image distante (http, https) n'est pas chargée par défaut : un cadre vide de même taille la remplace, et un bandeau au-dessus du contenu dit « N images masquées. » avec le bouton « Afficher les images ». Une image intégrée (`data:image/...`) s'affiche toujours. Une autre source (`cid:` d'une pièce jointe) passe par `resolveImage`, qui rend une adresse affichable ou `null`. Le choix est contrôlable : `imagesAllowed`, `defaultImagesAllowed`, `onImagesAllowedChange` (l'app peut retenir un expéditeur de confiance). Images permises : l'adresse passe aussi par `resolveImage` si elle est fournie (l'app peut passer par un proxy).
- Raison : une image distante trace l'ouverture d'un courriel ; l'utilisateur décide.
- Options écartées : images toujours chargées ; images bloquées sans moyen de les afficher (Alfred).
- Validation : docs/validation/components/Documents-v1.html (par délégation de l'utilisateur, 2026-11-23)

## D-319 — HtmlContent : liens interceptés et surface papier
- Date : 2026-11-23
- Portée : HtmlContent
- Décision : un lien http, https ou mailto reste un lien : souligné, focusable, l'adresse en info-bulle native (`title`). Un clic ou Entrée appelle `onLink(url)` ; rien ne navigue dans l'app. Sans `onLink`, le lien devient du texte simple. Surface : `paper` par défaut (fond `--paper`, texte `--paper-fg`, liens `--paper-link`, rayon `--radius-md`, marge 16 px) ; `theme` pour un HTML simple produit par l'app (fond transparent, texte `--fg`, liens `--accent-text`).
- Raison : un courriel porte ses propres couleurs ; sur papier, il reste lisible en sombre. L'adresse visible protège de l'hameçonnage.
- Options écartées : surface du thème par défaut (texte noir en dur illisible en sombre) ; inversion automatique des couleurs.
- Validation : docs/validation/components/Documents-v1.html (par délégation de l'utilisateur, 2026-11-23)

## D-320 — Disclosure : même titre que les sections, contenu créé à l'ouverture
- Date : 2026-11-23
- Portée : Disclosure
- Décision : `Disclosure` est un bloc repliable avec un titre : texte `--fs-sm` en `--fg-3`, puis chevron vers le bas, tourné vers la droite une fois replié ; même forme que les sections de `Sidebar` et de `DetailPanel` (D-061). Un clic, Entrée ou Espace sur le titre replie ou déplie ; replié par défaut ; aucune animation (D-026). Le contenu n'est créé qu'à l'ouverture. Avec un `id`, l'état est mémorisé (comme D-061).
- Raison : choix par délégation de l'utilisateur ; une seule forme de repli dans le design system.
- Options écartées : chevron devant et titre plein (forme d'Alfred) ; bloc encadré ; apparence `subtle` ; élément natif `<details>`.
- Validation : docs/validation/components/Divers-v1.html (par délégation de l'utilisateur, 2026-11-23)

## D-321 — Disclosure : un bloc dans un contenu, pas une section
- Date : 2026-11-23
- Portée : Disclosure, Sidebar, DetailPanel
- Décision : `Sidebar.Section` et `DetailPanel.Section` restent les sections repliables de leur zone. `Disclosure` sert un bloc secondaire dans une section ou dans un contenu : « Options avancées » d'un formulaire, détails d'une erreur, éléments repliés d'un panneau. Pas de Disclosure à la place d'une section, ni de Disclosure dans un Disclosure.
- Raison : éviter deux façons de découper le même panneau.
- Options écartées : remplacer les sections par Disclosure.
- Validation : docs/validation/components/Divers-v1.html (par délégation de l'utilisateur, 2026-11-23)

## D-322 — InlineEdit : fin contour au survol, sans icône
- Date : 2026-11-23
- Portée : InlineEdit
- Décision : une valeur modifiable sur place garde son texte et sa taille. Au survol, un bord de 1 px `--line-strong` l'entoure (rayon 8 px, D-040) ; au focus clavier, l'anneau accent. Ni fond, ni icône, ni curseur changé. À l'ouverture, le cadre du champ (D-130) prend la même place : le texte ne bouge pas. Valeur vide : texte d'invite en `--fg-3`.
- Raison : choix par délégation de l'utilisateur ; un panneau de propriétés reste calme au repos.
- Options écartées : fond et crayon au survol ; souligné pointillé permanent.
- Validation : docs/validation/components/Divers-v1.html (par délégation de l'utilisateur, 2026-11-23)

## D-323 — InlineEdit : ouvrir, enregistrer, annuler
- Date : 2026-11-23
- Portée : InlineEdit
- Décision : un clic, Entrée ou F2 ouvre la saisie (un bouton caché « Modifier « libellé » » porte le clavier). Entrée enregistre (Mod+Entrée en plusieurs lignes, où Entrée passe à la ligne). Un clic à côté ou Tab enregistre aussi. Échap annule. Une valeur inchangée ferme sans appeler `onSave`. Pendant la promesse de `onSave`, le champ passe en lecture seule. Une promesse rejetée laisse la saisie ouverte, avec sa valeur et le message `actionFailed` sous le champ. La vérification (`isRequired`, `validate`) bloque l'enregistrement et s'affiche sous le champ (D-132). Après Entrée ou Échap, le focus revient à la valeur.
- Raison : même clavier que les champs et les tableurs ; on ne perd jamais une saisie.
- Options écartées : bouton « Enregistrer » et « Annuler » à côté du champ ; clic à côté qui annule.
- Validation : docs/validation/components/Divers-v1.html (par délégation de l'utilisateur, 2026-11-23)

## D-324 — InlineEdit : du texte seulement ; place dans le panneau de détail
- Date : 2026-11-23
- Portée : InlineEdit, DetailPanel
- Décision : InlineEdit modifie un texte, sur une ligne (`mode="line"`) ou plusieurs (`mode="multiline"`, de 2 à 10 lignes). Un choix dans une liste reste une action de ligne avec menu (D-059). Dans `DetailPanel`, la valeur d'une `PropertyRow` peut être un `InlineEdit` : c'est la seule saisie permise dans une ligne.
- Raison : test du générique ; un éditeur libre (`renderEditor` d'Alfred, zone de mentions) n'a pas de forme commune à toutes les apps.
- Options écartées : éditeur libre fourni par l'app (solution locale dans Alfred).
- Validation : docs/validation/components/Divers-v1.html (par délégation de l'utilisateur, 2026-11-23)

## D-325 — StepList : pastilles rondes reliées par un trait ; quatre états
- Date : 2026-11-23
- Portée : StepList
- Décision : chaque étape est une pastille ronde de 22 px, puis un titre et une aide facultative (`--fs-sm`, `--fg-3`). Un trait de 1 px `--line-strong` relie les étapes. États : à faire (bord `--line-strong`, numéro `--fg-3`, titre `--fg-2`) ; en cours (pastille pleine `--fg`, numéro `--surface`, titre `--fg`, comme le bouton principal D-102) ; fait (bord et coche `--success`) ; erreur (pastille pleine `--danger`, « ! », titre `--danger`). Les états viennent de `current`, sauf un `status` donné par étape. Deux orientations : `horizontal` (défaut) et `vertical`.
- Raison : choix par délégation de l'utilisateur ; sobre, et l'état reste lisible sans couleur grâce à la coche et au « ! ».
- Options écartées : cartes encadrées (forme d'Alfred) ; texte seul.
- Validation : docs/validation/components/Divers-v1.html (par délégation de l'utilisateur, 2026-11-23)

## D-326 — StepList : on revient en arrière, on n'avance pas ; largeur étroite
- Date : 2026-11-23
- Portée : StepList
- Décision : avec `onSelect`, une étape faite ou en erreur devient un bouton pour y revenir. Une étape à faire n'est jamais cliquable : on avance par les boutons du parcours. Sans `onSelect`, la liste n'est qu'un repère. En horizontal, l'aide disparaît sous 560 px de large ; sous 380 px, seul le titre de l'étape en cours reste, les autres gardent leur pastille.
- Raison : un parcours vérifie chaque étape avant la suivante ; la règle remplace l'option `isAvailable` d'Alfred.
- Options écartées : `isAvailable` par étape ; saut vers une étape à faire.
- Validation : docs/validation/components/Divers-v1.html (par délégation de l'utilisateur, 2026-11-23)

## D-327 — Menu : ouverture à un point ou au clic droit, titre facultatif
- Date : 2026-11-23
- Portée : Menu
- Décision : pas de nouveau composant de menu. `Menu` reçoit des options facultatives : `title` (l'objet visé, en tête du menu, `--fs-sm`, `--fg-3`), `isOpen` et `onOpenChange` (ouverture pilotée), `anchor` (un point `{ x, y }` ou un élément) ; avec `anchor`, `trigger` n'est plus utile. Le crochet `useContextMenu()` branche le clic droit et Maj+F10 (ou la touche Menu) sur une zone : le menu s'ouvre au point du clic, ou sous l'élément au clavier. Un menu ouvert à un point se ferme au défilement et au redimensionnement. Le reste suit la spec du Menu (D-047 à D-051).
- Raison : choix par délégation de l'utilisateur ; un seul menu dans le design system ; React Aria place, focalise et ferme déjà.
- Options écartées : composant `ContextMenu` à part ; reprise d'`AnchoredMenu` et de son placement maison (largeur fixe de 252 px, `data-menu-anchor`).
- Validation : docs/validation/components/Divers-v1.html (par délégation de l'utilisateur, 2026-11-23)

## D-328 — Popover : volet flottant ancré, sans voile
- Date : 2026-11-23
- Portée : Popover
- Décision : `Popover` est un volet flottant ouvert depuis un bouton : la page reste visible autour ; un clic à côté ferme d'abord le volet (D-329). Surface `--surface-raised`, bord `--line`, ombre `--shadow-md`, rayon 12 px (D-040). Titre facultatif, avec × quand il est là. Trois largeurs : `sm` 280 px, `md` 360 px (défaut), `lg` 440 px ; jamais plus large que la fenêtre moins 16 px. Placement : sous le bouton, aligné au début ou à la fin, au-dessus si la place manque, ou à droite (`right start`) pour un bouton de la sidebar. Ouverture et fermeture sans animation (D-026).
- Raison : choix par délégation de l'utilisateur ; les specs de Menu, Tooltip et Dialog citent déjà un Popover pour le contenu riche.
- Options écartées : reprise d'`AnchoredPanel` (placement maison) ; voile sur la page.
- Validation : docs/validation/components/Divers-v1.html (par délégation de l'utilisateur, 2026-11-23)

## D-329 — Popover : fermeture et focus de la modale
- Date : 2026-11-23
- Portée : Popover
- Décision : Échap, le × et un clic à côté ferment le Popover. Après une saisie, un clic à côté est refusé : le volet rebondit (D-122). Échap ferme toujours. `isBusy` refuse toute fermeture. À l'ouverture, le focus va au premier champ, sinon au volet ; à la fermeture, il revient au bouton.
- Raison : une seule règle de fermeture pour les surfaces qui contiennent une saisie.
- Options écartées : clic à côté qui ferme toujours.
- Validation : docs/validation/components/Divers-v1.html (par délégation de l'utilisateur, 2026-11-23)

## D-300 — Markdown : sous-entrées et dépendances facultatives
- Date : 2026-11-23
- Portée : global, Markdown, MarkdownEditor
- Décision : `Markdown` et `MarkdownEditor` ne sont pas exportés par `socle-ui`. Ils ont chacun leur sous-entrée : `socle-ui/markdown` et `socle-ui/markdown-editor`. Leurs librairies sont des peer dependencies facultatives (`peerDependenciesMeta.optional`) : `react-markdown` et `remark-gfm` pour les deux ; `@codemirror/state`, `@codemirror/view`, `@codemirror/commands`, `@codemirror/language`, `@codemirror/lang-markdown` et `@lezer/highlight` pour l'éditeur. Une app installe seulement ce qu'elle utilise. CodeMirror se charge à la première ouverture d'un éditeur (`import()`). Le reste du design system garde son entrée unique `socle-ui` ; `scripts/check.js` et `socle-ui/eslint-config` autorisent ces deux sous-entrées, et seulement elles.
- Raison : une app sans Markdown ne doit ni installer ni livrer ces librairies ; un `import()` seul ne suffit pas, car le bundler de l'app échoue si le paquet manque.
- Options écartées : dépendances directes exportées par `socle-ui` ; export par `socle-ui` avec `import()` dynamique.
- Validation : docs/validation/components/Markdown-v1.html — par délégation de l'utilisateur, 2026-11-23.

## D-301 — Markdown : typographie de lecture
- Date : 2026-11-23
- Portée : Markdown
- Décision : le texte est en `--fs-md`, interligne 1,6. Paragraphes et blocs : 12 px d'écart. Titres en semi-gras, 20 px au-dessus et 8 px en dessous : `#` à 1,25 em, `##` à 1,125 em, `###` et plus à 1 em. Listes : retrait de 24 px, 2 px entre deux éléments. Citation : trait de 3 px `--line-strong` à gauche, texte `--fg-2`. Trait horizontal : `Divider`. Code en ligne : `Code`. Le premier et le dernier bloc n'ont pas de marge extérieure.
- Raison : un texte Markdown vit dans un panneau, une modale ou une page : sa hiérarchie ne doit pas concurrencer le titre de la page ; le trait distingue la citation d'un bloc de code.
- Options écartées : citation sur fond `--field` (Alfred) ; titres à la taille des titres de page.
- Validation : docs/validation/components/Markdown-v1.html — par délégation de l'utilisateur, 2026-11-23.

## D-302 — Markdown : niveau des titres
- Date : 2026-11-23
- Portée : Markdown
- Décision : l'option `headingLevel` (défaut 2) donne le niveau HTML de `#` ; `##` vaut le niveau suivant, jusqu'à 6. La taille affichée ne dépend que du nombre de `#` (D-301).
- Raison : la page porte déjà son `h1` ; l'app règle la structure sans changer l'aspect.
- Options écartées : `shiftHeadings` booléen (Alfred).
- Validation : docs/validation/components/Markdown-v1.html — par délégation de l'utilisateur, 2026-11-23.

## D-303 — Markdown : liens et images
- Date : 2026-11-23
- Portée : Markdown
- Décision : un lien est un `Link` (D-167) : souligné, flèche et texte caché s'il est externe. L'option `onLinkPress(href)` reçoit chaque lien ; elle annule alors la navigation du navigateur (app desktop, routeur de l'app). Les adresses dangereuses (`javascript:`…) sont retirées. Une image ne se charge jamais d'elle-même : sans `renderImage(src, alt)`, elle devient un lien vers son adresse, avec son texte alternatif (ou « Image »). Le HTML écrit dans le texte est ignoré.
- Raison : un texte vient souvent d'ailleurs (message, agent, fichier) ; charger une image distante ou interpréter du HTML ouvre une fuite ou une faille.
- Options écartées : images distantes affichées ; HTML brut interprété ; `renderLink` (Alfred).
- Validation : docs/validation/components/Markdown-v1.html — par délégation de l'utilisateur, 2026-11-23.

## D-304 — Markdown : blocs de code, tableaux, cases
- Date : 2026-11-23
- Portée : Markdown
- Décision : un bloc de code est un `Code block` avec un bouton-icône « Copier le bloc » en haut à droite, visible au survol, au focus, et toujours sur un écran tactile ; après la copie, l'icône devient une coche et le libellé « Bloc copié » pendant 2 s ; un échec affiche « Copie impossible ». L'option `renderCode(language, text)` remplace le rendu d'un bloc d'un langage donné (un schéma) ; `undefined` garde le bloc. Pas de coloration syntaxique. Un tableau est un tableau HTML statique au style de `Table` : en-tête en `--fs-sm`, `--fg-2`, medium ; traits `--line` sous chaque ligne ; 6 × 10 px de marge ; alignement de colonne de GFM ; il défile seul à l'horizontale, dans une région « Tableau » joignable au clavier. Une case de liste de tâches est une case statique (pleine et cochée si faite), avec le texte caché « Fait » ou « À faire » ; un élément fait passe en `--fg-2`.
- Raison : `Table` est une grille interactive (sélection, tri, clavier en grille) : un mauvais rôle pour un tableau de texte ; une case cliquable laisserait croire que le texte change.
- Options écartées : composant `Table` ; `Checkbox` en lecture seule (un arrêt de tabulation par case).
- Validation : docs/validation/components/Markdown-v1.html — par délégation de l'utilisateur, 2026-11-23.

## D-305 — MarkdownEditor : un champ de formulaire
- Date : 2026-11-23
- Portée : MarkdownEditor
- Décision : `MarkdownEditor` a l'anatomie de `Field` : libellé au-dessus, cadre de champ (D-130), aide ou erreur en dessous, compteur « n / max » si `maxLength` (comme `TextArea`). Dans le cadre : la barre de mise en forme, un trait `--line`, puis le texte. Le texte grandit de `minRows` (6) à `maxRows` (20) lignes, puis défile ; `fill` occupe la hauteur du conteneur. Options communes : `label`, `hideLabel`, `description`, `error`, `isRequired`, `isDisabled`, `isReadOnly`, `width`, `name` (champ caché pour un formulaire), `placeholder`, `value`, `defaultValue`, `onChange`, `onBlur`. Désactivé : opacité 40 %, rien n'est joignable. Lecture seule : cadre gris et cadenas (D-131), barre masquée, texte sélectionnable. Erreur : bord `--danger`, message sous le champ (D-132).
- Raison : un éditeur Markdown est un champ de formulaire comme `TextArea` : mêmes états et même place (FormPage, modale, réglage).
- Options écartées : éditeur sans libellé ni aide, à part des champs (Alfred).
- Validation : docs/validation/components/Markdown-v1.html — par délégation de l'utilisateur, 2026-11-23.

## D-306 — MarkdownEditor : police et coloration
- Date : 2026-11-23
- Portée : MarkdownEditor
- Décision : le texte est en `--font-mono`, `--fs-sm`, interligne 1,6, 12 × 8 px de marge, retour à la ligne automatique. La coloration suit les tokens, donc le mode clair et le mode sombre : marques (`#`, `*`, `>`, `-`, `[`, `](`) en `--fg-3` ; titres en semi-gras ; gras, italique et barré en style ; texte de lien en `--accent-text` ; adresse en `--fg-3` soulignée ; code sur fond `--field` ; citation en `--fg-2`. Sélection : `--accent` à 25 %. Curseur : `--fg`.
- Raison : la chasse fixe garde listes, tableaux et retraits alignés ; les couleurs viennent des tokens, sans thème à part.
- Options écartées : police du texte ; thème CodeMirror fourni par une librairie.
- Validation : docs/validation/components/Markdown-v1.html — par délégation de l'utilisateur, 2026-11-23.

## D-307 — MarkdownEditor : barre et raccourcis de mise en forme
- Date : 2026-11-23
- Portée : MarkdownEditor
- Décision : la barre est un `role="toolbar"` « Mise en forme », un seul arrêt de tabulation, parcouru aux flèches gauche et droite. Elle contient des `IconButton` avec leur raccourci dans l'info-bulle (D-032), en trois groupes séparés par un `Divider` vertical : Titre 1, 2, 3 (Mod+Alt+1, 2, 3) ; Gras (Mod+B), Italique (Mod+I), Code (Mod+E), Lien (Mod+K) ; Liste à puces (Mod+Maj+8), Liste numérotée (Mod+Maj+7), Citation (Mod+Maj+9). Chaque commande pose la marque, ou la retire si elle est déjà là. Lien : `[texte](adresse)`, avec « adresse » sélectionnée ; une adresse sélectionnée devient la cible. Un clic sur la barre garde la sélection du texte. Entrée continue une liste ; sur un élément vide, un premier appui espace la liste, un second la quitte. Mod+Z annule, Mod+Maj+Z rétablit. Tab n'est pas capturée : elle quitte l'éditeur.
- Raison : mêmes raccourcis que les éditeurs courants ; Tab libre pour ne pas piéger le clavier (WCAG 2.1.2).
- Options écartées : Tab qui indente ; barre à onglets multiples.
- Validation : docs/validation/components/Markdown-v1.html — par délégation de l'utilisateur, 2026-11-23.

## D-308 — MarkdownEditor : images collées ou déposées
- Date : 2026-11-23
- Portée : MarkdownEditor
- Décision : l'option facultative `onPasteImage(file)` reçoit chaque image collée ou déposée. L'éditeur insère `![Envoi de nom…]()`, puis le remplace par `![alt](adresse)` quand la promesse rend l'adresse (ou `{ src, alt }`). Un échec retire le texte d'attente et affiche « Image non ajoutée : nom » sous le champ, jusqu'à la saisie suivante. Sans l'option, coller une image ne fait rien.
- Raison : ranger un fichier est le métier de l'app ; l'éditeur ne garde que l'insertion.
- Options écartées : `onPasteImageError` (le message sous le champ suffit).
- Validation : docs/validation/components/Markdown-v1.html — par délégation de l'utilisateur, 2026-11-23.

## D-309 — MarkdownEditor : aperçu facultatif et périmètre
- Date : 2026-11-23
- Portée : MarkdownEditor
- Décision : l'option `preview` ajoute l'aperçu rendu par `Markdown` : `"toggle"` ajoute un bouton-icône « Aperçu » (bascule) en fin de barre, qui remplace le texte par l'aperçu et désactive la mise en forme ; `"split"` met l'aperçu à droite du texte, ou en dessous sous 560 px de large. Sans l'option, pas d'aperçu. Un aperçu vide affiche « Rien à afficher ». Retirés (test du générique, solution locale dans Alfred) : compte des modifications non enregistrées (`savedValue`, `onUnsavedChange`), Mod+S (`onSave`), extensions `remarkPlugins`, onglets Écrire / Aperçu.
- Raison : la coloration rend le texte lisible sans aperçu ; le suivi des modifications et l'enregistrement appartiennent à la page (FormPage).
- Options écartées : aperçu côte à côte par défaut (Alfred) ; onglets avec `Tabs` (réservé aux vues d'une page).
- Validation : docs/validation/components/Markdown-v1.html — par délégation de l'utilisateur, 2026-11-23.

## D-220 — Barre du haut : action principale à texte quand elle n'a pas d'icône
- Date : 2026-11-23
- Portée : ActionBar (zone `topbar`), AppShell
- Décision : dans la zone `topbar`, une action `primary` sans icône est un `Button` `primary` de taille `md`, tout à droite du groupe, après « … », à 6 px du dernier bouton-icône. Une action `primary` avec icône reste un bouton-icône, en premier (D-112, inchangé). Un écran n'a qu'un bouton plein : si la barre du haut a une action principale à texte, l'en-tête du gabarit n'en a pas.
- Raison : l'action attendue de la page reste visible et lisible ; l'app choisit la forme par la présence de l'icône, sans nouvelle option, comme D-112 le prévoyait.
- Options écartées : toujours du texte (changerait D-112 pour toutes les apps) ; icône seulement (actuel : l'action attendue reste peu visible) ; nouvelle option `text` sur l'action (la page ne choisit pas la forme, D-111).
- Validation : par délégation de l'utilisateur, 2026-11-23 — docs/validation/components/AppShell-actions-v1.html

## D-221 — Barre du haut : repli selon la place
- Date : 2026-11-23
- Portée : ActionBar (zone `topbar`), AppShell
- Décision : dans la barre du haut d'AppShell, `ActionBar` mesure la place libre en continu. Quand elle manque, les boutons-icônes passent dans « … » un à un, depuis le dernier ; ils y entrent avant les entrées déjà présentes, dans leur ordre. Puis le bouton à texte passe en tête de « … ». Les actions se replient avant les onglets de vues, qui ne rétrécissent qu'une fois tout replié (D-027). Les autres enfants du slot (la cloche, D-157) et le bouton du panneau de détail ne se replient jamais. Sous 640 px, D-117 s'applique toujours. Aucune animation (D-026). `arrangeActions` reçoit l'option `fit: { icons, primary }` pour la règle seule.
- Raison : un seuil fixe de largeur de fenêtre (Alfred : 1100 px) replie trop tôt ou trop tard selon le titre et les vues ; la mesure garde tout ce qui tient.
- Options écartées : seuil de largeur de fenêtre ; tout replier d'un coup ; replier les onglets de vues d'abord.
- Validation : par délégation de l'utilisateur, 2026-11-23 — docs/validation/components/AppShell-actions-v1.html

## D-222 — Barre du haut : contenu du slot `actions`
- Date : 2026-11-23
- Portée : AppShell
- Décision : le slot `actions` d'AppShell reçoit une `ActionBar` `zone="topbar"` pour les actions de la page, et des boutons-icônes propres à l'app (cloche du centre de notifications, D-157), placés avant elle. Le slot prend la place libre de la barre ; sa largeur ne dépend pas de son contenu. Une bascule de vue (boutons accolés, `group` et `selected` dans Alfred) n'y va pas : les vues passent par l'option `views` (Tabs, D-021).
- Raison : une seule forme d'action dans la barre ; les vues ont déjà leur place.
- Options écartées : bascule de vue à deux boutons dans la barre (D-110 l'exclut déjà) ; deuxième slot pour le bouton à texte.
- Validation : par délégation de l'utilisateur, 2026-11-23 — docs/validation/components/AppShell-actions-v1.html

## D-230 — Sidebar : entrées fixes du bas
- Date : 2026-11-23
- Portée : Sidebar, AppShell
- Décision : l'option `footer` de Sidebar reçoit des `Sidebar.Item` (3 au plus) : des pages que l'app veut toujours à portée, par exemple un assistant, l'aide ou la corbeille. Elles sont collées en bas, au-dessus de l'espace de travail et du compte, hors de la zone qui défile. Même dessin, mêmes états, mêmes options (compteur, indicateur, actions) et même sélection (`selectedId`) que la navigation. Elles forment un second arbre, nommé « Navigation du bas ». Sur mobile, elles vont dans la feuille « Plus », ou dans la barre d'onglets avec `tabbar` (D-003, D-019).
- Raison : générique (aide de Linear, corbeille de Notion, assistant d'Alfred) ; une page fixe ne doit pas disparaître quand la navigation défile.
- Options écartées : un composant d'entrée propre au pied ; une section « épinglée » dans la zone qui défile ; plus de 3 entrées (le pied mangerait la navigation).
- Validation : par délégation de l'utilisateur, 2026-11-23 — docs/validation/components/Sidebar-footer-v1.html

## D-231 — Sidebar : sélecteur d'espace de travail
- Date : 2026-11-23
- Portée : Sidebar
- Décision : `Sidebar.Workspace`, passé par l'option `workspace` de Sidebar, montre l'espace ouvert : un repère carré de 24 px (rayon 4 px, fond `--selected`, initiale en `--fs-xs` semi-gras), le nom (coupé, info-bulle), puis un chevron haut-bas en `--fg-3`. Un clic, Entrée, Espace ou flèche bas ouvre un `Menu` au-dessus : la section « Espaces de travail » en choix unique, l'espace ouvert coché (D-050), puis un trait et les actions de l'app (`actions`, des `Menu.Item`). Choisir l'espace ouvert ne fait rien ; choisir un autre appelle `onChange(id)`. Avec un seul espace et aucune action, c'est une simple étiquette, sans menu. `isDisabled` le désactive (pendant une ouverture, par exemple).
- Raison : Slack, Notion, Linear et Alfred ont un sélecteur d'espace ; le repère carré le distingue de l'avatar rond d'une personne (D-163).
- Options écartées : sélecteur en haut de la sidebar (la zone au-dessus porte déjà le repli et l'historique, D-020) ; fusion avec le compte (le menu de D-046 mêlerait deux sujets) ; description de chaque espace dans le menu (le chemin d'un dossier est propre à Alfred).
- Validation : par délégation de l'utilisateur, 2026-11-23 — docs/validation/components/Sidebar-footer-v1.html
- Repère carré : remplacé par D-369 (le reste de la décision tient).

## D-232 — Sidebar : ordre du pied et ce qui reste dans l'app
- Date : 2026-11-23
- Portée : Sidebar, layout-rules
- Décision : le pied de la sidebar contient, dans cet ordre : les entrées fixes (`footer`), l'espace de travail (`workspace`), le compte (`account`). Un seul trait le sépare de la navigation ; 2 px entre ses lignes. Restent des solutions locales de l'app : une zone de conversations sous une entrée fixe (elle se construit avec `Sidebar.Section` et `Sidebar.TreeItem`), les pastilles d'état d'agent à trois tons (prendre `count` ou `indicator="activity"`), le raccourci d'ouverture du sélecteur, renommer et réordonner les entrées.
- Raison : « où je suis » et « qui je suis » restent ensemble, au même endroit dans toutes les apps ; ce qui ne passe pas le test du générique reste hors du design system.
- Options écartées : un trait entre chaque groupe du pied ; un raccourci global d'ouverture du sélecteur dans Socle.
- Validation : par délégation de l'utilisateur, 2026-11-23 — docs/validation/components/Sidebar-footer-v1.html

## D-240 — Panneau de détail : largeur de départ choisie par la page
- Date : 2026-11-23
- Portée : AppShell, tokens
- Décision : l'option `detailWidth` d'AppShell vaut `"default"` (des sections de propriétés : `--detail-w`, 300 px web, 272 px desktop) ou `"form"` (un formulaire : nouveau token `--detail-w-form`, 460 px web, 420 px desktop). Elle fixe la largeur de départ, en colonne sur bureau comme en overlay sur tablette. La poignée garde sa plage de 240 à 480 px (D-025). La largeur réglée est mémorisée à part pour chacune (`shell:detail-width` et `shell:detail-width:form`) ; le double-clic revient au défaut de la page.
- Raison : un formulaire à l'étroit coupe ses champs ; la page sait ce qu'elle montre, pas l'utilisateur au premier affichage.
- Options écartées : largeur en pixels libre par page (pas de cohérence entre apps) ; une seule largeur mémorisée pour tout (un réglage pour un formulaire élargirait toutes les sections).
- Validation : par délégation de l'utilisateur, 2026-11-23 — docs/validation/components/DetailPanel-width-v1.html
- Note : la borne de 480 px est remplacée par D-402 (largeur libre) ; le reste tient.

## D-241 — Panneau de détail : bouton Agrandir facultatif
- Date : 2026-11-23
- Portée : AppShell
- Décision : avec l'option `detailExpandable`, un bouton bascule « Agrandir le panneau de détail » (`aria-pressed`) se place dans la barre du haut, juste avant le bouton du panneau. Icône : flèches vers l'extérieur, puis vers l'intérieur une fois large. Il n'existe que sur bureau, quand le panneau est ouvert. Large, le panneau mesure 960 px au plus et rétrécit pour laisser au moins 360 px au contenu ; il n'a pas de poignée. Réduire rend la largeur d'avant. L'état large est mémorisé (`shell:detail-wide`). Aucune animation (D-026).
- Raison : un contenu riche (aperçu, conversation) a parfois besoin de place sans quitter la page ; le bouton se place au-dessus du panneau, sans ajouter d'en-tête sur bureau.
- Options écartées : en-tête dans le panneau, comme Alfred (une ligne de plus sur bureau, D-018 n'en a pas) ; double-clic sur la poignée (déjà pris par D-025, introuvable).
- Validation : par délégation de l'utilisateur, 2026-11-23 — docs/validation/components/DetailPanel-width-v1.html

## D-242 — Panneau de détail : deux états, pas de cycle
- Date : 2026-11-23
- Portée : AppShell
- Décision : Agrandir bascule entre deux états, la largeur de la page et la largeur large. Il ne fait pas passer par trois largeurs à la suite. Les trois largeurs d'Alfred (340, 460, large) deviennent `default`, `form` et l'état large.
- Raison : un bouton à deux états se comprend d'un coup d'œil ; un cycle oblige à compter les clics.
- Options écartées : cycle sections, formulaire, large (Alfred, OneApp).
- Validation : par délégation de l'utilisateur, 2026-11-23 — docs/validation/components/DetailPanel-width-v1.html

## D-250 — Barre du haut : résumé après le titre (retirée par D-253)
- Date : 2026-11-23
- Portée : AppShell
- Décision : l'option `pageSummary` d'AppShell est un texte court qui suit le nom de la page (et l'état, D-251), après un trait vertical de 16 px en `--line` : « 3 personnes · 2 en écart · 6 environnements ». Texte seul, en `--fs-sm` et `--fg-2`, sur une ligne, 320 px ou 30 % de la barre au plus ; coupé avec une ellipse, texte complet en info-bulle s'il est coupé. Il se coupe avant le titre et avant les vues. Il est masqué sur mobile.
- Raison : un chiffre clé de la page se lit sans ouvrir de panneau (OneApp, Alfred) ; une seule ligne de texte reste calme.
- Options écartées : étiquettes ou pastilles dans le résumé (trop de couleur dans la barre, D-160) ; résumé dans l'en-tête du gabarit (la barre du haut est la seule à rester visible quand la page défile).
- Validation : par délégation de l'utilisateur, 2026-11-23 — docs/validation/components/AppShell-summary-v1.html

## D-251 — Barre du haut : indicateur d'état durable de la page (retirée par D-253)
- Date : 2026-11-23
- Portée : AppShell, layout-rules (suite de D-159)
- Décision : l'option `pageStatus` d'AppShell, `{ label, tone?, description?, menu? }`, montre un état durable de la page ou de l'app (« Lecture seule », « Hors ligne », « Exemple ») juste après le titre. Cadre de 24 px de haut, bord `--line`, rayon 8 px, fond `--surface` ; dedans, le `StatusBadge` du ton (point et libellé, D-160). Largeur de 160 px au plus (120 px sur mobile), libellé coupé au-delà. Avec `menu`, c'est un bouton qui ouvre un `Menu` sous lui (« Quitter les données d'exemple ») ; son nom est « {label} : {description} ». Sans menu et avec `description`, il prend le focus et l'info-bulle donne la phrase. Sans `description` ni `menu`, il n'est pas focusable.
- Raison : D-159 renvoie l'état durable dans la barre du haut ; placé après le titre, il qualifie la page et reste visible quand les actions se replient (D-221).
- Options écartées : pastille teintée parmi les actions, à droite (Alfred : plus de couleur, mêlée aux actions) ; bandeau sous la barre (exclu par D-159).
- Validation : par délégation de l'utilisateur, 2026-11-23 — docs/validation/components/AppShell-summary-v1.html

## D-252 — État de la page : un seul, annoncé (retirée par D-253)
- Date : 2026-11-23
- Portée : AppShell
- Décision : une page montre un seul état à la fois : l'app choisit le plus important. Quand l'état apparaît ou change, une zone `role="status"` cachée l'annonce au lecteur d'écran (« Hors ligne : … »). Ordre dans la barre : titre, état, trait, résumé, trait, vues, puis les actions.
- Raison : deux pastilles côte à côte se lisent mal ; un état qui change sans annonce passe inaperçu sans la vue.
- Options écartées : liste d'états ; annonce par un toast (le toast est réservé au résultat d'une action, D-159).
- Validation : par délégation de l'utilisateur, 2026-11-23 — docs/validation/components/AppShell-summary-v1.html

## D-253 — Barre du haut : ni résumé ni indicateur d'état
- Date : 2026-11-23
- Portée : AppShell, layout-rules (remplace D-250, D-251, D-252 et la partie « indicateur compact » de D-159)
- Décision : la barre du haut ne montre ni résumé après le titre ni indicateur d'état de la page. Les options `pageSummary` et `pageStatus` d'AppShell et le type `PageStatus` sont retirés. Après le titre ne viennent que les onglets de vues (D-021). Un état durable de la page ou de l'app (lecture seule, hors ligne, données d'exemple) se dit dans le contenu de la page, par un encart local (D-085) ; jamais par un bandeau pleine largeur (D-159). Un chiffre clé de la page va dans l'en-tête du gabarit ou dans le contenu.
- Raison : choix de l'utilisateur à la relecture de la page de validation : il ne veut ni état ni résumé dans la barre du haut.
- Options écartées : garder `pageSummary` seul ; garder `pageStatus` seul ; garder les deux en les cachant par défaut.
- Validation : décision de l'utilisateur, 2026-11-23 — docs/validation/components/AppShell-summary-v1.html (marquée RETIRÉ)

## D-336 — Noms des composants : Component Gallery
- Date : 2026-11-23
- Portée : global
- Décision : les composants prennent les noms de component.gallery : `Disclosure` → `Accordion`, `Switch` → `Toggle`, `Divider` → `Separator`, `Dialog` → `Modal`, `Menu` → `DropdownMenu`, `TextField` → `TextInput`, `SearchField` → `SearchInput`, `StepList` → `ProgressIndicator`, `StatusBadge` et `StatusDot` → `Badge` et `BadgeDot`, `DetailPanel` → `Drawer`, `RadioGroup` → `RadioButtonGroup`. Les types de props suivent (`TextFieldProps` → `TextInputProps`). Restent : `useConfirm`, `useContextMenu`, `useRowMenu`, `useTouchLongPress`, `StatusTone`, `MenuPoint`, les types `DetailHeader`, `DetailSection`, `DetailField`, `SectionSummary`, l'option `detail` d'AppShell et le gabarit `DetailPage`. Changement cassant (1.0.0) : les anciens noms restent exportés, dépréciés, jusqu'à 2.0.0. Les décisions plus anciennes gardent les anciens noms.
- Raison : vocabulaire commun avec component.gallery ; choix de l'utilisateur.
- Options écartées : les noms d'un autre design system, interne à une organisation.
- Validation : choix de l'utilisateur en conversation, 2026-11-23

## D-337 — Thème d'organisation
- Date : 2026-11-23
- Portée : global
- Décision : `SocleProvider` accepte une option facultative `theme` (type `SocleTheme`, exporté). Un thème a un nom (`name`, posé en `data-socle-theme` sur `<html>`), des valeurs de tokens pour le mode clair (`light`) et pour le mode sombre (`dark`), des piles de polices (`fonts.sans`, `fonts.mono` ; l'app ou le package du thème charge les fichiers), des rayons (`radius.sm`, `radius.md`, `radius.lg`) et trois variantes signature (`signature`). Les tokens redéfinissables sont les rôles de couleur et d'ombre de base.css, plus des rôles nouveaux, égaux par défaut aux rôles génériques : `--side-bg`, `--side-fg`, `--side-fg-2`, `--side-fg-3`, `--side-hover`, `--side-selected`, `--side-selected-fg`, `--side-indicator`, `--side-line` (la sidebar et ses conteneurs dans AppShell), `--focus` (l'anneau de focus, accent par défaut), `--highlight` (points non lus, accent par défaut) et `--table-head-bg` (transparent par défaut). Variantes : `navIndicator` (`fill` par défaut, ou `bar` : fond et barre de 3 px à gauche de l'élément actif de la sidebar), `tabs` (`pill` par défaut, ou `underline` : onglet actif sans fond, texte en accent, trait de 3 px dessous), `tableHeader` (`plain` par défaut, ou `tinted` : en-tête en `--table-head-bg`). Le provider écrit les valeurs du mode actif en variables CSS en ligne sur `<html>`, les réécrit quand le mode change et les retire quand le thème change ou disparaît ; il pose `data-nav-indicator`, `data-tabs` et `data-table-header`. Un thème ne change jamais la mise en page, les tailles ni la densité. L'option `accent` (D-029) passe avant l'accent du thème. Les paires de contraste du thème (texte sur l'accent, accent en texte sur le fond, texte de la sidebar) sont vérifiées AA ; un échec avertit en console mais le thème est gardé : ses couleurs relèvent de l'organisation. Sans thème, le rendu est celui d'aujourd'hui, octet pour octet. socle-ui ne livre aucun thème d'organisation : le thème vient d'un package de l'organisation.
- Raison : une organisation peut imposer sa marque sans forker socle-ui ; le ton neutre reste le défaut (D-001).
- Options écartées : thème livré dans socle-ui (le dépôt est public) ; variables CSS libres modifiées par l'app (écarté par D-029).
- Validation : page de validation privée, validée par l'utilisateur le 2026-11-23
- Note : les rayons sont retirés par D-654 (fixés par le socle) ; le reste tient.

## D-338 — Thème d'organisation : graphiques, bouton secondaire, titres, icônes
- Date : 2026-11-23
- Portée : global
- Décision : le thème d'organisation (D-337) gagne quatre réglages facultatifs ; sans eux, le rendu ne change pas. (1) Couleurs des graphiques : tokens `--chart-1` à `--chart-8` (catégories) et `--chart-seq-1` à `--chart-seq-5` (séquentiel, du clair au foncé en mode clair), clair et sombre dans base.css, utilitaires Tailwind `bg-chart-1`…, redéfinissables par `light` et `dark`. Palette neutre validée par défaut. L'ordre est fixe et la liste n'est jamais reprise au début ; les couleurs d'état ne sont pas des couleurs de série. (2) `signature.buttonSecondary` : `fill` (défaut, D-103) ou `outline` : `Button variant="secondary"` transparent, trait intérieur de 1 px et texte en `--accent-text`, survol `--hover` ; même taille. Attribut `data-button-secondary` sur `<html>`. `IconButton` n'a pas d'aspect secondaire et ne change pas. (3) `typography.headingWeight` : écrit `--fw-heading` (défaut `--fw-semibold`), lu par les titres de page, de section, de modale, du panneau de détail et des panneaux flottants (utilitaire `font-heading`). Le titre d'EmptyState reste en `--fw-medium` (sa spec), pour ne pas changer le rendu neutre. (4) `icons` : `{ viewBox, paths }` où `paths` associe un nom d'icône interne (type `IconName`, liste `ICON_NAMES`) à un tracé plein ; l'icône rend alors `<svg viewBox fill="currentColor" stroke="none">` à la même taille, sinon le tracé Lucide. Le jeu passe par un contexte React posé par `SocleProvider`, sans état global. Sidebar : nouveau token `--side-highlight` (défaut `--accent-text`) pour le texte accentué ; dans la sidebar, `--accent-text` pointe dessus, si bien que le résumé « n non lus » reste AA sur une sidebar sombre. La paire `--side-highlight` sur `--side-bg` est vérifiée avec les autres paires. (5) Bouton principal : tokens `--primary` et `--primary-fg` (défaut `--fg` et `--surface`, D-102 inchangé), lus par `Button variant="primary"` et l'étape en cours de `ProgressIndicator` ; la paire `--primary-fg` sur `--primary` est vérifiée AA.
- Raison : une organisation a une palette de graphiques, une graisse de titre, un style de bouton et un jeu d'icônes ; elle les impose sans forker socle-ui. Le défaut de `--side-highlight` est `--accent-text`, et non `--highlight`, pour garder le rendu neutre identique en sombre.
- Options écartées : couleurs de graphique tirées des couleurs d'état (confusion entre série et état) ; bordure réelle sur le bouton contour (elle élargit le bouton de 2 px) ; jeu d'icônes en variable globale (plusieurs providers dans une page, tests).
- Validation : demande de l'utilisateur, 2026-11-23

## D-339 — LoginPage
- Date : 2026-11-23
- Portée : gabarit
- Décision : gabarit `LoginPage` : panneau centré de 464 px au plus sur `--surface-side`, logo facultatif, titre « Connexion » par défaut, sous-titre facultatif. Champs identifiant (`autoComplete="username"`) et mot de passe (`autoComplete="current-password"`, bascule « Afficher le mot de passe »), libellés toujours visibles. Case « Se souvenir de moi », lien « Mot de passe oublié ? » (`forgotHref` ou `onForgot`) et fournisseurs d'identité (`providers`, au-dessus, puis « ou ») facultatifs. `onSubmit(values)` rend une promesse ; pendant l'attente, le bouton tourne et un second envoi est ignoré. Un échec (`{ error }` ou exception) affiche un seul message en haut du panneau, `role="alert"`, qui prend le focus ; jamais d'erreur sous un champ, pour ne pas dire si l'identifiant existe. Les deux champs gardent leur valeur, mot de passe compris. Côté client, seuls les champs vides sont signalés, sous le champ. Entrée envoie. Mobile : toute la largeur moins 16 px de chaque côté. Textes dans les libellés internes (i18n).
- Raison : chaque app a une page de connexion ; un gabarit commun donne le même comportement sûr et accessible partout. Garder le mot de passe évite de tout ressaisir pour une faute de frappe ; la bascule permet de le vérifier.
- Options écartées : vider le mot de passe après un échec (plus de saisie, gain de sécurité faible : la valeur reste dans la page) ; erreurs par champ (fuite d'information) ; texte indicatif à la place des libellés.
- Validation : comportement validé par l'utilisateur, 2026-11-23

## D-340 — Action indisponible : « inactif » avec une raison
- Date : 2026-11-23
- Portée : Button, IconButton, DropdownMenu, ActionBar, Tooltip
- Décision : option `disabledReason` sur Button, IconButton, `DropdownMenu.Item` et `Action` d'ActionBar. Le contrôle reste focusable (`aria-disabled`), un clic ne fait rien, il garde le rendu désactivé. La raison s'affiche dans l'info-bulle (sous le libellé dans un menu) et sert de description accessible. Tooltip gagne `description` (deuxième ligne). Sans raison, le comportement ne change pas.
- Raison : un bouton désactivé ne prend pas le focus et ne dit pas pourquoi (Primer, GOV.UK).
- Options écartées : masquer l'action (l'utilisateur ne sait pas qu'elle existe).
- Validation : choix de l'utilisateur, 2026-11-23 — docs/validation/components/Revue-UX-B-v1.html

## D-341 — Récapitulatif des erreurs
- Date : 2026-11-23
- Portée : FormPage
- Décision : dans FormPage, à partir de 2 champs en erreur à l'envoi, un encart s'affiche en haut du formulaire : bord `--danger`, titre « n erreurs à corriger », un lien par champ dans l'ordre du formulaire ; région `role="alert"` qui prend le focus ; chaque lien met le focus dans son champ. Avec une seule erreur, le focus va au champ. L'encart se met à jour au prochain envoi. FormDialog garde le focus sur la première erreur.
- Raison : dans un long formulaire, les erreurs sous la première restent hors de vue (Primer, GOV.UK).
- Options écartées : encart dès 1 erreur.
- Validation : choix de l'utilisateur, 2026-11-23 — docs/validation/components/Revue-UX-B-v1.html

## D-342 — Lecture seule des choix
- Date : 2026-11-23
- Portée : Checkbox, CheckboxGroup, RadioButtonGroup, Toggle, Select
- Décision : Checkbox, CheckboxGroup, RadioButtonGroup et Toggle en lecture seule suivent D-131 : fond `--surface-side`, bord `--line`, marque en `--fg-2` au lieu de l'accent, pas de survol, cadenas après le libellé ou dans le groupe ; focusables et lisibles ; un clic ne change rien. Select gagne `isReadOnly` : cadre gris et cadenas, valeur sélectionnable, liste fermée.
- Raison : un choix en lecture seule avait l'air modifiable et ne réagissait pas (Carbon).
- Options écartées : valeur en texte seul.
- Validation : choix de l'utilisateur, 2026-11-23 — docs/validation/components/Revue-UX-B-v1.html

## D-343 — Limite de caractères dépassable
- Date : 2026-11-23
- Portée : TextInput, TextArea, InlineEdit, MarkdownEditor
- Décision : `maxLength` ne bloque plus la frappe ni le collage (TextInput, TextArea, InlineEdit, MarkdownEditor). Au-delà, le compteur dit « n caractère(s) en trop » en `--danger`, lu poliment 1 s après la dernière frappe ; l'envoi ou l'enregistrement est refusé avec « Saisissez n caractères au plus. ».
- Raison : la limite stricte coupait un collage sans rien dire (GOV.UK Character count).
- Options écartées : garder le blocage et prévenir.
- Validation : choix de l'utilisateur, 2026-11-23 — docs/validation/components/Revue-UX-B-v1.html

## D-344 — Message d'un champ obligatoire vide
- Date : 2026-11-23
- Portée : Field et tous les champs
- Décision : le message d'un champ obligatoire vide cite le libellé : « Renseignez « Date de début ». » pour un champ texte, « Choisissez une valeur pour « Statut ». » pour un choix, « Cochez « … ». » pour une case seule ; option `requiredMessage` sur les champs et sur `FormField` pour un texte propre ; « Ce champ est obligatoire. » reste le message sans libellé.
- Raison : un message qui nomme le champ dit quoi corriger (GOV.UK Error message).
- Options écartées : message générique seulement remplaçable.
- Validation : choix de l'utilisateur, 2026-11-23 — docs/validation/components/Revue-UX-B-v1.html

## D-345 — Tableau : tout sélectionner
- Date : 2026-11-23
- Portée : ListPage
- Décision : avec `allowSelectAll`, quand toute la page est cochée et qu'il reste des éléments, la barre propose « Sélectionner les N éléments » ; ensuite « N éléments sélectionnés · Effacer la sélection ». Les actions groupées reçoivent `"all"` (second argument de `selectionActions`), `onStateChange` reçoit `selection: "all"` en `remote`. Une recherche, un filtre ou une ligne décochée efface cet état.
- Raison : en mode distant, l'app doit savoir que l'action vise tous les éléments (Carbon, Polaris).
- Options écartées : tout cocher par la case d'en-tête ; garder « tout » après un changement de critères.
- Validation : choix de l'utilisateur, 2026-11-23 — docs/validation/components/Revue-UX-B-v1.html

## D-346 — Tableau : colonnes visibles
- Date : 2026-11-23
- Portée : ListPage, Table
- Décision : avec `allowColumnChoice`, un menu « Colonnes » dans la barre de ListPage donne une case par colonne ; la première colonne et les colonnes `required` ne se masquent pas ; choix mémorisé par page (D-007). Table reçoit `hiddenColumns`.
- Raison : chacun garde les colonnes utiles à son travail (Carbon).
- Options écartées : réordonner par glisser ; menu actif par défaut.
- Validation : choix de l'utilisateur, 2026-11-23 — docs/validation/components/Revue-UX-B-v1.html

## D-347 — Tableau : tri à trois états
- Date : 2026-11-23
- Portée : Table, ListPage
- Décision : avec `allowsUnsort` (Table, ListPage), un clic sur l'en-tête donne croissant, décroissant, puis l'ordre d'origine (`onSortChange(null)`, sans `aria-sort`) ; état mémorisé (D-177).
- Raison : retrouver l'ordre d'origine sans recharger (Carbon).
- Options écartées : trois états par défaut ; bouton « Retirer le tri ».
- Validation : choix de l'utilisateur, 2026-11-23 — docs/validation/components/Revue-UX-B-v1.html

## D-348 — Tableau : lignes par page
- Date : 2026-11-23
- Portée : ListPage
- Décision : en mode `pages`, `pagination.pageSizes` (`true` = 25, 50, 100) ajoute le choix du nombre de lignes, mémorisé, et « Page n sur N » ; un changement ramène à la page 1.
- Raison : adapter la densité de la liste à la tâche (Carbon).
- Options écartées : saisie libre ; choix en mode « Afficher plus ».
- Validation : choix de l'utilisateur, 2026-11-23 — docs/validation/components/Revue-UX-B-v1.html

## D-349 — Onglet d'une vue modifiée
- Date : 2026-11-23
- Portée : Tabs
- Décision : `TabItem.isDirty` : un point remplace le ×, qui revient au survol et au focus ; nom accessible « <libellé> (modifié) » ; la fermeture passe par `onClose`, qui peut rendre `false`.
- Raison : voir le travail non enregistré avant de fermer (Carbon Tabs).
- Options écartées : aucune marque ; confirmation intégrée au composant.
- Validation : choix de l'utilisateur, 2026-11-23 — docs/validation/components/Revue-UX-B-v1.html

## D-350 — Passer d'une zone à l'autre (F6, « Aller au contenu »)
- Date : 2026-11-23
- Portée : AppShell
- Décision : F6 et Maj+F6 passent de la barre à la sidebar, au contenu, au détail (et à la barre d'onglets mobile), en sautant les zones masquées ; le focus va au dernier élément focalisé de la zone ; F6 ne fait rien dans un dialogue. En web, un lien « Aller au contenu » est le premier élément focalisable, caché jusqu'au focus ; pas de lien en bureau (Tauri).
- Raison : usage des apps de bureau ; WCAG 2.4.1.
- Options écartées : lien seul ; composant Skip link à part.
- Validation : choix de l'utilisateur, 2026-11-23 — docs/validation/components/Revue-UX-B-v1.html

## D-351 — État « accès refusé »
- Date : 2026-11-23
- Portée : EmptyState, ListPage, Drawer
- Décision : EmptyState `variant="forbidden"` (cadenas). ListPage et Drawer (forme déclarative) reçoivent `isForbidden` : « Vous n'avez pas accès à cette liste / à cet élément », « Demandez l'accès à un administrateur. », bouton « Demander l'accès » avec `onRequestAccess` ; textes réglables par `forbidden`. Aucune donnée ni action de page n'est montrée.
- Raison : sans cet état, l'utilisateur voit une erreur ou une liste vide (Carbon).
- Options écartées : réutiliser l'état d'erreur ; masquer la page.
- Validation : choix de l'utilisateur, 2026-11-23 — docs/validation/components/Revue-UX-B-v1.html

## D-352 — Focus de repli quand le déclencheur a disparu
- Date : 2026-11-23
- Portée : Modal, useConfirm
- Décision : si le déclencheur d'une Modal ou de `useConfirm` a disparu à la fermeture, le focus va à l'élément suivant de sa collection (place notée à l'ouverture), sinon au précédent, sinon à la collection, sinon à `main`. Option `returnFocusTo` pour un autre choix ; type `ReturnFocusTarget`.
- Raison : sans repli, le focus tombe sur la page après une suppression (WAI-ARIA APG Dialog).
- Options écartées : laisser le repli à l'app.
- Validation : choix de l'utilisateur, 2026-11-23 — docs/validation/components/Revue-UX-B-v1.html

## D-353 — Action lancée depuis « … »
- Date : 2026-11-23
- Portée : ActionBar
- Décision : tant qu'une action lancée depuis « … » tourne, le bouton « … » montre l'indicateur rotatif et ignore les clics, comme D-116.
- Raison : le menu se ferme et rien ne montrait que l'action tournait (Carbon).
- Options écartées : aucun retour.
- Validation : choix de l'utilisateur, 2026-11-23 — docs/validation/components/Revue-UX-B-v1.html

## D-354 — DatePicker et DateRangePicker
- Date : 2026-11-23
- Portée : DatePicker, DateRangePicker
- Décision : champ par segments JJ/MM/AAAA dans l'ordre de la langue, bouton calendrier à droite. Le volet montre un mois ; son titre ouvre le choix du mois et de l'année. Aujourd'hui est encadré ; les jours indisponibles sont barrés et non choisissables ; la semaine suit la langue. Choisir un jour ferme le volet. La plage tient dans un seul champ « début – fin » : premier clic le début, second la fin, plage teintée, puis fermeture. Raccourcis `presets` en option, dans une colonne à gauche. Valeurs en ISO `AAAA-MM-JJ` à l'API.
- Raison : la date se tape toujours au clavier ; le calendrier aide sans ajouter de clic (D-007) ; l'ISO évite à l'app de dépendre de `@internationalized/date`.
- Options écartées : texte libre ; deux mois côte à côte ; deux champs « Du / Au » ; pas de raccourcis ; valeurs `CalendarDate`.
- Validation : choix de l'utilisateur, 2026-11-23 — docs/validation/components/Nouveaux-P1-v1.html

## D-355 — Alert (encart dans le contenu)
- Date : 2026-11-23
- Portée : Alert
- Décision : carte neutre (`--surface`, trait `--line`, rayon 8 px), seule l'icône porte la couleur du ton (info, succès, alerte, erreur). Titre facultatif, texte (lien permis), une action secondaire au plus. La croix n'existe qu'avec `onDismiss`, jamais pour `danger`. `announce` donne `role="status"`, ou `role="alert"` pour `danger` ; sinon bloc statique. Jamais de bandeau pleine largeur.
- Raison : même langage que les toasts (D-151) ; une erreur se corrige, elle ne se ferme pas ; seul un message qui apparaît après une action est annoncé (D-159).
- Options écartées : fond teinté ; barre de ton à gauche ; deux actions.
- Validation : choix de l'utilisateur, 2026-11-23 — docs/validation/components/Nouveaux-P1-v1.html

## D-356 — NumberField
- Date : 2026-11-23
- Portée : NumberField
- Décision : anatomie de Field ; flèches ▲▼ empilées à droite, hors de l'ordre de tabulation ; ↑↓ un pas, Maj+↑↓ et Page haut/bas dix pas, Origine et Fin le minimum et le maximum ; molette désactivée ; format de la langue, nombre aligné à droite, unité en suffixe (`unit`) ou symbole par `formatOptions` ; minimum et maximum vérifiés en quittant le champ, avec un message, sans correction silencieuse.
- Raison : largeur d'un champ normal ; le clavier suffit ; faire défiler la page ne change jamais une valeur ; l'utilisateur voit pourquoi sa saisie est refusée.
- Options écartées : − et + de part et d'autre ; pas de flèches ; correction silencieuse.
- Validation : choix de l'utilisateur, 2026-11-23 — docs/validation/components/Nouveaux-P1-v1.html

## D-357 — FileUpload et FileList
- Date : 2026-11-23
- Portée : FileUpload, FileList
- Décision : zone en pointillés « Déposez des fichiers ici ou choisir des fichiers », types et taille maximale écrits dans la zone, zone marquée au survol d'un fichier glissé. Type et taille vérifiés avant `onAdd` ; fichiers refusés listés avec leur erreur. Une ligne par fichier : icône, nom coupé au milieu, taille, barre fine pendant l'envoi, erreur sous le nom, ×, « Réessayer ». L'app fait l'envoi et rend l'état de chaque fichier (en attente, envoi, envoyé, erreur) ; les changements d'état sont annoncés.
- Raison : le dépôt reste utilisable au clavier par le bouton ; l'erreur arrive avant tout envoi ; l'app garde la main sur l'authentification et l'API.
- Options écartées : bouton seul ; vignettes ; envoi intégré vers une URL.
- Validation : choix de l'utilisateur, 2026-11-23 — docs/validation/components/Nouveaux-P2-P3-v1.html

## D-358 — SegmentedControl
- Date : 2026-11-23
- Portée : SegmentedControl
- Décision : fond `--field`, segment choisi en carte claire (`--surface`, `--shadow-sm`), 2 à 4 options (texte, icône et texte, ou icône seule nommée avec info-bulle). Rôle `radiogroup` : un arrêt de Tab, les flèches déplacent et choisissent, le choix s'applique tout de suite. Segments au rayon de 4 px (D-040).
- Raison : choix exclusif visible sans clic de plus (D-007), monochrome (D-001).
- Options écartées : contour avec segments séparés ; rôle de navigation (Tabs).
- Validation : choix de l'utilisateur, 2026-11-23 — docs/validation/components/Nouveaux-P2-P3-v1.html

## D-359 — Pagination
- Date : 2026-11-23
- Portée : Pagination, ListPage
- Décision : « ‹ 1 … 4 5 6 … 13 › », sept entrées au plus, page courante `aria-current="page"` en `--selected`, repère `nav` « Pagination » ; sous 641 px : « Page n sur N » et les flèches ; précédent et suivant désactivés aux bornes, le focus passe alors à la page courante. ListPage la réutilise.
- Raison : sauter à une page précise ; largeur stable (D-175).
- Options écartées : flèches et « Page n sur N » seulement.
- Validation : choix de l'utilisateur, 2026-11-23 — docs/validation/components/Nouveaux-P2-P3-v1.html

## D-360 — Spinner
- Date : 2026-11-23
- Portée : Spinner, Button, IconButton, SearchInput
- Décision : l'indicateur rotatif de Button et SearchInput devient public, en 14 et 20 px, nommé (`role="status"`, « Chargement… ») ou décoratif ; trois fois plus lent sous mouvement réduit. Button, IconButton et SearchInput l'utilisent. Réservé aux attentes courtes et locales ; au-delà, ProgressBar ou Skeleton.
- Raison : un seul dessin d'attente dans tout le socle.
- Options écartées : ne pas l'exposer.
- Validation : choix de l'utilisateur, 2026-11-23 — docs/validation/components/Nouveaux-P2-P3-v1.html

## D-361 — Card
- Date : 2026-11-23
- Portée : Card
- Décision : conteneur neutre (`--surface`, trait `--line`, rayon 12 px, sans ombre), titre facultatif à niveau réglable, contenu libre, pied d'actions. Variante `metric` : libellé, valeur en chiffres à chasse fixe, évolution avec flèche, texte et ton lu (« favorable », « défavorable »). Carte cliquable (`href` ou `onPress`) : toute la carte est la cible, son nom est le titre, survol `--hover`, anneau `--focus` ; les autres actions vont dans « … », hors du lien ; sans titre, la carte n'est pas cliquable.
- Raison : les ombres restent réservées à ce qui flotte (D-001) ; une seule cible principale au nom court.
- Options écartées : carte avec ombre ; lien seulement dans la carte.
- Validation : choix de l'utilisateur, 2026-11-23 — docs/validation/components/Nouveaux-P2-P3-v1.html

## D-362 — Tag et TagGroup
- Date : 2026-11-23
- Portée : Tag, TagGroup
- Décision : étiquette interactive en pastille neutre (fond `--field`, texte `--fg`, rayon 4 px, hauteur `--btn-h-sm`), dans un TagGroup de React Aria : un seul arrêt de Tab, flèches entre étiquettes ; Suppr ou Retour arrière retire, comme la croix « Retirer <nom> » (présente seulement avec `onRemove`, hors de l'ordre de Tab) ; sélection simple ou multiple en option pour filtrer : fond `--selected`, coche, `aria-selected`. Une étiquette n'est jamais un bouton.
- Raison : Badge reste un statut statique (D-160) ; la couleur ne porte que du sens (D-001) ; le motif grille de React Aria donne le clavier et l'annonce.
- Options écartées : couleur par catégorie ; croix tabulable (deux arrêts par étiquette).
- Validation : choix de l'utilisateur, 2026-11-23 — docs/validation/components/Nouveaux-P4-v1.html

## D-363 — CodeField
- Date : 2026-11-23
- Portée : CodeField
- Décision : un seul vrai champ (`autocomplete="one-time-code"`, `inputmode` numérique ou texte, 4 à 8 caractères, 6 par défaut), transparent, posé sur des cases dessinées. Le collage remplit tout ; Retour arrière recule ; flèches, Origine et Fin déplacent la case active ; `onComplete` part quand le code est plein ; une nouvelle erreur vide le code et ramène le focus au début (`clearOnError`) ; « n sur N » est lu poliment. Anatomie de Field.
- Raison : un seul champ garde le collage, le remplissage automatique du code reçu par SMS et la lecture par le lecteur d'écran.
- Options écartées : un champ par case ; curseur bloqué à la fin.
- Validation : choix de l'utilisateur, 2026-11-23 — docs/validation/components/Nouveaux-P4-v1.html

## D-364 — FormPage en étapes
- Date : 2026-11-23
- Portée : FormPage, ProgressIndicator
- Décision : option `steps: { id, title, description?, fields }[]`, à la place de `sections` (l'un ou l'autre). ProgressIndicator en haut (étapes de l'app, puis « Récapitulatif ») ; une étape à la fois, dessinée comme une section ; pied : « Annuler », « Précédent » (absent à l'étape 1), « Suivant » (`primary`). « Suivant » ne vérifie que l'étape en cours, avec les règles et le récapitulatif des erreurs de D-341 ; s'il reste une erreur, on reste sur l'étape. Après un changement d'étape, le focus va au titre de l'étape. On revient en arrière par une étape faite, jamais en avant (D-326). Dernière étape : les valeurs en lecture seule, groupées par étape, chacune avec « Modifier », puis l'action (`submitLabel`). Les valeurs restent d'une étape à l'autre ; `onSubmit` les reçoit toutes. Erreurs rendues par `onSubmit` : retour à la première étape en erreur, étapes en erreur marquées dans ProgressIndicator ; l'étape en cours peut être en erreur et garde `aria-current`. Sur mobile, les boutons du pied se partagent la largeur.
- Raison : une longue saisie guidée reste lisible ; une seule action principale par zone (D-100) ; la vérification par étape trouve l'erreur là où elle est.
- Options écartées : sections repliables sur une page ; `sections` dans chaque étape ; saut vers une étape à venir.
- Validation : choix de l'utilisateur, 2026-11-23 — docs/validation/components/Nouveaux-P4-v1.html

## D-365 — SplitButton
- Date : 2026-11-23
- Portée : SplitButton
- Décision : un Button (action par défaut) accolé à un chevron qui ouvre un DropdownMenu des variantes. Deux cibles, deux noms ; le chevron s'appelle « Plus d'options pour <libellé> » et a une info-bulle. Même hauteur que Button, variantes `primary` et `secondary`, rayon sur les coins extérieurs, séparateur de 1 px (absent en signature `outline`). En attente ou inactif (`disabledReason`), les deux parties ignorent les clics et le menu ne s'ouvre pas.
- Raison : une action fréquente garde un seul clic (D-007) ; ses variantes restent à côté.
- Options écartées : bouton et « … » séparés.
- Validation : choix de l'utilisateur, 2026-11-23 — docs/validation/components/Nouveaux-P4-v1.html

## D-366 — Slider
- Date : 2026-11-23
- Portée : Slider
- Décision : curseur pour les réglages approximatifs. Libellé au-dessus, valeur formatée à droite, piste de 4 px en `--field`, partie remplie en `--primary`, poignée de 16 px, zone cliquable de 16 px. Flèches : un pas ; Page : dix pas ; Origine et Fin : minimum et maximum. `onChange` suit le geste ; `onChangeEnd` enregistre au relâché. Deux poignées en option. Pour une valeur exacte : NumberField.
- Raison : un réglage approximatif se fait plus vite en glissant ; enregistrer au relâché évite une requête par pixel.
- Options écartées : ne pas l'ajouter.
- Validation : choix de l'utilisateur, 2026-11-23 — docs/validation/components/Nouveaux-P4-v1.html

## D-367 — ColorPicker
- Date : 2026-11-23
- Portée : ColorPicker
- Décision : nuancier de 8 à 12 couleurs, fournies par l'app ou tirées de la palette des graphiques (valeurs claires de `--chart-1` à `--chart-8`). Choix exclusif aux flèches, un seul arrêt de Tab ; chaque couleur est nommée (lue et en info-bulle) ; pastilles de 24 px ; la pastille choisie a un anneau `--fg` de 2 px. Saisie hexadécimale en option (`allowsCustom`). Avec `contrastWith`, une alerte en `--warning` signale un contraste sous 4,5:1. Valeurs en hexadécimal à l'API.
- Raison : un nuancier fermé garde des couleurs cohérentes et nommées ; l'alerte protège la lisibilité du texte posé sur la couleur.
- Options écartées : ne pas l'ajouter ; sélecteur libre (roue, zone de teinte).
- Validation : choix de l'utilisateur, 2026-11-23 — docs/validation/components/Nouveaux-P4-v1.html

## D-368 — Sidebar : hauteur fixe des lignes et place du « … »
- Date : 2026-11-23
- Portée : Sidebar
- Décision : la hauteur d'une ligne de la sidebar ne change jamais au survol, au focus ni à la sélection. Dans `Sidebar.TreeItem`, la ligne du titre a la hauteur d'une ligne de texte : le bouton « … » (22 px, D-053) et l'icône d'état la débordent sans l'agrandir ; la ligne compte ses marges dans `--row2-h`, avec ou sans reset CSS dans l'app. Le « … » reste sur la ligne du titre, tout à droite, après le point non lu et l'icône d'état ; son icône s'aligne sur le bord droit de l'étiquette de la ligne 2, et sa cible finit à 4 px du bord de la ligne, comme les actions de `Sidebar.Item`.
- Raison : une ligne qui bouge au passage de la souris fait sauter toute la liste ; la référence (app Claude desktop) pose le « … » à droite de la ligne du titre, dans la colonne de l'étiquette.
- Options écartées : « … » centré sur les deux lignes (il cacherait l'étiquette de la ligne 2) ; cible réduite à 18 px (contraire à D-053) ; hauteur de ligne du titre portée à 22 px (toutes les lignes grandiraient).
- Validation : par délégation de l'utilisateur, 2026-11-23

## D-369 — Sidebar : espace de travail sans repère
- Date : 2026-11-23
- Portée : Sidebar
- Décision : `Sidebar.Workspace` montre le nom de l'espace ouvert seul, suivi du chevron haut-bas ; il n'a plus de repère carré d'initiale. Le menu, l'étiquette d'un espace unique et les options ne changent pas. `workspaceInitial` reste exporté, déprécié, jusqu'à 2.0.0. Remplace le repère carré de D-231.
- Raison : juste au-dessus de l'avatar de `Sidebar.Account`, le repère se lisait comme un second avatar ; le nom et le chevron suffisent à dire « on peut changer d'espace ».
- Options écartées : garder le repère en option (deux dessins pour la même ligne) ; une icône générique de dossier (encore une pastille devant le nom).
- Validation : par délégation de l'utilisateur, 2026-11-23

## D-370 — AppShell : plein écran macOS
- Date : 2026-11-23
- Portée : AppShell, SocleProvider ; complète D-020
- Décision : sur macOS, quand la fenêtre est en plein écran, l'AppShell ne réserve plus les 78 px des boutons de fenêtre : le bouton de repli de la sidebar prend la marge du web. La barre du haut n'est plus une zone de déplacement (pas de `data-tauri-drag-region`) : une fenêtre en plein écran ne se déplace pas, et un double-clic ne doit pas l'agrandir à la sortie du plein écran. L'app le dit par l'option facultative `isFullscreen` de `SocleProvider` (défaut : `false`) ; Socle ne détecte rien lui-même. Hors plein écran, rien ne change. Windows et web : rien ne change.
- Raison : en plein écran, macOS cache les boutons de fenêtre ; la place vide décalait le bouton de repli. L'option est sur `SocleProvider` comme `platform` : c'est un état de la fenêtre, un seul par fenêtre, que l'app pose à la racine sans toucher à ses écrans. Pas de détection par défaut : mesurée dans une WKWebView en plein écran natif (MacBook à encoche), la vue fait 1512 × 949 pour un écran de 1512 × 982 ; `innerHeight === screen.height` est faux en plein écran, et `innerHeight === screen.availHeight` est vrai aussi pour une fenêtre agrandie. Aucun test de taille ne sépare les deux cas.
- Options écartées : option sur `AppShell` (chaque écran de l'app devrait la passer) ; détection par la taille de l'écran (non fiable, voir Raison) ; import de l'API de fenêtre Tauri dans Socle (Socle reste générique).
- Limite : en plein écran, macOS montre les boutons de fenêtre par-dessus la barre quand le pointeur touche le haut de l'écran, avec la barre des menus ; ils couvrent alors le bouton de repli un instant. C'est le comportement du système.
- Validation : par délégation de l'utilisateur, 2026-11-23

## D-371 — ChatComposer et ChatOptions
- Date : 2026-11-23
- Portée : ChatComposer, ChatOptions
- Décision : cadre de saisie (marge 6 px, rayon `--radius-md`, bord `--line-strong`, fond `--surface`) : file, pièces jointes, puis « + », texte, emplacement de l'app, « Arrêter » (pendant une réponse, à côté de la flèche, Échap) et flèche d'envoi. Entrée envoie, Maj+Entrée va à la ligne, ⌘/Ctrl+Entrée met en file pendant une réponse ; texte d'attente « ⌘↩ pour mettre en file » pendant une réponse. Images collées et fichiers déposés vont à l'app ; un collage d'au moins 2 000 caractères ou 20 lignes devient « Texte collé n ». Le « + » ouvre « Joindre des fichiers… » puis une entrée par déclencheur. `ChatOptions` : emplacement à gauche, boutons texte sans cadre à droite.
- Raison : structure des deux apps d'origine, qui dupliquaient ce code.
- Options écartées : un seul bouton envoyer / arrêter ; boutons à chevron sous la zone ; « + » limité aux fichiers.
- Validation : choix de l'utilisateur, 2026-11-23 — docs/validation/components/Chat-v1.html (Q1, Q2, Q5, Q6)

## D-372 — MentionInput
- Date : 2026-11-23
- Portée : MentionInput
- Décision : champ éditable multiligne ; une ressource choisie devient une pastille non éditable avec ×. Déclencheurs `{ char, label, load }` fournis par l'app ; liste au-dessus du curseur (224 px au plus) après 150 ms, états recherche / vide / erreur ; ↑↓, Entrée ou Tab, Échap ; focus gardé dans le champ (`aria-activedescendant`) ; collage en texte brut.
- Raison : citer fichiers et commandes sans quitter la saisie.
- Options écartées : textarea avec jetons en texte ; ComboBox.
- Validation : choix de l'utilisateur, 2026-11-23 — docs/validation/components/Chat-v1.html (Q11)

## D-373 — MessageQueue
- Date : 2026-11-23
- Portée : MessageQueue
- Décision : file dans le cadre de saisie, au-dessus du texte, séparée par un filet ; lignes de 24 px : poignée (glisser ou ↑↓, annoncé) ou horloge s'il n'y a qu'un message, aperçu, « Modifier », « Retirer », « Envoyer maintenant » ↗ ; un ordre refusé par l'app est rétabli.
- Raison : la file reste près de l'endroit où l'on écrit.
- Options écartées : file hors du cadre.
- Validation : choix de l'utilisateur, 2026-11-23 — docs/validation/components/Chat-v1.html (Q9)

## D-374 — AttachmentChip
- Date : 2026-11-23
- Portée : AttachmentChip, AttachmentList
- Décision : vignette d'image de 56 px (× au survol et au focus), étiquette de fichier de 28 px (trombone, nom coupé au milieu, ×), étiquette de texte collé qui ouvre le texte en lecture seule dans une Modal ; états en préparation (Spinner) et en erreur (bord `--danger`, erreur en info-bulle) ; 8 px d'écart.
- Raison : même rendu pour images, fichiers et collages longs avant l'envoi.
- Options écartées : FileList ; texte collé dans le champ.
- Validation : choix de l'utilisateur, 2026-11-23 — docs/validation/components/Chat-v1.html (Q11)

## D-375 — ChatTranscript, ChatMessage, MessageActions
- Date : 2026-11-23
- Portée : ChatTranscript, ChatMessage, MessageActions
- Décision : le relevé est une zone défilante nommée, avec une colonne centrée de 760 px. Il suit le contenu tant que l'utilisateur est à moins de 100 px du bas ; un envoi (`followKey`) le ramène en bas. Si l'utilisateur a remonté et qu'un contenu arrive, « Nouveaux messages ↓ » apparaît au-dessus du bas ; le bouton ramène en bas et recolle. La fin de réponse est lue poliment par `announce`, jamais mot à mot. Bulle de l'utilisateur à droite, 85 % au plus, `--surface-side`, rayon md ; réponse de l'assistant sans bulle. Les actions forment une `toolbar` (un arrêt de Tab, flèches) de boutons de 24 px aux icônes de 12 px : 4 px sous la bulle, à droite, pour l'utilisateur ; dans la marge basse, à gauche, pour l'assistant ; visibles au survol et au focus, toujours visibles sur écran tactile. Copier (toujours) : coche et « Copié » ; Citer : la sélection, sinon tout le message ; Relancer, Repartir d'ici et Modifier (en place : Échap annule, Entrée renvoie) quand l'app les fournit.
- Raison : même lecture qu'avant dans les apps, actions proches du texte ; on ne perd pas sa place pendant une longue réponse.
- Options écartées : menu « … » par message ; `role="log"`, qui lirait chaque fragment ; défilement sans bouton ni annonce.
- Validation : choix de l'utilisateur, 2026-11-23 — docs/validation/components/Chat-v1.html (Q8, Q10)

## D-376 — AgentActivity, ActivityGroup, WorkStatus, WorkSummary
- Date : 2026-11-23
- Portée : AgentActivity, ActivityGroup, WorkStatus, WorkSummary (échec visible groupe replié : remplacé par D-471)
- Décision : chaque outil tient sur une ligne : icône du type, verbe, objet en chasse fixe ; pendant l'exécution, un Spinner remplace l'icône. Un échec affiche « Échec » en `--danger` et reste visible, même groupe replié. Au-delà de 3 outils, un résumé repliable « n outils exécutés · x en cours · y en échec », déplié tant qu'un outil tourne. La sortie d'un outil est en lecture seule, sur 2 à 12 lignes. `WorkStatus` montre l'étape et « depuis 12 s » : seul le libellé est annoncé (`status`), le temps écoulé est un `timer`. Après le tour, `WorkSummary` replie le travail derrière « A travaillé pendant 42 s · 4 outils appelés » ; la réponse reste visible.
- Raison : on suit le travail pendant qu'il se fait, sans encombrer la conversation ensuite.
- Options écartées : travail toujours déplié ; annonce de chaque seconde.
- Validation : choix de l'utilisateur, 2026-11-23 — docs/validation/components/Chat-v1.html (Q7)

## D-377 — ChoicePrompt
- Date : 2026-11-23
- Portée : ChoicePrompt
- Décision : carte au-dessus de la zone de saisie : question ou autorisation, puis options numérotées dans une `ListBox` sans sélection (`onAction`) : un choix répond tout de suite. Les touches 1 à 9 n'agissent que si le focus est dans la carte. « Autre réponse… » devient un champ (Entrée envoie, Échap referme) ; une autorisation n'a pas de réponse libre par défaut. `onChoose` reçoit `{ id }` ou `{ text }`.
- Raison : une réponse en un geste, au clavier comme à la souris, sans voler les chiffres tapés dans la zone de saisie.
- Options écartées : `radiogroup` avec bouton « Valider » ; touches globales.
- Validation : choix de l'utilisateur, 2026-11-23 — docs/validation/components/Chat-v1.html (Q11)

## D-378 — Jauge d'usage et lignes de limite
- Date : 2026-11-23
- Portée : UsageRing, UsageMeter
- Décision : `UsageRing` affiche une part utilisée dans un anneau de 16 px (trait 2 px, rail `--line-strong`, valeur `--accent`, `--warning` à 80 %, `--danger` à 95 %, seuils réglables). Avec contenu, c'est un bouton à texte nommé « <libellé> : 72 % », avec la même info-bulle, qui ouvre un volet au-dessus (forme de Popover, 440 px) : en-tête facultatif (titre, lien « Tout voir → ») puis le contenu de l'app. Sans contenu, c'est un `meter` seul. `UsageMeter` est une ligne du volet : libellé, « Remise à zéro <date> », pourcentage, barre de 4 px `role="meter"` dont `aria-valuetext` dit « Élevé » ou « Critique » au-delà des seuils.
- Raison : la zone de saisie du chat montre le contexte utilisé sans prendre de place et donne le détail des limites en un clic ; le seuil n'est jamais dit par la couleur seule.
- Options écartées : barre d'usage au-dessus de la zone de saisie ; laisser l'app composer Popover et ProgressBar ; valeur visible à côté de l'anneau.
- Validation : choix de l'utilisateur, 2026-11-23 — docs/validation/components/Chat-v1.html (Q4)

## D-379 — Sidebar : icône de dossier pour l'espace de travail ; List : hauteur stable au survol
- Date : 2026-11-24
- Portée : Sidebar, List (complète D-368, remplace l'option écartée de D-369)
- Décision :
  - `Sidebar.Workspace` montre une icône de dossier (icône interne `Folder`, 16 px, `--fg-2`) dans une case de 24 px, puis le nom de l'espace et le chevron. Option facultative `icon` : une autre icône choisie par l'app. Jamais d'avatar ni de repère d'initiale.
  - `List` : la ligne du titre a la hauteur d'une ligne de texte (`h-lh`) ; les actions de 22 px qui apparaissent au survol, au focus ou à la sélection ne font plus grandir l'élément. Même règle que la Sidebar (D-368).
- Raison : à l'usage dans Alfred, le nom seul de l'espace, entre l'entrée « Agent » (icône) et le compte (avatar), était le seul élément du pied sans repère visuel. L'icône aligne les trois lignes sans ressembler à un second avatar. Dans une `List` à deux lignes, le « … » faisait grandir l'élément au survol, comme la Sidebar avant 1.1.0.
- Options écartées : revenir au repère carré d'initiale (lu comme un avatar, D-369) ; une icône seulement quand l'app la fournit (le pied resterait inégal par défaut).
- Validation : par délégation de l'utilisateur, 2026-11-24 (demande d'Alexandre : « mettre une icône de workspace »)

## D-380 — Choix du modèle dans la zone de chat : un volet de champs (remplacée par D-450)
- Date : 2026-11-24
- Portée : ChatOptions, Popover, Slider (exemple d'assemblage ; le choix du modèle reste construit par l'app)
- Décision : le choix du modèle s'ouvre dans un Popover depuis un `ChatOptionButton` (« Modèle avancé Moyen ») : liste des modèles (Select), effort en curseur à crans avec la valeur en mots à droite, interrupteur « Mode rapide ». Pas de titre de volet : les libellés des champs suffisent et s'alignent sur le même bord. Slider gagne deux options facultatives : `formatValue` (texte affiché et lu à la place du nombre) et `showSteps` (un cran par pas, 20 au plus).
- Raison : choix de l'utilisateur après la simulation des deux versions ; tous les réglages se voient d'un coup d'œil ; l'effort est une échelle courte, mieux rendue par un curseur à crans que par des boutons.
- Options écartées : DropdownMenu enrichi (pastille, valeur de sous-menu, interrupteur) ; effort en contrôle segmenté ; titre de volet répétant le libellé du champ.
- Validation : choix de l'utilisateur, 2026-11-24 — simulation Storybook « Simulations › Menu du modèle (Q3) », docs/validation/components/Chat-v1.html (Q3)
- Remplacée par D-450 (2026-12-01) pour l'assemblage du choix du modèle. Les options `formatValue` et `showSteps` de `Slider` restent.

## D-381 — Sidebar : actions rapides d'un élément sur deux lignes
- Date : 2026-11-24
- Portée : Sidebar (complète D-053)
- Décision : `Sidebar.TreeItem` gagne l'option facultative `quickActions` : des actions en bouton-icône de 22 px, placées avant le « … » sur la ligne du titre, visibles au survol, au focus et sur l'élément sélectionné, comme le « … ». Deux boutons au plus en tout : une action rapide avec le menu, deux sans. Une action rapide n'est pas répétée dans le menu. La hauteur de la ligne ne change pas (D-368).
- Raison : dans Alfred, archiver une conversation est l'action la plus fréquente de la ligne ; la cacher dans le menu coûte deux clics. `Sidebar.Item` avait déjà des actions en bouton-icône (D-053), pas l'élément sur deux lignes.
- Options écartées : réutiliser `actions` avec un autre type (changement cassant) ; garder l'action dans le menu en plus du bouton (deux chemins pour la même action).
- Validation : par délégation de l'utilisateur, 2026-11-24 (demande d'Alexandre : « que le bouton Archiver soit une icône qui n'apparaît pas dans le menu »)

## D-382 — ChatPage : gabarit de page de chat ; ligne de contexte du relevé
- Date : 2026-11-24
- Portée : ChatPage (nouveau gabarit), ChatTranscript (complète D-375)
- Décision :
  - Nouveau gabarit `ChatPage` : barre d'outils de `Page` (D-217), le relevé en enfant, puis un pied aligné sur la colonne de 760 px du relevé, zones empilées à 8 px : `alerts`, `question` (bornée à 40 % de la hauteur de la page de chat (360 px au plus), défile ; vide, rien), `composer`, `options` (sans écart sous la saisie). Toutes facultatives.
  - Zone de dépôt de toute la page : cadre en tirets `--accent` à 12 px des bords, fond accent à 6 %, « Déposez les fichiers pour les joindre » (`dropLabel`). Il s'affiche au survol DOM avec `onDropFiles`, ou quand l'app passe `isDraggingFiles` (glisser-déposer du système, que le DOM ne voit pas dans Tauri). Un dépôt déjà pris par `ChatComposer` n'est pas compté deux fois.
  - `ChatTranscript` gagne `context` (texte) et `contextDetail` (texte) : une ligne centrée `--fs-sm` `--fg-2` au-dessus du premier message, 4 px dessous ; avec un détail, elle est focusable et le montre en `Tooltip`. Absente quand la conversation est vide.
- Raison : dans Alfred, poser le pied, la ligne de contexte et le dépôt coûtait 6 `className` et ~60 lignes de CSS local ; toute app de chat avec un agent en a besoin. La ligne de contexte défile avec les messages : elle va dans le relevé, pas dans le gabarit.
- Options écartées : un composant `ChatFooter` seul (le dépôt de page n'a pas de place) ; un pied et un dépôt dans `ChatTranscript` (contredit D-375 : la saisie est hors du relevé) ; une tête libre `header: ReactNode` (HTML stylé côté app) ; le contexte dans la barre d'outils ; le dépôt sur le cadre de saisie seulement ; une question sans borne de hauteur.
- Validation : par délégation de l'utilisateur, 2026-11-24 — docs/validation/components/ChatPage-v1.html (Q1 A, Q2 A, Q3 A, Q4 A)

## D-383 — ImageThumbnail et ImageGallery
- Date : 2026-11-24
- Portée : ImageThumbnail, ImageGallery (complète D-310, D-374)
- Décision : un composant à part, pas une option d'`AttachmentChip`. `ImageThumbnail` est une vignette d'image cliquable qui s'agrandit dans une `Modal` `xl` avec `DocumentViewer` (zoom, « Télécharger » par `onDownload`). Trois formes fixes (`shape`) : `wide` 360 px en 4:3, image entière ; `square` 160 px, carrée, recadrée ; `page` 160 px en 16:10, haut de l'image. Chargement par `Skeleton` ; erreur : « Image indisponible » et un bouton « Réessayer » visible (nouvel essai de l'image, ou `onRetry` de l'app). `ImageGallery` range les vignettes en groupes (12 px entre groupes, 8 px entre vignettes), légende sur une ligne coupée avec info-bulle ; avec `visible`, les plus anciennes passent derrière une tuile « + N » en tête, de la taille des vignettes, qui ouvre la plus récente des cachées. Dans la vue agrandie, le pied porte précédente · « n / N » · suivante ; ← → parcourent le groupe et s'arrêtent aux bornes (comme D-314).
- Raison : `AttachmentChip` est la pièce d'un message avant l'envoi, à retirer (D-374) ; une image qu'on consulte (envoyée, citée, produite, capturée) a un autre rôle et d'autres tailles. `DocumentViewer` exclut la vignette (D-310) mais sert tel quel à la vue agrandie.
- Options écartées : étendre `AttachmentChip` (`onPress`, `status: "loading"`, tailles) ; un mode vignette de `DocumentViewer` ; largeur, rapport et recadrage libres ; toute la tuile en « Réessayer » ; flèches sur l'image ; parcours en boucle ; « + N » à la fin ; bouton « Voir tout ».
- Validation : docs/validation/components/ImageThumbnail-v1.html — par délégation de l'utilisateur, 2026-11-24
- Note : la vue agrandie (Modal `xl` avec `DocumentViewer`, pied précédente · « n / N » · suivante) est remplacée par D-614 ; le reste tient.

## D-384 — AgentActivity : objet cliquable, pièces dans la sortie, état « Arrêté »
- Date : 2026-11-24
- Portée : AgentActivity, ActivityGroup
- Décision : trois options facultatives. `onObjectPress` fait de l'objet un `Link` (D-167) en chasse fixe ; si la ligne a une sortie, un chevron à part de 24 px l'ouvre, juste après le texte. `attachments` (ReactNode) pose les pièces produites par l'outil sous le texte de la sortie ouverte, dans un groupe nommé « Pièces de … » ; une pièce seule rend la ligne ouvrable. `status: "stopped"` garde l'icône du type et affiche « Arrêté » en `--fg-3` ; le résumé du groupe ajoute « · n arrêté(s) » ; replié, seuls les échecs restent visibles. Le message `activityGroup` reçoit un 4e argument, le nombre d'arrêtés.
- Raison : l'app garde tous les outils dans le même groupe au lieu de sortir en ligne locale ceux qui ont un fichier à ouvrir, des images ou un arrêt.
- Options écartées : `objectHref` (un fichier local s'ouvre par l'app, pas par une adresse) ; toute la ligne en lien (la sortie n'est plus atteignable) ; pièces visibles sortie fermée ; `images` dessinées par Socle (double emploi avec la vignette de D-383) ; « Arrêté » en rouge comme un échec ; « Arrêté » caché.
- Validation : par délégation de l'utilisateur, 2026-11-24 — docs/validation/components/AgentActivity-v2.html (Q1 A, Q2 A, Q3 A)

## D-385 — Sidebar : point « En cours » sur un élément sur deux lignes
- Date : 2026-11-24
- Portée : Sidebar (étend D-055 à `Sidebar.TreeItem`)
- Décision : `Sidebar.TreeItem` accepte `indicator="activity"`, le point vert « En cours » de `Sidebar.Item` (D-055), même dessin et même info-bulle, à droite du titre, avant le point de non-lu et le « … ». Rien d'autre ne change : l'alerte reste `status="warning"`, le non-lu reste `unread`.
- Raison : la spec annonçait une icône d'état « en cours » sur la ligne du titre, jamais livrée ; dans Alfred, une conversation d'agent au travail ne se voyait pas. Alexandre a demandé de reprendre ce qui existe déjà plutôt qu'un nouveau dessin.
- Options écartées : de nouvelles icônes d'état (roue, horloge, cercle) ; un point rouge pour l'échec (l'alerte existe déjà).
- Validation : décision de l'utilisateur, 2026-11-24 (« tu prends ce qui existe […] un point vert à droite »)

## D-386 — Sidebar : actions au survol seulement, pas sur l'élément sélectionné
- Date : 2026-11-24
- Portée : Sidebar (modifie D-053, D-054, D-381)
- Décision : les actions d'un élément de la Sidebar (`Sidebar.Item`, `Sidebar.TreeItem`, « … » et actions rapides) apparaissent au survol, au focus clavier et tant que leur menu est ouvert. Elles n'apparaissent plus sur l'élément seulement sélectionné. Le compteur et les signes d'état (point « En cours », alerte, non-lu) restent donc visibles sur l'élément sélectionné quand le pointeur est ailleurs. Sur tactile, l'appui long ouvre toujours le menu (D-007).
- Raison : dans Alfred, la conversation ouverte est toujours sélectionnée ; ses actions cachaient en permanence son état, et Alexandre ne voyait plus si l'agent travaillait.
- Options écartées : garder les actions sur l'élément sélectionné en cachant l'état (le problème) ; cacher les actions aussi au focus clavier (elles deviendraient inatteignables).
- Validation : décision de l'utilisateur, 2026-11-24 (« les trois petits points […] uniquement quand la souris est par-dessus »)

## D-387 — ChatTranscript : la zone qui défile tient ses éléments en position absolue
- Date : 2026-11-24
- Portée : ChatTranscript, ChatPage (correction)
- Décision : la zone qui défile de `ChatTranscript` est le bloc de référence (`position: relative`) de ses descendants en position absolue. Les textes pour lecteur d'écran (`sr-only`), comme l'état « Terminé » d'une activité, défilent avec le relevé et ne dépassent plus de la page de chat. Seul le relevé défile ; la saisie reste fixe en bas.
- Raison : dans Alfred, ces textes se plaçaient hors de la zone qui défile et allongeaient la page entière (5 426 px pour 862 px visibles) : la zone `main` d'AppShell défilait, saisie comprise.
- Validation : correction d'un défaut signalé par Alexandre, 2026-11-24. Story `SaisieFixe`.

## D-388 — ChatComposer : boutons centrés sur la ligne du texte
- Date : 2026-11-24
- Portée : ChatComposer (correction)
- Décision : chaque bouton de la ligne de saisie (« + », boutons de l'app, arrêt, envoi) est posé dans une case de la hauteur d'une ligne du champ (28 px), centré dedans. La ligne reste calée en bas : sur plusieurs lignes, les boutons restent centrés sur la dernière.
- Raison : en densité desktop, les boutons-icônes de 24 px étaient calés sur le bas du champ de 28 px, 2 px sous le milieu du texte ; Alexandre les voyait trop bas.
- Validation : correction d'un défaut signalé par Alexandre, 2026-11-24. Stories `BoutonsCentres` et `BoutonsCentresWeb`.

## D-389 — ChatTranscript : seul un défilement vers le haut décroche le suivi
- Date : 2026-11-24
- Portée : ChatTranscript (complète D-375)
- Décision : le relevé ne décroche plus le suivi du bas sur la seule distance au bas lue dans un événement de défilement. Il garde sa dernière position connue (y compris celle de ses propres défilements) ; un événement ne décroche que si la position a reculé et que la distance au bas dépasse 100 px. À moins de 100 px du bas, le suivi reprend.
- Raison : mesuré dans Alfred (banc en Chrome, 2026-11-24) : pendant qu'une réponse s'écrit, le relevé défile en bas ; l'événement de ce défilement n'est lu qu'à l'image suivante. Si un grand bloc (code, image, outils dépliés, ≥ 100 px) arrive entre-temps, l'événement lit 400 px du bas, le relevé croit que l'utilisateur est remonté, cesse de suivre et montre « Nouveaux messages » : la lecture « remonte » sans geste de l'utilisateur.
- Options écartées : relever le seuil (le saut revient avec un bloc plus grand) ; ignorer tout événement pendant 100 ms après un défilement du relevé (un vrai geste de l'utilisateur serait perdu).
- Validation : comportement voulu décrit par l'utilisateur (« tout en bas, il suit ; remonté, il reste ; revenu en bas, il reprend »), 2026-11-24 ; correction par délégation.

## D-390 — ActivityGroup : seuil de groupe réglable, résumé pendant le travail
- Date : 2026-11-24
- Portée : ActivityGroup (complète D-376)
- Décision : option facultative `groupAbove` (défaut 3) : au-delà, les outils se groupent derrière le résumé. Avec `groupAbove={1}` et `defaultExpanded={false}`, les appels d'outils qui se suivent forment une seule ligne repliée, même pendant le travail. Le résumé dit « 7 outils · 2 en cours » tant qu'un outil tourne, « 7 outils exécutés » ensuite ; il suit chaque nouvel outil. Déplié, il montre une ligne par appel, comme avant.
- Raison : demande de l'utilisateur dans Alfred : voir d'un coup d'œil combien d'outils ont été appelés et combien tournent, sans que les lignes encombrent la conversation.
- Options écartées : changer le défaut à 1 pour toutes les apps (changement visible de l'existant) ; « 7 outils exécutés · 2 en cours » (faux tant que deux tournent).
- Validation : par délégation de l'utilisateur, 2026-11-24 (ses mots : « une seule ligne qui est un petit replié, où je vois le nombre d'appels d'outils et le nombre d'outils en cours »).

## D-391 — AgentActivity et ActivityGroup : pas de roue
- Date : 2026-11-24
- Portée : AgentActivity, ActivityGroup (complète D-376, D-390)
- Décision : un outil en cours garde l'icône de son type, sans `Spinner` ; « En cours » reste lu par le lecteur d'écran. Le résumé du groupe n'a plus de roue : « 7 outils · 2 en cours » dit seul qu'un outil tourne. La roue de `WorkStatus` (« Travail en cours », « Réflexion en cours ») ne change pas.
- Raison : dans une conversation, `WorkStatus` montre déjà le travail en cours avec sa roue ; une roue de plus par outil et sur le résumé répète la même information.
- Complément : `groupAbove={0}` groupe même un outil seul, derrière « 1 outil · 1 en cours » puis « 1 outil exécuté » ; sa commande ne se voit qu'une fois la ligne dépliée.
- Options écartées : garder la roue sur le résumé seulement ; une option pour la garder (aucune app n'en a besoin).
- Validation : par délégation de l'utilisateur, 2026-11-24 (ses mots : « ce n'est pas la peine de mettre le spinner, parce qu'on a déjà le spinner de travail en cours »).

## D-392 — Sidebar : actions sur le titre d'une section
- Date : 2026-11-24
- Portée : Sidebar
- Décision : `Sidebar.Section` accepte `actions`, deux boutons-icônes de 22 px au plus, à droite de son titre, avec le même dessin et les mêmes règles d'affichage que les actions d'un élément : au survol, au focus clavier et menu ouvert (D-386). Usage type : « + » pour créer un élément de la section. Le clic sur le titre replie toujours la section ; le bouton ne la replie pas.
- Raison : dans Alfred, créer une conversation depuis la section « Conversations » demandait de passer par la page Agent ou Ctrl+N.
- Options écartées : un menu « … » de section (aucun besoin de plusieurs actions cachées pour l'instant) ; un élément « Nouvelle conversation » dans la liste (une ligne de plus dans la navigation).
- Validation : demande de l'utilisateur, 2026-11-24 (« juste un petit bouton plus et ça ouvre la page de conversation sur une nouvelle conversation »)

## D-393 — Sidebar : les actions d'un élément sur deux lignes prennent la place de ses signes
- Date : 2026-11-24
- Portée : Sidebar (complète D-053, D-385, D-386)
- Décision : sur un `Sidebar.TreeItem`, quand les actions apparaissent (survol, focus clavier, menu ouvert), elles prennent la place des signes d'état (point « En cours », point de non-lu, alerte), comme elles prennent celle du compteur d'un `Sidebar.Item` (D-053). Le reste du temps, les signes sont seuls à droite du titre.
- Raison : demande d'Alexandre : les boutons s'ajoutaient à côté du point vert et le poussaient ; il veut qu'ils viennent à sa place, puis que le point revienne quand la souris part.
- Validation : décision de l'utilisateur, 2026-11-24. Story `ActionsALaPlaceDeLEtat`.

## D-394 — ActivityGroup : icônes des types d'outils sur la ligne repliée ; type « lister »
- Date : 2026-11-24
- Portée : AgentActivity, ActivityGroup (complète D-376, D-390, D-391)
- Décision : `ActivityKind` gagne `list` (icône dossier). La ligne repliée d'`ActivityGroup` montre, avant le résumé, une icône par type d'outil appelé (console, livre, crayon, dossier, loupe, cerveau, clé), dans l'ordre du premier appel, 6 au plus, de 15 px, décoratives : le nom de la ligne reste le résumé.
- Raison : depuis D-391, même un outil seul est replié ; la ligne ne disait plus quels outils l'agent utilise. L'utilisateur avait l'habitude de reconnaître l'outil à son icône.
- Options écartées : une icône par appel (sept consoles d'affilée ne disent rien de plus) ; les icônes avec un compte par type (« 3 × console ») ; les icônes seulement pour un outil seul.
- Validation : par délégation de l'utilisateur, 2026-11-24 (ses mots : « j'avais toujours une petite icône en fonction de l'outil… "Lister" c'est un dossier, "Rechercher" c'est une loupe »).

## D-395 — Sidebar : un écart entre les lignes, l'anneau de focus dans la ligne
- Date : 2026-11-24
- Portée : Sidebar (complète D-039, D-040, D-368) ; anneau intérieur de Tabs, Table et List
- Décision : chaque ligne de la sidebar a 2 px transparents en haut et en bas, pris dans sa hauteur (`--row-h`, `--row2-h` ne changent pas) ; son fond s'arrête au bord intérieur. Deux fonds voisins restent séparés de 4 px. L'anneau de focus clavier est tracé sur le bord du fond, à l'intérieur de la ligne. L'info-bulle d'un titre coupé s'ouvre à droite de la ligne, et non dessous. Correction liée : `focusRing` suivi de `-outline-offset-2` laissait gagner `outline-offset-1` (ordre de la feuille générée) ; l'anneau de Sidebar, Tabs, Table et List débordait de 1 px sur l'élément voisin. Ces composants utilisent maintenant `insetFocusRing`.
- Raison : dans Alfred, une conversation sélectionnée au clavier et la conversation survolée juste dessous se collaient : le fond gris de survol touchait l'anneau bleu, et l'info-bulle du titre couvrait la carte survolée.
- Options écartées : une marge entre les lignes (la ligne grandirait, contraire à D-368) ; un anneau plus fin.
- Validation : par délégation de l'utilisateur, 2026-11-24. Story `EcartEntreLignes`.

## D-394 — Sidebar : pied aligné sur la grille des entrées
- Date : 2026-11-24
- Portée : Sidebar (correction de D-231, D-232, D-379)
- Décision : l'espace de travail et le compte prennent la grille de `Sidebar.Item` : marge de 4 px, case de 24 px (icône de dossier ou avatar) centrée sur la colonne des icônes (16 px du bord), 4 px avant le texte, qui commence avec celui des entrées (32 px du bord).
- Raison : avec une marge de 6 px et un écart de 8 px, la case et le texte du pied étaient décalés de 2 px et 6 px par rapport à l'entrée « Agent » juste au-dessus. En 1.13.3, le pied prend aussi la marge latérale de la navigation (6 px au lieu de 8) : tout le pied était décalé de 2 px par rapport aux entrées du haut. À droite, le chevron de l'espace (case de 16 px) et la roue des réglages (case de 24 px) tombent sur la colonne du point « En cours ».
- Validation : correction d'un défaut signalé par Alexandre, 2026-11-24. Story `PiedAligne`.

## D-395 — Sidebar : « En cours » est un point gris qui pulse
- Date : 2026-11-24
- Portée : Sidebar (modifie D-055, D-385)
- Décision : l'indicateur `activity` n'est plus un point vert (`--success`) mais un point gris (`--side-fg-3`) de 8 px qui pulse doucement (`animate-pulse`). Si le système demande de réduire les animations, il reste fixe. Le libellé « En cours » de l'info-bulle et du lecteur d'écran ne change pas.
- Raison : pour Alexandre, un point vert dit « terminé » ; une activité en cours se lit mieux par un signe neutre qui bouge.
- Options écartées : garder le vert ; une roue (`Spinner`), trop présente dans une liste de conversations.
- Validation : décision de l'utilisateur, 2026-11-24

## D-396 — ChatTranscript : zone de reprise du suivi au tiers de la hauteur visible
- Date : 2026-11-24
- Portée : ChatTranscript (modifie D-375, complète D-389)
- Décision : le relevé suit le contenu tant que l'utilisateur est dans le dernier tiers de la hauteur visible (100 px au moins), au lieu de 100 px fixes. `STICK_DISTANCE` (100 px) reste le minimum. Un envoi (`followKey`) ramène en bas et rétablit le suivi, quelle que soit la position (déjà en D-375, vérifié dans Alfred).
- Raison : mesuré dans un banc qui reprend la page Agent d'Alfred (fenêtre de 800 px, relevé de 601 px) : 100 px font 17 % de la hauteur visible, environ cinq lignes ; un petit geste vers le haut suffisait à quitter le suivi, alors que la fin de la conversation restait à l'écran (« pourtant, je ne suis pas très haut »). Dans le dernier tiers, les deux tiers du bas de l'écran montrent encore la fin : l'utilisateur la suit. Plus haut que le tiers, il relit autre chose, et le relevé ne doit pas le déplacer.
- Options écartées : un seuil fixe plus grand (trop grand sur un petit écran, trop petit sur un grand) ; la moitié de la hauteur (on ne pourrait plus relire le message juste au-dessus sans être ramené en bas).
- Validation : par délégation de l'utilisateur, 2026-11-24 (ses mots : « je ne suis pas très haut. Il faudrait peut-être agrandir la zone »).

## D-397 — ChatTranscript : seul un geste décroche le suivi ; position gardée par conversation
- Date : 2026-11-24
- Portée : ChatTranscript (complète D-389 et D-396)
- Décision :
  - Seul un défilement qui suit un geste de l'utilisateur sur le relevé (molette ou trackpad, doigt, clavier, barre de défilement, dans les 400 ms) peut décrocher le suivi, en remontant au-delà de la zone de reprise. Un défilement fait par le navigateur seul (contenu qui se charge ou se replie, largeur qui change quand un panneau s'ouvre) ne le décroche jamais ; s'il déplace la vue pendant le suivi, le relevé revient en bas.
  - Option `scrollKey` (l'identifiant de la conversation) : la position de lecture est gardée le temps de la session. En quittant la conversation (autre page, autre conversation) puis en y revenant, on la retrouve : remonté, au même endroit ; en bas, toujours en bas, les messages arrivés entre-temps déjà à l'écran, sans « Nouveaux messages ».
  - Un envoi ramène toujours en bas (inchangé) ; l'ouverture prend la position gardée.
- Raison : Alexandre retrouvait une conversation déplacée en revenant d'une page, avec « Nouveaux messages » à faire défiler, et perdait le suivi quand le panneau des différences s'ouvrait : le relevé repartait de zéro à chaque retour et prenait les défilements du navigateur pour un geste.
- Validation : défaut signalé par Alexandre, 2026-11-24. Stories `RetourMemeEndroit`, `RetourEnBas`, `LargeurEtNavigateur` (elles échouent sur 1.15.0).

## D-398 — AppShell : ouverture du panneau de détail pilotée par l'app
- Date : 2026-11-24
- Portée : AppShell (complète D-018)
- Décision : options facultatives `isDetailOpen` et `onDetailOpenChange`. Avec `isDetailOpen`, l'app ouvre ou ferme le panneau (colonne sur bureau, overlay sur tablette et mobile) ; AppShell rend chaque ouverture ou fermeture de l'utilisateur par `onDetailOpenChange`. Sans elles, l'état mémorisé de D-018 ne change pas.
- Raison : dans Alfred, une page qui demandait l'ouverture de son panneau (clic sur un élément) n'avait aucun effet : AppShell gardait seul l'état du panneau.
- Validation : défaut signalé par Alexandre, 2026-11-24. Story `PanneauPilote`.

## D-399 — Drawer : sections rangées par l'utilisateur
- Date : 2026-11-25
- Portée : Drawer (forme déclarative), MessageQueue (mécanique partagée)
- Décision : option facultative `reorderable` du `Drawer` déclaratif. Une poignée (`GripVertical`, 20 px, `--fg-3`) se place au bord droit de l'en-tête de chaque section, après ses actions, pour garder le titre aligné à gauche ; elle apparaît au survol de la section et reste atteignable au clavier (masquée par l'opacité, jamais par `visibility`). On glisse la poignée (aperçu qui suit le pointeur, à partir de 4 px), ou on presse les flèches haut et bas dessus ; le déplacement est annoncé (« Section Modifications déplacée en position 1 sur 3 »). L'ordre est mémorisé par `SocleProvider` sous `orderKey` ; une section inconnue garde sa place. La mécanique est celle de `MessageQueue` (D-373), mise en commun dans `lib/reorder.ts`.
- Raison : le panneau de l'agent d'Alfred permettait de ranger ses cartes ; en passant au `Drawer`, ce geste avait disparu (manque noté « Hors design »).
- Options écartées : un menu « Monter / Descendre » par section (plus lent) ; une poignée toujours visible (charge le panneau).
- Validation : demande de l'utilisateur, 2026-11-25. Story `SectionsRangees`.

## D-400 — List : sans trait entre les éléments
- Date : 2026-11-25
- Portée : List (complète D-064)
- Décision : option facultative `dividers` (défaut `true`). Avec `false`, les éléments ne sont pas séparés par le trait `--line`, et la ligne n'a pas de retrait horizontal : l'icône s'aligne sur le titre de la section et sur ses autres contenus. Elle sert à une courte liste posée dans une section de `Drawer`, comme les étapes d'un plan : l'icône à gauche porte l'état, le trait n'ajoute rien.
- Raison : dans le panneau de l'agent d'Alfred, un trait sous chaque étape du plan chargeait la lecture.
- Options écartées : retirer le trait partout (la liste d'une page `ListPage` en a besoin pour suivre les lignes) ; un composant de plan à part (la liste suffit).
- Validation : demande de l'utilisateur, 2026-11-25. Story `SansTraits`.

## D-401 — BackgroundTasks : tâches de fond d'un agent
- Date : 2026-11-25
- Portée : BackgroundTasks (nouveau composant), icônes
- Décision : composant `BackgroundTasks`. Une ligne par tâche en cours, de `--row-h` : icône du type (`command` terminal, `agent` robot `Bot`, `other` outil), libellé coupé avec info-bulle, durée écoulée qui avance chaque seconde (format de `WorkStatus`, `role="timer"`), bouton d'arrêt carré toujours visible quand l'app fournit `onStop` (en attente pendant sa promesse, D-107). Puis une ligne de résumé : « n terminées » en `--fg-3` à gauche, « n en échec » en `--danger` à droite. Vide : « Aucune tâche en cours ».
- Raison : dans Alfred, l'utilisateur veut voir les commandes de fond, les sous-agents et les scripts longs d'une conversation, et arrêter chacun, comme le bloc « Background tasks » de Claude Code. `List` montre ses actions au survol, à la place de la méta (D-066) : la durée et l'arrêt ne pouvaient pas être visibles ensemble.
- Options écartées : une option « actions toujours visibles » de `List` (casse D-066 pour un seul usage) ; des lignes `PropertyRow` (pas de durée vivante, une seule action par ligne sans libellé coupé) ; la liste des tâches finies (le compte suffit, le relevé garde le détail).
- Validation : demande de l'utilisateur, choix délégués, 2026-11-25. docs/validation/components/BackgroundTasks-v1.html. Stories `EnCours`, `Arret`, `Resume`, `Vide`, `AppelArret`.

## D-402 — AppShell : panneau de détail redimensionnable librement, glisser fiable
- Date : 2026-11-25
- Portée : AppShell (remplace la borne de 480 px de D-025 et D-240)
- Décision : la poignée règle le panneau de 240 px jusqu'à laisser 360 px à la zone principale (la marge de D-241). La zone principale garde 360 px dès que le panneau est en colonne ; si la fenêtre rétrécit, le panneau cède jusqu'à 240 px. Le glisser capture le pointeur (`setPointerCapture`) et pose un voile transparent sur la fenêtre, au curseur `col-resize`, jusqu'à la fin du geste. Le geste finit au relâché, à l'annulation du pointeur, à la perte de la capture, quand la fenêtre perd le focus, ou au premier mouvement sans bouton pressé.
- Raison : défauts mesurés dans Alfred, 2026-11-25. 1) Le panneau s'arrêtait à 480 px (borne fixe). 2) Les écouteurs étaient posés sur `window` sans capture : au-dessus de l'iframe d'une page, le mouvement et le relâché partaient dans l'iframe. Le panneau cessait de suivre, le glisser restait actif, et le survol suivant, sans clic, déplaçait le panneau ; un nouveau clic se mêlait à l'ancien glisser.
- Options écartées : une borne plus haute fixe (ne suit pas la taille de la fenêtre) ; `pointer-events: none` sur les iframes de la page (AppShell ne connaît pas le contenu).
- Validation : défaut signalé par Alexandre, 2026-11-25, choix délégués. Stories `DetailRedimensionnable`, `DetailGlisserSurIframe`.

## D-403 — PageGrid : blocs côte à côte dans une page composée
- Date : 2026-11-26
- Portée : Page (nouveau : `PageGrid`, aussi `Page.Grid`), Card (placement)
- Décision : `PageGrid` range ses enfants (`PageSection`, `Card`, composants du socle) en colonnes égales, de 2 à 4 (`columns`, défaut 2), avec l'écart des blocs de `Page` : 24 px entre colonnes et entre lignes (D-213). Les blocs se lisent ligne par ligne ; ceux d'une même ligne prennent la même hauteur. Le nombre de colonnes suit la largeur de la grille (container query), pas celle de la fenêtre : une colonne garde 240 px au moins. 2 colonnes à partir de 504 px ; 3 à partir de 768 px, 2 au-dessous ; 4 à partir de 1032 px, 2 au-dessous, jamais 3 (quatre cartes font deux lignes de deux) ; une seule colonne sous 504 px. Elle se pose dans le contenu de `Page` ou dans une `PageSection` (une rangée de `Card`) ; jamais dans `DetailPage`, un `Drawer`, une `Modal`, un `Popover`, ni dans une autre `PageGrid`.
- Raison : sans grille, une page composée empilait tous ses blocs dans une colonne qu'on faisait défiler ; `Card` citait « une grille de la page composée » que le socle ne fournissait pas, et Alfred passait par `Row` de son kit, qui aligne des éléments sans répartir la largeur ni passer à la ligne proprement.
- Options écartées : une grille générique (`Grid` aux colonnes et écarts libres : chaque page dessinerait la sienne) ; des colonnes inégales (principal et côté) et un bloc sur deux colonnes, à ajouter si un besoin le montre ; des seuils sur la fenêtre (le panneau de détail réduit la zone principale) ; `auto-fit` sans plafond (nombre de colonnes imprévisible, dernière ligne orpheline).
- Validation : par délégation de l'utilisateur, 2026-11-26 — docs/validation/components/PageGrid-v1.html. Stories `Grille`, `GrilleDeCartes`, `GrilleEtroite`.

## D-404 — Vue d'ensemble d'abord
- Date : 2026-11-26
- Portée : global (layout-rules, Page)
- Décision : une page se comprend d'un coup d'œil. Avant les blocs, l'app range ce qui a déjà sa zone : les vues dans les onglets de la barre du haut (D-021), les actions dans la barre du haut ou l'en-tête du gabarit (D-111), l'élément sélectionné dans le panneau de détail (D-018), un élément à lire en entier dans une vue fermable. Une page composée tient ses informations clés sur un écran : des blocs courts côte à côte (`PageGrid`, D-403) plutôt qu'une longue pile. Une action (importer, ajouter) n'est jamais un bloc à elle seule. `width="text"` (760 px) reste pour un texte à lire ; une colonne étroite centrée ne sert qu'à lire (`DetailPage`) ou à converser (`ChatPage`). Des exemples (questions types, premiers pas) vont dans l'état vide de la zone.
- Raison : dans Alfred, une base documentaire écrite par l'agent empilait dans une colonne de 760 px une question, des exemples, une grande zone de dépôt, la liste des documents et la réponse : une page « fouillis » qu'il fallait parcourir pour la comprendre, alors que les onglets, le panneau de détail et la barre du haut avaient la place de chaque chose.
- Options écartées : une règle propre à Alfred (le défaut vient de la page composée elle-même, toute app le rencontre) ; une limite chiffrée de blocs par page (le bon nombre dépend de leur hauteur).
- Validation : par délégation de l'utilisateur, 2026-11-26 — docs/validation/components/PageGrid-v1.html.

## D-405 — Recettes de pages : partir d'une page éprouvée
- Date : 2026-11-26
- Portée : global (nouvelle catégorie : recettes ; layout-rules, AI.md)
- Décision : une recette décrit une page complète d'un type courant, assemblée uniquement avec les gabarits et composants du socle : quand la prendre, les zones (barre du haut, vues, `main`, panneau de détail, fenêtres, dépôt), les actions et leur zone, les états (vide, chargement, erreur et ceux du type), le comportement, un squelette de code, ce qu'il faut éviter. Chaque recette a ses stories (« Recettes/… » : une `Reference` sans interaction, puis une story par état et par comportement, avec `play`) et deux captures de référence de la story `Reference`, en clair et en sombre (1440 × 900, densité bureau). Elle vit dans `src/recipes/<Nom>/` (`<Nom>.recipe.md`, `<Nom>.stories.tsx`, `<Nom>-clair.png`, `<Nom>-sombre.png`) et part avec le package dans `ai/recipes/` ; `AI.md` les liste en tête, avant les exports. Une app part de la recette la plus proche avant d'écrire une page. Cinq recettes : Base de connaissances (D-406), Tableau de bord (D-407), File de tri (D-408), Liste et fiche (D-409), Catalogue (D-410).
- Raison : dans Alfred, quand un gabarit couvrait la page (`ListPage` et `Drawer`), l'agent la réussissait ; sinon (une base documentaire), il improvisait et empilait des `PageSection` dans une colonne étroite. Une recette donne le résultat attendu et la façon d'y arriver ; la capture se compare à la page obtenue.
- Options écartées : de nouveaux gabarits pour chaque type de page (le socle a déjà ses gabarits ; un type de page est un assemblage, pas un composant) ; des exemples seulement dans la doc de l'app (chaque app réinventerait les mêmes pages) ; des captures sans stories (rien ne vérifierait qu'elles restent vraies).
- Validation : par délégation de l'utilisateur, 2026-11-26 — docs/validation/components/Recettes-v1.html.

## D-406 — Recette « Base de connaissances »
- Date : 2026-11-26
- Portée : recettes (KnowledgeBase)
- Décision : deux vues dans la barre du haut, « Questions » et « Documents ». Questions : `ChatPage` ; chaque réponse en `Markdown`, ses sources en `SourceList` dans `sources` de `ChatMessage` ; le texte cite par `[[n]](#source-n)`. Une source ouvre le panneau de détail (largeur `form`, agrandissable) : passage cité, puis `DocumentViewer` à la page citée. Documents : `ListPage` en tableau (nom, pages, passages, date, état d'indexation), le document sélectionné dans le panneau. Dépôt de PDF sur toute la page dans les deux vues. États : sans document (vide avec « Ajouter des documents », saisie inactive), sans question (questions d'exemple), recherche (`WorkStatus`), échec (`Alert` dans `alerts`, « Réessayer »), indexation (statut par ligne).
- Raison : c'est la page que l'agent d'Alfred empilait ; chaque chose y a maintenant sa zone et la vérification d'une réponse se fait d'un coup d'œil, réponse à gauche, source à droite.
- Options écartées : le document ouvert dans une vue fermable (la réponse disparaît pendant la vérification) ; dans une modale (bloque la lecture de la réponse) ; la liste des documents sous la conversation (pile).
- Validation : par délégation de l'utilisateur, 2026-11-26 — docs/validation/components/Recettes-v1.html (question 1).

## D-407 — Recette « Tableau de bord »
- Remplacée en partie par D-812, D-813 et D-815 (8.0.0).
- Date : 2026-11-26
- Portée : recettes (Dashboard)
- Décision : `Page` sur toute la largeur ; barre d'outils : période en `SegmentedControl` à gauche, « Exporter » à droite. Rangée 1 : quatre `Card variant="metric"` au plus dans `PageGrid columns={4}`, chacune mène à la liste qu'elle résume. Rangée 2 : le graphique de l'app et un `Table` compact côte à côte (`PageGrid columns={2}`). Rangée 3, facultative : ce qui attend une action, en `List` courtes. Tout tient sur 1440 × 900. Le graphique vient d'une librairie de l'app, avec les tokens `--chart-*`, `--line`, `--fg-2`, `--fg-3`. États : page en chargement ou en erreur, bloc en erreur seul, période sans données (`empty` par section, avec l'action qui élargit la période).
- Raison : une vue d'ensemble se lit sans défiler ; un chiffre sans action ne sert pas (D-361).
- Options écartées : un graphique dans le socle (une librairie le fait mieux, la recette fixe ses couleurs) ; le graphique en pleine largeur au-dessus du tableau (deux écrans) ; plus de quatre cartes (mur de cartes).
- Validation : par délégation de l'utilisateur, 2026-11-26 — docs/validation/components/Recettes-v1.html (question 1).
- Note : « graphique de l'app » est remplacé par D-428 (composant `Chart`) ; le reste tient.

## D-408 — Recette « File de tri »
- Date : 2026-11-26
- Portée : recettes (TriageQueue)
- Décision : vues « À trier » et « Traitées » ; le nombre à trier sur l'entrée de la sidebar (`count`). La file en `ListPage` `layout="list"` (objet, demandeur, reçue en relatif, priorité en statut), filtres de type et de priorité, `advanceOnRemove`. Le panneau de détail montre l'élément : en-tête avec « Traiter » (action `primary`), « Répondre » en icône, les autres décisions dans « … » ; sections « Demande », « Tri » (valeurs changées par l'action de leur ligne), « Historique » replié. Une décision fait quitter la file ; la sélection passe à la suivante.
- Raison : vérifiée avec les gabarits existants, la file marchait, sauf la suite : après une décision, la sélection pointait vers un élément disparu et le panneau restait vide (D-415).
- Options écartées : un bouton « Suivant » (un geste de plus par élément) ; des décisions en boutons dans la page (zone de l'élément : le panneau) ; « Marquer comme traitée » en en-tête (trop long pour le panneau étroit : le titre se coupait).
- Validation : par délégation de l'utilisateur, 2026-11-26 — docs/validation/components/Recettes-v1.html (question 1).

## D-409 — Recette « Liste et fiche »
- Date : 2026-11-26
- Portée : recettes (ListDetail)
- Décision : la collection en `ListPage` (tableau typé, recherche, trois filtres au plus) sur toute la page ; la fiche de l'élément sélectionné dans le panneau de détail (`Drawer` déclaratif : coordonnées, propriétés, notes, derniers échanges) ; créer et modifier par `useOpenForm` ; ouvrir en entier par une vue fermable si besoin. Exemple : un carnet de contacts.
- Raison : c'est le cas qui marchait déjà dans Alfred ; écrit en recette, il sert de référence aux autres.
- Options écartées : la fiche dans la page, à côté de la liste (D-404) ; une `DetailPage` à chaque sélection (on perd la liste).
- Validation : par délégation de l'utilisateur, 2026-11-26 — docs/validation/components/Recettes-v1.html (question 1).

## D-410 — Recette « Catalogue »
- Date : 2026-11-26
- Portée : recettes (Catalog)
- Décision : des éléments reconnus à leur image en `ListPage` `layout="grid"` (D-414) : vignette avec image, nom, gamme, prix, stock ; recherche et filtres ; vues « En vente » et « Archivés ». La fiche dans le panneau de détail (photo en `ImageThumbnail`, prix et stock, description, finitions repliées). Dépôt de photos sur toute la page.
- Raison : sans grille, un catalogue devenait un tableau sans image, ou un mur de `Card` faites à la main sans clavier ni états.
- Options écartées : des `Card` dans une `PageGrid` (pas de sélection au clavier, pas d'états de liste) ; une bascule liste et grille (une page choisit sa forme).
- Validation : par délégation de l'utilisateur, 2026-11-26 — docs/validation/components/Recettes-v1.html (question 1).

## D-411 — SourceList : sources citées d'une réponse
- Date : 2026-11-26
- Portée : SourceList (nouveau), ChatMessage (`sources`)
- Décision : `SourceList` montre les sources d'une réponse en puces numérotées dans l'ordre de citation : « Sources », puis par puce le numéro (carré de 18 px), le titre coupé et le détail (« p. 12 ») ; 28 px de haut, rayon 8 px, 320 px au plus, à la ligne si la place manque. L'info-bulle donne le titre entier, le détail et le passage cité (200 caractères au plus). Un clic appelle `onOpen` ; `currentId` marque la source ouverte (`aria-current`). Sans `onOpen`, les puces se lisent sans être cliquables. `ChatMessage` gagne `sources`, posé 8 px sous le texte d'une réponse. Le texte cite les sources par des liens `[[n]](#source-n)` que `onLinkPress` ouvre.
- Raison : l'agent d'Alfred listait les sources en `List` sous la réponse ; une source citée doit se voir d'un coup d'œil et s'ouvrir d'un clic.
- Options écartées : des `Tag` (étiquettes à retirer ou à choisir, pas à ouvrir) ; des `AttachmentChip` (pièces jointes) ; un « + N » au-delà de quelques sources (une réponse en cite peu).
- Validation : par délégation de l'utilisateur, 2026-11-26 — docs/validation/components/Recettes-v1.html (question 2). Stories `ParDefaut`, `SourceCourante`, `PassageEnInfoBulle`, `TitreLong`, `SansOuverture`, `Etroite`, `Vide` ; `ChatMessage` : `AvecSources`.

## D-412 — DocumentViewer : ouvrir à une page
- Date : 2026-11-26
- Portée : DocumentViewer (`page`)
- Décision : option `page` (PDF, à partir de 1) : à l'ouverture, puis à chaque nouvelle valeur, la zone défile jusqu'à cette page ; elle est bornée au nombre de pages. La même valeur ne fait pas défiler de nouveau : la lecture en cours est gardée.
- Raison : une source citée doit ouvrir le document à la page citée, pas à la première.
- Options écartées : surligner le passage (pas de recherche ni de sélection de texte dans la visionneuse, D-310) ; une méthode impérative (une valeur suffit et se teste).
- Validation : par délégation de l'utilisateur, 2026-11-26 — docs/validation/components/Recettes-v1.html (question 3). Story `PageDemandee`.

## D-413 — EmptyState : pistes pour commencer
- Date : 2026-11-26
- Portée : EmptyState (`suggestions`)
- Décision : option `suggestions` : 4 pistes au plus (les suivantes sont ignorées), sous la phrase et sous l'action, l'une sous l'autre, à 6 px ; chacune est un bouton à texte aligné à gauche, trait `--line`, fond `--surface`, rayon 8 px. Un clic lance ce qu'elle dit (poser la question, lancer la recherche). Groupe nommé « Suggestions ».
- Raison : les questions d'exemple d'une base documentaire étaient des liens empilés au-dessus de la saisie ; elles servent tant que la conversation est vide, et disparaissent avec l'état vide (D-404).
- Options écartées : des `Link` dans la phrase (une seule action secondaire par état vide) ; des étiquettes (`Tag`) ; plus de quatre pistes.
- Validation : par délégation de l'utilisateur, 2026-11-26 — docs/validation/components/Recettes-v1.html (question 4). Stories `Suggestions`, `SuggestionsEtAction`.

## D-414 — ListPage : vignettes
- Date : 2026-11-26
- Portée : ListPage (`layout="grid"`, `thumbnail`)
- Décision : variante `grid` : des vignettes de 200 px de large au moins, autant par ligne que la place le permet, 12 px d'écart ; trait `--line`, rayon 12 px ; aperçu 4:3 sur `--surface-side` (image recadrée par le haut ; sans image, l'icône du type de fichier et son nom en capitales ; ni image ni type, aperçu vide) ; puis titre, sous-titre, méta et statut, lus dans `item` comme pour `list`. Sélection sur toute la vignette, actions en haut à droite au survol, case en haut à gauche en `multiple`. Les flèches suivent la grille à l'écran (GridList `layout="grid"`). Premier chargement : 8 vignettes en squelette. Option `thumbnail` (`(row) => { src?, type? }`) : l'aperçu en `grid`, un visuel de 40 px en `list`.
- Raison : un catalogue et une bibliothèque de documents se parcourent à l'image ; sans grille, l'app faisait un mur de `Card` sans clavier ni états.
- Options écartées : un composant de grille à part (les états, la recherche, les filtres et la sélection de `ListPage` seraient à refaire) ; une taille de vignette réglable ; une bascule liste et grille dans la barre.
- Validation : par délégation de l'utilisateur, 2026-11-26 — docs/validation/components/Recettes-v1.html (question 5). Stories `Grille`, `GrilleClavier`, `GrilleDocuments`, `GrilleChargement`, `ListeAvecVignettes`.

## D-415 — ListPage : passer à la suivante (file de tri)
- Date : 2026-11-26
- Portée : ListPage (`advanceOnRemove`)
- Décision : option `advanceOnRemove` (sélection `single`) : quand la ligne sélectionnée quitte `rows`, `onSelect` reçoit la ligne qui la suivait à l'écran (ordre du tri, des filtres et de la page en cours), ou la précédente si c'était la dernière, ou `null`. Une recherche ou un tri ne déplace pas la sélection : seul un changement de `rows` compte.
- Raison : vérification de la file de tri (D-408) : après une décision, l'app ne pouvait pas savoir quelle ligne suivait à l'écran, le tri et les filtres étant ceux du gabarit.
- Options écartées : laisser l'app calculer la suivante (elle ne connaît pas l'ordre affiché) ; une méthode « sélectionner la suivante » appelée par l'app (deux temps au lieu d'un).
- Validation : par délégation de l'utilisateur, 2026-11-26 — docs/validation/components/Recettes-v1.html (question 6). Story `AvancerApresTraitement`.

## D-416 — ListPage : dépôt de fichiers sur toute la page
- Date : 2026-11-26
- Portée : ListPage (`onDropFiles`, `isDraggingFiles`, `dropLabel`), ChatPage (dépôt partagé)
- Décision : comme `ChatPage` (D-382) : des fichiers glissés au-dessus de la page montrent un cadre pointillé `--accent` sur toute la page, « Déposez les fichiers pour les ajouter » ; le dépôt appelle `onDropFiles`. `isDraggingFiles` montre le cadre quand le système capte le glisser (Tauri). Le code du dépôt est partagé entre les deux gabarits (`lib/fileDrop`), sans changement pour `ChatPage`.
- Raison : une bibliothèque de documents ou de photos se remplit par glisser-déposer ; sans dépôt sur la page, l'app dessinait un grand bloc `FileUpload` en tête de page.
- Options écartées : un bloc de dépôt dans la page (D-404) ; un dépôt limité à la liste (on vise mal).
- Validation : par délégation de l'utilisateur, 2026-11-26 — docs/validation/components/Recettes-v1.html (question 7). Stories `DepotDeFichiers`, `DepotSignaleParLApp`.

## D-417 — Recettes : chaque zone dit sa responsabilité, quand la prendre et pourquoi
- Date : 2026-11-26
- Portée : recettes (complète D-405)
- Décision : la section « Zones » de chaque recette rappelle la règle « une zone de l'écran, une responsabilité » (D-404), puis donne, pour chaque zone, sa responsabilité dans cette page, son composant, et quand la prendre et pourquoi (colonne « Quand, pourquoi »). Les zones portent les mêmes noms que la règle : onglet fixe (un usage, un contexte), onglet ouvert (un élément ouvert en entier), contenu (le travail de l'onglet), panneau de droite (la vue détail de l'élément sélectionné), barre du haut et en-tête du gabarit (les actions), fenêtre (un geste court), sous-entrées de la sidebar (naviguer par objet), toute la page (le dépôt), état vide (les exemples). `check` exige la colonne.
- Raison : demande d'Alexandre, 2026-11-26 : une page s'organise par zones, et l'agent doit savoir pourquoi et quand prendre chacune ; une liste de zones sans raison se recopie mal dans une page qui ne ressemble pas tout à fait à la recette.
- Options écartées : les raisons dans `layout-rules.md` seulement (l'agent lit la recette en écrivant la page, pas la règle) ; une section « Pourquoi » à part (la raison se lit mieux sur la ligne de sa zone).
- Validation : demande de l'utilisateur, transmise par la session de tournage, 2026-11-26 ; choix délégués.

## D-418 — Page : dépôt de fichiers sur toute la page
- Date : 2026-11-26
- Portée : Page (`onDropFiles`, `isDraggingFiles`, `dropLabel`)
- Décision : comme `ListPage` (D-416) : des fichiers glissés au-dessus d'une page composée montrent le cadre pointillé `--accent` sur toute la page, barre d'outils et pied compris, « Déposez les fichiers pour les ajouter » ; le dépôt appelle `onDropFiles`. `isDraggingFiles` montre le cadre quand le système capte le glisser (Tauri) ; `dropLabel` en change le texte. Même code que `ListPage` et `ChatPage` (`lib/fileDrop`).
- Raison : une page composée (tableau de bord, éditeur, synthèse) reçoit aussi des fichiers : un relevé à importer, une image à ouvrir. Sans cadre, une app desktop qui capte le dépôt du système n'avait rien à montrer, ou posait un bloc `FileUpload` dans la page (D-404).
- Options écartées : le cadre sous la barre d'outils, comme `ChatPage` (la barre d'une `Page` ne sert pas pendant un glisser, et un cadre plein rappelle celui de `ListPage`) ; « Déposez les fichiers ici » (ne dit pas ce qui se passe) ; un dépôt par `PageSection` (on vise mal, D-416).
- Validation : par délégation de l'utilisateur, 2026-11-26 — docs/validation/components/PageDepot-v1.html (Q1 A, Q2 A). Stories `DepotDeFichiers`, `DepotSignaleParLApp`, `Zones`.

## D-419 — Sidebar.TreeItem : ligne résumé nommée (abandonnée)
- Date : 2026-11-26
- Portée : Sidebar.TreeItem
- Décision : abandonnée par Alexandre avant toute fusion : pas de `childLabel`, pas de résumé « 3 étapes · 1 à traiter · 1 en cours ». La ligne résumé reste celle de D-043. Le numéro reste pris pour la trace.
- Raison : Alexandre a refusé cette refonte, et n'a gardé que le correctif du trait et l'ouverture dépliée (D-420).
- Options écartées : sans objet.
- Validation : refus de l'utilisateur, 2026-11-26.

## D-420 — Sidebar.TreeItem : ouvrir un parent déplié, et trait sous les enfants dépliés
- Date : 2026-11-26
- Portée : Sidebar.TreeItem (`defaultExpanded`), Sidebar.Item (trait de D-042)
- Décision : (1) option `defaultExpanded?: boolean` sur `Sidebar.TreeItem` : le parent s'ouvre déplié, enfants et trait visibles, sans ligne résumé. Le choix de l'utilisateur, mémorisé (`sidebar:open`), l'emporte toujours ; l'option est relue à chaque rendu et jamais mémorisée. Sans elle, rien ne change. (2) Correctif : le trait et le coude de D-042 se dessinent de nouveau sous les enfants dépliés, d'un `TreeItem` comme d'un `Item`. `Connector` lisait la profondeur dans un contexte que React Aria ne transmet pas au contenu de la ligne ; la ligne la lit et la lui passe.
- Raison : une app veut parfois que les enfants d'un élément se voient d'emblée (des tâches lancées par une conversation, à suivre d'un coup d'œil) ; seule la page courante ouvrait un parent. Le trait, décidé en D-042, ne s'affichait plus.
- Options écartées : un état contrôlé (`expandedIds`, `onExpandedChange`) sur `Sidebar`, comme `TreeView` (plus lourd, et la sidebar mémorise déjà les choix) ; `defaultExpandedIds` sur `Sidebar` (l'app décrit ses lignes, l'option se lit mieux sur la ligne) ; `defaultExpanded` aussi sur `Sidebar.Item` (pas demandé : plus petite option) ; effacer le choix mémorisé quand le défaut change (le choix de l'utilisateur prime).
- Validation : par délégation de l'utilisateur, 2026-11-26 — docs/validation/components/Sidebar-v3.html. Stories `Enfants`, `SousPages`, `DeplieParDefaut`, `ChoixMemoriseLEmporte`.

## D-421 — Sidebar.TreeItem : point de non-lu de 8 px, la taille du point « En cours »
- Date : 2026-11-26
- Portée : Sidebar.TreeItem, option `unread` (modifie D-044)
- Décision : le point de non-lu passe de 6 px à 8 px, la taille du point « En cours » (D-395). Sa couleur (`--highlight`), sa place à droite du titre et son annonce « non lu » ne changent pas. Les deux points tombent dans la même colonne. Les autres points du kit ne changent pas : `NotificationCenter` (6 px), `Tabs` (6 px), `Badge` (7 px).
- Raison : dans Alfred, une coordinatrice et ses délégués, l'un sous l'autre, montraient un point gris de 8 px (« Au travail ») et un point bleu de 6 px (« À consulter ») : deux tailles pour deux signes de même rang, et des centres décalés de 1 px. 8 px est la dernière taille décidée par l'utilisateur (D-395) ; le point de non-lu de `List` fait déjà 8 px ; un point gris qui pulse ne doit pas rétrécir.
- Options écartées : ramener le point « En cours » à 6 px (contraire à D-395 ; un point qui pulse se perd à 6 px) ; une seule taille pour tous les points du kit (hors du besoin : ceux de `NotificationCenter`, `Tabs` et `Badge` ne partagent jamais une colonne avec ceux de la sidebar).
- Validation : par délégation de l'utilisateur, 2026-11-26 — docs/validation/components/Sidebar-v4.html. Story `PointsDeMemeTaille`.

## D-422 — AppShell : boutons de fenêtre Windows dessinés par Socle
- Date : 2026-11-27
- Portée : AppShell, SocleProvider, tokens ; complète D-020
- Décision : sous Windows, si l'app donne l'option facultative `windowControls` de `SocleProvider` (`onMinimize`, `onToggleMaximize`, `onClose`, `isMaximized`), l'AppShell dessine réduire, agrandir ou restaurer et fermer dans les 138 px réservés à droite de la barre (D-020). Chaque bouton fait 46 px de large et toute la hauteur de la barre ; les glyphes font 10 px, trait de 1 px, à la manière de Windows 11 (restaurer : deux carrés décalés). Survol gris (`--hover`), appui `--selected` ; « Fermer » passe au rouge de Windows au survol (nouveaux tokens `--win-close` #c42b1c et `--win-close-fg` blanc, mêmes valeurs en sombre). Les boutons ne sont pas des zones de déplacement. Noms : « Réduire », « Agrandir » / « Restaurer », « Fermer » (`messages`). Ils sont hors de la tabulation et de F6, comme ceux du système. Sans l'option, la place reste vide, comme avant ; hors Windows, l'option est ignorée.
- Raison : D-020 prévoyait ces boutons, mais rien ne les dessinait : une app sans barre native (Tauri `decorations: false`) n'avait aucun moyen de réduire ou fermer sa fenêtre, et une app avec barre native gardait une bande vide de 138 px. Les actions passent par le provider, comme `isFullscreen` (D-370) : c'est un état de la fenêtre, et Socle ne dépend pas de Tauri.
- Options écartées : import de l'API de fenêtre Tauri dans Socle (Socle reste générique) ; option sur `AppShell` (chaque écran devrait la passer) ; rouge `--danger` pour « Fermer » (en sombre il devient saumon, loin de Windows) ; boutons dans la tabulation (Windows ne le fait pas, et ils allongeraient le parcours de la barre) ; info-bulles (le nom accessible suffit ; à revoir si une app le demande).
- Validation : par délégation de l'utilisateur, 2026-11-27 — docs/validation/components/AppShell-windows-v1.html. Stories `WindowsFenetre`, `WindowsSansBoutons`, `MacIgnoreWindowControls`.

## D-423 — PageSection : bloc encadré et pied collé en bas
- Date : 2026-11-27
- Portée : Page (`PageSection` : `framed`, `footer`)
- Décision : deux options facultatives de `PageSection`. `framed` dessine un bloc compact pour une `PageGrid` : fond `--surface`, trait 1 px `--line`, rayon 12 px, sans ombre (comme `Card`, D-001, D-040), marge intérieure `--pad`, titre `h2` en `--fs-md`, 8 px sous l'en-tête. `footer` ajoute un pied après le contenu (12 px au-dessus), collé en bas quand le bloc est plus haut que son contenu : dans une ligne de `PageGrid`, les pieds sont alignés. Le pied est caché pendant le chargement, l'erreur et l'état vide. Les actions restent dans l'en-tête (zone `section`). Sans ces options, le dessin et le balisage ne changent pas.
- Raison : un tableau de suivi (jobs, déploiements) range des blocs titrés, avec des actions d'en-tête, une ligne d'état et une barre d'avancement en bas. Une `PageSection` dans une `PageGrid` n'avait ni cadre ni bas : le bloc paraissait grand (titre `--fs-lg`, sans limite visible) et la barre flottait au milieu quand un voisin de ligne était plus haut. `Card` n'a ni description, ni actions d'en-tête, ni pied.
- Options écartées : `footer` et `description` sur `Card` (ses actions vont dans le pied ou dans « … » : il aurait fallu un nouvel emplacement d'actions, et `Card` doublait `PageSection`) ; un nouveau composant de bloc de grille (doublon) ; un pied toujours collé, sans cadre (la limite du bloc ne se voit pas, et le bloc reste grand) ; le pied visible pendant le chargement (il montrerait des données périmées).
- Validation : par délégation de l'utilisateur, 2026-11-27 — docs/validation/components/PageSection-v1.html (Q1 A, Q2 A). Stories `GrilleDeBlocsEncadres`, `PiedDeBloc`.

## D-424 — Card : pas de fondu du fond au changement de thème
- Date : 2026-11-27
- Portée : Card (corrige D-361)
- Décision : le fondu de couleur de `Card` (`--dur-fast`) ne vaut plus que pendant le survol d'une carte cliquable. Au repos, un changement de thème (clair, sombre) passe le fond d'un coup, en même temps que les textes.
- Raison : le fondu s'appliquait aussi au changement de thème. Le fond passait d'un thème à l'autre en 120 ms, alors que le titre, le contenu et les étiquettes changeaient tout de suite : pendant le fondu, du texte sombre sur un fond encore sombre (ou l'inverse) tombait sous un contraste de 3:1. Une carte simple ne change jamais de fond : elle n'avait pas besoin du fondu.
- Options écartées : retirer tout fondu (le survol d'une carte cliquable perd sa douceur, sans gain) ; couper les transitions de toute l'app pendant un changement de thème (mécanisme global, hors du besoin) ; mettre aussi les textes en fondu (chaque composant enfant devrait suivre).
- Validation : par délégation de l'utilisateur, 2026-11-27 — docs/validation/components/PageSection-v1.html (constat et correctif). Story `ThemeSansFondu`.

## D-425 — Anneau de focus : un seul, entier, aux mêmes tokens partout
- Date : 2026-11-27
- Portée : global (tokens, `lib/cx`, styles.css) ; Page, SearchInput, DatePicker, Table, Terminal, InlineEdit, Code, Markdown, MarkdownEditor, LogViewer, AgentActivity, Tag, MentionInput, Checkbox, Radio, Toggle, AppShell, résumé d'erreurs des formulaires, LoginPage ; complète D-073, D-130, D-337, D-395
- Décision : (1) **Règle** : un contrôle qui a le focus clavier montre un seul anneau. C'est un contour (`outline`) de `--focus-w` (2 px), couleur `--focus` (accent, D-337), qui suit le rayon du contrôle, à `--focus-offset` (1 px) du bord ; tracé 2 px à l'intérieur pour les éléments collés les uns aux autres (lignes, onglets, cellules, zone qui défile collée au cadre de son composant). Exceptions gardées : ligne de la sidebar à 4 px dedans (D-395), pastille de `ColorPicker` à 6 px autour de la marque de sélection, bord teinté de `ChatComposer` (champ de conversation, focus quasi permanent ; contraste du bord ≥ 3:1 dans les deux modes), poignée de largeur du panneau de détail (barre pleine `--focus`). (2) **À la souris** : un bouton, un lien, une case n'ont pas d'anneau (`:focus-visible`, `data-focus-visible`) ; un champ de saisie le montre toujours. (3) **Un champ composé** (barre de recherche, date, nombre, terminal) porte l'anneau sur son cadre (`:focus-within`) ; le champ natif dedans n'en a pas ; un bouton dans le cadre (calendrier, effacer, « +n ») se signale par son fond, jamais par un second anneau. (4) **Jamais rogné** : nouveau token `--focus-room` (`--focus-w` + `--focus-offset`, 3 px). Un conteneur qui défile sans marge intérieure le réserve avec la classe `socle-focus-room` (marge intérieure, reprise en marge extérieure : la mise en page ne bouge pas) ; un conteneur qui défile avec sa marge prend `socle-focus-scroll` (`scroll-padding`), pour qu'un contrôle atteint au clavier s'arrête à 3 px du bord. Barre d'outils de `Page` : `socle-focus-room`, et le contrôle qui prend le focus défile jusqu'à la vue (le navigateur ne fait pas défiler un contrôle à moitié visible). (5) **Classes communes** dans `lib/cx` : `focusRing`, `insetFocusRing` (React Aria), `nativeFocusRing`, `nativeInsetFocusRing` (élément natif), `focusWithinRing` (cadre d'un champ composé). Toutes posent la couleur au repos (`outline-focus`) : un contrôle en fondu de couleurs ne fait plus passer l'anneau par la couleur du texte (blanc sur une case cochée, noir sur un bouton) pendant 120 ms. (6) **Corrections** : barre d'outils de `Page` (haut et bas de l'anneau rognés : il ne restait que deux traits bleus à gauche et à droite) ; barre de `MarkdownEditor` (haut rogné, marge verticale passée de 2 à 3 px) ; croix d'une mention (`MentionInput`, anneau tracé dans la pastille) ; anneau absent sur `Code` en bloc, l'aperçu de `MarkdownEditor`, la zone des lignes de `LogViewer`, le résumé d'erreurs des formulaires et ses liens, l'alerte de `LoginPage` (style de trait manquant), le tableau de `Markdown` et le lien d'évitement d'`AppShell` (attribut React Aria sur un élément natif), le groupe d'étiquettes vide (`Tag`) ; anneau du navigateur (1 px, bleu système) sur une cellule de `Table` atteinte aux flèches ; deux anneaux sur `DatePicker` (cadre et bouton calendrier) ; anneau de 1 px collé au bord accent sur `Terminal` et `InlineEdit` ; anneau à 2 px du bord sur le détail d'`AgentActivity`.
- Raison : dans Alfred, une barre de recherche dans une barre d'outils montrait deux éléments bleus, à gauche et à droite, au lieu d'un cadre. La barre d'outils de `Page` défile à l'horizontale ; un conteneur en `overflow-x: auto` rogne aussi à la verticale, et l'anneau dépasse de 3 px. L'audit au clavier de toutes les stories a trouvé d'autres anneaux rognés, absents, doublés ou dessinés autrement ; chaque composant écrivait son anneau à la main.
- Options écartées : anneau en ombre portée (`box-shadow`, rognée de la même façon par un conteneur qui défile, et invisible en mode contraste élevé) ; anneau toujours tracé à l'intérieur (il recouvre le bord et le texte des petits contrôles) ; retirer le défilement de la barre d'outils (D-217 : elle tient sur une ligne) ; règle CSS globale sur tous les éléments focalisables (Socle ne pose pas de style global, D-010) ; anneau aussi sur le bouton calendrier de `DatePicker` (deux anneaux).
- Validation : par délégation de l'utilisateur, 2026-11-27 — docs/validation/components/Focus-v1.html. Stories `Fondations/Anneau de focus` : `DansUneBarreDOutils`, `BarreQuiDefile`, `TousLesControles`, `CellulesDeTableau`, `DiscretALaSouris`.
- Note : l'anneau est remplacé par D-549 et D-550, et pour le terminal par D-617 ; le reste tient.

## D-426 — Relecture en fond : `isRefreshing` sur Page, DetailPage, PageSection et Card ; valeur en attente de Card
- Date : 2026-11-27
- Portée : Page, PageSection, DetailPage, Card (`metric`) ; étend D-084
- Décision : nouvelle option facultative `isRefreshing` (défaut `false`, ignorée hors de l'état `ready`). Ce qui est affiché reste ; une barre de 2 px `--accent` défile (fixe et à demi opaque si l'utilisateur réduit les animations, comme D-084), nommée « Mise à jour… » (`messages.refreshing`), et la zone porte `aria-busy`. Place de la barre : `Page` et `DetailPage`, en haut du contenu (sous la barre d'outils, ou sous l'en-tête), collée en haut même quand le contenu défile ; `PageSection`, sous l'en-tête, dans l'écart qui le sépare du contenu, ou sur le bord haut du cadre, dans son rayon, avec `framed` ; `Card variant="metric"`, sur le bord haut, dans son rayon. La barre ne prend aucune hauteur et ne capte pas la souris : rien ne bouge. `Card variant="metric"` gagne aussi `isLoading` : un squelette de 45 % de large à la hauteur du chiffre remplace la valeur, l'évolution et la courbe ; le libellé et la cible restent ; la carte garde sa taille et porte `aria-busy`. La barre de D-084 devient interne et commune (`ReloadBar`, placements `sticky`, `flush`, `overlay`) ; celle de `Table`, `List` et `Drawer` ne change pas.
- Raison : les pages d'Alfred relisent leurs données en fond (états persistants, relecture périodique) ; sans option, elles devaient choisir entre `state="loading"` (tout disparaît derrière des squelettes) et rien (l'utilisateur ne sait pas que la valeur va changer). Les apps écrivaient « … » à la place d'un chiffre pas encore lu.
- Options écartées : la barre en tête de la zone qui défile avec sa hauteur (2 px de décalage à chaque relecture) ; un `Spinner` dans le titre (un mouvement de plus, sans place réservée) ; un fondu du contenu périmé (baisse le contraste ; pas d'animation des résultats, D-165) ; un délai de 200 ms avant la barre (D-084 n'en a pas, l'attente reste homogène) ; `isRefreshing` sur `Card` simple (pas de besoin : une carte simple n'a pas de valeur lue).
- Validation : par délégation de l'utilisateur, 2026-11-27 — docs/validation/components/Relecture-Graphique-Suivi-v1.html (Q1 A). Stories `Gabarits/Page` `Relecture`, `Gabarits/DetailPage` `Relecture`, `Composants/Card` `ValeurEnAttente`, `Relecture`.

## D-427 — UI d'abord : seul le bloc qui attend montre son attente
- Date : 2026-11-27
- Portée : Page, DetailPage (règle d'usage), recettes (Tableau de bord, Tableau de suivi), layout-rules
- Décision : au premier chargement, la structure s'affiche tout de suite (barre d'outils, titres des blocs, libellés des cartes, en-tête) ; chaque bloc et chaque carte montrent leur propre attente, à leur place (`PageSection state="loading"`, `Card` `isLoading`). `Page state="loading"` et `DetailPage state="loading"` restent, sans changement de rendu, pour le seul cas où rien ne peut se dessiner avant la lecture (l'élément ouvert lui-même est inconnu). La recette « Tableau de bord » ne propose plus `Page state="loading"` au premier chargement ; `Page state="error"` y est réservé à une page qui ne peut rien montrer. Les autres recettes étaient déjà conformes : leurs listes (`ListPage`, `Drawer`) attendent dans leur zone. Nouvelle section « Attente et relecture » dans layout-rules.
- Raison : la recette contredisait la règle d'Alfred « UI d'abord » : l'agent qui partait de la recette rendait une page entière en squelettes tant qu'une lecture n'était pas finie.
- Options écartées : retirer l'état `loading` de `Page` (version majeure, et le cas « rien à dessiner » existe) ; un avertissement au rendu quand `Page` est en `loading` (règle d'usage, pas de rendu : elle va dans la spec et les recettes).
- Validation : par délégation de l'utilisateur, 2026-11-27 — docs/validation/components/Relecture-Graphique-Suivi-v1.html (Q2 A). Story `Recettes/Tableau de bord` `Chargement`.

## D-428 — Graphique : composant maison `Chart` et `Sparkline`, sans dépendance
- Date : 2026-11-27
- Portée : nouveau composant `Chart` (avec `Sparkline`) ; Card (`metric` : `trend`, `trendLabel`) ; recette « Tableau de bord » (remplace « graphique de l'app » de D-407)
- Décision : Socle dessine lui-même trois formes de graphique en SVG : barres (`type="bar"`, 3 séries au plus), lignes (`type="line"`, 8 séries au plus) et petite courbe (`Sparkline`, une série). Pas de dépendance de graphique. `Card variant="metric"` reçoit la petite courbe par `trend` et `trendLabel`. Un autre type de graphique (secteurs, nuage de points, carte de chaleur, barres empilées ou horizontales) est hors design : il passe par `/design propose`.
- Raison : les trois formes demandées tiennent en un petit fichier sans calcul lourd ; un composant maison lit les tokens (`--chart-*`, `--line`, `--fg-3`, `--tip-*`, `--focus`) directement en CSS, suit le thème d'organisation (D-338) et le mode sombre sans passerelle, garde l'anneau de focus commun (D-425) et l'accessibilité décidée ici (D-430). Une librairie (Recharts, ECharts, Chart.js, Nivo, visx) ajoute de 40 à plus de 300 ko, une API de style à traduire en tokens à chaque mise à jour, une accessibilité partielle (clavier absent ou à recoder) et une dépendance de plus à suivre pour chaque app, alors que Socle n'en tirerait que trois formes. Le besoin d'Alfred : l'agent produisait rarement des graphiques, parce que la recette les laissait à une librairie de l'app.
- Options écartées : Recharts en dépendance (taille, styles en props, clavier incomplet) ; ECharts (canvas : texte non accessible, thème à part) ; visx ou d3 en sous-entrée facultative comme `markdown` (D-300) (on recoderait quand même axes, info-bulle et clavier) ; garder « le graphique de l'app » (chaque app recode, ou s'en passe).
- Validation : par délégation de l'utilisateur, 2026-11-27 — docs/validation/components/Relecture-Graphique-Suivi-v1.html (Q4 A).

## D-429 — Graphique : dessin
- Remplacée en partie par D-815 (8.0.0).
- Date : 2026-11-27
- Portée : Chart, Sparkline
- Décision : graduations horizontales en `--line` (zéro en `--line-strong`), environ quatre pas « ronds » (1, 2, 2,5, 5 × 10ⁿ) depuis zéro ; valeurs de l'axe à gauche et catégories en `--fs-xs` `--fg-3`, chiffres à chasse fixe ; catégories espacées d'une sur k quand elles se chevauchent, comptées depuis la dernière. Barres de 24 px au plus, bout arrondi de 4 px côté valeur, 2 px entre les barres d'un groupe ; lignes de 2 px, une valeur `null` coupe la ligne. Couleurs `--chart-1` à `--chart-8` dans l'ordre (D-338). Une série : pas de légende (le titre du bloc la nomme), étiquette directe semi-gras `--fg-2` sur la dernière valeur (ou la plus haute, ou aucune : `highlight`). Plusieurs séries : légende au-dessus, à gauche. Repère de la catégorie active : bande `--hover` derrière les barres, trait `--line-strong` et points cernés de `--surface` pour les lignes. Info-bulle aux tokens de `Tooltip`, au-dessus de la plus haute valeur de la catégorie. Hauteur `md` 232 px ou `sm` 160 px. `Sparkline` : 32 px de haut, trait de 1,5 px `--chart-1`, point sur la dernière valeur, sans axe ; dans `Card metric`, sous l'évolution, sur toutes les cartes d'une rangée ou sur aucune.
- Raison : c'est la règle de dessin que la recette « Tableau de bord » donnait déjà aux apps (D-407), désormais tenue par le socle.
- Options écartées : aire remplie sous la ligne (bruit, et contraste des lignes croisées) ; barres plus larges que 24 px (masse visuelle) ; légende sous le graphique (lue après le tracé) ; animation d'entrée (pas d'animation des résultats, D-165).
- Validation : par délégation de l'utilisateur, 2026-11-27 — docs/validation/components/Relecture-Graphique-Suivi-v1.html (Q5 A). Stories `Barres`, `Lignes`, `BarresGroupees`, `AxeDense`, `PetiteCourbe`.

## D-430 — Graphique : accessibilité et clavier
- Date : 2026-11-27
- Portée : Chart, Sparkline
- Décision : le tracé est un groupe (`role="group"`) nommé par `label` (un résumé : ce que montre le graphique et son mouvement) ; le SVG est caché aux lecteurs d'écran. Un vrai tableau, caché à l'écran, donne toutes les valeurs (légende « Données du graphique : … ») et décrit le groupe. Un seul arrêt de Tab, avec l'anneau commun (D-425) ; flèches : catégorie précédente ou suivante (la première part de la valeur mise en avant), Début, Fin, Échap ; l'info-bulle suit et la valeur est annoncée (`aria-live="polite"`). Sans données : « Aucune donnée », pas d'arrêt de Tab. `Sparkline` : `role="img"`, nommée.
- Raison : un graphique lisible seulement à la souris et à l'œil exclut le clavier et les lecteurs d'écran ; le tableau donne toutes les valeurs, le clavier permet de les parcourir sur le dessin.
- Options écartées : un arrêt de Tab par barre (douze arrêts pour un bloc) ; `role="img"` sur tout le graphique (le clavier n'aurait plus de cible) ; le tableau visible sous le graphique (doublon à l'écran).
- Validation : par délégation de l'utilisateur, 2026-11-27 — docs/validation/components/Relecture-Graphique-Suivi-v1.html (Q4 A). Stories `Clavier`, `Survol`, `SansDonnees`.

## D-431 — Recette « Tableau de suivi »
- Date : 2026-11-27
- Portée : recettes (TrackingBoard) ; cadre des recettes (entrée « Suivi » dans la sidebar) ; layout-rules
- Décision : `Page` sur toute la largeur ; barre d'outils : filtre d'état en `SegmentedControl` (Toutes, En échec (n), En cours (n)) à gauche, « Actualiser » à droite. Contenu : `PageGrid columns={3}`, un `PageSection framed` par élément suivi, dans l'ordre de l'app (jamais trié par état). En-tête du bloc : nom, « où · quand » en description, « Relancer » (ou « Arrêter », confirmé, pendant une exécution) et « Ouvrir le journal » en icônes, le reste dans « … ». Contenu du bloc : la dernière erreur en `--danger`, sinon la dernière durée et sa `Sparkline`. Pied du bloc : `Badge` d'état et date relative sur une ligne, `ProgressBar` dessous. Pied de page : total et fraîcheur. Onglet « Historique » : `ListPage`. États : UI d'abord (un seul bloc « Tâches » en `loading` tant que la liste n'est pas lue, puis un bloc par élément), relecture périodique silencieuse, « Actualiser » en `Page isRefreshing`, « Relancer » en `PageSection isRefreshing`, échec d'un bloc seul, filtre vide et liste vide en `empty`. Captures de référence en clair et en sombre ; les captures des autres recettes sont refaites (la sidebar du cadre gagne l'entrée « Suivi »).
- Raison : ni « Tableau de bord » (des chiffres) ni « Liste et fiche » (une collection) ne couvrent une grille d'éléments qu'on surveille ; Jenkins, Prefect et Portainer en ont besoin dans Alfred, et les pages faites sans recette posaient une carte seule dans un grand vide.
- Options écartées : `Card` par élément (ni description, ni actions d'en-tête, ni pied, D-423) ; `Table` d'éléments (l'état et l'avancement se comparent mal en lignes, les actions se cachent au survol) ; une rangée de chiffres clés au-dessus de la grille (les compteurs du filtre suffisent) ; tri par état (les blocs sautent pendant une relecture).
- Note : la règle de la barre d'avancement est remplacée par D-432.
- Validation : par délégation de l'utilisateur, 2026-11-27 — docs/validation/components/Relecture-Graphique-Suivi-v1.html (Q3 A). Stories `Recettes/Tableau de suivi`.

## D-432 — Tableau de suivi : la barre d'avancement seulement pendant une exécution
- Date : 2026-11-28
- Portée : recettes (TrackingBoard) ; layout-rules
- Décision : le pied d'un bloc a toujours, en dernière ligne, le `Badge` d'état et la date relative. La `ProgressBar` (« Exécution en cours », valeur affichée) n'apparaît que pendant une exécution, au-dessus de cette ligne. Après une exécution, réussie ou en échec, et pour une exécution planifiée : aucune barre. Remplace la règle de D-431 « pleine et sans valeur après ».
- Raison : test réel des règles d'Alfred (2026-11-27) : une barre pleine « Dernière exécution » sous chaque bloc fini ne dit rien et se confond avec un avancement ; l'état le dit déjà.
- Options écartées : barre pleine colorée selon l'état (doublon du `Badge`) ; barre vide grisée pour garder la hauteur (bruit) ; barre sous la ligne d'état (la ligne qui se compare d'un bloc à l'autre ne serait plus alignée).
- Validation : par délégation de l'utilisateur, 2026-11-28 — docs/validation/components/Test-Regles-Alfred-v1.html (Q1 A). Story `AvancementPendantLExecution`.

## D-433 — Drawer : un champ `tags` se rend en étiquettes
- Date : 2026-11-28
- Portée : Drawer (champs déclaratifs) ; FormattedValue (note)
- Décision : un champ déclaratif `type: "tags"` dont la valeur est une liste se rend en `TagGroup` de lecture (pastilles neutres, D-362), nommé par le libellé du champ (libellé masqué : la ligne l'affiche déjà). Doublons retirés. Dans une ligne à `details` (un bouton), le texte « a, b, c » reste. Dans `ListPage` et `FormattedValue`, `tags` reste un texte.
- Raison : test réel : la fiche d'un document montrait « client, juridique, 2027 » comme une phrase ; dans une fiche, les étiquettes ont la place et se lisent comme des mots-clés distincts.
- Options écartées : pastilles dans les colonnes de liste aussi (bruit sur chaque ligne, D-170) ; un nouveau composant d'étiquette statique (doublon de `TagGroup`).
- Validation : par délégation de l'utilisateur, 2026-11-28 — docs/validation/components/Test-Regles-Alfred-v1.html (Q2 A). Story `Declaratif`.

## D-434 — Erreur avec des résultats : l'âge des données
- Date : 2026-11-28
- Portée : ListPage, Table, List (bandeau d'erreur, D-085) ; layout-rules
- Décision : nouvelle option facultative `updatedAt` (`Date`, horodatage ou ISO) : la date de la dernière lecture réussie. En erreur avec des résultats, le bandeau ajoute « Dernière mise à jour il y a 12 minutes. » (date relative de `FormattedValue`), relue chaque minute. Sans `updatedAt`, rien ne change. Une app qui garde des données la passe toujours.
- Raison : test réel : « Résultats non mis à jour » ne dit pas si les lignes datent d'une minute ou d'un jour ; l'utilisateur ne sait pas s'il peut s'y fier.
- Options écartées : un pied de liste libre (la fraîcheur n'a de sens qu'en cas d'échec, sinon la liste est à jour) ; une heure absolue (« à 09:42 ») : l'âge se juge mieux.
- Validation : par délégation de l'utilisateur, 2026-11-28 — docs/validation/components/Test-Regles-Alfred-v1.html (Q3 A). Story `Gabarits/ListPage/Erreur`.

## D-435 — Courbe : une valeur et son unité, ou pas de courbe
- Date : 2026-11-28
- Portée : Chart (`Sparkline`) ; recettes (TrackingBoard) ; layout-rules
- Décision : `Sparkline` gagne deux options facultatives. `formatValue` écrit la dernière valeur et son unité à droite de la courbe (`--fg` moyen, chiffres de largeur égale). `fromZero` met l'échelle à zéro et trace un trait de base `--line-strong`. Règle : une courbe porte au moins sa valeur courante et son unité (le chiffre de la carte dans `Card metric`, sinon `formatValue`) ; une durée, une taille ou un compte partent de zéro ; sinon, pas de courbe. Dans le Tableau de suivi, une légende `--fg-3` (« Durée des 12 dernières exécutions ») la précède.
- Raison : test réel : des courbes sans valeur ni repère, mises à l'échelle du plus petit au plus grand, dessinaient un écart de 4,1 à 4,6 min comme de grands sauts ; elles décoraient sans informer.
- Options écartées : axes et graduations dans la petite courbe (c'est le rôle de `Chart`) ; valeurs min et max écrites (trop de texte pour 32 px) ; `fromZero` par défaut (changerait les cartes existantes : version majeure).
- Validation : par délégation de l'utilisateur, 2026-11-28 — docs/validation/components/Test-Regles-Alfred-v1.html (Q4 A). Stories `PetiteCourbeChiffree`, `CourbeChiffree`.

## D-436 — SegmentedControl en sombre : le segment choisi plus clair que le rail
- Date : 2026-11-28
- Portée : SegmentedControl ; tokens (`--segment-selected`)
- Décision : nouveau token `--segment-selected`, fond du segment choisi : `--surface` en clair (rendu inchangé), #474747 en sombre. Mesures en sombre : texte non choisi `--fg-2` sur `--field` 6,2:1, texte choisi `--fg` sur #474747 7,7:1 (AA) ; le segment choisi est plus clair que le rail.
- Raison : test réel : en sombre, le segment choisi prenait `--surface` (#181818), plus sombre que le rail (#2a2a2a) ; il se lisait comme un creux, et les libellés non choisis, plus clairs autour, semblaient mal contrastés. Le contraste du texte était déjà AA ; c'est le choix qui se lisait mal.
- Options écartées : éclaircir `--fg-2` (changerait tout le texte secondaire) ; couleur d'accent sur le segment choisi (exclu par la spec, D-001) ; `--selected` (#3d3d3d, trop proche du rail).
- Validation : par délégation de l'utilisateur, 2026-11-28 — docs/validation/components/Test-Regles-Alfred-v1.html (Q5 A). Story `Sombre`.

## D-437 — Arrêter : une icône d'arrêt pleine
- Date : 2026-11-28
- Portée : recettes (TrackingBoard) ; layout-rules
- Décision : « Arrêter » une exécution utilise une icône d'arrêt pleine (carré plein : lucide `<Square fill="currentColor" />`, ou `CircleStop`), avec le libellé en info-bulle (bouton-icône de l'`ActionBar`) et une confirmation. Jamais un carré vide.
- Raison : test réel : l'agent a pris lucide `Square`, un carré vide qui ressemble à une case à cocher à côté des autres icônes.
- Options écartées : un bouton à texte « Arrêter » (casse l'alignement des icônes d'en-tête de bloc, D-113) ; une icône ✕ (se lit « fermer »).
- Validation : par délégation de l'utilisateur, 2026-11-28 — docs/validation/components/Test-Regles-Alfred-v1.html (Q6 A). Story `AvancementPendantLExecution`.

## D-438 — Tableau de suivi court : les dernières exécutions sous la grille
- Date : 2026-11-28
- Portée : recettes (TrackingBoard) ; layout-rules (page composée courte)
- Décision : quand la grille tient en deux lignes au plus (6 éléments ou moins) et que le filtre est « Toutes », un `PageSection framed` « Dernières exécutions » prend toute la largeur sous la grille : `Table density="compact" selectionMode="none"` (Tâche, État, Début, Durée), 8 lignes au plus, action primaire « Voir l'historique » vers l'onglet « Historique ». Au-delà, ce bloc disparaît. Règle générale : une page composée courte ne laisse pas la moitié de l'écran vide ; un bloc utile pleine largeur dessous, jamais des blocs étirés.
- Raison : test réel : six blocs occupaient la moitié haute, la moitié basse restait vide (D-404 : les informations clés sur un écran, sans vide inutile). Les dernières exécutions sont ce qu'on regarde juste après les états.
- Options écartées : blocs étirés ou courbes plus hautes (on grossit sans informer) ; deux colonnes au lieu de trois (pile plus haute, mêmes informations) ; une rangée de chiffres clés (écartée par D-431).
- Validation : par délégation de l'utilisateur, 2026-11-28 — docs/validation/components/Test-Regles-Alfred-v1.html (Q7 A). Story `TableauCourt`.

## D-439 — Table : une case peut ouvrir son menu (matrice d'objets)
- Date : 2026-11-28
- Portée : Table
- Décision : option facultative `cellMenu(row, columnId)` : quand elle rend `{ label, title?, items }`, la case entière devient un bouton (`aria-haspopup="menu"`) qui ouvre ce `DropdownMenu` sous elle, aligné à gauche, avec son titre (D-327). La case n'a pas de fond propre au survol : seule la ligne se teinte (`--hover`) ; tant que le menu est ouvert, la case prend `--selected`. Entrée ou Espace ouvrent le menu ; les flèches gardent la navigation du tableau ; Échap ferme et rend le focus à la case. `undefined` laisse la case simple. La colonne principale n'a pas de menu de case. Le clic droit garde le menu de la ligne (D-066). Remplace D-277.
- Raison : demande de l'utilisateur ; une matrice où une case est un objet (conteneur × environnement, personne × jour, rôle × droit) se retrouve dans d'autres apps ; un lien souligné dans la case était la seule solution et chargeait la grille.
- Options écartées : trait et fond clair au survol (v1, trop marqué) ; fond seul au survol (A) ; trait seul (B) ; lien souligné sur la valeur (rendu actuel) ; ouverture à la flèche bas (vole la navigation du tableau).
- Validation : demande de l'utilisateur, 2026-11-28 — docs/validation/components/Table-v3.html (Q1 oui, Q2 C). Story `MenuDeCase`.

## D-440 — Table : une case en écart prend son ton
- Date : 2026-11-28
- Portée : Table
- Décision : option facultative `cellTone(row, columnId)` qui rend `"warning"`, `"danger"` ou `undefined`. Une case en écart prend un fond à 10 % et un trait à 60 % (`warning`) ou 55 % (`danger`) de son ton, coins de 6 px, comme l'Usine de OneApp ; la pastille et le mot de l'état restent dans la case (la couleur n'est jamais seule). Une case saine reste sans fond. Avec `cellMenu`, le ton reste quand le menu s'ouvre et le trait devient plein. Assouplit D-276 pour les cases seulement ; pas de fond par ligne.
- Raison : demande de l'utilisateur, d'après OneApp ; dans une matrice d'objets, un écart doit se voir d'un coup d'œil.
- Options écartées : couleur sur la pastille seule (rendu actuel) ; tons `success` et `info` (une grille saine doit rester calme).
- Validation : demande de l'utilisateur, 2026-11-28 — docs/validation/components/Table-v4.html (Q1 oui). Story `MenuDeCase`.

## D-441 — Liste d'outils dépliée : rien n'en dépasse
- Date : 2026-11-30
- Portée : AgentActivity (ActivityGroup)
- Décision : la liste dépliée d'un groupe d'outils, qui défile dans 280 px au plus, est un conteneur positionné (`relative`) : les textes cachés de ses lignes (« Terminé », « En cours », en `sr-only`) restent dedans et sont coupés avec elle.
- Raison : sans cela, ces textes se plaçaient par rapport au relevé de `ChatTranscript` ; avec 60 outils, le relevé gagnait 1 525 px vides en bas et la conversation descendait très bas.
- Options écartées : retirer les textes cachés (lecteurs d'écran privés de l'état de chaque outil) ; borner le relevé côté app (surcharge de style interdite).
- Validation : docs/validation/components/AgentActivity-v3.html

## D-442 — Message de l'utilisateur pas encore remis : son état reste visible
- Date : 2026-11-30
- Portée : ChatMessage, MessageActions, MessageQueue, ChatTranscript
- Décision : `ChatMessage` reçoit `delivery` (`sending`, `queued`, `failed`), facultatif, pour un message de l'utilisateur. Avec lui, la rangée d'actions et `meta` restent affichées sans survol, et une icône dit l'état avant `meta` : une roue (`Spinner` `sm`) pendant l'envoi ; une horloge et une bulle sans fond à contour en pointillés `--line-strong` pour un message en file ; une alerte et `meta` en `--danger` pour un message non envoyé. Un message en file se montre aussi dans le relevé, à la fin, dans l'ordre de la file, avec « Modifier », « Envoyer maintenant » et « Retirer » (`onSendNow`, `onRemove`, nouveaux dans `MessageActions`). `MessageQueue` reste dans le cadre de la saisie, pour réordonner.
- Raison : dans Alfred, avec OpenCode, ouvrir une session prend plusieurs secondes ; la rangée cachée au repos taisait l'envoi, et un message en file ne se voyait qu'au-dessus de la saisie. L'utilisateur ne savait pas si son message était parti ni quand il partirait.
- Options écartées : (A) garder l'état dans la seule rangée au survol (invisible au repos, c'était le défaut) ; (B) déplacer toute la file dans le relevé et retirer `MessageQueue` (perd le réordonnancement validé en D-373) ; (C) un bandeau d'envoi au-dessus de la saisie (contraire à D-253).
- Validation : docs/validation/components/ChatMessage-v2.html
- Mise à jour : la roue de `sending` est retirée (D-457).

## D-443 — File en pile repliée, au-dessus de la saisie ; le pointillé dit « envoyé, pas encore pris »
- Date : 2026-12-01
- Portée : MessageQueue, ChatComposer, ChatMessage, ChatTranscript (fait évoluer D-373 et D-442)
- Décision : `MessageQueue` reçoit `variant="stack"` (facultatif) : une pile repliée, décollée de 8 px au-dessus du cadre de `ChatComposer` (`queuePlacement="above"`, facultatif). Repliée : la prochaine carte (32 px, horloge, aperçu, « +N ») et jusqu'à deux tranches derrière. Au survol ou au focus clavier, elle se déplie par-dessus le relevé en cartes (`--surface-raised`, `--shadow-sm`) ; elle se replie 150 ms après la sortie du pointeur, jamais pendant un glisser, une modification ou tant que le focus est dedans. La carte entière se glisse (pas de poignée) ; clic sur le texte ou Entrée : modification sur place (`onChangeText`, facultatif ; Entrée garde, Échap annule) ; au survol de la carte, une flèche ↑ de 14 px (« Envoyer maintenant ») et × (« Retirer »), boutons de 22 px sans fond ni pastille. Clavier : Alt + flèches haut et bas déplacent la carte, annoncé (D-373). `ChatMessage` `delivery="sending"` (envoyé ou reçu, pas encore pris par l'agent) prend la bulle en pointillés `--line-strong`, sans fond, texte en `--fg`, en plus de la roue. Un message en file ne se montre plus dans le relevé : il y entre quand il part, en pointillés ; `delivery="queued"` reste pour la compatibilité, déconseillé.
- Raison : dans Alfred, Entrée envoie toujours ; avec certains agents, le message attend la fin de l'étape pour être lu, et il ressemblait à un message lu. À l'inverse, le message en file avait le pointillé. La file dans le cadre alourdissait la saisie : poignée, trois boutons et une pastille pleine par ligne. Le pointillé ne veut plus dire qu'une chose : « parti, pas encore lu ».
- Chemin le moins cassant : la variante `list`, son placement dans le cadre et `onEdit` restent le défaut ; une app passe à la pile avec deux options facultatives (`variant`, `queuePlacement`) et `onChangeText`. Seul le rendu de `delivery="sending"` change (pointillés), un état d'attente sans API nouvelle : version mineure.
- Options écartées : Q1 B (pointillés avec le fond : le passage à « lu » se voit moins) ; Q1 C (pointillés qui défilent : du mouvement en continu) ; Q2 A (pile toujours dépliée : plus de place) ; Q2 B (bloc numéroté : moins « objet » à attraper) ; Q2 D (file au bout du relevé : sort de l'écran quand on remonte) ; Q2 C au clic (le survol suffit et garde la pile repliée au repos) ; Q3 B (message en file aussi dans le relevé, sans contour : en double à l'écran).
- Validation : docs/validation/components/MessageQueue-v2.html (Q1 A, Q2 C au survol, Q3 A), le 2026-12-01.
- Mise à jour : `sending` garde les pointillés, sans la roue (D-457).
- Note : la roue est remplacée par D-457, l'aspect de la pile par D-650 ; le reste tient.

## D-444 — Délégation à un autre agent : une ligne d'activité repliée
- Date : 2026-12-01
- Portée : AgentActivity (`kind="delegate"`)
- Décision : `AgentActivity` reçoit `kind="delegate"` (robot) et deux options facultatives : `facts` (`{ label, value }[]`, « Mission », « Cible », « Modèle », valeur riche) et `onOpenAgent` (« Ouvrir l'agent »). La ligne dit « Confié à **nom** » : le nom en graisse 600 et `--fg`, pas en chasse fixe. Repliée par défaut ; dépliée : la sortie éventuelle en texte, les faits en deux colonnes, puis « Ouvrir l'agent » (`Button` `sm`). Pas de roue pendant le travail de l'agent (D-391) ; « Échec » et « Arrêté » comme un outil.
- Raison : une app qui orchestre plusieurs agents (oneapp) montre où le travail a été confié ; c'est une activité de l'agent comme une autre, sur la même ligne de 28 px.
- Options écartées : un composant à part (doublerait la ligne d'outil) ; le nom en chasse fixe (c'est un nom, pas un chemin) ; une roue pendant le travail (contraire à D-391) ; robot en `--accent` comme dans oneapp (contraire à D-001).
- Validation : par délégation de l'utilisateur, 2026-12-01 — docs/validation/components/AgentOrchestration-v1.html (Q1 A, Q2 A). Story `Delegation`.

## D-445 — Message entre agents : `AgentMessage`
- Date : 2026-12-01
- Portée : AgentMessage (nouveau)
- Décision : nouveau composant `AgentMessage`, ligne d'activité « **émetteur** → destinataire · nature · heure », repliée. Natures : `info`, `question`, `answer`, `decision` (« Décision attendue », seule en `--warning`). Dépliée : le texte (riche), l'état de remise (`delivery`) et l'accusé (`receipt`, après une coche), textes écrits par l'app. Une question ou une décision qui attend une réponse (`awaitingReply` + `onReply`) est dépliée à l'arrivée avec un champ « Répondre » : une ligne qui grandit ; Entrée envoie, Maj+Entrée va à la ligne, Échap replie le message et rend le focus à la ligne. `emphasis` choisit le nom en gras (l'autre agent). L'heure arrive déjà écrite (`time`, `dateTime`).
- Raison : quand des agents se parlent, l'utilisateur doit voir qui parle à qui et repérer d'un coup d'œil ce qui attend sa décision, sans lire chaque message.
- Options écartées : champ d'une ligne fixe comme dans oneapp (Q4 B : une réponse peut avoir deux phrases ; le champ qui grandit est celui de `ChoicePrompt`) ; chaque nature en couleur (seule la décision demande d'agir) ; heure formatée par Socle (l'app connaît déjà son format) ; « Répondre » toujours visible (charge les messages déjà traités).
- Validation : par délégation de l'utilisateur, 2026-12-01 — docs/validation/components/AgentOrchestration-v1.html (Q4 A). Stories `Natures`, `Deplie`, `DecisionAttendue`, `NomEnAvant`.

## D-446 — Échange direct entre deux agents : `ActivityGroup exchange`
- Date : 2026-12-01
- Portée : ActivityGroup
- Décision : `ActivityGroup` reçoit `exchange` (`{ agents: [A, B], count?, onStop? }`, facultatif) et `children` ; `items` devient facultatif (défaut `[]`). En-tête : robot, « Échange **A** ⇄ **B** · N messages » (N : `count`, sinon le nombre d'enfants), chevron ; « ⇄ » est lu « et ». Déplié par défaut ; les `AgentMessage` des enfants viennent dessous, sans cadre, en retrait de 23 px, dans une liste nommée par l'en-tête. `onStop` ajoute au bout de l'en-tête « Arrêter l'échange entre A et B » : `IconButton`, carré plein (D-437), hors du bouton qui replie.
- Raison : un échange direct entre deux agents est une suite de messages qui se lit d'un bloc et peut s'arrêter d'un geste ; c'est un groupe, comme une suite d'outils.
- Options écartées : bouton à texte « Arrêter » (D-437 : une icône d'arrêt pleine, alignée sur les autres arrêts) ; groupe replié par défaut (l'échange en cours se suit) ; un cadre autour des messages (double le cadre de chaque message déplié).
- Validation : par délégation de l'utilisateur, 2026-12-01 — docs/validation/components/AgentOrchestration-v1.html (Q3 A). Story `Echange`.

## D-447 — Compte rendu d'un agent : `AgentReport` et `AgentReportBatch`
- Date : 2026-12-01
- Portée : AgentReport, AgentReportBatch (nouveaux) ; icônes internes `GitCommit`, `GitPullRequest`
- Décision : nouveau composant `AgentReport`. Repliée : « Retour de **nom** · statut · durée · outils » ; statut en mot et en ton : Réussi `--success`, Partiel `--warning`, Échec `--danger`, Arrêté `--fg-3`. Dépliée, dans cet ordre : bilan (`summary`, riche), questions restées ouvertes, commits (sha court en chasse fixe) et pull requests (lien si `onPress`), pièces (`artifacts`), modifications (`changes` : `DiffStat` ou `DiffView` de l'app), puis « Ouvrir l'agent » et « Reprendre », suivi de sa note (`resumeNote`), qui entre dans le nom du bouton. `AgentReportBatch` : les comptes rendus remis ensemble, une ligne par agent, liste sans cadre ni titre visible.
- Raison : l'agent qui a confié le travail reçoit des comptes rendus ; l'utilisateur doit voir d'un coup d'œil qui a réussi, puis lire le détail et reprendre la main si besoin.
- Options écartées : un badge de statut répété dans le panneau (oneapp : le statut est déjà sur la ligne) ; un cadre autour du lot (oneapp l'a retiré : il éloigne les lignes du fil) ; la note de reprise en `aria-describedby` (demanderait une option de plus à `Button`).
- Validation : par délégation de l'utilisateur, 2026-12-01 — docs/validation/components/AgentOrchestration-v1.html. Stories `Statuts`, `Deplie`, `LigneSeule`.

## D-448 — ChoicePrompt : un détail repliable au contenu riche
- Date : 2026-12-01
- Portée : ChoicePrompt
- Décision : option facultative `details` (`{ label, content: ReactNode, defaultExpanded? }`). Sous la question (et sous `detail`), un bouton `--fs-sm` en `--fg-2` avec chevron (« Mission proposée »), replié par défaut ; déplié, un bloc `--surface-side`, rayon `--radius-md`, texte `--fs-md`, contenu riche (Markdown de l'app), 40 % de la hauteur au plus, qui défile, `region` nommée par le libellé. Les touches 1 à 9 répondent toujours. `detail` reste pour une commande courte en chasse fixe. Usage : l'agent propose de lancer un autre agent (« Lancer l'agent », « Ignorer »).
- Raison : une mission proposée a des paragraphes et des listes ; en chasse fixe et toujours dépliée, elle prenait la place des options.
- Options écartées : rendre `detail` riche (changerait l'existant) ; détail déplié par défaut (Q5 B : pousse les options vers le bas du pied, borné à 40 %) ; une `Modal` pour lire la mission (sort du fil).
- Validation : par délégation de l'utilisateur, 2026-12-01 — docs/validation/components/AgentOrchestration-v1.html (Q5 A). Story `DetailRepliable`.

## D-449 — Panneau d'une ligne d'agent : un cadre, pas de fond
- Date : 2026-12-01
- Portée : AgentActivity (`delegate`), AgentMessage, AgentReport
- Décision : le panneau déplié d'une ligne d'agent est un cadre `--line` sans fond, rayon `--radius-md`, marges 10 × 12 px, aligné sur le texte de la ligne (23 px). La sortie d'un outil garde son fond `--surface-side` (texte en lecture seule).
- Raison : vu en vérifiant le rendu : sur `--surface-side` (#f3f3f3), un bouton secondaire (`--field`, #f2f2f2) et le champ « Répondre » perdaient leur fond ; « Ouvrir l'agent » se lisait comme du texte.
- Options écartées : fond `--surface-side` comme oneapp (Q3 B : boutons invisibles) ; boutons `subtle` dans le panneau (même défaut).
- Validation : par délégation de l'utilisateur, 2026-12-01 — docs/validation/components/AgentOrchestration-v1.html (Q3 A). Story `Orchestration`.

## D-450 — Choix du modèle dans la zone de chat : deux pastilles, deux menus (remplacée par D-557)
- Date : 2026-12-01
- Portée : ChatOptions, DropdownMenu (exemple d'assemblage ; le choix du modèle reste construit par l'app). Remplace D-380.
- Décision : deux `ChatOptionButton` dans `ChatOptions`, chacun déclencheur d'un `DropdownMenu` à choix coché, ouvert au-dessus (`top end`), comme l'autonomie (D-371).
  - Pastille du modèle : le nom du modèle (le nom du fournisseur ou du harnais pour son modèle par défaut). Menu : une `DropdownMenu.Section` `selectionMode="single"` par fournisseur, titrée par lui (« Par défaut », puis un élément par modèle affiché) ; le fournisseur se déduit du modèle, sans boutons radio. En pied, après un séparateur, hors section de choix : « Choisir les modèles affichés… ».
  - Fournisseur fixé (conversation commencée) : sa section seule, puis une section « Autres fournisseurs » (dans Alfred « Autres harnais ») avec un élément inactif par fournisseur, raison en `disabledReason` (« Nouvelle conversation pour changer de harnais. »). Les modèles des autres fournisseurs ne s'affichent pas.
  - Pastille d'effort : la valeur seule (« Élevé ») ; au défaut, « Effort par défaut ». Menu : section « Effort », « Par défaut » puis les seuls niveaux du modèle, du plus léger au plus poussé. Absente quand le modèle n'a qu'un niveau (ou son modèle par défaut).
  - Changer de modèle garde l'effort s'il existe pour le nouveau modèle, sinon revient à « Par défaut ». Pas de chevron sur les pastilles (D-371 inchangée). Liste des modèles en erreur : le modèle choisi reste coché, un élément inactif dit l'erreur.
  - Dans une page de réglages, le même choix passe par une ligne de `SettingsPage` à deux `Select` (type `selects`), pas par ces pastilles.
  - Correction (2026-12-01, D-452) : la ligne `selects` de `SettingsPage` montre des pastilles à cadre (bord `--line-strong`, sans chevron), chacune ouvre un `DropdownMenu` à choix coché, et non deux `Select`. La forme de Q5 C est retenue pour `SettingsPage`, mais décrite par des données (pas de contrôle libre, D-200 tient). Raison : la maquette validée d'Alfred montre ces pastilles, et un `Select` ne peut montrer ni la raison d'un choix inactif (`disabledReason`) ni l'action de pied « Choisir les modèles affichés… ».
- Raison : le volet de D-380 était lourd (trois champs, deux clics de plus pour changer de modèle) et contredisait la spec de `Slider` (« pas pour un choix parmi quelques options »). Chaque valeur se change en deux clics, avec des composants existants : aucun changement de composant.
- Options écartées : une pastille avec un sous-menu d'effort par modèle (Q1 B : élément à la fois coché et ouvrant un sous-menu) ; une pastille et un menu à deux parties (Q1 C : menu de 20 lignes) ; chevron sur les pastilles à menu (Q2 B) ; chaque modèle des autres fournisseurs inactif avec sa raison (Q3 A : raison répétée) ; autres fournisseurs cachés (Q3 C) ; « Effort élevé » toujours préfixé (Q4 B) ; « Par défaut » seul (Q4 C) ; les pastilles du chat dans une ligne de réglages (Q5 C, casse D-200).
- Validation : par délégation de l'utilisateur, 2026-12-01 — docs/validation/components/ChatModelChoice-v1.html (Q1 A, Q2 A, Q3 B, Q4 A, Q5 B). Story `Simulations › Choix du modèle`.

## D-451 — SettingsPage : ligne à choix visibles (`choice`)
- Date : 2026-12-01
- Portée : SettingsPage
- Décision : nouveau type de ligne facultatif `choice` : `value`, `options` (`id`, `label`, `description?`, `isDisabled?`, 2 à 5), `onChange`. Rendu : libellé et description de la ligne, puis un `RadioButtonGroup` à libellé masqué, toujours vertical, sous le texte, pleine largeur, 10 px plus bas (8 px en desktop) ; aucun contrôle à droite. Chaque choix s'applique tout de suite, flèches comprises, avec le retour arrière de D-204. Hors de 2 à 5 choix : avertissement en console, prendre `select`.
- Raison : dans un `Select`, on ne voit ni les autres choix ni leurs explications (autonomie d'un agent : 3 choix à libellés longs, chacun avec une phrase). `RadioButtonGroup` existe déjà : rien de nouveau à dessiner.
- Options écartées : cartes de choix (Q1 B : un composant de plus, phrases serrées) ; `Select` à descriptions (Q1 C : les autres choix restent cachés).
- Validation : par délégation de l'utilisateur, 2026-12-01 — docs/validation/components/SettingsPage-v2.html (Q1 A). Story `ChoixVisibles`.

## D-452 — SettingsPage : ligne à pastilles (`selects`)
- Date : 2026-12-01
- Portée : SettingsPage (avec D-450)
- Décision : nouveau type de ligne facultatif `selects` : 1 ou 2 parties (`SettingSelectPart` : `id`, `label`, `value`, `options` ou sections titrées, `onChange`, `placeholder?`, `footerAction?`). Chaque partie est une pastille à cadre, à droite de la ligne, 4 px d'écart : texte de `ChatOptionButton` (`--fs-sm`, hauteur `--btn-h-sm`, rayon `--radius-md`), bord `--line-strong`, fond `--surface`, sans chevron ; le texte est la valeur seule. La pastille ouvre un `DropdownMenu` à choix coché (`bottom end`) : une section par groupe d'options, options inactives avec `disabledReason` (D-340), action de pied après un trait. Nom accessible « <valeur> : <label> ». Une partie sans option disparaît. Sous 640 px, les pastilles passent sous le texte.
- Raison : le choix du modèle et de l'effort a la même forme dans la conversation (D-450) et dans les réglages, en trois lignes au lieu de 12 à 15 listes. La ligne reste décrite par des données (D-200). Le cadre dit qu'on règle une valeur, ce qu'un texte nu ne disait pas (Q5 C de ChatModelChoice-v1). Un `Select` ne peut montrer ni la raison d'un choix inactif ni l'action de pied.
- Options écartées : deux `Select` côte à côte (Q5 B de ChatModelChoice-v1, texte de D-450) ; un contrôle libre dans une ligne (`control: ReactNode`, casse D-200) ; deux lignes `select`.
- Validation : par délégation de l'utilisateur, 2026-12-01 — maquette d'Alfred docs/validation/refonte-reglages-v1.html (pastilles à cadre dans la rubrique Agent), docs/validation/components/SettingsPage-v2.html et ChatModelChoice-v1.html. Story `ListesEnPastilles`.

## D-453 — SettingsPage : une section en chargement
- Date : 2026-12-01
- Portée : SettingsPage
- Décision : `SettingsSection.isLoading` (facultatif) : le titre, la description et les actions de la section restent ; trois lignes de squelettes prennent la place des lignes et du contenu, après 200 ms (D-165), dans un groupe `aria-busy`. Les autres sections restent utilisables. `SettingsCategory.isLoading` (D-209) reste pour une rubrique dont rien n'est connu.
- Raison : D-426 (UI d'abord) : seul ce qui attend montre son attente. Une vérification lente (des services branchés) ne bloque plus toute la rubrique.
- Options écartées : la rubrique entière seulement (Q3 B) ; une étiquette « Vérification… » sur chaque ligne.
- Validation : par délégation de l'utilisateur, 2026-12-01 — docs/validation/components/SettingsPage-v2.html (Q3 A). Story `SectionEnChargement`.

## D-454 — Quel contrôle pour quelle valeur
- Date : 2026-12-01
- Portée : layout-rules.md, SettingsPage, Slider, Badge
- Décision : une section « Quel contrôle pour quelle valeur » dans `layout-rules.md`, près de D-137 : un tableau (oui / non, 2 à 5 choix, options courtes de vue, plus de 5 choix, niveaux nommés, valeur continue, valeur exacte), puis deux règles : un contrôle par idée, une valeur composée = un seul contrôle, le même partout ; une ligne montre un seul état, le plus grave, la version va dans `code`. Dans `SettingsPage` › Contenu : libellé de ligne de 4 mots au plus, description d'une phrase. `Slider` : une échelle de niveaux nommés n'est jamais un curseur ; `formatValue` en mots décrit une valeur continue.
- Raison : l'audit des Réglages d'Alfred trouvait jusqu'à 15 listes à la suite et un curseur pour des niveaux nommés. Les seuils reprennent ceux des specs (`RadioButtonGroup` et `Select` : 5) ; ce que D-426 et D-206 disaient déjà n'est pas répété.
- Options écartées : les 6 règles du brouillon telles quelles (Q2 A : 3 doublons, seuil de 4 contraire aux specs) ; tout dans les specs, sans vue d'ensemble (Q2 C) ; « une section garde sa place » (doublon de D-426).
- Validation : par délégation de l'utilisateur, 2026-12-01 — docs/validation/components/SettingsPage-v2.html (Q2 B).

## D-455 — ListPage : un pied qui résume la collection
- Date : 2026-12-02
- Portée : ListPage
- Décision : deux options facultatives du pied. `itemName: { one, other }` nomme ce que compte le compteur (« 6 modules » au lieu de « 6 éléments ») ; le pluriel suit la langue de `messages` (`Intl.PluralRules`). `summary: (string | false | null | undefined)[]` : des phrases de l'app, après le compteur ou la plage, jointes par « · » ; les phrases vides sont ignorées. Texte du pied (`--fs-sm`, `--fg-3`), sans couleur ; dans la même région `aria-live` que le compteur ; le pied passe à la ligne entre deux phrases, jamais au milieu. Le résumé dit l'état de toute la collection, 3 phrases au plus, jamais une phrase à zéro. Sans ces options, le pied ne change pas.
- Raison : une page de suivi doit dire en une ligne ce qui demande du travail (« 1 à configurer », « 1 partage en échec ») sans ouvrir de filtre. L'app connaît ses états et ses comptes, y compris en `remote` ; le gabarit ne garde que la mise en forme, donc rien de métier.
- Options écartées : des compteurs calculés par le gabarit (`summary: { label, count(row) }[]`, Q1 B : faux en `remote`, pluriels impossibles) ; un contenu libre (`footerContent: ReactNode`, Q1 C : casse D-172 et D-200) ; des pastilles de couleur par état (Q3 B : les états sont déjà dans les `Badge` des lignes, le pied reste discret).
- Validation : par délégation de l'utilisateur, 2026-12-02 — maquette d'Alfred docs/validation/refonte-reglages-v1.html (page Modules), docs/validation/components/ListPage-v2.html. Stories `ResumeDuPied`, `ResumeDuPiedPagine`.

## D-456 — SettingsPage : l'état des lignes `item` en colonne
- Date : 2026-12-02
- Portée : SettingsPage
- Décision : option facultative `SettingsSection.statusColumn`. Les lignes `item` de la section partagent trois colonnes (grille et `subgrid`) : texte, état, actions. L'étiquette d'état (`Badge`) va à droite, avant l'`ActionBar` zone `row` (D-114), alignée à gauche dans sa colonne d'une ligne à l'autre, comme la colonne État d'un tableau. Une seule étiquette (D-454) : la première de `tags` ; s'il y en a plus, avertissement en développement. Une ligne sans étiquette garde sa cellule vide ; les lignes d'un autre type gardent leur forme, sur toute la largeur. Sous 640 px, l'étiquette revient sous la description. Sans l'option, D-206 ne change pas.
- Raison : dans une liste de services ou de comptes, on compare les états d'une ligne à l'autre. Sous la description, ils tombent à des hauteurs et des retraits différents ; en colonne, l'œil les lit d'un trait. La maquette validée d'Alfred (Réglages › Agent, harnais) le montre ainsi. L'option est sur la section, car l'alignement concerne toutes ses lignes.
- Options écartées : une option par ligne (`item.statusPlacement`, Q1 B : une ligne seule ne peut pas s'aligner sur ses voisines) ; une largeur fixe pour l'état (Q1 C : les actions de largeurs différentes décalent quand même la colonne, et un libellé long serait coupé) ; état à droite collé aux actions, sans alignement (Q2 B).
- Validation : par délégation de l'utilisateur, 2026-12-02 — maquette d'Alfred docs/validation/refonte-reglages-v1.html (rubrique Agent), docs/validation/components/SettingsPage-v3.html. Stories `EtatEnColonne`, `EtatSousLaDescription`.

## D-457 — Un message qui part ne fait pas tourner de roue
- Date : 2026-12-02
- Portée : ChatMessage (remplace la roue de D-442 et D-443 pour `delivery="sending"`)
- Décision : `ChatMessage` `delivery="sending"` n'affiche plus de `Spinner` avant `meta`. La bulle garde son contour en pointillés `--line-strong`, sans fond (D-443) ; la rangée reste affichée ; `meta` dit l'envoi (« Envoi en cours · 14:05 ») ; l'`article` garde `aria-busy`. Dans la conversation, `WorkStatus` est le seul indicateur qui tourne. `queued` (horloge) et `failed` (alerte) ne changent pas.
- Raison : dans Alfred, quand l'utilisateur envoie un message, la conversation montre déjà `WorkStatus` (« Réflexion en cours »). La bulle qui part faisait tourner une seconde roue, juste au-dessus : deux roues pour un seul travail. La maquette n'en a qu'une. Le pointillé suffit à dire « parti, pas encore lu » (D-443).
- Vérifié dans les autres composants de chat : `AgentActivity` et `ActivityGroup` n'ont pas de roue (D-391) ; `WorkSummary`, `AgentMessage`, `AgentReport`, `MessageQueue`, `MessageActions` et `ChatTranscript` n'en ont pas. `ChatComposer` `isPending` fait tourner la flèche d'envoi pendant la préparation des pièces jointes, avant l'envoi : ce n'est pas le travail de l'agent, il reste. `AttachmentChip` `pending` aussi (pièce en préparation dans la saisie).
- Chemin le moins cassant : aucune API ne change ; seul le rendu de `sending` perd sa roue. Correctif (1.36.1).
- Options écartées : (A) garder la roue et retirer `WorkStatus` pendant l'envoi (l'app perd la phase et le temps écoulé, et l'agent travaille souvent déjà) ; (B) une icône fixe à la place de la roue, par exemple une flèche (un signe de plus sans information : la mention et le pointillé disent déjà l'envoi) ; (C) une option pour garder la roue (une variante sans usage, contraire à « une seule roue »).
- Validation : par délégation de l'utilisateur, 2026-12-02 — docs/validation/components/ChatMessage-v3.html. Stories `ChatMessage` › `EtatsDEnvoi`, `ChatTranscript` › `EnvoiSansRoue`.

## D-458 — La barre déplace la fenêtre sur toutes ses parties vides
- Date : 2026-12-02
- Portée : AppShell (correctif de D-020)
- Décision : en Tauri (hors web et hors plein écran macOS, D-370), le `header` de l'AppShell porte seul `data-tauri-drag-region="deep"`. Ses blocs enfants n'ont plus l'attribut. Tout clic dans la barre déplace la fenêtre, et un double-clic l'agrandit, sauf sur un élément cliquable (bouton, lien, onglet, champ), qui garde le clic. Le conteneur des boutons Windows porte `data-tauri-drag-region="false"` (D-422). Demande une version de Tauri qui connaît `deep` (2.11 et 2.12 la connaissent).
- Raison : l'attribut sans valeur ne compte que pour un clic direct sur l'élément qui le porte. Le bloc des actions, le titre et les onglets, sans attribut, couvraient presque toute la barre : ni le glisser ni le double-clic ne marchaient (vu dans Alfred). D-020 voulait que toute zone vide réagisse.
- Options écartées : poser l'attribut vide sur chaque enfant (il faudrait suivre chaque contenu, y compris les actions de l'app) ; gérer le glisser et le double-clic en JavaScript dans Socle (Socle n'appelle aucune API de fenêtre, D-422).
- Validation : par délégation de l'utilisateur, 2026-12-02 — correctif sans changement visuel ni d'API (1.36.2). Stories `MacFenetre`, `WindowsFenetre` : même règle que le script `drag.js` de Tauri 2.12.

## D-459 — Windows : la barre de Socle se comporte comme la barre native
- Date : 2026-12-02
- Portée : AppShell (complète D-020, D-422, D-458)
- Décision : sous Windows, la barre de l'AppShell remplace la barre native ; elle en garde le comportement. Glisser une partie vide déplace la fenêtre ; un double-clic sur une partie vide l'agrandit ou la restaure. Le script de Tauri le fait déjà avec `deep` sur le `header` (D-458) ; « Réduire », « Agrandir » et « Fermer » ne déplacent pas la fenêtre. Les actions de la page s'arrêtent 8 px avant « Réduire » : le bloc du titre prend `pr-[146px]` (138 px réservés et l'écart `pr-2` de la barre ailleurs), avec ou sans `windowControls`.
- Raison : vu dans Alfred, la cloche, « Agrandir le panneau » et le panneau de détail touchaient « Réduire » : `pr-[138px]` remplaçait `pr-2`, et il ne restait aucun écart.
- Options écartées : un écart pris sur les boutons de fenêtre (ils gardent 46 px chacun, comme Windows) ; un nouveau jeton pour 8 px (la barre utilise déjà `pr-2`).
- Validation : par délégation de l'utilisateur, 2026-12-02 (1.36.3). Stories `WindowsFenetre` (écart de 8 px, glisser et double-clic rejoués avec la règle de Tauri, boutons exclus) et `WindowsSansBoutons`.

## D-460 — SegmentedControl : la carte du choix glisse
- Date : 2026-12-03
- Portée : SegmentedControl (applique D-014, complète D-436)
- Décision : la carte du segment choisi glisse vers le nouveau choix en `--dur-fast` (120 ms), avec `SelectionIndicator` de React Aria, derrière les libellés. Le choix reste immédiat. Pas d'animation au premier affichage ni en mouvement réduit. La largeur du texte moyen n'est pas réservée. `Tabs` reste sans animation (D-026).
- Raison : le glissement relie l'ancien choix au nouveau, avec la même durée que l'interrupteur ; aucune dépendance de plus. Inspiré de Fluid Functionalism (anatomie seulement, aucun code repris).
- Options écartées : fondu de 120 ms d'un segment à l'autre (rendu d'avant) ; 180 ms ; largeur réservée (gain d'environ 1 px) ; glissement dans `Tabs` (règle validée, cas de la fermeture, du défilement et de la variante soulignée).
- Validation : docs/validation/components/SelectionIndicator-v1.html (Q1 B, Q2 A, Q3 A). Story `Glissement`.

## D-461 — ChatMessage : le fondu des actions suit les tokens de mouvement
- Date : 2026-12-03
- Portée : ChatMessage (applique D-014, complète D-375)
- Décision : la rangée d'actions apparaît et disparaît en `--dur-fast` (120 ms), courbe `--ease`. En mouvement réduit, elle est immédiate.
- Raison : le fondu durait 150 ms en dur et ignorait le mouvement réduit ; sa classe `ease-out` n'existe pas dans le thème Socle (vu lors d'un audit anti-slop).
- Options écartées : garder 150 ms et n'ajouter que `motion-reduce` (une durée hors des trois de D-014).
- Validation : accord de l'utilisateur dans la conversation, 2026-12-03 (1.36.5), correctif sans page. Story `ActionsAuFocus`.

## D-462 — Table sans sélection : les actions de ligne suivent la règle commune
- Date : 2026-12-03
- Portée : Table (applique D-066)
- Décision : avec `selectionMode="none"`, les actions de ligne sont visibles au survol et au focus clavier, comme ailleurs. Au repos, elles sont transparentes et ignorent la souris, au lieu d'être masquées : elles gardent leur place dans la navigation au clavier.
- Raison : React Aria ne signale le survol que sur une ligne sélectionnable ou cliquable, donc les actions ne paraissaient jamais à la souris. Un bouton masqué refusait le focus des flèches, et le focus du tableau se perdait (vu dans OneApp, « Restaurer » une sauvegarde).
- Options écartées : actions toujours visibles sans sélection (contraire à D-066) ; imposer une action de ligne pour obtenir le survol (change le clic).
- Validation : utilisateur, 2026-12-03 (1.36.6). Story `ActionsSansSelection`, page `Table-v5`.

## D-463 — SettingsPage : un raccourci clavier se change en appuyant sur les touches
- Date : 2026-12-03
- Portée : SettingsPage (ligne `shortcut` ; applique D-006, D-204)
- Décision : la ligne `shortcut` montre le raccourci dans une pastille à cadre. Un clic ouvre la saisie ; les touches pressées sont enregistrées tout de suite. Échap annule, Retour arrière retire, un bouton rétablit la valeur par défaut. Une combinaison sans Mod ni Ctrl (hors touche de fonction), ou déjà prise, est refusée avec sa raison. Socle exporte `shortcutFromEvent`, `matchesShortcut`, `isUsableShortcut` et `formatShortcut` : l'app lit et affiche les raccourcis comme Socle.
- Raison : on voit et on change au même endroit, sans modale ; la forme « Mod+… » (D-006) reste la seule.
- Options écartées : une modale de saisie (un clic de plus, et les Réglages sont déjà une modale) ; un champ texte (il faut connaître la syntaxe) ; une liste de combinaisons proposées (trop pauvre) ; des raccourcis à plusieurs frappes.
- Validation : docs/validation/components/SettingsPage-v4.html, par délégation de l'utilisateur (« Oui, lance-le »), 1.37.0. Story `RaccourciClavier`.

## D-464 — Couleur « teintée » : le fond prend un peu de l'accent
- Date : 2026-12-03
- Portée : global, tokens, SocleProvider (assouplit D-001 et D-012 sur demande de l'app)
- Décision : `SocleProvider` gagne `color` : `neutral` (défaut, rendu inchangé) ou `tinted`. En `tinted`, la sidebar, les survols, les sélections et les traits mêlent l'accent aux gris : 6 % en clair, 10 % en sombre pour la sidebar. En sombre, le contenu prend 2,5 %. `tinted` pose aussi D-466 à D-469. Un thème d'organisation garde la main sur ses tokens.
- Raison : monochrome, l'app paraît plate et l'accent choisi ne se voit presque pas ; la couleur continue de porter un sens (où, qui, quel état, quoi faire).
- Options écartées : gris pur (reste le défaut) ; teinte marquée (12 %).
- Validation : docs/validation/components/Couleur-v1.html (Q1 B), par l'utilisateur, 1.38.0.

## D-465 — Pas de feuille posée : le contenu reste à plat
- Date : 2026-12-03
- Portée : AppShell
- Décision : en `tinted`, le contenu reste au même plan que la barre et la sidebar, séparés par un trait. Aucune ombre ajoutée.
- Raison : choix de l'utilisateur ; les ombres restent réservées à ce qui flotte.
- Options écartées : feuille aux coins arrondis posée sur le fond (recommandée).
- Validation : docs/validation/components/Couleur-v1.html (Q2 A), par l'utilisateur, 1.38.0.

## D-466 — Une teinte par section
- Date : 2026-12-03
- Portée : Sidebar.Item, AppShell, Card, tokens
- Décision : huit teintes nommées `--hue-steel`, `blue`, `violet`, `pink`, `red`, `orange`, `green`, `teal`, en clair et en sombre (type `Hue`). Options facultatives : `Sidebar.Item` `hue` ; `AppShell` `pageIcon` et `pageHue` ; `Card` `icon` et `hue`. La barre d'onglets mobile reprend la teinte. La teinte ne colore que l'icône, seulement en `tinted`, et ne remplace jamais le libellé.
- Raison : on retrouve une section sans la lire ; les teintes ne se confondent ni avec les états ni avec les séries de graphique (D-338).
- Options écartées : icônes grises ; seule l'icône active en accent.
- Validation : docs/validation/components/Couleur-v1.html (Q3 C), par l'utilisateur, 1.38.0.
- Assouplie par D-676 (2026-12-17) : dans les Réglages, une tuile d'icône teintée est pleine de sa teinte.

## D-467 — Bouton principal en accent quand l'app est teintée
- Date : 2026-12-03
- Portée : Button, SplitButton, Slider, ProgressIndicator (complète D-102)
- Décision : en `tinted`, `--primary` vaut `--accent`. Au survol et à la pression, il se mêle à `--fg` (`--primary-mix`), pour que le contraste ne baisse pas. En `neutral`, D-102 ne change pas.
- Raison : l'action principale est unique par zone : la couleur y reste rare.
- Options écartées : bouton noir.
- Validation : docs/validation/components/Couleur-v1.html (Q4 B), par l'utilisateur, 1.38.0.

## D-468 — Statuts, avatars et ligne choisie teintés
- Date : 2026-12-03
- Portée : Badge, Avatar, List, Table, TreeView, TileGrid (assouplit D-160 et D-163 sur demande de l'app)
- Décision : en `tinted`, `Badge` prend un fond de son ton à 13 % et un rayon plein (`pending` : un contour) ; point et libellé restent (retiré par D-649 : le Badge n'a plus de fond). `Avatar` prend une teinte stable tirée du nom. La ligne choisie est en accent à 9 % (`--row-selected`). En `neutral`, rien ne change.
- Raison : un état et une personne se repèrent d'un coup d'œil dans un tableau ; le sens reste dans le libellé.
- Options écartées : points sans fond, avatars neutres.
- Validation : docs/validation/components/Couleur-v1.html (Q5 B), par l'utilisateur, 1.38.0.

## D-469 — Conversation en accent
- Date : 2026-12-03
- Portée : ChatMessage, ChatComposer, WorkStatus
- Décision : en `tinted`, la bulle de l'utilisateur est en accent à 12 % (`--bubble`), le bouton d'envoi est plein en accent quand l'envoi est possible, et la roue de `WorkStatus` est en accent.
- Raison : on distingue ses messages, et on voit que l'agent travaille.
- Options écartées : conversation grise.
- Validation : docs/validation/components/Couleur-v1.html (Q6 B), par l'utilisateur, 1.38.0.

## D-470 — L'accent peut suivre l'objet ouvert
- Date : 2026-12-03
- Portée : global, SocleProvider (précise « une seule couleur d'accent par app », D-029, D-337)
- Décision : une app peut changer son thème selon l'objet ouvert, quand cet objet a une couleur choisie par l'utilisateur. Un seul accent est visible à la fois. Il porte la sélection, le survol, l'action principale, les liens et le focus. Les fonds, la sidebar et les couleurs d'état ne changent pas. Hors de l'objet, l'app reprend son accent. Le thème accepte `primary-mix`, pour qu'un bouton principal coloré garde son contraste au survol (D-467).
- Raison : on sait dans quel objet on travaille sans lire son nom ; la couleur garde un sens.
- Options écartées : accent discret, sans les fonds de sélection (A) ; toute la fenêtre teintée, sidebar comprise (C) ; app teintée en permanence.
- Validation : maquette de OneApp (output/design/couleurs, Q1 non, Q2 B), par l'utilisateur, 1.39.0.

## D-471 — ActivityGroup replié : aucun outil visible, même en échec
- Date : 2026-12-03
- Portée : ActivityGroup (remplace, dans D-376, « un échec reste visible, même groupe replié »)
- Décision : groupe replié, seul le résumé se voit. Il reste en `--danger` et dit « n en échec ». L'outil en échec, « Échec » et sa sortie se voient une fois le groupe déplié. Sans résumé (nombre d'outils sous `groupAbove`), les lignes ne changent pas.
- Raison : demande de l'utilisateur dans Alfred ; la ligne en échec ne pouvait pas se masquer et encombrait la conversation.
- Options écartées : une option facultative (deux comportements pour un même geste) ; un résumé sans compte ni couleur (l'échec serait caché).
- Validation : demande de l'utilisateur, 2026-12-03 (« dès lors que je n'ouvre pas la liste des outils, je ne les vois pas ») — docs/validation/components/AgentActivity-v4.html

## D-472 — BackgroundTasks : étape, déroulé et tâches finies
- Date : 2026-12-03
- Portée : BackgroundTasks (assouplit, dans D-401, « pas de sortie ni de liste des tâches finies »)
- Décision : trois options facultatives. `step` : l'étape en cours, sous le libellé, en `--fs-sm` et `--fg-3`. `detail` : le déroulé rendu par l'app, créé au dépli de la ligne (chevron, `aria-expanded`). `history` : les tâches finies, la plus récente d'abord ; la ligne de résumé devient un bouton qui déplie leur liste, avec l'issue (« En échec » en `--danger`, « Arrêtée ») et la durée figée. Le bouton d'arrêt reste hors du bouton de dépli.
- Raison : un titre et une durée ne disent pas ce que fait un sous-agent ; l'utilisateur veut voir ce qui se passe.
- Options écartées : ouvrir le déroulé dans une modale (on perd la conversation de vue) ; une liste des finies toujours visible (elle pousse le reste du panneau).
- Validation : demande de l'utilisateur dans Alfred, choix délégués, 2026-12-03. docs/validation/components/BackgroundTasks-v2.html. Stories `Deroule`, `Historique`.

## D-473 — BackgroundTasks : ouvrir une tâche dans une modale
- Date : 2026-12-03
- Portée : BackgroundTasks (revient sur l'option écartée de D-472)
- Décision : `onOpen`, facultatif, sur une tâche en cours ou finie. La ligne (icône, libellé, étape) devient un bouton sans chevron, `aria-haspopup="dialog"` ; l'arrêt reste à part. `onOpen` passe avant `detail`. Le contenu de la modale est à l'app : `LogViewer` pour une commande, les outils et le compte rendu pour un agent.
- Raison : déplié dans le panneau, le déroulé est à l'étroit et pousse le reste ; l'utilisateur veut l'ouvrir pour voir ce qui se passe.
- Options écartées : retirer `detail` (version majeure) ; le garder comme seul choix.
- Validation : demande de l'utilisateur dans Alfred, 2026-12-03. docs/validation/components/BackgroundTasks-v3.html. Story `Ouverture`.

## D-474 — Table : lignes virtualisées au-delà de 100 lignes
- Date : 2026-12-04
- Validation : demande de l'utilisateur dans OneApp, « Envoie le tableau virtuel », 2026-12-04. docs/validation/components/Table-v6.html. Story `Volume`.
- Portée : Table (revient sur l'exclusion « pas de lignes virtualisées dans cette version »)
- Décision : au-delà de 100 lignes affichées (lignes de groupe comprises), seules les lignes visibles existent dans la page : `Virtualizer` et `TableLayout` de React Aria, hauteur de ligne lue sur `--row-h` (+ 12 px avec `rowDescription`). En dessous, le tableau reste un `<table>` natif, inchangé. Aucune option. Les cases virtuelles gardent l'apparence des cases natives : centrage vertical, fond d'en-tête porté par chaque colonne, ligne à pleine hauteur pour l'anneau de focus.
- Raison : dans OneApp sous WebView2, la matrice des Secrets (plus de 3 000 lignes) gelait la fenêtre plusieurs secondes à chaque ouverture ; l'ancienne table de OneApp était virtualisée.
- Options écartées : virtualiser toujours (risque visuel sur tous les petits tableaux) ; une option `virtualized` (l'app devrait savoir quand l'activer).

## D-475 — List : éléments virtualisés au-delà de 100 éléments
- Date : 2026-12-04
- Validation : avec D-474, 2026-12-04. Story `Volume` de List.
- Portée : List
- Décision : au-delà de 100 éléments, liste sans groupes : seuls les éléments visibles existent dans la page (`Virtualizer` et `ListLayout` de React Aria, hauteurs estimées puis mesurées). La liste garde au plus la hauteur de la fenêtre. Les listes groupées restent natives, en-têtes collés. Aucune option.
- Raison : même cause que D-474 ; « virtualiser tout ce qui peut l'être » (OneApp, 2026-12-04).
- Options écartées : virtualiser aussi les listes groupées (en-têtes non collés sous React Aria).

## D-476 — Bouton-icône : au survol, l'icône prend la couleur d'accent
- Date : 2026-12-04
- Validation : option C choisie par l'utilisateur, puis « Pousse sur main », 2026-12-04. docs/validation/components/IconButton-v2.html. Story `SurvolAccent`.
- Portée : IconButton (et donc la barre du haut d'AppShell, NotificationCenter, tout ce qui l'utilise) ; précise D-037 et D-034 sur la couleur de l'icône.
- Décision : au survol, fond `--hover` (inchangé) et icône en `--accent-text` au lieu de `--fg`. Même règle sur un bouton sélectionné survolé. Repos, pression, désactivé et inactif ne changent pas.
- Raison : dans OneApp, les boutons-icônes de socle-ui (gris au survol) voisinaient avec des boutons qui se coloraient ; l'utilisateur préfère l'icône colorée, avec le fond qui garde la zone visible. `--accent-text` reste lisible sur `--hover` dans tous les thèmes : OneApp clair 5,8:1, sombre 6,3:1, pire teinte produit 4,3:1 (seuil 3:1 pour une icône).
- Options écartées : icône en accent sans fond (la zone cliquable ne se voit plus) ; fond gris et icône foncée (D-037 tel quel).
- Choix de l'utilisateur : option C de l'aperçu (fond de survol et icône en accent), 2026-12-04.

## D-477 — Table : colonnes qui partagent la place restante
- Date : 2026-12-04
- Portée : Table (précise D-274)
- Décision : option `grow` sur une colonne, facultative. Les colonnes `grow` se partagent la place restante, leur `width` devient leur largeur minimale. Dès qu'une colonne grandit, la première colonne prend sa `width` (240 px par défaut) au lieu de la place restante. Sans `grow`, rien ne change.
- Raison : dans l'Usine de OneApp, la colonne du conteneur prenait presque toute la largeur et les environnements, à 160 px, restaient collés à droite ; l'utilisateur veut que chaque environnement prenne plus de place.
- Options écartées : répartir toujours la place entre toutes les colonnes (change tous les tableaux) ; une largeur en pourcentage (dépend de la fenêtre, se règle mal).
- Validation : demande de l'utilisateur dans OneApp (« chaque environnement doit prendre plus de place »), 2026-12-04. Story `ColonnesQuiGrandissent`.

## D-478 — TextInput et TextArea : focus et clavier pilotés par l'app
- Date : 2026-12-04
- Portée : TextInput, TextArea (précise D-132 : le focus sur le premier champ en erreur reste celui de `Field` quand la vérification est celle du composant)
- Décision : quatre options facultatives sur l'élément saisi. `id` : identifiant du champ, pour y renvoyer depuis ailleurs. `inputRef` : l'élément saisi, pour que l'app lui donne le focus quand c'est elle qui vérifie le formulaire (premier champ en erreur, retour après une action). `onKeyDown` : touche pressée dans le champ (Échap annule, Ctrl+Entrée envoie) ; sans `continuePropagation`, la touche ne remonte pas, l'effet par défaut (retour à la ligne) reste. `onFocus` : le champ prend le focus (sélectionner le texte). `TextArea` reçoit aussi `autoFocus`, comme `TextInput`. Sans ces options, rien ne change.
- Raison : dans OneApp, 33 fichiers gardaient des champs maison (shadcn) faute de pouvoir donner le focus au champ en erreur, poser un raccourci clavier propre au formulaire ou sélectionner le texte à l'entrée. Ces besoins valent pour toute app de bureau.
- Options écartées : exposer toutes les propriétés de l'élément natif (contourne la spec) ; un `ref` sur le composant (il désignerait le cadre, pas l'élément saisi).
- Validation : carte blanche de l'utilisateur pour finir la migration de OneApp en respectant socle-ui, 2026-12-04 (choix délégués). docs/validation/components/Champs-focus-clavier-v1.html. Stories `FocusEtClavier` de TextInput et TextArea.

## D-479 — Sidebar : contenu des lignes mémorisé
- Date : 2026-12-04
- Portée : Sidebar (Sidebar.Item), sans changement visible ni d'API
- Décision : le contenu d'une ligne (icône, libellé, info-bulles, compteur, actions) est un composant mémorisé. React Aria rend à nouveau toutes les lignes quand la sélection change ; une ligne dont les propriétés ne changent pas ne recrée plus son contenu. L'app garde des propriétés stables (lignes mémorisées) pour en profiter.
- Raison : dans OneApp sous WebView2, changer de produit laissait le menu figé plusieurs centaines de millisecondes en dev. Mesure (Chrome, CPU ÷4, 12 produits) avec les lignes mémorisées côté app : clic → produit sélectionné 392 → 280 ms.
- Options écartées : remplacer la sélection de React Aria par `aria-current` (change le contrat d'accessibilité de la spec).
- Validation : demande de l'utilisateur dans OneApp (« toutes les optimisations sur main »), 2026-12-04.

## D-480 — NumberField : focus, sortie et clavier pilotés par l'app
- Date : 2026-12-04
- Portée : NumberField (même principe que D-478 pour TextInput et TextArea)
- Décision : six options facultatives sur l'élément saisi. `id` et `inputRef` comme D-478 ; `autoFocus` existait déjà. `onFocus` : le champ prend le focus (sélectionner le texte). `onBlur` : le champ perd le focus, après la relecture de la saisie ; `onChange` a déjà reçu la valeur. `onKeyDown` : touche pressée, après les touches du champ (Entrée a déjà relu la saisie) ; sans `continuePropagation`, la touche ne remonte pas, comme TextInput. Ces fonctions sont appelées dans leur dernière version : l'app voit la valeur que `onChange` vient de lui donner. Sans ces options, rien ne change.
- Raison : dans OneApp, le rang et l'estimation d'une carte s'enregistrent seulement à Entrée ou à la sortie du champ ; `onChange` suit chaque pas des flèches, l'app garde donc un brouillon. Une saisie sur place sélectionne le texte à l'ouverture et Entrée l'enregistre.
- Options écartées : passer `onKeyDown` au NumberField de React Aria (il appelle la fonction de l'app avant de relire la saisie, avec l'événement brut, sans `continuePropagation`) ; un `onCommit(value)` propre au NumberField (une option de plus quand `onBlur` et `onKeyDown` suffisent et suivent TextInput).
- Validation : carte blanche de l'utilisateur pour finir la migration des champs de OneApp en respectant socle-ui, 2026-12-04 (choix délégués). docs/validation/components/Champs-pilotes-v1.html. Story `PiloteParLApp`.

## D-481 — TextArea : saisie de code (isCode)
- Date : 2026-12-04
- Portée : TextArea ; `fieldBox` (Field) reçoit le choix de la police
- Décision : option facultative `isCode`. Le texte prend la chasse fixe (`--font-mono`) ; la correction orthographique, l'autocorrection et la majuscule automatique sont coupées (`spellcheck="false"`, `autocorrect="off"`, `autocapitalize="off"`). Anatomie, hauteur ajustée, passage à la ligne et Tab inchangés. Pas de coloration, pas de numéros de ligne. Sans elle, rien ne change.
- Raison : dans OneApp, un formulaire saisit des scripts PowerShell ; le correcteur soulignait chaque commande et la majuscule automatique changeait le texte. `CodeField` est réservé aux codes à usage unique de 4 à 8 caractères (spec CodeField) : il ne convient pas.
- Options écartées : `MarkdownEditor` (texte mis en forme, pas un script) ; un composant d'éditeur de code (coloration, numéros : besoin absent).
- Validation : carte blanche de l'utilisateur, 2026-12-04 (choix délégués). docs/validation/components/Champs-pilotes-v1.html. Story `Code`.

## D-482 — ComboBox : texte du champ piloté par l'app
- Date : 2026-12-04
- Portée : ComboBox, choix simple (précise D-147 : le texte n'est plus rétabli quand l'app le pilote)
- Décision : options facultatives `inputValue` et `onInputChange` (choix simple), et `autoFocus` (les deux modes). Avec `inputValue`, le texte affiché est celui de l'app ; `onInputChange` reçoit chaque frappe et, à un choix, le libellé de l'élément. La valeur ne change toujours qu'à un choix (D-147). La sortie et Échap (liste fermée) ne rétablissent plus le texte : un texte sans choix reste, l'app le valide tel quel. `items` filtre et `loadItems` cherche sur le texte tapé, comme avant ; `allowsCustomValue` et `onCreate` sont inchangés. Sans ces options, rien ne change. Les noms suivent React Aria (`inputValue`, `onInputChange`), mais le champ n'est pas le ComboBox de React Aria (étiquettes, « Ajouter », lignes d'attente) : la règle est codée dans socle.
- Raison : dans OneApp, le champ « Personne » accepte une adresse e-mail tapée sans la choisir et lance la recherche Keycloak sur le texte ; le choix d'une ressource utilise le texte comme nom de création.
- Options écartées : vider la valeur à chaque frappe (change le contrat D-147 ; l'app le fait si son usage le demande) ; `inputValue` en choix multiple (le texte y sert à chercher l'étiquette suivante).
- Validation : carte blanche de l'utilisateur, 2026-12-04 (choix délégués). docs/validation/components/Champs-pilotes-v1.html. Story `TexteSaisi`.

## D-483 — DatePicker : date et heure (granularity)
- Date : 2026-12-04
- Portée : DatePicker (pas DateRangePicker) ; précise D-354
- Décision : option facultative `granularity`, `"day"` (défaut) ou `"minute"`. À la minute, les segments heure et minute suivent la date, au format horaire de la langue ; le calendrier choisit le jour et garde l'heure saisie (00:00 sans heure). Valeur, `minValue` et `maxValue` en ISO local « AAAA-MM-JJTHH:mm », comme `input type="datetime-local"`, sans fuseau ni secondes ; une date seule vaut 00:00. Largeur par défaut `md`. Les messages de borne écrivent l'heure. Sans l'option, rien ne change.
- Raison : dans OneApp, un champ Jira de type date et heure gardait un champ maison.
- Options écartées : un `TimeField` dans le volet du calendrier (deux endroits pour une valeur) ; une valeur avec fuseau (les champs de formulaire de l'app sont locaux, comme `datetime-local`).
- Validation : carte blanche de l'utilisateur, 2026-12-04 (choix délégués). docs/validation/components/Champs-pilotes-v1.html. Story `DateEtHeure`.

## D-485 — Button et IconButton : élément bouton donné à l'app (buttonRef)
- Date : 2026-12-04
- Portée : Button, IconButton ; Tooltip garde la référence posée par l'app sur son déclencheur
- Décision : option facultative `buttonRef` (`Ref<HTMLButtonElement>`), posée sur l'élément bouton, bascule comprise. L'app la lit dans `onPress` ou plus tard : rendre le focus au bouton quand se ferme le panneau qu'il a ouvert, ou s'en servir d'ancre d'un volet. Elle ne sert jamais à changer le rendu. Avec un raccourci, l'info-bulle pose aussi sa référence (`aria-keyshortcuts`) : les deux sont gardées. `Popover` n'a pas besoin de l'option : son `trigger` est déjà l'ancre et React Aria y rend le focus ; `buttonRef` sert aux panneaux qui ne sont pas des `Popover` (panneau de droite, volet ancré dans une fenêtre de l'app). Sans elle, rien ne change.
- Raison : dans OneApp, « Secrets de … » (carte de composant), « Nouveau ticket » et un volet de la fenêtre des secrets gardaient un bouton maison pour passer l'élément à l'app.
- Options écartées : passer l'élément à `onPress(element)` (change la signature commune à tous les boutons) ; un `triggerRef` sur `Popover` (besoin absent : le déclencheur y est déjà l'ancre).
- Validation : carte blanche de l'utilisateur pour retirer les derniers composants maison de OneApp, 2026-12-04 (choix délégués). docs/validation/components/Boutons-dialogs-champs-v1.html. Stories `ReferenceDuBouton` (Button, IconButton).

## D-486 — Surcouches au-dessus d'un <dialog> natif modal
- Date : 2026-12-04
- Portée : Tooltip (et ses variantes internes), Popover, DropdownMenu, Select, ComboBox, SearchInput, DatePicker, UsageRing, Tabs (menu de débordement), MentionInput, mentions de TextInput et TextArea ; `lib/topLayer.tsx`
- Décision : quand l'ancre d'une surcouche est dans un `<dialog>` ouvert par `showModal()` (`dialog:modal`), son portail va dans un calque de ce dialog : un `div` fixe sur toute la fenêtre, créé à la demande, qui laisse passer les clics (ses surcouches les reçoivent). Les surcouches y sont dans la couche du dessus, au-dessus du dialog, utilisables (le reste de la page est inerte), et jamais rognées par le bord du dialog (un descendant fixe échappe à son `overflow`). Échap ferme la surcouche, pas le dialog. Ailleurs, le portail reste `document.body` ou le conteneur choisi par un parent. Moteur : `UNSAFE_PortalProvider` de React Aria, d'où la dépendance directe `react-aria` à la version installée par `react-aria-components` (même contexte). Limite : un dialog transformé (`transform`, `filter`) redevient le bloc conteneur du calque et rogne de nouveau ; une `Modal` de Socle n'est pas concernée (pas de déclencheur, et l'app la préfère au `<dialog>` natif).
- Raison : dans OneApp, les info-bulles et menus ouverts depuis la fenêtre des secrets (`<dialog>` natif) passaient sous elle, sans clic.
- Options écartées : portail directement dans le dialog (rogné par son `overflow`, constaté en test) ; l'API `popover` du navigateur sur chaque surcouche (positionnement de React Aria à reprendre) ; un conteneur global dans `SocleProvider` qui suit le dernier dialog ouvert (une notification y resterait cachée à la fermeture du dialog) ; l'option dépréciée `UNSTABLE_portalContainer`.
- Validation : carte blanche de l'utilisateur, 2026-12-04 (choix délégués). docs/validation/components/Boutons-dialogs-champs-v1.html. Stories `DansUnDialogNatif` (Tooltip, Popover avec DropdownMenu, ComboBox), `Mentions` (TextInput).

## D-487 — ComboBox : liste fournie par l'app, ligne « Créer », limite d'affichage
- Date : 2026-12-04
- Portée : ComboBox ; précise D-482 (obligation avec `inputValue`)
- Décision : options facultatives pour une source locale (`items`) chargée par l'app : `isLoading` (ligne « Recherche… », `status`, roue dans le champ), `loadError` (ligne `alert` avec le message) et `onRetry` (« Réessayer »). `maxVisibleItems` : les n premiers éléments trouvés, puis « n résultats supplémentaires, affinez la recherche ». `emptyMessage` remplace « Aucun résultat ». `createAction` (`{ label(text), onAction(text) }`) : dernière ligne, après les lignes d'état, quand aucun élément n'a exactement le libellé tapé et que rien ne charge ; elle ne choisit rien, ferme la liste et appelle `onAction(text)` (l'app ouvre son écran de création). Mise en avant d'office seulement sans élément, comme « Ajouter » (D-142) ; absente avec `allowsCustomValue`. `loadItems` garde ses propres lignes (D-145). Obligatoire avec `inputValue` : le texte saisi sans choix remplit le champ ; vide seulement sans texte ni choix. Sans ces options, rien ne change.
- Raison : dans OneApp, le choix d'un dépôt ou d'un projet (ResourcePicker) lit le cache partagé de l'app, affiche l'attente, l'erreur avec « Réessayer », 100 résultats au plus et « Créer ce dépôt » ; le champ « Personne » obligatoire accepte une adresse tapée.
- Options écartées : réutiliser `loadItems` (l'app partage déjà la liste entre écrans ; une promesse par frappe dupliquerait son cache) ; « Créer » en tête de liste (« Ajouter » y crée et choisit ; « Créer » ouvre un autre écran, il vient en dernier) ; filtrer aussi sur la description (change le filtre de tous les ComboBox).
- Validation : carte blanche de l'utilisateur, 2026-12-04 (choix délégués). docs/validation/components/Boutons-dialogs-champs-v1.html. Stories `ListeDeLApp`, `TexteLibreObligatoire`.

## D-488 — TextInput et TextArea : mentions « @Nom » dans le texte (mentions)
- Date : 2026-12-04
- Portée : TextInput, TextArea ; renvoi depuis MentionInput
- Décision : option facultative `mentions` (`{ items, isLoading? }`, éléments `MentionItem`). La valeur reste un texte ; une mention s'y écrit « @Nom ». `@` en début de mot ouvre la liste sous le champ, filtrée sur le libellé et la description sans casse ni accents, 8 au plus ; une adresse e-mail n'ouvre rien. ↑↓ en boucle ; Entrée, Tab ou clic insèrent « @Nom » suivi d'une espace (sauf devant une espace ou une ponctuation), le curseur suit ; Échap ferme la liste, touche annulée ; pendant le chargement, « Recherche… » et Entrée attend. Liste fermée, `onKeyDown` reçoit les touches ; sans lui, elles remontent. Une ligne : rôle `combobox` ; plusieurs lignes : `textbox` avec `aria-haspopup`, `aria-expanded`, `aria-controls`, `aria-activedescendant` (comme MentionInput). Libellé, aide, erreur, obligation, `autoFocus`, `inputRef` sont ceux du champ. Sans `mentions`, rien ne change.
- Raison : dans OneApp, la justification d'un changement d'état, les commentaires et les champs Jira citent des personnes en « @Nom » dans le texte envoyé au service ; un champ maison (`TicketMentionTextarea`) le faisait.
- Options écartées : `mode="text"` sur MentionInput (élément éditable à pastilles et références à part du texte, recherche asynchrone par déclencheur, sans libellé visible ni aide ni erreur ni obligation : presque tout son contrat change) ; un composant `MentionTextArea` (recopierait TextInput et TextArea, leurs options D-478 et leur anatomie de champ ; une option garde un seul composant par usage).
- Validation : carte blanche de l'utilisateur, 2026-12-04 (choix délégués). docs/validation/components/Boutons-dialogs-champs-v1.html. Stories `Mentions` (TextArea, TextInput).

## D-489 — Sidebar : renommer un élément sur deux lignes sur place
- Date : 2026-12-04
- Portée : Sidebar (Sidebar.TreeItem) ; reprend les règles d'InlineEdit (D-322, D-323, D-343) ; précise D-053 et D-381 (deux boutons au plus par ligne)
- Décision : options facultatives `onRename(title)` et `renameMaxLength`. F2 sur la ligne, ou le bouton « Renommer » (crayon, `aria-keyshortcuts="F2"`, info-bulle avec F2), ouvre le champ d'`InlineEdit` à la place de la ligne 1, le texte à la même place et sélectionné. Entrée ou un clic à côté enregistre, Échap annule ; titre vide refusé ; sans changement, pas d'appel ; une promesse rejetée garde le champ ouvert. Après Entrée ou Échap, le focus revient à la ligne. Les touches restent dans le champ : flèches, Origine, Fin et lettres ne déplacent ni le focus de l'arbre ni la sélection. « Renommer » compte parmi les deux boutons de la ligne, en tête : avec `actions`, seul avant le « … » ; sans, une action rapide le suit. Sans `onRename`, rien ne change.
- Raison : dans OneApp, la liste des agents de la fenêtre Agents garde une navigation maison pour renommer sur place avec F2 ; la fenêtre principale passe par un formulaire. Renommer une conversation ou un document dans la barre latérale est courant dans toute app.
- Options écartées : un bouton « Renommer » fourni par l'app en action rapide (elle n'a pas accès à la ligne pour ouvrir un champ) ; un `shortcut` sur toutes les actions de ligne (Socle afficherait un raccourci que l'app devrait câbler elle-même) ; une modale (déjà possible avec `useOpenForm`, plus lente pour un nom) ; un glyphe d'état à gauche du titre (l'état d'un élément sur deux lignes se dit à droite du titre, par `status` et `indicator`).
- Validation : carte blanche de l'utilisateur pour retirer le bouton maison de OneApp en respectant socle-ui, 2026-12-04 (choix délégués). docs/validation/components/Sidebar-renommage-v1.html. Story `RenommerSurPlace`.

## D-490 — AppShell : une fenêtre détachée qui montre une page entière est un écran
- Date : 2026-12-04
- Portée : AppShell (Rôle, Placement), Modal (Rôle) ; précise D-015 et D-029
- Décision : une fenêtre détachée qui montre une page entière avec sa navigation (une page ouverte à côté de la fenêtre principale, comme une fenêtre « Agents ») prend AppShell, comme un écran. Elle a son propre `storageKey` dans son `SocleProvider` : le repli de la sidebar et la largeur du détail y sont mémorisés à part. Sans historique, `history={false}`. Sa sidebar garde le pied et le compte ; l'app ouvre Réglages où elle veut (la fenêtre principale). Le bouton de repli, Mod+B et l'overlay au survol sont ceux d'AppShell : pas d'option nouvelle, pas de bouton de repli à texte. `Modal` reste la règle pour une fenêtre secondaire de dialogue.
- Raison : dans OneApp, la fenêtre Agents détachée gardait un bouton de repli maison (« Agents », `aria-expanded`) parce que la spec d'AppShell écartait toute fenêtre secondaire. AppShell couvre déjà ce besoin : titre de page « Agents », bouton de repli nommé selon l'état, Mod+B.
- Options écartées : un bouton de repli à texte dans la sidebar (doublon du bouton d'AppShell et du titre de page) ; `aria-expanded` sur le bouton d'AppShell (le nom change déjà avec l'état, « Replier la sidebar » ou « Déplier la sidebar », comme partout) ; un gabarit propre aux fenêtres secondaires.
- Validation : carte blanche de l'utilisateur, 2026-12-04 (choix délégués). docs/validation/components/AppShell-fenetre-detachee-v1.html. Story `FenetreDetachee`.

## D-491 — List : interrupteur par élément
- Date : 2026-12-04
- Portée : List ; Toggle (D-136, D-137)
- Décision : option facultative `itemToggle(item)` qui renvoie `{ label, isSelected, onChange, isDisabled? }` ou `undefined`. Un `Toggle` sans libellé visible, nommé par `label`, se place au bout de l'élément, centré sur sa hauteur, toujours visible, après la méta et les actions au survol ; tous les interrupteurs tombent dans la même colonne, la place reste gardée pour un élément sans interrupteur. Clic ou Espace dessus : bascule, effet immédiat (D-137), sans sélectionner ni ouvrir l'élément. Au clavier, flèche droite depuis l'élément l'atteint (React Aria `GridList`). Seul contrôle permis au bout d'un élément ; une action passe par `itemActions`. Sans l'option, rien ne change.
- Raison : dans OneApp, la liste des automatisations (nom, déclencheur, état, badge) s'ouvre au clic et s'active par un interrupteur par ligne ; elle gardait un bouton maison faute de place pour un contrôle dans `List`. Une liste de règles, d'abonnements ou d'alertes à activer sur place se retrouve dans toute app.
- Options écartées : un `endContent` libre (n'importe quel contrôle, contraire à la spec) ; l'interrupteur au survol seulement (un état se lit sans survol) ; une `Table` (pas de comparaison de colonnes ici).
- Validation : carte blanche de l'utilisateur, 2026-12-04 (choix délégués). docs/validation/components/List-interrupteur-v1.html. Story `Interrupteur`.

## D-492 — DragHandle : poignée de déplacement
- Date : 2026-12-04
- Portée : nouveau composant DragHandle ; Drawer (D-399), MessageQueue (D-373) et TreeView (D-267) gardent leurs poignées
- Décision : bouton-icône de 22 px, rayon 4 px (D-040, D-053), grille `GripVertical` de 14 px en `--fg-3`, curseur « saisir », toujours visible. Socle ne déplace rien : `onPointerDown` donne le glisser à l'app, `isLifted` montre la saisie. Au clavier, modèle « saisir, déplacer, déposer » : Espace ou Entrée saisit (`onLift`), les flèches appellent `onMove(direction)`, Espace ou Entrée dépose (`onDrop`), Échap ou la sortie du focus annule (`onCancel`). Chaque étape est annoncée dans une zone `status` ; l'app peut renvoyer le texte à dire (« Colonne En cours »). `aria-pressed` pendant la saisie, consigne en `aria-describedby`, `data-drag-handle` pour reconnaître un glisser parti de la poignée. `isDisabled` : ni glisser ni clavier.
- Raison : dans OneApp, la carte d'un ticket se déplace entre les colonnes d'un tableau par une poignée maison, faute d'`onKeyDown` sur les boutons de Socle. Une carte qui change de colonne doit pouvoir être saisie, promenée puis déposée sans que chaque flèche enregistre : d'où la saisie, à la différence des flèches directes de Drawer et MessageQueue, qui réordonnent dans une seule liste.
- Options écartées : flèches directes (chaque flèche enregistrerait un déplacement entre colonnes) ; un composant de tableau en colonnes avec dépôt (métier, propre à chaque app) ; `IconButton` avec `onKeyDown` (le bouton ne porterait ni la consigne ni les annonces). Hors du design system : les barres d'un planning de type Gantt, ses jalons et ses bandeaux glissables, qui sont une visualisation métier : l'app les dessine avec des éléments natifs propres à sa vue, pas avec un bouton de Socle.
- Validation : carte blanche de l'utilisateur, 2026-12-04 (choix délégués). docs/validation/components/DragHandle-v1.html. Stories `AuClavier`, `SortieAnnule`, `ALaSouris`, `Desactivee`.

## D-493 — SearchInput : texte piloté par l'app
- Date : 2026-12-04
- Portée : SearchInput (précise D-077 et D-079 : la barre transmet toujours des critères, l'app peut aussi poser le texte)
- Décision : quatre options facultatives. `value` : le texte affiché suit la valeur de l'app ; une nouvelle valeur remplace le texte, ferme les suggestions, annule un envoi en attente, et n'est pas renvoyée à `onChange`. La frappe garde 300 ms et 2 caractères (D-080) ; l'écho du dernier texte envoyé ne retouche pas le texte affiché (espace finale, lettre tapée entre-temps). Le texte de départ compte comme déjà envoyé. `defaultValue` : texte de départ, sans pilotage. `inputRef` : l'élément saisi, comme D-478. `onBlur` : le focus quitte le champ, après la fermeture des suggestions ; un envoi en attente part d'abord. Sans ces options, rien ne change.
- Raison : dans OneApp, une recherche enregistrée (préférence, état partagé entre vues, « Réinitialiser les filtres ») ne pouvait pas s'afficher : l'app remontait la barre pour la vider et effaçait le texte qu'elle ne pouvait pas montrer. La palette de commandes donne le focus à la recherche ; la sortie du champ enregistre les filtres.
- Options écartées : `value` strictement contrôlé à chaque frappe (le texte reçu par l'app est vide sous 2 caractères et arrive après 300 ms : le champ effacerait la saisie) ; une méthode impérative `setText` (hors du modèle des options) ; envoyer les critères à chaque sortie du champ sans `onBlur` (changerait le rythme d'envoi de toutes les apps).
- Validation : demande de l'utilisateur (options et corrections de socle-ui pour OneApp, choix délégués), 2026-12-04. docs/validation/components/Recherche-image-date-v1.html. Story `PiloteParLApp`.

## D-494 — Markdown : une image rendue par l'app n'est jamais dans un `p`
- Date : 2026-12-04
- Portée : Markdown (précise D-303)
- Décision : avec `renderImage`, un paragraphe qui contient une image (seule, entourée de texte ou dans un lien) est rendu en `div`, avec la marge du paragraphe ; les autres paragraphes restent des `p`. Sans `renderImage`, une image est un lien : tout reste en `p`. Une image sans adresse reste un texte, dans un `p`.
- Raison : dans OneApp, `renderImage` rend `ImageThumbnail`, faite de `div` ; dans un `p`, React avertit « <p> cannot contain a nested <div> » et le HTML est invalide.
- Options écartées : seulement le paragraphe qui ne contient qu'une image (une image dans une phrase garderait l'avertissement) ; sortir l'image du paragraphe (coupe la phrase en trois blocs) ; demander à l'app un rendu en `span` (ImageThumbnail est un bloc).
- Validation : demande de l'utilisateur, 2026-12-04 (choix délégués). docs/validation/components/Recherche-image-date-v1.html. Story `ImageEnBloc`.

## D-495 — DatePicker : le focus revient au champ quand le volet se ferme
- Date : 2026-12-04
- Portée : DatePicker et DateRangePicker (cadre commun) ; précise la spec (« Échap ferme et rend le focus au champ »)
- Décision : le volet fermé (jour choisi au clic ou à Entrée, Échap, clic dehors), le focus revient au premier segment, jamais au bouton du calendrier ; ouvert par Alt + ↓ depuis un segment, il revient à ce segment, comme avant. Entrée dans un segment, avec ou sans Mod, remonte aux parents (formulaire de l'app, Mod+Entrée de D-196) au lieu d'être arrêtée par React Aria. Verrouillé.
- Raison : React Aria rend le focus à l'élément qui a ouvert le volet, le bouton ; Entrée y rouvrait le calendrier au lieu d'envoyer le formulaire (OneApp). La spec disait déjà « rend le focus au champ ». Un champ de date de bureau (champ date natif, Windows) garde le focus dans le champ après un choix. Par ailleurs, le groupe de segments de React Aria traite Entrée comme un appui et l'arrête sans rien en faire : Mod+Entrée n'envoyait pas un `FormPage` depuis une date.
- Options écartées : garder le focus sur le bouton (motif du dialogue de date de l'APG, où le bouton est le seul déclencheur ; ici les segments sont le champ) ; une option `restoreFocus` (comportement de champ, pas un réglage d'app) ; envoyer le formulaire à Entrée depuis un segment (`requestSubmit`), au-delà de ce que fait un champ de Socle (D-196 : Entrée envoie depuis un champ d'une ligne).
- Mise en œuvre : écoute de l'événement de restauration du focus de React Aria (`react-aria-focus-scope-restore`, annulable) sur le cadre ; la story `FocusAuChamp` échoue si une version de React Aria le change.
- Validation : demande de l'utilisateur, 2026-12-04 (choix délégués). docs/validation/components/Recherche-image-date-v1.html. Story `FocusAuChamp`.

## D-496 — Ton « au travail » (`running`)
- Date : 2026-12-05
- Portée : Badge, BadgeDot, ProgressBar ; nouveau token `--running` (thème d'organisation)
- Décision : septième ton `running`, « au travail, en cours d'exécution », de la couleur `--running` (violet par défaut, #6d28d9 en clair, #a78bfa en sombre ; un thème la redéfinit). Point plein, sans animation. `ProgressBar` reçoit le même ton. `info` reste « nouveau, à lire ».
- Raison : dans OneApp, un agent ou un déploiement qui travaille a sa couleur, distincte de l'info et de l'attente ; l'app la faisait avec un point maison (`StatusDot`). Toute app qui lance des tâches a besoin de dire « en cours » sans dire « information ».
- Options écartées : réutiliser `info` (on ne distingue plus « en cours » d'une info) ; un anneau creux de la couleur running (se confond avec `pending` quand la couleur manque).
- Validation : choix de l'utilisateur (recommandations), 2026-12-05. docs/validation/components/Statuts-barre-actions-v1.html, Q1. Story `Tons`.

## D-497 — Point de statut en couleurs forcées : une forme par ton
- Date : 2026-12-05
- Portée : Badge, BadgeDot (point interne `Dot`)
- Décision : en `forced-colors: active`, le point prend `CanvasText` et sa forme dit le ton : rond plein (`success`, `info`), rond `GrayText` (`neutral`), losange (`warning`), carré (`danger`), anneau épais (`running`), rond creux (`pending`). Le point porte `data-tone`.
- Raison : en contraste élevé Windows, la couleur disparaît : plein et creux se confondaient, et tous les pleins se ressemblaient. OneApp corrigeait avec `ContrastMark`.
- Options écartées : des signes (● ! × ◌ ○) à la place du point (plus large, autre rendu qu'en temps normal).
- Validation : choix de l'utilisateur (recommandations), 2026-12-05. docs/validation/components/Statuts-barre-actions-v1.html, Q2. Story `ContrasteEleve`.

## D-498 — La page remplit la barre du haut : `AppShell.PageBar`
- Date : 2026-12-05
- Portée : AppShell
- Décision : composant `AppShell.PageBar`, rendu par la page où elle veut. Il remplace titre, icône, vues, panneau de détail et ses réglages donnés à AppShell, et ajoute ses actions avant celles d'AppShell ; démonté, la barre revient aux valeurs d'AppShell. Les valeurs simples remontent (comparées avant de redessiner) ; actions, icône et panneau sont rendus par portail. `pageTitle` devient facultatif.
- Raison : AppShell est à la racine de l'app, la page est loin dessous ; OneApp avait construit son propre canal (`ShellFrame`, `PageTopBar`, `PageTopBarPortal`) pour publier titre, onglets, actions et panneau. Toute app à plusieurs pages a ce besoin.
- Options écartées : un crochet `usePageBar()` (la barre n'apparaît plus dans l'arbre JSX de la page) ; remonter l'état à la racine (chaque page dépend de la racine).
- Validation : choix de l'utilisateur (recommandations), 2026-12-05. docs/validation/components/Statuts-barre-actions-v1.html, Q3. Story `BarreDeLaPage`.

## D-499 — Actions normées : Actualiser, Copier, Ouvrir le dossier, Ouvrir dans l'éditeur
- Date : 2026-12-05
- Portée : ActionBar (modèle `Action`)
- Décision : champ facultatif `kind` du modèle `Action`. `refresh` : flèche circulaire, raccourci F5 (et Mod+R) écouté tant que la barre est affichée en `topbar`, `header` ou `toolbar`, attente pendant `isRefreshing`. `copy` : icône de copie, copie `copyValue` sans `onPress`, puis « Copié » et coche pendant 2 s ; un échec passe par `onError`. `openFolder` et `openEditor` : dossier et chevrons de code ; une ouverture impossible donne sa raison (`disabledReason`). L'app garde ses libellés. `onPress` devient facultatif (pour `copy`).
- Raison : OneApp avait `RefreshButton` + `useRefreshShortcut`, `CopyButton` + `useCopyFeedback` et `FolderActions` pour avoir la même icône, le même raccourci et le même retour partout ; tout outil de bureau en a besoin.
- Options écartées : trois composants séparés (trois API, hors du modèle Action).
- Validation : choix de l'utilisateur (recommandations), 2026-12-05. docs/validation/components/Statuts-barre-actions-v1.html, Q4. Stories `ActionsNormees`, `ActualisationEnCours`.

## D-500 — Table : précision sur la même ligne
- Date : 2026-12-05
- Portée : Table (précise D-273)
- Décision : option `rowDescriptionPlacement`, `"below"` par défaut (D-273) ou `"inline"` : la précision suit le nom sur la même ligne, en `--fs-sm` et `--fg-3` ; elle prend la place restante et se coupe la première ; les lignes restent simples.
- Raison : dans OneApp, un conteneur (nom, image) forçait des lignes doubles dans un tableau dense.
- Options écartées : une colonne de plus (la précision n'est pas une propriété comparée) ; garder seulement les lignes doubles.
- Validation : choix de l'utilisateur (recommandations), 2026-12-05. docs/validation/components/Statuts-barre-actions-v1.html, Q5. Story `PrecisionEnLigne`.

## D-501 — ErrorBoundary : un bloc qui plante ne fait pas tomber la page
- Date : 2026-12-05
- Portée : nouveau composant ErrorBoundary
- Décision : enveloppe d'un bloc ; s'il plante au rendu, une `Alert` danger « Cette vue ne peut pas être affichée. », « Réessayer », et des détails repliés : type d'erreur et chaîne des composants, jamais le message. `resetKey` réaffiche le bloc ; `onError(error, details)` pour le rapport de l'app.
- Raison : OneApp avait son `ErrorBoundary` dessiné avec `Alert` et `Accordion` ; toute app en a besoin, avec la même règle de non-divulgation.
- Options écartées : laisser chaque app dessiner son repli.
- Validation : choix de l'utilisateur (recommandations), 2026-12-05. docs/validation/components/Statuts-barre-actions-v1.html, Q6. Stories `BlocEnErreur`, `RemiseAZero`.

## D-502 — DataGrid : une grille éditable distincte de Table
- Date : 2026-12-05
- Portée : nouveau composant DataGrid
- Décision : la saisie façon tableur est un composant à part, `DataGrid`, avec son propre modèle (case active, plage, saisie, historique). `Table` reste en lecture : lister, trier, sélectionner des lignes, ouvrir.
- Raison : dans `Table`, l'unité est la ligne (sélection, ouverture, menu « … ») ; dans une grille de saisie, c'est la case. Mêler les deux rend les flèches, Entrée et Espace ambigus. OneApp avait sa grille maison (exigences, tests).
- Options écartées : une option `editable` de `Table` (deux claviers dans un composant).
- Validation : choix de l'utilisateur (recommandations), 2026-12-05. docs/validation/components/DataGrid-v1.html, Q1. Story `ParDefaut`.

## D-503 — DataGrid : saisie comme dans un tableur
- Date : 2026-12-05
- Portée : DataGrid
- Décision : taper un caractère remplace la valeur ; F2, Entrée ou double-clic ouvrent la saisie en gardant la valeur, curseur à la fin. En saisie, Entrée enregistre et descend (Maj : monte), Tab enregistre et passe à droite (Maj : à gauche), Échap annule, sortir de la case enregistre. Hors saisie, la grille est un seul arrêt de tabulation. Une colonne `select` ouvre un menu à coche sous la case.
- Raison : c'est le geste attendu par qui vient d'un tableur ; la saisie en série (descendre ligne à ligne) est le cas courant.
- Options écartées : saisie seulement par double-clic (lent au clavier) ; Tab qui parcourt les cases hors saisie (la grille piège le focus).
- Validation : choix de l'utilisateur (recommandations), 2026-12-05. docs/validation/components/DataGrid-v1.html, Q2 et Q3. Stories `Saisie`, `Choix`.

## D-504 — DataGrid : copier-coller en TSV
- Date : 2026-12-05
- Portée : DataGrid
- Décision : la copie donne la plage en TSV (guillemets à la manière des tableurs), cases à cocher en VRAI et FAUX, choix par leur libellé, nombres sans séparateur de milliers. Le collage part du coin de la plage ; un seul texte collé sur une plage la remplit. Les cases en lecture seule, hors de la grille ou dont la valeur est refusée sont sautées et comptées sous la grille. Couper = copier puis effacer, en un lot. Le menu « Coller » lit le presse-papiers ; si c'est refusé, il renvoie à Ctrl+V.
- Raison : l'échange avec Excel et LibreOffice est le premier usage d'une grille de saisie.
- Options écartées : refuser tout le collage dès qu'une case est refusée (l'utilisateur perd tout pour une case).
- Validation : choix de l'utilisateur (recommandations), 2026-12-05. docs/validation/components/DataGrid-v1.html, maquette jouable. Stories `PlageEtCollage`, `Copie`.

## D-505 — DataGrid : cases à cocher qui basculent directement
- Date : 2026-12-05
- Portée : DataGrid
- Décision : une colonne `checkbox` n'a pas de saisie : un clic sur la case ou Entrée la basculent ; Espace bascule toutes les cases à cocher de la plage vers la même valeur (toutes cochées si une ne l'est pas), en un seul lot.
- Raison : ouvrir une saisie pour une case à cocher ajoute un geste sans rien apporter ; cocher une colonne entière est courant.
- Options écartées : saisie VRAI/FAUX comme un tableur.
- Validation : choix de l'utilisateur (recommandations), 2026-12-05. docs/validation/components/DataGrid-v1.html, Q4. Story `CasesACocher`.

## D-506 — Lignes enfants dans Table et DataGrid
- Date : 2026-12-05
- Portée : Table, DataGrid
- Décision : une ligne qui porte `children`, ou `hasChildren` avec `loadChildren`, est une ligne parente : chevron dans la première colonne, retrait de 16 px par niveau, enfants chargés au premier dépliage (en échec, la ligne se replie). Dépliage contrôlé ou non (`expandedIds`, `defaultExpandedIds`, `onExpandedChange`). Rôle `treegrid`, `aria-level` et `aria-expanded`. Dans `Table`, sur la ligne, → déplie et ← replie ou remonte au parent ; dans `DataGrid`, les flèches restent aux cases et Espace sur la première colonne déplie.
- Raison : OneApp avait un arbre à colonnes maison (inventaire, exigences hiérarchiques) ; `TreeView` n'a qu'une colonne.
- Options écartées : des colonnes dans `TreeView` (un arbre n'a pas d'en-tête ni de tri).
- Validation : choix de l'utilisateur (recommandations), 2026-12-05. docs/validation/components/DataGrid-v1.html, Q5. Stories `LignesEnfants` (Table et DataGrid).

## D-507 — DataGrid : historique et lots
- Date : 2026-12-05
- Portée : DataGrid
- Décision : chaque geste (saisie, collage, effacement, bascule) donne un seul lot à `onChange`, avec la valeur d'avant. La grille garde l'historique tant qu'elle est affichée : Ctrl+Z annule le dernier lot, Ctrl+Y ou Ctrl+Maj+Z le refait. Si `onChange` renvoie une promesse, la nouvelle valeur s'affiche tout de suite ; une promesse rejetée rend la valeur d'avant, retire le lot de l'historique et affiche « La modification n'a pas été enregistrée. ».
- Raison : un collage de 200 cases doit s'annuler d'un coup, et l'app doit pouvoir enregistrer un lot en un seul appel.
- Options écartées : historique tenu par l'app (chaque app le refait) ; un appel par case.
- Validation : choix de l'utilisateur (recommandations), 2026-12-05. docs/validation/components/DataGrid-v1.html, Q6. Stories `CasesACocher`, `EnregistrementRefuse`.

## D-508 — DataGrid : dessin de la plage
- Date : 2026-12-05
- Portée : DataGrid
- Décision : la plage a un fond à 10 % de l'accent et un contour de 2 px à l'accent ; la case active, sans fond, garde un contour de 1 px. Grille sans focus : contour en `--fg-3`.
- Raison : c'est la lecture habituelle d'un tableur, et l'accent suit le thème de l'app.
- Options écartées : fond `--row-selected` des tableaux (confondu avec une ligne sélectionnée).
- Validation : choix de l'utilisateur (recommandations), 2026-12-05. docs/validation/components/DataGrid-v1.html, Q7. Story `PlageEtCollage`.

## D-509 — Drawer : mode formulaire
- Date : 2026-12-05
- Portée : Drawer
- Décision : Option `form` (`onSubmit`, `submitLabel`, `onCancel`, `cancelLabel`, `isDirty`, `isSaving`) : le panneau devient un formulaire, pied collé en bas (« Annuler », action principale), Mod+Entrée envoie, Échap annule et demande avant de perdre une saisie.
- Raison : OneApp éditait dans le panneau avec un pied et des raccourcis faits main ; le panneau de détail est l'endroit naturel d'une modification courte.
- Options écartées : `FormPage` rendu dans le panneau (deux en-têtes à concilier).
- Validation : choix de l'utilisateur (recommandations), 2026-12-05. docs/validation/components/Panneaux-formulaires-v1.html, Q1. Stories `FormulaireDansLePanneau`.

## D-510 — Drawer : tout replier, ouvrir une section
- Date : 2026-12-05
- Portée : Drawer
- Décision : Dès 3 sections, un bouton-icône en haut du panneau replie ou déplie toutes les sections ; son libellé suit l'état. `openSectionId` ouvre une section et la fait venir à l'écran. L'état replié des sections est partagé par le panneau.
- Raison : Les panneaux longs de OneApp avaient leur propre « tout replier » et des liens vers une section.
- Options écartées : Une option `collapseAll` à demander (oubliée dans la plupart des panneaux).
- Validation : choix de l'utilisateur (recommandations), 2026-12-05. docs/validation/components/Panneaux-formulaires-v1.html, Q2. Stories `ToutReplier`.

## D-511 — Enregistrement automatique et brouillon local
- Date : 2026-12-05
- Portée : FormPage, Drawer
- Décision : Option `autosave` (`onSave`, `delay` 800 ms par défaut) : après la dernière saisie, si les champs sont valides, enregistrement ; l'état « Enregistrement… », « Enregistré », « À corriger », « Échec · Réessayer » s'affiche dans l'en-tête, le pied disparaît. FormPage reçoit aussi `draftKey` : la saisie non enregistrée est gardée et proposée au retour (Restaurer, Supprimer le brouillon).
- Raison : Les réglages et fiches de OneApp s'enregistraient seuls avec un statut fait main.
- Options écartées : Statut dans le pied (moins visible quand le formulaire défile).
- Validation : choix de l'utilisateur (recommandations), 2026-12-05. docs/validation/components/Panneaux-formulaires-v1.html, Q3. Stories `EnregistrementAutomatique`, `Brouillon`.

## D-512 — Tabs : onglets dans le contenu, compteur et menu
- Date : 2026-12-05
- Portée : Tabs
- Décision : Option `placement="content"` : onglets soulignés sous un titre de section, même clavier, sans Mod+1 à 9 ; `meta` (compteur) et `menu` (chevron, clic droit, Maj+F10) par onglet, aussi pour les vues de la barre.
- Raison : OneApp avait des onglets maison dans le contenu (fiche produit, équipe).
- Options écartées : Le contrôle segmenté comme bascule de vue (pas de lien `tabpanel`).
- Validation : choix de l'utilisateur (recommandations), 2026-12-05. docs/validation/components/Panneaux-formulaires-v1.html, Q4. Stories `DansLeContenu`.

## D-513 — SegmentedControl : jusqu'à 7 options, plusieurs choix, compteurs
- Date : 2026-12-05
- Portée : SegmentedControl
- Décision : Jusqu'à 7 options ; `selectionMode="multiple"` (boutons bascule `aria-pressed`, `values`, `onValuesChange`, aucun choix permis) ; `meta` par option. Au-delà de 7, `Select` ou `ComboBox`.
- Raison : Les filtres de statut de OneApp avaient 5 à 7 valeurs cumulables avec un compteur.
- Options écartées : Des pastilles cochables (`TagGroup`) pour le choix multiple.
- Validation : choix de l'utilisateur (recommandations), 2026-12-05. docs/validation/components/Panneaux-formulaires-v1.html, Q5. Stories `PlusieursChoix`, `AvecCompteurs`.

## D-514 — DropdownMenu : menu long filtrable
- Date : 2026-12-05
- Portée : DropdownMenu
- Décision : Dès 8 éléments (ou `searchable`), un champ de filtre en tête prend le focus ; le filtre ignore la casse et les accents, les sections restent, « Aucun résultat » quand rien ne correspond. `meta` sur un élément.
- Raison : Les menus « Déplacer vers » et « Ajouter un membre » de OneApp dépassaient 20 éléments.
- Options écartées : Un `ComboBox` (perd les raccourcis et les groupes du menu).
- Validation : choix de l'utilisateur (recommandations), 2026-12-05. docs/validation/components/Panneaux-formulaires-v1.html, Q6. Stories `MenuFiltrable`.

## D-515 — Popover : ancre sans bouton, sous-titre
- Date : 2026-12-05
- Portée : Popover
- Décision : `anchorRef` remplace `trigger` : le volet s'ouvre sous un élément existant (bouton de la barre, de la navigation), même ouvert par un raccourci, avec `isOpen` et `onOpenChange` ; fermé, le focus revient à l'ancre. `subtitle` sous le titre.
- Raison : OneApp ouvrait des volets depuis des boutons déjà rendus ailleurs (barre, raccourci).
- Options écartées : Garder `trigger` obligatoire (un Popover par endroit qui l'ouvre).
- Validation : choix de l'utilisateur (recommandations), 2026-12-05. docs/validation/components/Panneaux-formulaires-v1.html, Q7. Stories `AncreExistante`.

## D-516 — Modal : fenêtre déplaçable et agrandissable
- Date : 2026-12-05
- Portée : Modal
- Décision : `isMovable` : fenêtre non modale, sans fond, déplaçable par l'en-tête et par Alt+Maj+flèches, gardée dans l'écran, position mémorisée (`storageId`) ; Échap la ferme quand le focus est dedans. `isMaximizable` : « Agrandir » / « Restaurer » et double-clic sur l'en-tête.
- Raison : Le journal de OneApp se garde à côté pendant qu'on travaille.
- Options écartées : Une fenêtre détachée (D-490) : utile sur bureau, absente sur le web.
- Validation : choix de l'utilisateur (recommandations), 2026-12-05. docs/validation/components/Panneaux-formulaires-v1.html, Q8. Stories `Deplacable`.

## D-517 — List : réordonner
- Date : 2026-12-05
- Portée : List
- Décision : `onMove(ids, { id, position })` : une poignée au début de chaque élément, au survol et au focus ; glisser à la souris ou au doigt ; au clavier, Entrée saisit, flèches, Entrée dépose, Échap annule (glisser-déposer de React Aria, annonces comprises).
- Raison : OneApp rangeait ses listes avec une poignée maison.
- Options écartées : Laisser l'app assembler `List` et `DragHandle` (clavier en conflit avec celui de la liste).
- Validation : choix de l'utilisateur (recommandations), 2026-12-05. docs/validation/components/Panneaux-formulaires-v1.html, Q9. Stories `Reordonner`.

## D-518 — Highlight : termes recherchés dans un texte libre
- Date : 2026-12-05
- Portée : nouveau composant Highlight
- Décision : `<Highlight text terms />` : termes en gras, sans tenir compte de la casse ni des accents ; même rendu que les tableaux et listes (D-087).
- Raison : OneApp surlignait les résultats d'une recherche dans des cartes et des aperçus.
- Options écartées : Un fond surligné (`mark`) : un second rendu de la recherche.
- Validation : choix de l'utilisateur (recommandations), 2026-12-05. docs/validation/components/Panneaux-formulaires-v1.html, Q11. Stories `TermesEnGras`, `SansTerme`.

## D-519 — TextInput : mot de passe avec œil
- Date : 2026-12-05
- Portée : TextInput
- Décision : `type="password"` : bouton-icône « Afficher la valeur » au bout du champ (`aria-pressed`), valeur masquée par défaut, ni correcteur ni autocomplétion sauf `autoComplete` donné.
- Raison : Les secrets de OneApp se saisissent et se vérifient.
- Options écartées : Laisser le secret hors des champs.
- Validation : choix de l'utilisateur (recommandations), 2026-12-05. docs/validation/components/Panneaux-formulaires-v1.html, Q10. Stories `MotDePasse`.

## D-520 — Code : retour à la ligne
- Date : 2026-12-05
- Portée : Code
- Décision : Option `wrap` : une valeur longue sans espace passe à la ligne n'importe où au lieu de déborder ou de défiler.
- Raison : Noms et valeurs de secrets longs dans OneApp.
- Options écartées : Garder « … » et l'info-bulle.
- Validation : choix de l'utilisateur (recommandations), 2026-12-05. docs/validation/components/Panneaux-formulaires-v1.html, Q12. Stories `RetourALaLigne`.

## D-521 — Modal : modale de travail
- Date : 2026-12-05
- Portée : Modal
- Décision : `toolbar` (sous le titre : recherche, filtres, actions, comme la barre d'une page) et `detail` (panneau de 360 px à droite du corps, le plus souvent un `Drawer`), pour la taille `xl`.
- Raison : Les secrets d'un produit se gèrent dans une grande modale dans OneApp.
- Options écartées : Une page avec son panneau (on perd le contexte de la fiche produit).
- Validation : choix de l'utilisateur (recommandations), 2026-12-05. docs/validation/components/Panneaux-formulaires-v1.html, Q13. Stories `ModaleDeTravail`.

## D-522 — CommandPalette : palette de commandes
- Date : 2026-12-05
- Portée : CommandPalette
- Décision : Fenêtre sans en-tête ouverte par l'app (Mod+K) : champ en tête, groupes filtrés par la palette (`items`) ou cherchés par l'app (`search`, 200 ms après la frappe, dès `minQuery` caractères, seule la dernière réponse compte), « Récents » en tête quand le champ est vide (`historyKey`). Filtre mot par mot, sans casse ni accents.
- Raison : OneApp a une palette maison (cmdk dans un `<dialog>`) ; le besoin est général.
- Options écartées : Une ComboBox dans une Modal (pas de groupes chargés à part ni de raccourcis affichés).
- Validation : choix de l'utilisateur (recommandations), 2026-12-05. docs/validation/components/Composants-absents-v1.html, Q1. Stories `ParDefaut`, `AucunResultat`.

## D-523 — DropdownMenu : rangée d'icônes
- Date : 2026-12-05
- Portée : DropdownMenu
- Décision : `layout="icons"` : les actions en rangée d'icônes (`menu` horizontal), nom et raccourci en info-bulle, action danger en dernier. 6 actions au plus, toutes avec une icône, sans section ; sinon le menu reste en liste.
- Raison : Préférence de l'utilisateur pour les menus contextuels courts de OneApp.
- Options écartées : Garder les libellés partout (un menu se lit sans survol).
- Validation : choix de l'utilisateur (recommandations), 2026-12-05. docs/validation/components/Composants-absents-v1.html, Q5. Stories `RangeeDIcones`.

## D-524 — MermaidDiagram : sous-entrée socle-ui/mermaid
- Date : 2026-12-05
- Portée : MermaidDiagram, Markdown
- Décision : `MermaidDiagram` dans la sous-entrée `socle-ui/mermaid`, `mermaid` en dépendance facultative chargée au premier schéma. L'import de l'entrée enregistre le rendu des blocs « mermaid » (`registerCodeRenderer`, exporté par `socle-ui/markdown`) ; `renderCode` de Markdown passe avant. `mermaidRenderer` reste exporté pour un branchement explicite.
- Raison : La bibliothèque est lourde : hors du paquet principal. OneApp branchait Mermaid à la main par `renderCode`.
- Options écartées : Laisser chaque app brancher Mermaid (le rendu et les couleurs divergent d'une app à l'autre).
- Validation : choix de l'utilisateur (recommandations), 2026-12-05. docs/validation/components/Composants-absents-v1.html, Q2. Stories `ParDefaut`, `DansMarkdown`.

## D-525 — MermaidDiagram : couleurs du thème
- Date : 2026-12-05
- Portée : MermaidDiagram
- Décision : Thème Mermaid `base`, variables tirées des jetons calculés (`--surface`, `--field`, `--fg`, `--fg-3`, `--line-strong`, `--hover`, `--accent` ; les noms `--color-*` du `@theme inline` de Tailwind ne sont pas des variables CSS, correction 1.53.0) et police du texte ; nouveau rendu quand le thème change. `securityLevel` « strict ». Rendus enchaînés un par un.
- Raison : Mermaid dérive ses teintes et ne lit pas `var()` ; un schéma doit suivre le thème clair, sombre ou teinté.
- Options écartées : Les thèmes fournis par Mermaid (couleurs étrangères au socle).
- Validation : choix de l'utilisateur (recommandations), 2026-12-05. docs/validation/components/Composants-absents-v1.html, Q2. Stories `ParDefaut`.

## D-526 — MermaidDiagram : erreurs et actions
- Date : 2026-12-05
- Portée : MermaidDiagram
- Décision : Erreur de syntaxe : `Alert` « Schéma illisible » avec le message, puis le source en `Code`. Actions « Copier le source » (le texte) et « Agrandir » (Modal `xl` agrandissable), visibles au survol et au focus.
- Raison : Un source fautif doit rester lisible et corrigeable ; un grand schéma doit pouvoir se lire en grand.
- Options écartées : Export en image (le source suffit pour reprendre le schéma).
- Validation : choix de l'utilisateur (recommandations), 2026-12-05. docs/validation/components/Composants-absents-v1.html, Q2. Stories `ErreurDeSyntaxe`, `CopierLeSource`, `Agrandir`.

## D-527 — DocumentViewer : page entière
- Date : 2026-12-06
- Portée : DocumentViewer
- Décision : Nouveau zoom « Page entière » : la page tient en largeur et en hauteur dans la zone (plus petite des deux échelles). Bouton dans la barre, après « Ajuster à la largeur » ; option `initialZoom="page"` pour ouvrir ainsi. Défaut inchangé : `width`.
- Raison : Un aperçu d'export se lit d'abord comme une page imprimée ; on zoome ensuite.
- Options écartées : Remplacer le zoom par défaut (changerait les visionneuses existantes).
- Validation : demande d'Alexandre depuis OneApp (retours du 5 décembre 2026, « Go » du 6 décembre 2026). docs/validation/components/Retours-OneApp-v1 (page React servie en local), Q3.

## D-528 — Drawer : « Tout replier » dans la ligne de l'en-tête
- Date : 2026-12-06
- Portée : Drawer
- Décision : Avec un en-tête d'objet (`header`), « Tout replier / Tout déplier » se range à droite du titre, après ses actions. Sans en-tête, il reste sur sa ligne au-dessus des sections.
- Raison : Une ligne à part pour une seule icône décale le titre et semble mal placée.
- Options écartées : Le laisser au-dessus de l'en-tête (rendu actuel).
- Validation : demande d'Alexandre depuis OneApp (retours du 5 décembre 2026, « Go » du 6 décembre 2026). docs/validation/components/Retours-OneApp-v1 (page React servie en local), Q4.

## D-529 — Drawer : titre de l'objet en text-md
- Remplacée par D-811 (8.0.0).
- Date : 2026-12-06
- Portée : Drawer
- Décision : Le titre de l'en-tête d'objet passe de `text-lg` à `text-md`, la taille du nom de la page dans la barre du haut.
- Raison : Un titre plus gros que celui de la page attire l'œil sur le panneau au lieu du contenu.
- Options écartées : Option `titleSize` (une taille par app : moins homogène).
- Validation : demande d'Alexandre depuis OneApp (retours du 5 décembre 2026, « Go » du 6 décembre 2026). docs/validation/components/Retours-OneApp-v1 (page React servie en local), Q2.

## D-530 — Table : largeur du contenu
- Date : 2026-12-06
- Portée : Table
- Décision : Option `width="content"` : chaque colonne garde sa largeur, la première comprise, qui devient réglable comme les autres ; le tableau prend la largeur de ses colonnes, la place libre est à droite. Défaut inchangé : `fill`.
- Raison : Pour un tableau à colonnes étroites et répétées (un environnement par colonne), les valeurs restent près du nom au lieu d'être rejetées à droite ou étirées.
- Options écartées : Une colonne de remplissage vide (en-tête sans nom).
- Complément (2026-12-07) : avec `fill` et des colonnes `grow`, la première colonne garde sa largeur et devient réglable aussi : un tableau pleine largeur, colonnes réparties, nom réglable.
- Validation : demande d'Alexandre depuis OneApp (retours du 5 décembre 2026, « Go » du 6 décembre 2026). docs/validation/components/Retours-OneApp-v1 (page React servie en local), Q5.

## D-531 — AppShell : recherche au centre de la barre
- Date : 2026-12-06
- Portée : AppShell, layout-rules
- Décision : Option `search` : la recherche de la liste affichée (`SearchInput`) au centre de la place libre de la barre du haut, entre les onglets et les actions. Pour une page dont le contenu est une seule liste ou un seul tableau ; une page à plusieurs zones garde la recherche dans la barre d'outils de `Page`. Masquée sous 768 px.
- Raison : Une ligne entière pour une seule recherche coûte de la hauteur ; au centre, elle se trouve sans chercher.
- Options écartées : Recherche à droite, dans les actions (se confond avec elles).
- Complément (2026-12-07) : centrée sur la barre entière (donc la fenêtre), menu replié ou non, dans la limite de la place libre entre onglets et actions.
- Validation : demande d'Alexandre depuis OneApp (retours du 5 décembre 2026, « Go » du 6 décembre 2026). docs/validation/components/Retours-OneApp-v1 (page React servie en local), Q1.

## D-532 — Page : barre d'outils en bandeau
- Date : 2026-12-07
- Portée : Page
- Décision : Option `toolbarAppearance="band"` : la barre d'outils devient un bandeau gris (`bg-field`) aux coins arrondis, dans la marge de la page, sans filet dessous. Défaut inchangé : `bar`.
- Raison : Des contrôles posés dans le contenu (filtres d'un tableau, niveaux d'un schéma) doivent se détacher du contenu et de la barre du haut ; le bandeau le fait sans ligne pleine largeur.
- Options écartées : Changer l'aspect de toutes les barres d'outils (changerait les pages existantes).
- Validation : demande d'Alexandre depuis OneApp, 7 décembre 2026 (modèle : la rangée Contexte / Conteneurs du schéma d'architecture). Story `BarreEnBandeau`.

## D-533 — AppShell : bandeau de la page
- Date : 2026-12-07
- Portée : AppShell, layout-rules
- Décision : Option `contentBar` : sous la barre du haut, un bandeau gris arrondi dans la marge du contenu, identique sur toutes les pages, qui porte les filtres et les actions propres au contenu affiché (vue d'un onglet, partie d'un document). La barre du haut garde le nom, les onglets, la recherche et les actions de l'app (actualiser, notifications, panneau). Le contenu défile sous le bandeau. Même aspect que `Page toolbarAppearance="band"` (D-532).
- Raison : Les contrôles d'une vue montés dans la barre du haut s'y perdent et la surchargent ; un bandeau commun sépare nettement ce qui appartient au contenu.
- Options écartées : Une barre d'outils propre à chaque page (aspects différents d'une page à l'autre).
- Validation : demande d'Alexandre depuis OneApp, 7 décembre 2026 (« un petit header pareil partout, comme Architecture »). Story `BandeauDeLaPage`.

## D-534 — Card : coin haut droit
- Date : 2026-12-07
- Portée : Card
- Décision : Option `corner` : un contenu court en haut à droite, sur la ligne du titre, hors de la cible de la carte (une carte cliquable garde son titre comme cible). Pour une info qui se change sur place : le responsable d'un ticket (avatar qui ouvre un menu), une durée.
- Raison : Dans un tableau de cartes (Kanban), le responsable se lit en haut à droite et se change sans ouvrir la carte ; les actions d'une carte cliquable, elles, restent dans « … ».
- Options écartées : Mettre le responsable dans le contenu (il se perd entre la clé et les tags).
- Validation : demande d'Alexandre depuis OneApp (Kanban), 7 décembre 2026. Story `CoinHautDroit`.

## D-535 — Table : en-tête et groupes sur fond gris
- Date : 2026-12-07
- Portée : Table
- Décision : L'en-tête des colonnes et les lignes de groupe prennent le fond `bg-field` ; la ligne de groupe centre son libellé dans sa hauteur. Rendu modifié de l'existant, sans nouvelle option.
- Raison : Tous les tableaux d'une app doivent se ressembler ; le fond gris sépare ce qui titre de ce qui est donnée, comme dans la grille des secrets de OneApp que l'utilisateur prend pour modèle.
- Options écartées : Une option `headerAppearance` (deux aspects de tableau dans la même app).
- Validation : demande d'Alexandre depuis OneApp (Usine et Secrets homogènes), 7 décembre 2026.

## D-536 — Modal : ouverte agrandie
- Date : 2026-12-07
- Portée : Modal
- Décision : Option `defaultMaximized` (avec `isMaximizable`) : la modale s'ouvre sur toute la fenêtre ; « Restaurer » la ramène à sa taille. Défaut inchangé.
- Raison : Un outil de travail ouvert en modale (grille des secrets d'un composant) a besoin de toute la place, comme sa page.
- Options écartées : Une taille `full` (sans retour à la taille normale).
- Validation : demande d'Alexandre depuis OneApp (secrets d'un composant), 7 décembre 2026.

## D-537 — Modal et Popover : focus à l'ouverture selon la souris ou le clavier
- Date : 2026-12-07
- Portée : Modal, Popover (complète D-125)
- Décision : Ouverte à la souris (ou au doigt), une fenêtre prend le focus sur elle-même : aucun champ n'apparaît sélectionné, Tab mène au premier champ. Ouverte au clavier, rien ne change : le premier champ prend le focus pour taper tout de suite. Un élément marqué `autoFocus` le garde dans les deux cas.
- Raison : Un champ focalisé d'office, avec son anneau, se lit comme une sélection ou une erreur quand on vient de cliquer ; au clavier, il fait gagner une frappe.
- Options écartées : Ne jamais focaliser le premier champ (le clavier y perd).
- Validation : demande d'Alexandre depuis OneApp, 7 décembre 2026.

## D-538 — Barre du haut aérée autour du compteur de la cloche
- Date : 2026-12-07
- Portée : AppShell (actions de la barre du haut, `contentBar`), NotificationCenter
- Décision : Les actions de la barre du haut sont espacées de 12 px (`gap-3`) ; le bandeau de la page, de 4 px (`gap-1`). Le compteur de la cloche reste une pastille qui déborde sur le coin haut droit du bouton : l'écart de 12 px l'empêche de toucher l'icône voisine.
- Options écartées : Le compteur rentré dans le carré du bouton (essayé le 7 décembre) : la cloche n'était plus reconnaissable.
- Raison : Retour d'Alexandre depuis OneApp : le compteur débordait sur l'icône de droite, et le bandeau était plus aéré (8 px) que la barre du haut (2 px).
- Validation : demande d'Alexandre, 7 décembre 2026.

## D-539 — Card : carte choisie et actions dans l'en-tête
- Date : 2026-12-07
- Portée : Card (complète D-534)
- Décision : Option `isSelected` : la carte dont le contenu est montré ailleurs (panneau de détail) prend un bord `--accent` doublé vers l'intérieur, 2 px en tout, et sa cible porte `aria-current`. En couleurs forcées, un contour `Highlight` de 2 px à l'intérieur. `corner` peut porter les quelques actions d'icône d'une carte de tableau de bord (trois au plus, `IconButton` ou menu à icône), visibles sans passer par « … ».
- Raison : Dans une grille de cartes reliée à un panneau de détail (composants logiciels de OneApp), il faut voir quelle carte est ouverte ; un anneau extérieur est rogné par la zone qui défile. Les actions fréquentes d'une carte d'état (secrets, dossier, adresses) se lancent sans ouvrir de menu.
- Options écartées : Un anneau extérieur (rogné en haut) ; un fond `--selected` (se confond avec la pression) ; une option `headerActions` séparée de `corner` (deux zones pour le même coin).
- Validation : demande d'Alexandre depuis OneApp (carte Composants), 7 décembre 2026. Stories `CarteChoisie`, `ActionsDansLEnTete`.

## D-540 — Tableau de cartes d'état : StatusTiles, ligne d'informations de Card, PageGrid « fill »
- Date : 2026-12-07
- Portée : StatusTiles (nouveau), Card, PageGrid
- Décision : `StatusTiles` montre l'état d'un élément sur une rangée : pastilles de 32 px à largeur fixe (72 ou 84 px), fond teinté du ton, icône du verdict, point « en cours » ; puis un segment par environnement, à parts égales, qui remplit la rangée. `Card` reçoit `meta`, une ligne de faits sous le titre (branche en `Code`, écarts en `Badge`). `PageGrid columns="fill"` range un tableau de cartes du même type : autant de colonnes de 340 px au moins qu'il en tient, 12 px d'écart.
- Raison : La carte Composants de OneApp lisait CI, version, qualité et déploiement d'un coup d'œil avec 316 lignes de CSS maison ; ces besoins reviennent sur d'autres tableaux de cartes. Le `Badge` reste sans fond dans le texte et les listes (D-160) : la pastille d'état est un autre rôle, un tableau de bord.
- Options écartées : Des `Badge` à la place des pastilles (perd la lecture d'un coup d'œil et l'alignement d'une carte à l'autre) ; `PageGrid` à 4 colonnes fixes (cartes trop larges ou trop serrées selon le panneau).
- Validation : demande d'Alexandre depuis OneApp (carte Composants), 7 décembre 2026. Stories `StatusTiles/ParDefaut`, `StatusTiles/SansEnvironnement`, `Card/LigneDInformations`, `Page/TableauDeCartes`.

## D-541 — Card : coin bas droit
- Date : 2026-12-07
- Portée : Card (`bottomCorner`)
- Décision : Option `bottomCorner` : un coin bas droit, en face de la dernière ligne du contenu, hors de la cible de la carte. Il porte de courtes étiquettes, comme les tags d'un ticket sur une carte de Kanban.
- Raison : Retour d'Alexandre depuis OneApp : les tags d'un ticket se placent en bas à droite, en face de la clé et du composant, pas sous le contenu à gauche.
- Validation : demande d'Alexandre, 7 décembre 2026.

## D-542 — List sans trait : marge du survol
- Date : 2026-12-07
- Portée : List (`dividers={false}`)
- Décision : Sans trait, le texte reste aligné sur le bord du contenu de la section (D-400), mais le fond du survol et de la sélection déborde de 8 px de chaque côté, aux coins arrondis.
- Raison : Retour d'Alexandre depuis OneApp : au survol d'un ticket dans un panneau, le fond gris collait au texte.
- Validation : demande d'Alexandre, 7 décembre 2026.

## D-543 — CheckboxGroup : grille de deux colonnes
- Date : 2026-12-07
- Portée : CheckboxGroup (`orientation="grid"`)
- Décision : `orientation="grid"` range les cases sur deux colonnes dès que le groupe a 18 rem de large (requête de conteneur), sur une seule en dessous.
- Raison : Retour d'Alexandre depuis OneApp : les sept jours travaillés d'une personne prenaient toute la hauteur du panneau.
- Validation : demande d'Alexandre, 7 décembre 2026.

## D-544 — DatePicker : libellé à gauche
- Date : 2026-12-07
- Portée : DatePicker (`labelPlacement`)
- Décision : `labelPlacement="side"` met le libellé à gauche et le champ à droite sur la même ligne ; l'aide et l'erreur passent sous le champ. Pour une date modifiable dans une section de `Drawer`, à la manière d'une ligne de propriété.
- Raison : Retour d'Alexandre depuis OneApp : « Présence à partir du » et « Présence jusqu'au » à gauche, le sélecteur à droite.
- Validation : demande d'Alexandre, 7 décembre 2026.

## D-545 — Sidebar : élément terminé avec succès
- Date : 2026-12-07
- Portée : Sidebar (`Sidebar.TreeItem`, `status="success"`)
- Décision : `status` accepte `success` : un point vert (`--success`) de 8 px, « Terminé avec succès », dans la colonne du point de non-lu, qu'il remplace. Le rouge et l'accent restent pour ce qui demande une action.
- Raison : Retour d'Alexandre depuis OneApp : un agent qui a fini son travail montrait un point rouge, lu comme une erreur.
- Validation : demande d'Alexandre, 7 décembre 2026.

## D-546 — Table : ligne de groupe discrète
- Date : 2026-12-07
- Portée : Table (`groupBy`)
- Décision : La ligne de groupe garde son fond `--field` et son repli au clic sur toute la ligne. Son libellé passe en `--fg-2`, petit texte (`text-sm`) de graisse moyenne, comme un en-tête de section ; le chevron fait 14 px ; « · n lignes » n'est plus affiché, il reste dans le nom accessible.
- Raison : Retour d'Alexandre depuis OneApp : les groupes de Secrets, gris et discrets, sont plus soignés que ceux d'Usine, en gras avec un compte de lignes ; le clic sur toute la ligne d'Usine, lui, est le bon comportement.
- Validation : demande d'Alexandre, 7 décembre 2026.

## D-547 — TextInput : l'œil d'un mot de passe lit la valeur enregistrée
- Date : 2026-12-07
- Portée : TextInput (`type="password"`, `onReveal`)
- Décision : Option `onReveal` : quand le champ est vide, l'œil demande la valeur enregistrée à l'app, la met dans le champ, puis l'affiche. Le bouton est désactivé pendant la lecture. Sans `onReveal`, rien ne change.
- Raison : Retour d'Alexandre depuis OneApp (secrets) : le champ avait deux yeux, celui du champ et un bouton de l'app pour lire le secret enregistré, et celui du champ n'affichait rien.
- Options écartées : Un bouton d'app à côté du champ (deux yeux pour la même action).
- Validation : demande d'Alexandre, 7 décembre 2026. Story `TextInput/ValeurEnregistree`.

## D-548 — Fieldset facultatif : « (facultatif) » une seule fois
- Date : 2026-12-07
- Portée : Fieldset (`isOptional`), libellé des champs
- Décision : Dans un `Fieldset` `isOptional`, la légende porte « (facultatif) » ; les champs du groupe ne le répètent pas.
- Raison : Retour d'Alexandre depuis OneApp (une valeur par environnement) : « (facultatif) » sur chaque ligne chargeait le panneau.
- Validation : demande d'Alexandre, 7 décembre 2026. Story `Fieldset/GroupeFacultatif`.

## D-549 — Champs : focus par la couleur du bord, sans double cadre
- Date : 2026-12-07
- Portée : tous les cadres de champ (TextInput, TextArea, Select, ComboBox, NumberField, DatePicker, SearchInput, MentionInput, InlineEdit en saisie, ColorPicker) ; remplace l'anneau de D-425 pour ces cadres
- Décision : Au focus, le bord du cadre garde son épaisseur (1 px) et prend la couleur `--focus` (accent), survol compris ; aucun anneau ni contour autour. Couleurs forcées : bord `Highlight`. Un champ en erreur garde son bord rouge. Boutons, lignes, cartes et cellules gardent l'anneau de D-425.
- Raison : L'anneau de 2 px décalé de 1 px dessinait un second cadre autour du bord du champ, jugé lourd ; le champ de saisie de la page Agent, qui colore seulement son bord, est le modèle retenu.
- Options écartées : Anneau collé au bord (épaissit le cadre) ; anneau seulement au clavier (focus invisible à la souris).
- Validation : demande d'Alexandre depuis OneApp, 7 décembre 2026. Story `TextInput/FocusBordure`.

## D-550 — Focus : un trait de 1 px sur le bord, partout
- Date : 2026-12-07
- Portée : tous les contrôles focalisables (boutons, cases, interrupteurs, menus, onglets, lignes, cellules, cartes, segments) ; remplace l'anneau de 2 px décalé de 1 px de D-425
- Décision : Le focus est un trait de 1 px à la couleur `--focus`, posé sur le bord du contrôle (`--focus-w: 1px`, `--focus-offset: -1px`) : sur un contrôle bordé, il recolore le bord ; sans bord, il dessine un cadre fin à sa limite. Les cadres de champ colorent leur bord (D-549). Un conteneur qui défile n'a plus de place à réserver (`--focus-room: 0`).
- Raison : L'anneau décalé formait un second cadre autour des contrôles, jugé lourd partout ; Alexandre veut le style du champ de la page Agent sur tous les composants.
- Options écartées : Garder l'anneau de 2 px pour les contrôles sans bord (deux styles de focus dans l'app).
- Validation : demande d'Alexandre depuis OneApp, 7 décembre 2026. Stories `Fondations/Anneau de focus`.

## D-551 — Table : la barre de défilement commence sous l'en-tête
- Date : 2026-12-07
- Portée : Table (et les grilles de l'app qui l'imitent)
- Décision : Le tableau défile seul, dans sa zone ; l'en-tête reste en haut et la piste de la barre de défilement commence sous lui (hauteur de l'en-tête). Barre fine (10 px), pouce arrondi `--line-strong`, collée au bord droit du tableau. Une page dont le contenu est un tableau prend `Page fill`.
- Raison : La barre qui longeait l'en-tête, ou celle de la page loin du tableau, et l'en-tête qui sautait au début du défilement étaient jugés laids (Usine, Secrets, Accès de OneApp).
- Options écartées : Deux zones (en-tête et corps) qui défilent séparément (colonnes désalignées au redimensionnement).
- Validation : demande d'Alexandre depuis OneApp, 7 décembre 2026.

## D-552 — Avatar : action au clic, sans fond
- Date : 2026-12-07
- Portée : Avatar
- Décision : `onPress` (avec `label`) fait de l'avatar un bouton rond : aucun fond au survol ni à la pression, le cercle reste seul ; focus clavier en trait de 1 px sur le cercle (D-550) ; info-bulle = `label`. Un avatar ne se place plus dans un IconButton.
- Raison : Dans OneApp, l'avatar du responsable d'une carte Kanban était un IconButton : son fond carré arrondi, au survol et au clic, débordait du cercle et faisait sale.
- Options écartées : Fond rond au survol (Alexandre préfère aucun effet) ; variante ronde d'IconButton (l'avatar n'est pas une icône).
- Validation : demande d'Alexandre depuis OneApp, 7 décembre 2026.

## D-553 — Bandeau de la page : filtres à gauche, actions à droite
- Date : 2026-12-07
- Portée : AppShell (`contentBar`, nouvelle option `contentBarActions`), règles de placement
- Décision : Le bandeau de la page a deux parties. À gauche (`contentBar`) : la recherche, les filtres et les sélecteurs (portée, environnement, période, regroupement). À droite (`contentBarActions`, calé par `ms-auto`) : les actions sur le contenu (ajouter, tout replier ou déplier, exporter, corriger). La même règle que la barre d'outils de `Page` (D-217).
- Raison : Retour d'Alexandre depuis OneApp (Secrets, Usine, Accès) : les boutons « Tout replier » et « Ajouter un secret » suivaient les filtres à gauche ; chaque page plaçait ses actions à sa façon.
- Options écartées : Une marge automatique posée par chaque app (une règle CSS d'app sur un composant de socle-ui).
- Validation : demande d'Alexandre, 7 décembre 2026. Story `AppShell/BandeauDeLaPage`.

## D-554 — Table : groupes repliés contrôlés par l'app
- Date : 2026-12-07
- Portée : Table (`collapsedGroups`, `onCollapsedGroupsChange`)
- Décision : L'app peut tenir l'état des groupes repliés (`collapsedGroups`) et en être avertie (`onCollapsedGroupsChange`). Elle place alors « Tout replier / Tout déplier » dans la partie droite du bandeau de la page (D-553). Sans ces options, le tableau mémorise l'état comme avant (D-272).
- Raison : Retour d'Alexandre depuis OneApp : Usine doit pouvoir tout replier ou tout déplier, comme Secrets.
- Options écartées : Un bouton « Tout replier » dans le tableau (une seconde barre au-dessus du tableau).
- Validation : demande d'Alexandre, 7 décembre 2026. Story `Table/GroupesControles`.

## D-555 — Modal `xl` : 75 % de la fenêtre
- Date : 2026-12-07
- Portée : Modal (`size="xl"`), remplace la taille fixe `xl` de D-120
- Décision : Une modale `xl` occupe 75 % de la fenêtre en largeur et en hauteur et suit son redimensionnement ; elle garde au moins 1080 × 720 px quand la fenêtre le permet, et reste dans la fenêtre sinon. Elle sert aux modales riches (réglages, tableau avec panneau de détail, fiche complète). Les choix simples gardent `sm`, `md` ou `lg`. Avec cette taille, « Agrandir / Restaurer » (`isMaximizable`) n'est plus utile.
- Raison : Retour d'Alexandre depuis OneApp : sur un grand écran, la modale de 1080 × 720 px est trop petite ; il veut environ 75 % de la fenêtre, sans bouton pour agrandir ou réduire.
- Options écartées : Une cinquième taille (deux tailles proches pour le même usage) ; plein écran (on perd le repère de la page derrière).
- Validation : demande d'Alexandre, 7 décembre 2026. Story `Modal/Tailles`.

## D-556 — Code en ligne sans fond (`bare`)
- Date : 2026-12-07
- Portée : Code (en ligne), nuance D-168
- Décision : `Code` en ligne prend une option `bare` : chasse fixe seule, sans fond ni marge, dans la couleur et sur le fond du texte qui l'entoure. Elle sert à un nom technique dans un en-tête teinté, par exemple le nom de branche d'une carte de composant sélectionnée. Le bloc garde toujours son fond.
- Raison : Retour d'Alexandre depuis OneApp : sur une carte sélectionnée, le fond gris du nom de branche (« master », « develop ») fait un carré qui jure avec la teinte de la carte ; il veut le texte sur le fond de la carte, comme le titre.
- Options écartées : Fond semi-transparent (le carré reste visible) ; texte sans chasse fixe (on perd le repère d'un nom technique).
- Validation : demande d'Alexandre, 7 décembre 2026. Story `Code/SansFond`.

## D-557 — Choix du modèle : pastille du harnais pour un nouvel agent
- Date : 2026-12-07
- Portée : ChatOptions (assemblage du choix du modèle). Remplace D-450 sur un point : pour un nouvel agent, le harnais ne se déduit plus du modèle.
- Décision : pour un nouvel agent (conversation pas encore commencée), une pastille « Harnais » vient avant celle du modèle : le nom du harnais (le fournisseur), menu à une section « Harnais » à choix coché. Le menu du modèle ne montre alors que les modèles de ce harnais. Changer de harnais prend son modèle par défaut et remet l'effort à « Par défaut ». Une fois la conversation commencée, D-450 s'applique sans changement (harnais fixé, autres harnais inactifs dans le menu du modèle).
- Raison : demande d'Alexandre depuis OneApp (« Lancer un agent ») : le harnais est un choix à part entière, qu'il veut voir et changer d'un coup d'œil, sans chercher dans un menu de modèles rangés par harnais.
- Options écartées : garder une seule pastille de modèle rangée par harnais (le harnais n'est pas visible) ; un `Select` de harnais au-dessus de la saisie (hors de la rangée d'options, casse D-371).
- Validation : demande d'Alexandre, 7 décembre 2026, déjà en place dans OneApp (5e0b9e37). Story `Simulations › Choix du modèle (D-450) › NouvelAgentHarnais`.

## D-558 — DocumentViewer : document gardé sous `<Activity>`
- Date : 2026-12-07
- Portée : DocumentViewer (chargement de la source)
- Décision : pour une même source (`src` ou `data`, `name`, `type`, essai), le document ouvert est gardé d'un passage à l'autre de l'effet de chargement. Une vue cachée par `<Activity>` de React puis remontrée retrouve son document tel quel : pas d'état de chargement, pas de nouvelle lecture du PDF, même page, même défilement. Le document est libéré au changement de source, ou 5 minutes après la disparition de la vue (cas du démontage, que l'effet ne distingue pas d'une vue cachée). Une lecture encore en cours à la disparition n'est pas gardée.
- Raison : OneApp garde ses vues montées sous `<Activity>` ; l'aperçu PDF était la seule vue qui perdait son état en revenant (retour en haut, page 1, relecture).
- Options écartées : libérer seulement au démontage (non détectable depuis un effet sous `<Activity>`) ; ne jamais libérer (fuite de mémoire du moteur PDF à chaque démontage).
- Validation : besoin du fil Latence/État de OneApp, 7 décembre 2026. Story `DocumentViewer/SousActivity`.

## D-559 — Formulaires : 16 px entre deux champs, 8 px sous une légende
- Date : 2026-12-07
- Portée : Fieldset, PageSection. Remplace l'écart de 12 px de Fieldset.
- Décision : dans un `Fieldset`, les champs sont empilés à 16 px, et la légende est à 8 px du premier champ. Dans une `PageSection` prête, les blocs enfants (champs, groupes, tableaux) sont empilés à 16 px. C'est l'écart de `FormPage`, qui devient la règle partout, dans les deux densités.
- Raison : retour d'Alexandre sur l'éditeur de profil d'Accès dans OneApp : légende collée au premier champ, cases et champs serrés, formulaire « illisible ».
- Options écartées : laisser chaque app espacer ses champs (CSS maison, interdit) ; 12 px (trop serré en desktop, constaté).
- Validation : demande d'Alexandre, 7 décembre 2026. Story `Fieldset/ParDefaut` (mesure des écarts).

## D-560 — Champs : 16 px entre deux champs, quel que soit leur conteneur
- Date : 2026-12-07
- Portée : tous les champs (TextInput, TextArea, Select, ComboBox, NumberField, DatePicker, CheckboxGroup, RadioButtonGroup, CodeField, FileUpload, Fieldset…). Étend D-559.
- Décision : chaque champ porte la classe `socle-field`. Deux champs qui se suivent (même séparés par un élément invisible, comme le `<template>` d'un `Select`) sont à 16 px, et un bouton qui suit des champs aussi, dans n'importe quel conteneur : section de `Drawer`, corps de `Modal`, simple `div`. Dans une pile flex ou grid, l'écart du conteneur décide, et la marge s'efface (Fieldset, PageSection, rangée de champs courts). La règle est hors couche, dans `styles.css` : aucun utilitaire ne l'annule.
- Raison : retour d'Alexandre sur le panneau d'une variable de Secrets dans OneApp : dans une section de panneau, le champ « Clé » était collé au champ « Secret », alors que le `Fieldset` des valeurs était espacé.
- Options écartées : un conteneur de pile à ajouter par l'app (oubliable, la règle doit tenir seule) ; une pile flex dans chaque section de `Drawer` (casse les lignes de propriétés, qui se suivent sans écart).
- Validation : demande d'Alexandre, 7 décembre 2026. Story `Drawer/ChampsEspaces` (mesure de l'écart).

## D-561 — Actions des gabarits dans la barre du haut
- Date : 2026-12-03 (publiée en 1.43.0 hors suite pour Alfred), reprise en 1.66.0 le 2026-12-07
- Portée : AppShell, Page, ListPage (précise D-217 et D-111 pour la zone `header` de `ListPage`)
- Décision : `TopBarActionsProvider`, facultatif, posé par l'app autour du gabarit. Dessous, `Page` et `ListPage` remettent leurs `actions` à la barre du haut (`onChange`) au lieu de les dessiner ; l'app les rend en `ActionBar` zone `topbar`. `Page` n'a plus de barre d'outils sans `toolbar`. `ListPage` n'a plus d'en-tête : le titre est déjà dans la barre du haut, la description n'est pas affichée (Q1 A) ; liste vide, l'action principale reste seulement dans l'état vide (D-176). Les actions remises sont stables ; une action appelle sa dernière version, puis `onActionDone` ou `onActionError`. Sans fournisseur, rien ne change. `DetailPage` ne change pas.
- Rapport à D-498 : `AppShell.PageBar` couvre une page rendue dans l'arbre d'AppShell ; `TopBarActionsProvider` couvre un gabarit rendu ailleurs (iframe d'Alfred), qui remet ses actions à l'app. Avec `toolbarAppearance="band"` (D-532), le bandeau n'apparaît que pour `toolbar`.
- Raison : demande de l'utilisateur dans Alfred ; deux actions coûtaient un second bandeau sous la barre du haut, qui en avait la place.
- Options écartées : changer seulement les règles d'Alfred (les pages existantes à réécrire) ; garder l'en-tête de `ListPage` quand il a une description (B).
- Validation : par l'utilisateur, 2026-12-03 (approche « automatique », Q1 A) — docs/validation/components/BarreDuHaut-actions-v1.html. Stories `PageComposee`, `EchecDuneAction`, `PageQuittee`, `ListeSansEnTete`, `ListeVide`, `SansFournisseur`.

## D-562 — NodeDiagram : schéma de blocs et de flèches
- Date : 2026-12-07
- Portée : nouveau composant `NodeDiagram`.
- Décision : socle dessine les schémas de blocs reliés par des flèches (C4, flux) : cadre qui défile et zoome (Ctrl+molette), barre d'outils posée en haut à droite, cadre pointillé du système, blocs (type, titre, détail ; externe en pointillé, à compléter en rouge), flèches avec verbe. Les blocs et les flèches s'ouvrent au clic ou à Entrée, se déplacent (glisser, Alt+flèches, sur une grille) et se relient (glisser depuis une pastille). L'app place les blocs et trace les flèches. Option `fill` : le cadre remplit la hauteur de son parent et le dessin s'y ajuste entier.
- Raison : OneApp dessinait son schéma C4 avec 320 lignes de CSS maison, et la pleine hauteur demandait des règles locales. Aucun CSS ne reste dans l'app (décision du 7 décembre 2026).
- Options écartées : Mermaid (pas de déplacement à la souris, placement imposé) ; un canevas générique sans blocs (chaque app redessinerait blocs et flèches).
- Validation : demande d'Alexandre, 7 décembre 2026. Stories `NodeDiagram/ParDefaut`, `PleineHauteur`, `Vide`.

## D-563 — Champs : une rangée de champs compte comme un champ
- Date : 2026-12-07
- Portée : règle d'écart des champs (D-560) ; Checkbox, Toggle, SegmentedControl.
- Décision : un bloc qui contient directement des champs (rangée de champs côte à côte, groupe de l'app) compte comme un champ pour l'écart de 16 px, avant comme après. La case seule, l'interrupteur et le `SegmentedControl` sont aussi des champs (`socle-field`). Dans une pile flex ou grid, l'écart du conteneur décide toujours.
- Raison : retour d'Alexandre sur la modale Secrets d'un composant : le choix de portée (Produit, Composant) était collé au champ Secret.
- Options écartées : demander à l'app une enveloppe d'empilement (oubliable) ; ne traiter que le `SegmentedControl` (la rangée de champs restait collée).
- Validation : demande d'Alexandre, 7 décembre 2026. Story `Drawer/RangeeDeChamps` (mesure des écarts).

## D-564 — LogViewer : erreurs ouvertes au départ, barre d'état de l'app, suivi signalé
- Date : 2026-12-07
- Portée : `LogViewer`.
- Décision : trois options facultatives. `defaultErrorsOpen` ouvre la liste des erreurs au départ. `status` ajoute le texte de l'app dans la barre d'état, après les compteurs (heure de mise à jour, « Nouveau job » avec « Suivre »). `onFollowChange` dit à l'app quand le suivi de la fin est suspendu ou repris, pour passer à la source suivante (job CI suivant) quand l'utilisateur suit la fin.
- Raison : OneApp gardait son propre lecteur de journal (266 lignes de CSS maison) pour ces trois besoins des logs CI et conteneur. Aucun CSS ne reste dans l'app (décision du 7 décembre 2026).
- Options écartées : une barre d'état entière fournie par l'app (les compteurs se dupliqueraient) ; un changement de source géré par socle (la notion de job appartient à l'app).
- Validation : demande d'Alexandre (zéro CSS maison), 7 décembre 2026. Story `LogViewer/SourceSuivante`.

## D-565 — TreeView virtualisé au-delà de 100 nœuds, Table au-delà de 50 lignes
- Date : 2026-12-07
- Portée : `TreeView` ; seuil de `Table` (D-474) ; `List` (D-475) inchangé.
- Décision : au-delà de 100 nœuds connus, `TreeView` passe par le `Virtualizer` de React Aria (`ListLayout`, lignes de hauteur fixe `--row-h`, marge de 4 px tenue par la mise en page). Seules les lignes visibles existent dans la page. Le seuil compte les nœuds connus, pas les lignes dépliées : déplier ne fait pas basculer l'arbre. La plage Maj et la flèche droite (premier enfant) suivent l'ordre affiché calculé sur `nodes`, plus la page. `Table` passe en lignes virtuelles dès 51 lignes au lieu de 101 ; l'apparence ne change pas (comparaison d'images à 90 lignes).
- Raison : la collection React Aria se met à jour d'un bloc, hors transition (`useSyncExternalStore`) ; plus elle crée de lignes dans la page, plus le clic bloque. Mesure en build de production, 1 000 nœuds remplacés dans une transition : 212 ms dont une tâche de 180 ms avant, 30 ms sans tâche longue après. `Table` était déjà virtualisé (D-474) : 3 000 lignes remplacées en 80 à 95 ms, avec au plus une tâche de 50 à 60 ms ; 90 et 400 lignes sans tâche longue. Montage d'une table de 90 lignes dans une transition, processeur ralenti 4 fois : 76 à 90 ms dont une tâche de 66 à 74 ms en `<table>` natif, 46 à 54 ms sans tâche longue en lignes virtuelles.
- Options écartées : différer `rows` ou `nodes` par `useDeferredValue` dans le composant (une mise à jour déjà en transition n'est pas différée, et la mise à jour de la collection reste synchrone) ; une copie de la collection de React Aria (à maintenir à chaque version).
- Validation : demande d'Alexandre (latence de navigation de OneApp), 7 décembre 2026. Stories `TreeView/Volume` et `Mesures/Rendu`.

## D-566 — EventTimeline : frise d'événements par source
- Date : 2026-12-07
- Portée : `EventTimeline` (nouveau).
- Décision : `EventTimeline` trace les événements d'une période, une ligne par source (nom de 100 px, piste de 560 px au moins), un point de 10 px par événement placé à sa date (entre 2 % et 98 % de la piste), au ton du verdict. Le point choisi grossit (`aria-pressed`) ; l'app montre son détail sous la frise. Un seul arrêt de Tab ; ← → dans la ligne, ↑ ↓ vers le point le plus proche dans le temps sur la ligne voisine. Chargement (`Spinner` et barre qui court sur la piste) et erreur (icône d'alerte) par source.
- Raison : l'historique d'un produit de OneApp était une frise maison (classes `history-*`, positions en `style`) ; la règle « zéro CSS maison » la renvoie au socle. `Chart` compare des quantités et ne place pas des événements isolés.
- Options écartées : `Chart type="line"` (une valeur par catégorie, pas d'événement daté) ; une liste (on ne voit plus ce qui arrive ensemble).
- Validation : demande d'Alexandre (purge du CSS maison de OneApp), 7 décembre 2026. Stories `EventTimeline/ParDefaut`, `EventTimeline/Clavier`, `EventTimeline/Chargement`.

## D-567 — IconPicker et HuePicker : choix d'une icône ou d'une teinte
- Date : 2026-12-07
- Portée : `IconPicker`, `HuePicker` (nouveaux).
- Décision : une grille de vignettes carrées (32 px, `sm` 28 px, écart 4 px), rayon `--radius-md`. Au repos : bord transparent, icône `--fg-2` ; survol : fond `--hover` ; choisie : bord `--accent`, fond `--selected`, icône `--accent`. Moteur `RadioGroup` de React Aria : un seul arrêt de Tab, les flèches déplacent et choisissent. Chaque vignette est nommée (icône : libellé de l'app ; teinte : nom lu dans les messages) et montre ce nom en info-bulle (500 ms au survol, tout de suite au focus clavier). `HuePicker` propose les teintes d'identité `--hue-*` (D-466), une pastille de 18 px par teinte. Libellé visible au-dessus, sans mention « facultatif » ; `hideLabel` le cache quand le contexte le donne.
- Raison : OneApp choisissait l'icône et la couleur d'un produit, l'icône d'une commande et celle d'un environnement avec un `ChoiceButton` maison et ses règles CSS ; la règle « zéro CSS maison » les renvoie au socle. `ColorPicker` travaille en hexadécimal, pas sur les teintes d'identité ; `SegmentedControl` s'arrête à 7 options et montre un libellé.
- Options écartées : étendre `ColorPicker` (valeurs hexadécimales, nuancier des graphiques) ; `SegmentedControl` en icônes seules (rail de champ, 7 options au plus).
- Validation : demande d'Alexandre (purge du CSS maison de OneApp), 7 décembre 2026. Stories `IconPicker/ParDefaut`, `IconPicker/Teintes`, `IconPicker/Compact`.

## D-568 — Noms des composants pour le profilage ; menu sans page courante
- Date : 2026-12-07
- Portée : tous les composants, patterns et gabarits exportés ; `Sidebar`.
- Décision : chaque composant exporté porte un `displayName` égal à son nom d'export ; un sous-composant attaché prend le nom composé (« Sidebar.Item », « DropdownMenu.Submenu »). Une page sans entrée de menu passe un `selectedId` qui ne correspond à aucune ligne (`""` compris) : aucune ligne n'est alors sélectionnée ni `aria-current`.
- Raison : demande du fil de mesure du lag Windows de OneApp : en build minifiée, le profileur de React montrait des noms d'une lettre ; et le surlignage du menu semblait rester sur la page précédente en ouvrant la page Performance.
- Options écartées : garder les noms de fonction (perdus à la minification) ; désactiver la minification des noms dans l'app (bundle plus lourd, ne vaut que pour une app).
- Validation : demande relayée par le coordinateur, 7 décembre 2026. Story `Sidebar/PageHorsMenu`.

## D-569 — Coût des interactions : écouteurs partagés, pas de `:has()` d'état, animations sur le compositeur
- Date : 2026-12-07
- Portée : OverflowTooltip, HintTooltip, TruncatedText, SegmentedControl, IconPicker, ColorPicker ; actions de ligne de Sidebar, Table, List, TreeView ; Card ; barre `socle-reload`.
- Décision :
  - une info-bulle de survol ne pose aucun écouteur par élément : un seul écouteur par type (`pointerover`, `pointerout`, `pointerdown`, `focusin`, `focusout`, `keydown`) sur le document, partagé par toutes ; la bulle n'est montée que quand elle s'ouvre ;
  - un style qui dépend de l'état d'un descendant (focus, survol, menu ouvert) ne passe pas par `:has()` : le composant pose un attribut sur l'ancêtre (`data-menu-open` sur la ligne d'un menu ouvert, `data-hovered` et `data-pressed` sur une carte), ou utilise `:focus-within` ;
  - une animation sans fin n'anime que `transform` ou `opacity`.
- Raison : mesure du fil « lag Windows » de OneApp : 1 066 écouteurs sur la page d'un produit, dont 162 posés par les info-bulles de texte coupé (six par texte, plus une bulle fermée montée pour chacun) ; 70 règles `:has()`, dont une vingtaine recalculées à chaque focus ou survol ; une barre de chargement animée sur `left`, qui refaisait la mise en page à chaque image.
- Options écartées : garder les écouteurs et retirer les info-bulles (perte du texte complet) ; `:has()` limité par `@supports` (même coût là où il est supporté).
- Validation : demande d'Alexandre relayée par le coordinateur, 7 décembre 2026. Stories `Card/Bouton` (anneau sur le pseudo-élément), `Table/*` et `Sidebar/*` (actions de ligne).

## D-570 — Aucune mesure de mise en page pendant le rendu
- Date : 2026-12-07
- Portée : `AppShell` (poignée du panneau de détail) ; règle pour tout composant.
- Décision : un composant ne lit jamais une taille ou une position (`getBoundingClientRect`, `offsetWidth`…) pendant son rendu. Il la lit dans un `ResizeObserver`, un effet ou au début d'un geste (`pointerdown`, touche), et garde le résultat dans un état. La poignée du panneau de détail suit cette règle : `aria-valuenow` et `aria-valuemax` viennent d'un `ResizeObserver` sur le panneau et la zone principale.
- Raison : mesure du fil « lag Windows » de OneApp : AppShell se rend 3 à 4 fois par navigation, et chaque rendu lisait deux largeurs, ce qui forçait une mise en page de toute la fenêtre : environ 20 ms sur 95 ms, processeur ralenti 4 fois.
- Options écartées : mémoriser la lecture par rendu (la mise en page forcée reste) ; retirer `aria-valuemax` (le lecteur d'écran ne connaît plus la borne).
- Validation : demande relayée par le coordinateur, 7 décembre 2026. Stories `AppShell/*` (poignée au clavier et à la souris).

## D-571 — Ne monter que les actions de ligne visibles
- Date : 2026-12-07
- Portée : `Sidebar` (actions et actions rapides des éléments et sections), `Table`, `List`, `TreeView` ; nouveau module interne `lib/rowActivity`.
- Décision : les actions d'une ligne ne sont montées que lorsque la ligne est survolée, contient le focus ou a son menu ouvert ; `Table`, `List` et `TreeView` les gardent aussi tant que la ligne est sélectionnée. L'enveloppe des actions reste dans le DOM avec ses classes : sa place reste réservée, la hauteur et la largeur ne bougent pas. Un seul jeu d'écouteurs capturés sur le document (`pointerover`, `pointerdown`, `pointerout`, `focusin`, `focusout`) sert toutes les lignes. Un clic droit, un appui long ou Maj+F10 activent la ligne de façon synchrone avant de chercher son bouton « … ». Une sortie du pointeur sans cible suivante attend 50 ms, annulée par le survol suivant. Au pointeur grossier (tactile), les actions restent montées.
- Raison : demande « ne monter que le visible » du fil « lag Windows » de OneApp : une liste de 100 lignes gardait 100 barres d'actions cachées (boutons, info-bulles, menus, écouteurs), rendues à chaque navigation.
- Options écartées : `content-visibility` (les éléments restent montés et écoutés) ; un écouteur de survol par ligne (autant d'écouteurs que de lignes).
- Validation : demande validée par Alexandre, relayée par le coordinateur, 7 décembre 2026. Stories `Sidebar/ActionsAuSurvol`, `HauteurStable`, `ActionRapide`, `ActionDeSection`, `ActionsALaPlaceDeLEtat`, `Table/ActionsDeLigne`, `ActionsSansSelection`, `AppuiLong`, `List/AppuiLong`, `TreeView/Actions`, `ListPage/ActionsDeLigne`.

## D-572 — Mêmes props, aucun rendu
- Date : 2026-12-07
- Portée : `Table`, `TreeView`, `List`, `TagGroup`, `Select`, `CommandPalette`, `TileGrid`, `Sidebar.Item`, `Sidebar.TreeItem`.
- Décision : ces composants sont exportés sous `React.memo` (comparaison superficielle des props). Le contenu d'une ligne de `TreeView` et de `Sidebar.TreeItem` est un composant mémoïsé, rendu par la fonction de `TreeItemContent` de React Aria : quand la sélection, le survol ou le focus change, React Aria redessine ses lignes, mais leur contenu (libellé, info-bulle, actions) ne se recalcule que pour les lignes dont les props changent. `Table` gardait déjà ses lignes en cache (`items` et `dependencies` de React Aria) ; `List` et `TileGrid` aussi.
- Raison : mesure du fil « lag Windows » de OneApp en build de production : `Table` se redessinait 798 fois sur 1 300 rendus dans l'Usine et 870 sur 1 180 dans Accès avec des props identiques ; un arbre faisait environ 130 rendus par changement de sélection.
- Options écartées : mémoïser les `Row` et `Cell` de React Aria (leurs composants lisent l'état de sélection par contexte et se redessinent de toute façon ; seul leur contenu peut être épargné) ; une comparaison profonde des props (plus coûteuse que le rendu qu'elle évite).
- Contrat pour l'app : des props stables (fonctions par `useCallback` ou hors du composant, tableaux par `useMemo`). Sinon `React.memo` ne sert à rien, sans rien casser.
- Validation : demande d'Alexandre relayée par le coordinateur, 7 décembre 2026. Stories `Table/SansRenduInutile` (3 rendus du parent, 0 rendu du tableau ; 0 cellule recalculée en changeant de ligne) et `TreeView/SelectionSansRenduInutile` (au plus 2 contenus redessinés au lieu de 33).

## D-573 — Les zones hors écran ne coûtent rien
- Date : 2026-12-07
- Portée : `Page.Section` (et `DetailPage.Section`), `Drawer.Section`, sections de `SettingsPage` et de `FormPage`, groupes de `List` ; constante interne `lib/offscreen`.
- Décision : ces zones portent `content-visibility: auto`, `contain-intrinsic-size: auto 240px` et `overflow-clip-margin: 8px`. Hors écran, le navigateur saute leur style, leur mise en page et leur dessin. `auto` garde la dernière hauteur mesurée : la barre de défilement ne saute pas. La marge de découpe laisse passer les anneaux de focus et les ombres, que le confinement de dessin couperait sinon. Le contenu reste dans l'arbre d'accessibilité, la recherche de la page et l'ordre de tabulation. Les menus, info-bulles et fenêtres sont rendus en portail : le confinement ne les coupe pas.
- Pas de `content-visibility` sur : les lignes de `Table` (une ligne de tableau n'accepte pas le confinement de taille), les listes de plus de 100 lignes (déjà virtualisées, D-474, D-475, D-565), les cartes (petites, et leur grille se mesure au rendu). Pas de `contain: layout` sur les zones de l'AppShell : un élément `position: fixed` d'une app s'y placerait contre la zone, plus contre la fenêtre.
- React Compiler : l'app compile son propre code, pas `node_modules` ; socle-ui fonctionne donc tel quel avec une app compilée. Le contrôle `eslint-plugin-react-hooks` 7.1.1 (règles du compilateur) relève 205 écarts dans 43 fichiers de socle-ui, surtout des lectures de `ref.current` pendant le rendu (`LogViewer` 59, `AppShell` 54) : si socle-ui était un jour compilé, ces composants seraient laissés tels quels par le compilateur, sans erreur. Les corriger fera un lot à part.
- Raison : demande d'Alexandre relayée par le coordinateur (lot « content-visibility et contain »), 7 décembre 2026 : sous WebView2, le calcul du style et de la mise en page des zones invisibles pèse sur chaque navigation.
- Validation : 987 stories vertes ; contrôle visuel dans OneApp (réglages, panneau de détail).

## D-574 — Règles de performance écrites et contrôlées
- Date : 2026-12-07
- Portée : tout le dépôt ; `AGENTS.md`, `CLAUDE.md`, `scripts/check-perf.js`, `scripts/perf-baseline.json`.
- Décision : les règles tirées des lots D-568 à D-573 sont écrites dans `AGENTS.md`, lu par les agents. Ce qui peut se contrôler est contrôlé par `scripts/check-perf.js` dans `npm run check`. Le `displayName` d'un composant exporté est obligatoire. Les autres règles sont sous cliquet par fichier : écarts aux règles de React Compiler (`eslint-plugin-react-hooks` 7.1.1, règles `refs`, `set-state-in-effect`, `immutability`…), `:has()` et `has-[…]`, écouteurs sur `document` et `window` hors module partagé, composants exportés hors `React.memo`. Un compte peut baisser, jamais monter.
- Relevé du 7 décembre 2026 : 205 écarts React Compiler (dont `LogViewer` 59, `AppShell` 54), 137 composants hors `React.memo`, 40 écouteurs globaux, 9 `:has()`.
- Raison : demande d'Alexandre relayée par le coordinateur, 7 décembre 2026 : que les futurs composants respectent ces règles sans qu'on les rappelle.
- Options écartées : corriger d'un coup les 205 écarts et passer les 137 composants sous `React.memo` (lot trop large pour un seul changement ; le cliquet les fait baisser au fil des modifications) ; une simple règle écrite (rien ne la fait respecter).
## D-575 — Actions des gabarits sous `TopBarActionsProvider` : Actualiser en haut, le reste dans le bandeau
- Date : 2026-12-07
- Portée : AppShell (`TopBarActionsProvider`), Page, ListPage, layout-rules. Précise D-561 avec D-553.
- Décision : Sous `TopBarActionsProvider`, `Page` et `ListPage` remettent à la barre du haut seulement l'action de l'app pour la vue, Actualiser (`kind: "refresh"`). Les actions du contenu (ajouter, exporter, tout replier) restent à droite d'un bandeau gris ; la recherche, les filtres et les sélecteurs à gauche. Ce bandeau a l'aspect, les écarts (4 px) et la hauteur de `AppShell contentBar` (D-533, D-538). `Page` prend l'aspect `band` par défaut sous le fournisseur ; `ListPage` y met sa recherche, ses filtres et ses actions.
- Raison : Retour d'Alexandre dans Alfred : « Nouvelle réunion » et Actualiser se suivaient dans la barre du haut, sans l'écart du socle, alors que les actions propres au contenu vont dans le bandeau gris (D-553), comme dans OneApp. Le bandeau est du socle : l'app l'importe, et un changement du socle y arrive seul.
- Options écartées : toutes les actions dans la barre du haut (D-561 seul) ; Actualiser dans le bandeau (la barre du haut garde les actions de l'app pour la vue, D-533) ; un bandeau dessiné par l'app autour de la page.
- Validation : demande d'Alexandre, 7 décembre 2026. Stories `PageComposee`, `ListeSansEnTete`.
- Note : publiée d'abord sur `main` sous le numéro D-562 (socle-ui 1.67.0), pris en parallèle par `NodeDiagram` ; reprise en 1.76.0.
## D-583 — `WindowFrame` : fenêtre secondaire avec la barre de titre de socle
- Date : 2026-12-07
- Portée : nouveau gabarit WindowFrame ; AppShell (boutons de fenêtre extraits dans un module interne partagé). Après D-020, D-370, D-422, D-458, D-459.
- Décision : une fenêtre secondaire sans barre native (log, console, document détaché) prend `WindowFrame`. Sa barre est celle d'`AppShell` réduite au titre : 44 px, titre centré, boutons Windows dessinés à droite (146 px réservés de chaque côté), 78 px réservés de chaque côté sur macOS, rien en plein écran macOS, pas de barre sur le web. Glisser déplace, double-cliquer agrandit ou restaure ; les boutons ne déplacent jamais. Les actions viennent de `windowControls` du provider ; socle n'appelle aucune API de fenêtre.
- Raison : demande d'Alexandre, 7 décembre 2026 : le log CI de OneApp doit s'ouvrir dans une vraie fenêtre détachée, avec les boutons et le double-clic de l'app, sur Mac et Windows. Les fenêtres secondaires s'affichaient sans boutons.
- Options écartées : garder la barre native (aspect différent de l'app) ; `AppShell` sans menu (trop lourd pour une seule vue) ; une barre dessinée par l'app (aucun CSS dans les apps).
- Validation : stories `Templates/WindowFrame`.

## D-576 — Mise en page des apps par Stack, Text et VisuallyHidden
- Date : 2026-12-07
- Portée : nouveaux composants `Stack`, `Text`, `VisuallyHidden`. Complète D-009 et D-010.
- Décision : une app pose ses blocs, ses textes courants et ses annonces avec ces composants, sans classe Tailwind ni CSS à elle. `Stack` : flex sans largeur minimale ; écarts 0, 4, 8, 12, 16 ou 24 px ; `fill` (place restante, toute la hauteur), `scroll`, `padding`, `width="reading"` (760 px centrés), `divided` (trait `--line`, 8 px de part et d'autre), `collapseEmpty`, `height` (mesurée par l'app), `as`, `rootRef`. `Text` : tailles 12, 13, 15 et 20 px, tons `default`, `muted`, `subtle`, `danger`, `warning`, `success`, graisses ; un titre `h1`–`h3` prend `--fw-heading`. `VisuallyHidden` : texte lu seulement, `live` pour une annonce polie. Aucune couleur, aucun fond, aucun bord : une surface reste un composant (`Card`, `Alert`, `Drawer`).
- Raison : Alexandre veut zéro ligne de CSS custom dans Alfred (7 décembre 2026). Alfred avait son propre `Stack`, `Row` et `Text` en Tailwind (`@alfred/kit`) et une quarantaine de classes de mise en page.
- Options écartées : garder Tailwind pour assembler les écrans (D-009) — il laisse chaque app réécrire ses piles ; une grille générique (`PageGrid` suffit).

## D-577 — Listes en texte courant : BulletList et DescriptionList
- Date : 2026-12-07
- Portée : nouveaux composants `BulletList`, `DescriptionList`.
- Décision : `BulletList` pose une puce par élément, 4 px entre deux lignes, mots longs coupés. `DescriptionList` pose des paires libellé (`--fg-2`, colonne de 120 px au moins) et valeur, 16 px entre colonnes, 8 px entre lignes, hors du panneau de détail (`PropertyRow` y reste).
- Raison : les fiches de modules et les modales d'Alfred les dessinaient en HTML et Tailwind.

## D-578 — IconButton en activité : lecture et micro ouvert
- Date : 2026-12-07
- Portée : `IconButton` (`activity`, `level`).
- Décision : `activity="playing"` fait battre l'icône (opacité 45 % à mi-cycle, 1,2 s) ; `activity="recording"` entoure le bouton d'un anneau `--danger` à 35 %, de 1 à 5 px selon `level` (0 à 1), mis à jour toutes les 80 ms. L'anneau est porté par une enveloppe : l'info-bulle garde le bouton pour déclencheur. Mouvement coupé si l'utilisateur réduit les animations ; l'anneau reste.
- Raison : la voix d'Alfred le faisait dans `voice.css`.

## D-579 — RegionPicker : désigner une zone d'une capture
- Date : 2026-12-07
- Portée : nouveau composant `RegionPicker`.
- Décision : calque plein écran (`z-index` 70, dans `document.body`) qui montre la capture sur `--surface`. Avant le tracé, tout est voilé de `--scrim` ; pendant, seule la zone reste claire, cerclée de 2 px `--danger`. La zone est rendue en pixels de l'image. Un geste de moins de 6 px ne désigne rien. Barre en bas, centrée : consigne, « Annuler », bouton principal « Toute l'image » (libellé réglable). Échap annule ; Entrée prend toute l'image. `onLayer` laisse l'app exclure le calque d'une analyse de la page.
- Raison : « Corriger un élément » d'Alfred le faisait dans `ui-fix.css`. La barre est en bas : le haut de la fenêtre est souvent ce qu'on veut encadrer.

## D-580 — Pages servies en iframe : FrameView, FrameDocument, OffscreenStage
- Date : 2026-12-07
- Portée : nouveaux composants `FrameView` (et `FrameView.Layer`), `FrameDocument`, `OffscreenStage` (et `OffscreenStage.Viewport`) ; règles `[data-socle-frame]` de `styles.css`.
- Décision : `FrameView` pose une iframe sans bord, sur `--surface`, qui remplit sa zone ; ses calques (`FrameView.Layer`) couvrent une zone en pixels de l'hôte, rognée par un `clip-path` de l'app, cachés ou inertes sans être démontés. `FrameDocument` marque `<html data-socle-frame>` : le document prend toute la hauteur de l'iframe, `body` ne défile pas, `#root` défile et son enfant prend toute la place. `OffscreenStage` rend des vues de taille fixe hors de l'écran, inertes et cachées aux lecteurs d'écran, pour une capture.
- Raison : les pages de modules d'Alfred sont servies dans des iframes ; leur cadre (`frame.css`), l'hôte et les captures étaient en CSS et en Tailwind d'Alfred.

## D-581 — Gabarit OnboardingPage
- Date : 2026-12-07
- Portée : nouveau gabarit `OnboardingPage`.
- Décision : écran d'accueil hors de l'app, comme `LoginPage` : panneau de 600 px au plus, centré sur `--surface-side`, bord `--line`, ombre `--shadow-md`, 24 px de marge intérieure, 16 px entre les blocs. De haut en bas : fermer (facultatif), avancement (`ProgressIndicator`), titre `h1` en 20 px, introduction en `--fg-2`, contenu, pied (boutons secondaires à gauche, principal à droite).
- Raison : l'accueil d'Alfred le dessinait en Tailwind.

## D-582 — ChatPage : titre, cadre étroit, colonne de suivi
- Date : 2026-12-07
- Portée : `ChatPage` (`title`, `layout`, `aside`, `asideLabel`, `rootRef`).
- Décision : `title` pose le titre de la conversation en tête de la barre, 420 px au plus. `layout="container"` : barre compacte (6 × 12 px, trait dessous, actions à droite), pied sur toute la largeur avec 12 px de marge, borné à 70 % de la hauteur, qui défile. `aside` : colonne de droite de `--detail-w`, trait à gauche, défilement propre (fenêtre de l'agent détachée, sans AppShell). `rootRef` donne la page à l'app (zone de dépôt).
- Raison : la page Agent d'Alfred le faisait dans `agent.css`.

## D-584 — Base du document facultative : socle-ui/base.css
- Date : 2026-12-07
- Portée : nouvelle entrée `socle-ui/base.css` (export de `package.json`, contrôle de `scripts/check.js`). Complète D-010.
- Décision : `base.css` porte la remise à zéro de Tailwind (preflight : `box-sizing: border-box`, marges à zéro, images en bloc, `[hidden]` caché même sur un élément flex) et les polices par défaut des tokens. Elle est facultative : une app l'importe avant `styles.css` quand elle n'a plus de feuille à elle. Sans elle, Socle ne touche toujours pas aux styles globaux.
- Raison : Alfred retire Tailwind et sa propre feuille (« zéro ligne de CSS custom », Alexandre, 7 décembre 2026). Sa coquille et le cadre de ses pages reposaient sur la remise à zéro de Tailwind.
- Options écartées : mettre la remise à zéro dans `styles.css` (elle changerait les apps qui gardent leurs propres styles globaux) ; la laisser à chaque app (une feuille de plus à écrire).

## D-585 — SortableList : ranger des lignes au contenu libre
- Date : 2026-12-07
- Portée : nouveau composant `SortableList`, sur `lib/reorder` et `DragHandle`.
- Décision : une `ul` nommée dont chaque ligne reçoit de l'app son contenu et une poignée `DragHandle` à poser au début. Au glisser (après 4 px), un aperçu suit le pointeur et l'ordre change en direct ; la ligne d'origine passe à 40 %. Au clavier, Espace saisit, les flèches déplacent, Entrée dépose ; la position est annoncée. `onReorder(ids, movedId)` ; une promesse rejetée remet l'ordre d'avant. `nested` met un retrait de 24 px (onglets d'une page). Pas d'indicateur de dépôt.
- Raison : la fiche d'un module dans Alfred range ses pages et leurs onglets, avec des choix de compte et un menu sur chaque ligne : `List` (titre, sous-titre, deux actions) ne les porte pas. Alfred le faisait avec `modules.css`.
- Options écartées : ouvrir `List` à un contenu libre (sa ligne reste normée) ; une ligne d'indicateur de dépôt (l'ordre en direct suffit, comme `MessageQueue` et `Drawer`).

## D-586 — ProgressBar : barre seule et avancement en clair
- Date : 2026-12-07
- Portée : `ProgressBar`, options `hideLabel` et `valueText`.
- Décision : `hideLabel` retire la ligne de libellé et de valeur ; le libellé reste le nom accessible. `valueText` dit l'avancement en clair (« 3 tables sur 5 ») et remplace la valeur affichée et lue.
- Raison : OneApp montre une barre dans une ligne de panneau ou de réglage qui nomme déjà la tâche, avec un avancement lu en clair ; il le faisait avec `progress-bar.css`.
- Options écartées : un composant de barre seule à part (même rôle, même rail) ; un libellé vide (plus de nom accessible).

## D-587 — InlineEdit : saisie et affichage fournis par l'app
- Date : 2026-12-07
- Portée : `InlineEdit`, générique `<T = string>`, options `children` et `renderEditor`.
- Décision : `children` remplace l'affichage au repos ; un clic sur un de ses liens ou boutons garde son action. `renderEditor({ value, setValue, commit, pending, label })` remplace le champ de texte par un contrôle socle-ui ; InlineEdit garde Entrée (Mod+Entrée en `multiline`), Échap, l'enregistrement au départ du focus (pas vers une surcouche du contrôle), la comparaison avant l'enregistrement et l'échec qui garde la saisie ouverte avec `actionFailed`. Le contrôle perd le focus avant d'être retiré : un champ qui relit sa saisie au blur (`NumberField`) le fait dans l'événement.
- Raison : les champs d'un ticket dans OneApp (résumé avec mentions, description, champs de liste, durée, rang) se modifient sur place avec ces contrôles ; OneApp le faisait avec son propre InlineEdit et `inline-edit.css`.
- Options écartées : un composant par type de valeur (même comportement répété) ; laisser l'app gérer Entrée, Échap et le départ du focus (comportement divergent entre écrans).

## D-588 — Impression : la page ouverte devient le document
- Date : 2026-12-07
- Portée : `styles.css` (`@media print`), région des toasts (`print:hidden`).
- Décision : à l'impression, Socle pose une feuille A4 en portrait (marges de 18, 15 et 17 mm, numéro de page en bas à droite), force les rôles du thème clair (fond blanc, texte sombre, filets gris), masque la coquille (zones `side`, `bar`, `tabbar`, `content-bar`, `detail`, contrôles de fenêtre, toasts, bulles) et déplie les zones qui défilent (`main`, `socle-focus-scroll`) sur toute leur hauteur. Les lignes de tableau, éléments de liste, blocs de code et citations ne se coupent pas ; l'en-tête d'un tableau se répète sur chaque page. Une partie propre à l'app se masque avec `print:hidden`.
- Raison : OneApp imprime la fiche d'un produit logiciel (Ctrl+P) ; il le faisait avec `print.css`, qui visait ses anciennes classes.
- Options écartées : laisser chaque app écrire sa feuille d'impression (règle « zéro CSS » des apps) ; un en-tête de page au nom de l'app (le contenu d'une marge de page ne lit pas de variable CSS : il faudrait un texte figé dans Socle).

## D-589 — List : glisser des éléments vers une autre zone
- Date : 2026-12-07
- Portée : `List` (`dragType`).
- Décision : avec `dragType`, chaque élément montre la poignée de D-517 et se glisse vers un autre composant de Socle qui accepte ce type. Un élément sélectionné emmène toute la sélection. Chaque élément glissé porte son `id` sous ce type, et son titre en texte. `dragType` peut s'ajouter à `onMove` : la liste se range et se vide vers ailleurs.
- Raison : OneApp déplace des personnes d'un groupe Keycloak à un autre en les glissant de la liste des membres vers l'arbre des groupes. Il le faisait avec son propre glisser et sa propre liste fenêtrée.
- Options écartées : une liste à contenu libre pour l'app (la liste de Socle a déjà sélection, actions au survol et volume) ; un glisser propre à l'app (clavier et lecteurs d'écran perdus).

## D-590 — TreeView : dépôt venu d'une autre zone
- Date : 2026-12-07
- Portée : `TreeView` (`dropType`, `onDropItems`).
- Décision : avec `dropType` et `onDropItems`, l'arbre accepte des éléments de ce type glissés depuis un autre composant (`List` `dragType`). Le dépôt se fait sur un nœud, dossier ou non, jamais entre deux nœuds ; le nœud survolé prend le repère de dépôt de D-267. L'app reçoit les `id` déposés et le nœud cible, et applique le changement. Un autre type est refusé.
- Raison : D-589 ; l'arbre des groupes Keycloak reçoit les personnes glissées.
- Options écartées : laisser l'app lire l'élément sous le pointeur (l'arbre virtualisé n'a pas toutes ses lignes, et le clavier est perdu).

## D-591 — ScheduleGrid : la frise d'un planning
- Date : 2026-12-07
- Portée : nouveau composant `ScheduleGrid` (`Corner`, `Period`, `Day`, `Milestones`, `Milestone`, `Band`, `FullRow`, `Label`, `Track`, `Slot`, `Bar`, `Marker`).
- Décision : une grille d'une colonne de libellés (200 px par défaut) puis d'une colonne par jour, de même largeur. L'app pose ses en-têtes, ses lignes, ses barres, ses jalons et ses repères ; la grille les place au jour près (fractions comprises) et les dessine. Barres : prévu (plein `--primary`), passé (`--hover`), à planifier (tirets) ; retard en cadre et coin `--warning`. Cases du jour : non travaillé (`--surface-side`), absence (`--warning` à 12 %), hors présence (hachures). Repères au milieu du jour : aujourd'hui (`--danger`), jalons (tirets, pleins si choisi). Les barres et jalons sont des boutons natifs : l'app garde son glisser, ses touches et ses menus. Les éléments portent `data-schedule` (`grid`, `track`, `label`, `band`, `period`) pour ses calculs de glisser.
- Raison : le planning de OneApp plaçait barres, jalons et repères par des styles en ligne et ses propres classes ; la règle « zéro CSS, zéro style en ligne » les interdit.
- Options écartées : un Gantt complet dans Socle (glisser, regroupements, zoom) : la logique de planning reste à l'app ; des classes générées pour chaque colonne possible.

## D-592 — Zone sous le bandeau gris : même largeur, mêmes coins, un seul écart (remplacée par D-609)
- Date : 2026-12-07
- Portée : AppShell (`contentBar`), Page (`toolbarAppearance="band"`, défaut sous `TopBarActionsProvider`), ListPage (sous `TopBarActionsProvider`), PageGrid ; module interne `patterns/AppShell/contentZone.ts`. Précise D-532, D-533, D-553 et D-575.
- Décision : le shell fixe la géométrie de la zone sous le bandeau gris. Le bandeau et chaque bloc en dessous ont la même largeur (marges `--pad`) et les mêmes coins (`rounded-lg`). Un seul écart de 12 px : au-dessus du bandeau, entre le bandeau et le premier bloc, entre deux blocs, entre les colonnes d'une `PageGrid`. Chaque bloc est encadré (bord `--line`) : une `PageSection framed`, le tableau d'une `ListPage` avec son pied, le contenu d'une `Page fill` (schéma, tableau), le contenu d'`AppShell` sous `contentBar`. La page ne choisit ni la largeur ni l'écart.
- Raison : retour d'Alexandre dans Alfred (7 décembre 2026) : sur une liste, le bandeau était en retrait et le tableau allait de bord à bord, sans cadre ; sur une page composée, l'écart bandeau → bloc (12 px) n'était pas celui entre deux blocs (24 px). Modèle demandé : la page Consommation IA, bandeau et cartes à la même largeur, aux mêmes coins.
- Options écartées : laisser chaque page encadrer son contenu (les apps divergent) ; 24 px partout (le bandeau s'éloigne de ce qu'il filtre).
- Validation : stories `Patterns/AppShell/Actions des gabarits` (`PageComposee`, `ListeSansEnTete`) et `AppShell/BandeauDeLaPage`, qui mesurent largeur, écart et coins.

## D-593 — Bandeau gris : bouton à texte en taille `sm`, même marge autour
- Date : 2026-12-08
- Portée : ActionBar (zone `toolbar` dans un bandeau), AppShell (`contentBar`), Page (`toolbarAppearance="band"`), ListPage (sous `TopBarActionsProvider`) ; module interne `patterns/AppShell/contentZone.ts` (`BandContext`, `ZONE_BAND`). Précise D-101, D-111, D-553, D-575 et D-592.
- Décision : dans le bandeau gris, le bouton à texte d'une `ActionBar` prend la taille `sm` (`--btn-h-sm`). Il reste `primary` : l'action attendue de la zone (D-111). Le bouton est centré en hauteur, à 6 px du bord droit. La hauteur du bandeau ne dépend pas de son contenu : celle d'un champ (`--row-h`) plus 4 px en haut et en bas (36 px en desktop, où un bouton seul a 6 px de marge sur trois côtés). Dans une `ListPage` sous un `TopBarActionsProvider`, la barre de sélection (nombre coché, actions groupées) remplace la recherche à la place du bandeau, avec la même hauteur, la même largeur et les mêmes coins.
- Raison : retour d'Alexandre dans Alfred (8 décembre 2026) : « Ajouter un élément » en `md` remplissait presque le bandeau (4 px en haut) et collait au bord droit (6 px). Puis : cocher toutes les lignes remplaçait le bandeau par une barre de sélection plus basse, et le tableau remontait de quelques pixels. Aucune règle ne fixait la taille d'un bouton dans le bandeau ; le bandeau est une zone dense (D-101).
- Options écartées : bouton secondaire dans le bandeau (l'action principale perd sa place, D-111) ; bandeau plus haut autour d'un bouton `md` (le bandeau prend de la place au contenu).
- Validation : stories `Patterns/AppShell/Actions des gabarits` : `PageComposee` (taille du bouton, marge droite, centrage) et `SelectionDansLeBandeau` (même hauteur, largeur et coins avant et après « Tout sélectionner » ; le tableau ne bouge pas).

## D-594 — Table : case de sélection centrée en hauteur
- Date : 2026-12-08
- Portée : Table (case de l'en-tête et des lignes)
- Décision : la case de sélection est un bloc (`grid`), centré par la cellule, et non plus un élément en ligne posé sur la ligne de base.
- Raison : retour d'Alexandre dans Alfred (8 décembre 2026) : la case « Tout sélectionner » montait de 3 px au-dessus du libellé des colonnes et touchait presque le coin arrondi du cadre (D-592).
- Validation : story `Composants/Table/SelectionMultiple`, qui mesure le centrage de chaque case.

## D-595 — PageGrid : objet principal et colonne latérale
- Date : 2026-12-08
- Portée : `PageGrid` (`columns="main-side"`), `Page` (`fill`), layout-rules (« Page composée », « Vue d'ensemble d'abord »). Précise D-403 et D-404.
- Décision : `columns="main-side"` range deux enfants : l'objet principal dans une colonne fluide, puis son assistant ou ses outils dans une colonne latérale de 32 % de la grille, bornée de 360 à 420 px, à droite. Sous 840 px de grille, la colonne latérale passe sous l'objet. Dans une `Page fill`, les deux colonnes remplissent la hauteur, sans écart, séparées par un trait `--line` (comme `ChatPage aside`, D-582), et chacune défile seule. Une colonne étroite est permise pour un assistant secondaire **à côté** de l'objet principal ; la règle « colonne étroite centrée seulement pour lire ou converser » reste pour une colonne seule. `ChatPage layout="container"` peut occuper cette colonne latérale.
- Raison : retour d'Alexandre (8 décembre 2026). Un agent d'Alfred à qui l'on demande une page « chat + slides HTML + publier » faisait un 50/50 liseuse et chat : `PageGrid` n'avait que des colonnes égales, et une colonne étroite était hors design. L'objet créé perdait la moitié de sa place.
- Options écartées : une largeur de colonne réglable (chaque page inventerait la sienne) ; la conversation dans le panneau de détail (il sert à l'élément sélectionné, D-018) ; colonne latérale à gauche (l'objet se lit d'abord).
- Validation : demande d'Alexandre, 2026-12-08, choix délégués. Stories `Gabarits/Page` : `PrincipalEtLaterale`, `PrincipalEtLateraleEtroite`, `PrincipalEtLateraleRemplissent`.

## D-596 — ArtifactPreview : aperçu d'un document produit par l'app
- Date : 2026-12-08
- Portée : nouveau composant `ArtifactPreview`.
- Décision : un document HTML produit par l'app (slides générées, rapport, page à publier) s'affiche dans une iframe `srcdoc`, sous bac à sable sans scripts et sans `allow-same-origin`, avec une politique de sécurité sans réseau posée en tête de chaque page. L'app permet les scripts (`allowScripts`) ou les ressources `https:` (`allowNetwork`) au besoin. Le document se découpe en pages par `<section>` ou par un marqueur (`<!-- slide -->`) ; la tête du document suit chaque page. Une barre porte la navigation (boutons, ← →, Début, Fin ; un bouton au bout garde le focus), les actions de l'app (zone `toolbar`) et le plein écran. Formats `fill`, `16:9`, `4:3` : une slide garde sa taille de dessin, réduite pour tenir, mesurée par un `ResizeObserver` (D-570). `isUpdating` garde la page affichée pendant qu'un agent réécrit le document ; `empty` remplace un document vide.
- Raison : D-595. Aucun composant n'affichait un HTML produit par l'app : `HtmlContent` nettoie un HTML venu d'ailleurs pour le lire dans la page, `DocumentViewer` montre un PDF ou une image, `FrameView` une adresse. Les agents d'Alfred posaient une iframe à la main, ou du `HtmlContent` qui retire les styles des slides.
- Options écartées : l'origine de l'app pour le document (il lirait les données de l'app) ; un découpage par script dans l'iframe (impossible sans scripts) ; des vignettes des pages (la colonne latérale de l'app les porte si besoin).
- Validation : demande d'Alexandre, 2026-12-08, choix délégués. Stories `Composants/ArtifactPreview`.

## D-597 — Recette « Atelier » : un objet créé avec un assistant
- Date : 2026-12-08
- Portée : nouvelle recette `Atelier` ; layout-rules (« Vue d'ensemble d'abord »).
- Décision : l'objet créé (`ArtifactPreview`) dans la colonne principale d'une `PageGrid columns="main-side"` sous `Page fill` ; l'assistant (`ChatPage layout="container"`, ou la conversation de la coquille de l'app) dans la colonne latérale ; Publier (principale), Exporter et Nouvelle dans la barre du haut ; l'état vide de l'aperçu propose des sujets qui partent à l'assistant. L'objet et l'assistant qui le crée sont un seul usage, donc une seule page.
- Raison : D-595. Les six recettes étaient toutes tournées vers des données (tableau de bord, liste, file, catalogue, suivi, base de connaissances) ; aucune ne montrait un objet produit avec un assistant à côté.
- Validation : demande d'Alexandre, 2026-12-08, choix délégués. Stories `Recettes/Atelier`, captures clair et sombre.

## D-598 — Workspace : une page en zones, style plat à filets
- Date : 2026-12-09
- Portée : nouveau pattern `Workspace` (`Workspace.Zone`, `useWorkspace`) ; AppShell (emplacement des boutons d'affichage, F6 dans les zones) ; Drawer (posé dans une zone) ; icônes `ZoneRight`, `ZoneBottom`. Précise D-018, D-350, D-402, D-595.
- Décision : une page se compose de zones : un centre, une zone à droite (pleine hauteur), une zone en bas (sous le centre). Chaque zone a un en-tête facultatif de 36 px (onglets soulignés et +, ou titre ; actions de la zone à droite) et un contenu libre. Les zones droite et bas sont masquables, par un bouton carré coupé en deux tout à droite de la barre du haut (moitié pleine quand la zone est affichée), ou fixes ; leur filet se tire ou non. Style « plat à filets » : une seule surface, des filets de 1 px qui servent de poignées, aucun cadre, fond gris ni coin arrondi autour d'une zone. Ouverture et taille sont mémorisées ; un élément d'une zone en ouvre une autre (`useWorkspace().open`). Le détail d'un élément devient un `Drawer` dans la zone droite.
- Raison : demande d'Alexandre (8 décembre 2026) : le panneau de détail est trop figé ; une app d'Alfred, ou son IA, doit pouvoir placer librement ses contenus (conversation au centre, visionneuse HTML à droite, terminaux en bas), avec des onglets dans chaque zone, comme les apps de bureau à panneaux.
- Options écartées : zones en cartes arrondies sur fond gris, en-têtes en bandeau gris, centre plat et zones annexes en cartes (page de validation « Zones du socle » : à trois zones, les cadres et les gris s'empilent) ; zone à gauche (la sidebar y est) ; zones déplacées par l'utilisateur.
- Validation : choix d'Alexandre, 2026-12-09 (« Plat à filets »), sur la page de validation « Zones du socle ». Stories `Patterns/Workspace` : `Reference`, `MasquerEtAfficher`, `OuvrirDepuisUnAutrePanneau`, `Redimensionner`, `ZonesFixes`, `SansEnTete`, `Onglets`, `Etroit`.

## D-599 — Contenu sans cadre sous le bandeau
- Date : 2026-12-09
- Portée : AppShell (`contentFrame`), `AppShell.PageBar` (`contentFrame`). Précise D-592.
- Décision : sous le bandeau gris, AppShell encadre le contenu par défaut (`contentFrame="frame"`, D-592). Une page qui pose déjà ses propres blocs (cartes libres, schéma déjà encadré, colonnes d'un tableau Kanban) prend `contentFrame="none"` : le contenu n'a pas de cadre. Le bandeau, les marges `--pad` et l'écart de 12 px restent. La page le publie par `AppShell.PageBar`, comme son titre.
- Raison : retour d'Alexandre (9 décembre 2026) : quand les composants à l'intérieur n'ont pas besoin de cadre, on n'en met pas ; un cadre autour de blocs déjà encadrés se supprime.
- Options écartées : détecter les blocs encadrés dans le contenu (fragile, invisible) ; retirer le cadre partout (les tableaux et listes seules le gardent, D-592).
- Validation : demande d'Alexandre, 2026-12-09, choix délégués. Story `Patterns/AppShell` : `BandeauSansCadre`.

## D-600 — Page fill sous le bandeau d'AppShell : ni marge ni cadre propre
- Date : 2026-12-09
- Portée : `Page` (`fill`). Précise D-218 et D-592.
- Décision : dans le contenu d'AppShell sous `contentBar` (déjà en marge `--pad` et encadré, D-592), une `Page fill` sans bandeau propre n'ajoute ni marge ni cadre. Son contenu (tableau, schéma) touche le cadre en haut et sur toute la largeur.
- Raison : retour d'Alexandre (9 décembre 2026) sur Usine, Secrets et Accès : le tableau était en retrait de 12 px dans le cadre, une marge en double.
- Options écartées : demander à chaque page d'enlever sa marge (règle à répéter partout, oubliée).
- Validation : demande d'Alexandre, 2026-12-09, choix délégués. Story `Patterns/AppShell` : `PageRemplieSousLeBandeau`.

## D-601 — Centre d'un Workspace sans cadre : 12 px avant les filets
- Date : 2026-12-09
- Portée : `Workspace` (zone centre), `AppShell` (contexte interne `UnframedZoneContext`). Précise D-598 et D-599.
- Décision : dans le contenu d'AppShell sous son bandeau, quand il n'est pas encadré (`contentFrame="none"`), le centre d'un `Workspace` garde 12 px d'écart (l'écart de la zone, D-592) avant le filet de la zone droite affichée et avant celui de la zone du bas affichée. Encadré, rien ne change : le cadre sert de marge.
- Raison : retour d'Alexandre (9 décembre 2026) sur la page Composants : sans cadre global, la dernière carte à droite touchait le panneau de droite.
- Options écartées : demander à la page d'ajouter sa marge (la page ne sait pas quelles zones sont ouvertes) ; un écart aussi dans le contenu encadré (le cadre le donne déjà).
- Validation : demande d'Alexandre, 2026-12-09, choix délégués. Story `Patterns/AppShell` : `SansCadreAvecZones`.

## D-602 — Barre de rechargement sans hauteur, partout
- Date : 2026-12-09
- Portée : `ReloadBar` (placement `sticky`, défaut) : `Table`, `List`, `TileGrid`, `Drawer`. Précise D-084 et D-426.
- Décision : la barre de 2 px collée en haut d'une zone qui défile ne prend plus de place : un conteneur collant de hauteur nulle, la barre posée dessus, comme `flush`. Le contenu ne bouge pas pendant un rechargement.
- Raison : retour d'Alexandre (9 décembre 2026) : pendant un rechargement, le tableau descendait de 2 px puis remontait.
- Options écartées : garder les 2 px dans le flux (le saut se voit à chaque rechargement).
- Validation : demande d'Alexandre, 2026-12-09, choix délégués. Story `Composants/Table` : `Rechargement`.

## D-603 — Zones encadrées sous le bandeau sans cadre
- Date : 2026-12-09
- Portée : `Workspace` (zones droite et bas, poignée). Précise D-598, D-599 et D-601.
- Décision : sous le bandeau d'AppShell sans cadre (`contentFrame="none"`), la zone droite et la zone du bas sont des blocs encadrés sur leurs quatre côtés (bord `--line`, coins du bandeau). Entre le centre et elles, un écart de 12 px remplace le filet et sert de poignée (trait `--accent` au survol, au glisser et au focus). La zone droite flottante garde son bord et son ombre. Avec un cadre, rien ne change.
- Raison : retour d'Alexandre (9 décembre 2026) sur Composants : sans cadre, le panneau de droite perdait sa bordure du haut ; il veut une bordure tout autour de chaque panneau.
- Options écartées : un filet de 1 px en plus de l'écart (deux traits côte à côte) ; un bord seulement en haut (le panneau flotte sans contour).
- Validation : demande d'Alexandre, 2026-12-09, choix délégués. Story `Patterns/AppShell` : `SansCadreAvecZones`.

## D-604 — InlineEdit multiline : pas de pre-wrap sur un affichage fourni
- Date : 2026-12-09
- Portée : `InlineEdit` (`mode="multiline"` avec `children`). Précise D-587.
- Décision : les retours à la ligne ne sont gardés (`white-space: pre-wrap`) que sur la valeur texte brute. Un affichage fourni (`children`, par exemple un `Markdown`) garde sa propre mise en page.
- Raison : dans la description d'un ticket, les nœuds texte « \n » que le Markdown pose entre ses blocs devenaient des lignes vides d'environ 21 px.
- Options écartées : demander à l'app de nettoyer son rendu (le défaut vient d'InlineEdit).
- Validation : demande d'Alexandre, 2026-12-09, choix délégués. Story `Composants/InlineEdit` : `PlusieursLignesRendu`.

## D-605 — Terminal et LogViewer à plat dans une zone
- Date : 2026-12-09
- Portée : `Terminal` (`appearance`, `tools`), `LogViewer` (`appearance`).
- Décision : `appearance="flat"` pose la console ou le journal dans une zone déjà encadrée (zone du bas d'un `Workspace`) : ni cadre ni coins, toute la largeur et la hauteur. Un bandeau d'options fin, en haut, sur toute la largeur, remplace la barre d'état du bas : l'état de la console (ou « En direct » et `status` du journal) à gauche, les options à droite. « F6 pour sortir » reste pour les lecteurs d'écran ; les colonnes × lignes ne s'affichent plus.
- Raison : demande d'Alexandre (9 décembre 2026) : dans la zone du bas, l'onglet nomme déjà le contenu ; la console et le journal doivent prendre toute la place, avec un petit bandeau pour les options, sans l'état de connexion ni « F6 pour sortir » en bas.
- Options écartées : garder la barre d'état en bas (une ligne de plus, en double avec l'onglet) ; mettre l'état dans l'onglet (l'onglet appartient à l'app).
- Validation : demande d'Alexandre, 2026-12-09, choix délégués. Stories `Composants/Terminal` et `Composants/LogViewer` : `APlat`.

## D-606 — Zone du bas pleine largeur sous le bandeau sans cadre
- Date : 2026-12-09
- Portée : `AppShell` (marges du contenu sans cadre), `Workspace` (marges des zones). Précise D-599, D-601 et D-603.
- Décision : sous le bandeau d'AppShell sans cadre, un `Workspace` pose lui-même ses marges. Le centre garde `--pad` à gauche, à droite (sans zone droite) et en bas (sans zone du bas) ; la zone droite, encadrée, garde `--pad` à droite et en bas. La zone du bas touche la sidebar et le bas de la fenêtre, sur toute la largeur du centre, avec un filet en haut (et à droite, coin arrondi, près de la zone droite). Une autre page sans cadre garde les marges `--pad` de la zone qui défile.
- Raison : demande d'Alexandre (9 décembre 2026) : le panneau du bas (console, journaux) doit toucher le menu de gauche et prendre tout l'espace ; il commençait 12 px après lui.
- Options écartées : marges négatives (rognées par la zone qui défile) ; zone du bas encadrée sur quatre côtés (un blanc entre elle et la sidebar).
- Validation : demande d'Alexandre, 2026-12-09, choix délégués. Story `Patterns/AppShell` : `SansCadreAvecZones`.

## D-607 — DocumentViewer à plat ; fond du terminal sous la dernière ligne
- Date : 2026-12-09
- Portée : `DocumentViewer` (`appearance`), `Terminal` (feuille de styles). Suit D-605.
- Décision : `DocumentViewer appearance="flat"` pose le document dans une zone déjà encadrée : ni cadre ni coins, toute la largeur et la hauteur du conteneur, pendant la lecture comme une fois prêt ; la barre d'outils devient un bandeau fin en haut, comme `Terminal` et `LogViewer` à plat. Le fond de la vue d'xterm est transparent même quand la feuille d'xterm de l'app est hors couche : sous la dernière ligne, c'est le fond du terminal.
- Raison : retour d'Alexandre (9 décembre 2026) : en Aperçu, Exigences et Tests montraient un double cadre (le squelette puis le cadre du lecteur dans le cadre de la zone), Architecture un seul ; il veut la même chose partout. Dans la zone du bas, une bande noire d'environ 8 px restait sous la console.
- Options écartées : retirer le cadre du lecteur par défaut (un lecteur posé seul dans une page garde son cadre) ; ajuster la hauteur de la console à un multiple de ligne (un vide resterait).
- Validation : demande d'Alexandre, 2026-12-09, choix délégués. Stories `Composants/DocumentViewer` : `APlat` ; `Composants/Terminal` : `APlat`.

## D-608 — Mise en page accolée
- Date : 2026-12-09
- Portée : AppShell (`contentLayout`), `Workspace` (marge du centre). Option à côté de D-592, D-601, D-603 et D-606, qui restent le défaut (`inset`).
- Décision : `AppShell contentLayout="joined"` accole tout. Le bandeau gris est carré, sur toute la largeur du contenu, avec un filet dessous. Le contenu part du menu de gauche, sans cadre ni vide autour (un tableau touche les bords ; ses cellules gardent leur marge). Les zones d'un `Workspace` sont séparées par des filets de 1 px, sans écart ni coins ; la zone droite et la zone du bas touchent les bords droit et bas, et se touchent entre elles. Avec `contentFrame="none"`, une marge `--pad` reste autour des blocs de la page (cartes).
- Raison : retour d'Alexandre (9 décembre 2026) : « je préfère largement quand tout est accolé » ; plus de coins arrondis ni d'écarts entre le bandeau, le centre et les panneaux.
- Options écartées : changer le défaut (les autres apps du socle gardent la mise en page validée en D-592) ; bandeau limité à la largeur du centre (le bandeau d'AppShell est au-dessus du `Workspace` entier).
- Validation : demande d'Alexandre, 2026-12-09, choix délégués. Stories `Patterns/AppShell` : `Accolee`, `AccoleeSansCadre`.

## D-609 — La mise en page accolée devient la seule
- Date : 2026-12-09
- Portée : AppShell (option `contentLayout` retirée), `Workspace`, `Page` et `ListPage` en bandeau, bandeau gris (`ZONE_BAND`). Remplace D-592 (géométrie en encarts), D-601, D-603 et D-606 ; précise D-608. Version majeure.
- Décision : une seule mise en page du contenu, accolée. Le bandeau gris est carré, sur toute la largeur, un filet dessous (son filet compté dans sa hauteur). Sous lui, le contenu touche le bandeau, le menu de gauche et les bords, sans cadre, coins ni écart : `AppShell`, `Page` en bandeau (un contenu `fill` touche le bandeau ; des blocs gardent la marge de la page) et `ListPage` sous un `TopBarActionsProvider` (tableau et pied contre le bandeau). Les zones d'un `Workspace` sont séparées par des filets. `contentFrame="none"` garde une marge `--pad` autour des blocs d'une page. Le mode en encarts (bandeau arrondi, contenu encadré à 12 px) et l'option `contentLayout` sont retirés.
- Raison : décision d'Alexandre (9 décembre 2026) : « je veux que ça soit le seul et unique content layout […] comme ça, on est tout pareil ».
- Options écartées : garder `inset` par défaut avec une option (deux rendus à tenir) ; `joined` par défaut, `inset` en option (même raison).
- Migration : retirer `contentLayout` des appels à `AppShell`. Un test qui visait `[data-zone-frame]` vise `[data-zone-content]` (contenu d'AppShell, tableau d'une `ListPage`).
- Validation : décision d'Alexandre, 2026-12-09. Stories `Patterns/AppShell` : `BandeauDeLaPage`, `Accolee`, `AccoleeSansCadre`, `PageRemplieSousLeBandeau` ; `Patterns/TopBarActions` : `PageComposee`, `ListeSansEnTete`, `SelectionDansLeBandeau`.

## D-610 — PlanTracker : le plan de l'agent au-dessus de la saisie
- Date : 2026-12-09
- Portée : `PlanTracker` (nouveau), `ChatPage` (zone `plan`), icônes internes `Circle` et `CircleDot`.
- Décision : une ligne de 32 px au-dessus de la saisie, avec l'étape en cours et son rang (« 2/5 · Clarifier la demande »), mise à jour à chaque avancement. La souris sur la ligne déplie tout le plan vers le haut, par-dessus le relevé : la ligne, la question et la saisie ne bougent pas ; la souris partie, il se replie. Clavier : Entrée ou Espace déplie, Échap replie ; écran tactile : un appui déplie, un second replie. Le changement d'étape s'annonce (`aria-live="polite"`). Sans étape en cours, la première à faire en tient lieu. Plan terminé ou vide : rien n'est rendu. Dans `ChatPage`, zone `plan` entre les alertes et la question : la question reste au plus près de la saisie, car elle attend une réponse. En `layout="container"`, seule la partie sous le plan défile, pour que le plan déplié ne soit pas coupé.
- Raison : demande d'Alexandre dans Alfred : suivre le plan de l'agent dans la conversation, comme la question posée au-dessus de la saisie, sans qu'il prenne de place.
- Options écartées : le plan déplié dans le flux, qui pousse le pied et fait sauter le relevé à chaque survol ; un `Popover` (un clic de plus, et une couche à part pour une simple lecture) ; un état « Plan terminé » qui reste affiché (bruit au-dessus de la saisie, le plan complet est ailleurs) ; le plan sous la question (la question attend une réponse, elle reste contre la saisie) ; une animation d'ouverture (D-026).
- Validation : demande d'Alexandre, 2026-12-09, choix délégués — docs/validation/components/PlanTracker-v1.html. Stories `Composants/PlanTracker` : `Replie`, `Survol`, `Clavier`, `Tactile`, `Avancement`, `SansEtapeEnCours`, `Termine`, `EtapeLongue` ; `Gabarits/ChatPage` : `AvecPlan`, `AvecPlanDansUnConteneur`.

## D-611 — Workspace : la mémoire suit l'id
- Date : 2026-12-09
- Portée : `Workspace` (taille et ouverture des zones), `useStoredState`.
- Décision : quand l'`id` d'un `Workspace` change sans qu'il soit remonté, la taille et l'ouverture de chaque zone sont relues sous le nouvel `id`, au même rendu, et les réglages suivants y sont rangés. `useStoredState` relit la valeur dès que son nom change.
- Raison : Alfred garde un seul Workspace monté (ses pages gardées ne sont jamais remontées) et lui donne un `id` par page. Avant, la valeur lue au montage restait, et la largeur réglée sur une page s'appliquait à toutes : signalé par Alexandre.
- Options écartées : une `key` React sur le Workspace côté app (remonte le centre et les pages gardées) ; une option `persistKey` par zone (l'`id` est déjà la clé de mémoire de la page, D-598).
- Validation : signalement d'Alexandre, 2026-12-09. Story `Motifs/Workspace` : `TailleParPage`.

## D-612 — Tabs : le clic du milieu ferme, sans défilement automatique
- Date : 2026-12-09
- Portée : `Tabs` (et donc les onglets des zones d'un `Workspace`).
- Décision : l'appui du bouton du milieu sur un onglet est annulé (`preventDefault` sur `mousedown`) ; le relâcher (`auxclick`) ferme la vue si elle est fermable.
- Raison : signalé par Alexandre dans Alfred. Avec beaucoup d'onglets dans le panneau de droite, la rangée déborde ; le clic du milieu lançait le défilement automatique du navigateur et l'onglet restait ouvert.
- Options écartées : couper le débordement de la rangée (les onglets en trop restent atteignables par la liste des vues) ; fermer dès l'appui (une fermeture se fait au relâcher, comme dans un navigateur).
- Validation : signalement d'Alexandre, 2026-12-09. Story `Composants/Tabs` : `ClicDuMilieu`.

## D-613 — Bandeau gris et en-tête de zone : une seule hauteur
- Date : 2026-12-09
- Portée : `Workspace` (en-tête de zone), bandeau gris (`AppShell contentBar`, `Page` en bandeau, `ListPage` sous un `TopBarActionsProvider`), jetons de densité.
- Décision : un jeton `--zone-bar-h` = `--row-h` + 9 px (un champ, 4 px au-dessus et au-dessous, le filet du bas) : 37 px en desktop, 43 px en web. Le bandeau gris le prend comme hauteur minimale, l'en-tête d'une zone de `Workspace` comme hauteur ; les deux comptent leur filet et leurs marges dedans (`box-sizing: border-box`), que l'app charge `base.css` (preflight) ou non. Côte à côte, le bandeau du centre et l'en-tête de la zone droite ont le même filet du bas.
- Raison : signalé par Alexandre dans Alfred. Avec `base.css`, comme dans Alfred, l'en-tête de zone faisait 36 px et le bandeau du centre 37 px en desktop : leurs filets étaient décalés d'1 px. Sans `base.css`, la hauteur dépendait de la boîte du navigateur (37 et 46 px).
- Options écartées : réduire le bandeau à 36 px (le champ n'aurait plus que 3,5 px de marge) ; garder deux valeurs écrites à la main (elles divergent à la prochaine retouche).
- Validation : signalement d'Alexandre, 2026-12-09. Story `Motifs/Workspace` : `AligneSurLeBandeau`.

## D-614 — Vue agrandie d'une image : l'image seule, et ← → sur toute la conversation
- Date : 2026-12-09
- Portée : `ImageThumbnail`, `ImageGallery` (vue agrandie), `ImageViewerScope` (nouveau), jeton `--scrim-media`. Remplace, dans D-383, la `Modal` `xl` avec `DocumentViewer` et le pied précédente · « n / N » · suivante.
- Décision : un clic sur une vignette ouvre un calque plein écran, fond `--scrim-media` (noir à 85 %, dans les deux thèmes), avec l'image seule, entière et centrée, jamais plus grande que la fenêtre. Aucun en-tête, aucun bouton, aucun zoom. Échap ou un clic hors de l'image ferme ; ← → passent à l'image précédente ou suivante, sans boucler. « n / N » n'est annoncé qu'aux lecteurs d'écran. Chargement et erreur (« Image indisponible », « Réessayer ») restent. `onDownload` n'a plus d'effet ; la prop reste jusqu'à la prochaine version majeure. Nouveau `ImageViewerScope` : les vignettes et galeries qu'il contient forment une seule suite, dans l'ordre du document, images derrière « + N » comprises, avec une seule vue. Sans lui, rien ne change : ← → restent dans le groupe, une vignette seule est seule.
- Raison : demande d'Alexandre dans Alfred : la vue était trop lourde (modale avec en-tête, pied, et `DocumentViewer` avec sa propre barre). « Je veux juste afficher les images », et passer au clavier d'une image à l'autre dans toute la conversation, alors que ses images sont réparties dans plusieurs galeries.
- Options écartées : garder la `Modal` sans `DocumentViewer` (l'en-tête et le pied restent) ; des flèches sur l'image (D-383 les exclut ; le clavier suffit) ; le parcours en boucle ; une liste d'images passée par l'app au périmètre (l'app devrait recomposer l'ordre du fil, que le document donne déjà) ; le fond `--scrim` (25 % en clair : l'image se détache mal de l'app derrière).
- Validation : demande d'Alexandre, 2026-12-09 — docs/validation/components/ImageThumbnail-v2.html. Stories `Composants/ImageThumbnail` : `Agrandir`, `ClicHors`, `ParcoursAuxFleches`, `SansPerimetre`, `Conversation`, `ErreurDansLaVue`.

## D-615 — Message fait seulement de pièces jointes : pas de bulle, la pièce passe des pointillés au plein
- Date : 2026-12-09
- Portée : `ChatMessage` (message de l'utilisateur), `AttachmentChip`, `ImageThumbnail` et `ImageGallery` dans un message. Complète D-443.
- Décision : sans texte (`children` vide), un message de l'utilisateur n'a pas de bulle ; ses pièces jointes forment le message, alignées à droite, avec la rangée d'actions dessous. Tant que le message n'est pas remis (`delivery="sending"` ou `"queued"`), chaque pièce jointe ou vignette qu'il porte prend un contour en pointillés `--line-strong`, et l'étiquette perd son fond, comme la bulle ; avec du texte, la bulle et les pièces passent ensemble. Une fois remis, tout redevient plein.
- Raison : signalé par Alexandre dans Alfred. Un long texte collé, envoyé sans autre texte, montrait une bulle vide en pointillés (ou la pièce dans une bulle en pointillés), puis une bulle pleine : seule la pièce « Texte collé » devait changer d'état.
- Options écartées : garder la pièce dans une bulle (une bulle autour d'une étiquette double le cadre) ; un état propre à `AttachmentChip` passé par l'app (l'app devrait répéter l'état d'envoi sur chaque pièce, que le message porte déjà).
- Validation : signalement d'Alexandre, 2026-12-09. Story `Composants/ChatTranscript/ChatMessage` : `PiecesSeules`.

## D-616 — Contrôles carrés dans les bandeaux accolés (annulée par D-621)
- Date : 2026-12-09
- Portée : bandeau gris (`ZONE_BAND` : `AppShell contentBar`, `Page` en bandeau, `ListPage` sous un `TopBarActionsProvider`) et bandeau à plat de `LogViewer`, `Terminal` et `DocumentViewer` (`appearance="flat"`). Prolonge D-609.
- Décision : dans ces bandeaux, les champs, boutons et sélecteurs n'ont plus de coins : les rayons `--radius-sm`, `--radius-md` et `--radius-lg` valent 0 dans le bandeau (`SQUARE_CONTROLS`). Une pastille (`rounded-full`) garde sa forme ; un menu ou une liste qui s'ouvre (hors du bandeau) garde ses coins.
- Raison : demande d'Alexandre (9 décembre 2026) : « on met un peu tout en carré et là le header avec tous les boutons du log c'est des bordures arrondies. Donc ça ne va pas dans le contexte ».
- Options écartées : une prop par composant (chaque app devrait y penser) ; tout le socle sans coins (hors demande).
- Validation : stories `LogViewer` `APlat`, `Terminal` `APlat`, `Patterns/TopBarActions` (boutons du bandeau).

## D-617 — Pas d'anneau de focus autour du terminal
- Date : 2026-12-09
- Portée : `Terminal`, `appearance` `flat` et `framed`. Remplace, pour le terminal, l'anneau commun de D-425.
- Décision : le terminal n'a plus d'anneau de focus autour de lui. Le curseur d'xterm montre le focus : plein quand le terminal a le focus, en contour sinon. En contraste élevé (`forced-colors`), le contour `Highlight` reste.
- Raison : demande d'Alexandre (9 décembre 2026) : à l'ouverture de la console, « un gros carré rouge qui fait même pas tout le tour […] j'en veux pas ». Dans une zone qui le coupe, l'anneau n'apparaissait qu'en partie.
- Options écartées : garder l'anneau en `framed` seulement (une console de page plein écran a le même défaut) ; le poser à l'intérieur (il double le curseur).
- Validation : stories `Terminal` `SortieClavier` et `APlat`.

## D-618 — LogViewer : jobs dans le panneau de droite, état centré, flèches de recherche à la demande
- Date : 2026-12-09
- Portée : `LogViewer` (option `sources`, type `LogViewerSource`), barre d'outils. Prolonge D-287 et D-605.
- Décision : (1) `sources` pose une ou plusieurs listes à choisir en haut du panneau de droite (260 px), au-dessus de la liste des erreurs : jobs d'un pipeline, pipelines appelés, avec leur état et une durée en `meta`. Le panneau est ouvert au départ dès qu'il y a une liste, même sans erreur ; son bouton devient « Panneau latéral ». Sous 641 px, tout passe sous les lignes. (2) En `flat`, « En direct » (point `--success`) et `status` forment une seule ligne de texte du même corps, centrée comme les contrôles. (3) Les flèches « Résultat précédent » et « Résultat suivant » n'apparaissent que pendant une recherche.
- Raison : demandes d'Alexandre (9 décembre 2026) : « tu mets les jobs, tu mets la liste des jobs, puis après la liste des erreurs » ; l'état « en direct et actualisé, c'est pas bien centré verticalement » ; « j'ai des flèches […] je sais pas à quoi servent ».
- Options écartées : une colonne de jobs à gauche du journal (une deuxième colonne, D-287 garde un seul panneau) ; garder les flèches désactivées hors recherche (elles ne disent rien).
- Validation : story `PanneauDesJobs`.

## D-619 — Largeur d'un champ : plafond, jamais débordement
- Date : 2026-12-09
- Portée : tous les champs bâtis sur `fieldRoot` (TextField, TextArea, Select, ComboBox, DatePicker, Slider, MarkdownEditor…). Précise D-133.
- Décision : les largeurs `xs`, `sm`, `md` et `lg` sont des plafonds : le champ prend la place de sa colonne jusqu'à 96, 160, 240 ou 360 px. Avec la place, rien ne change ; dans une colonne plus étroite (colonne valeur d'un panneau de détail, piste de grille `auto`), le champ se réduit au lieu de déborder.
- Raison : retour d'Alexandre (9 décembre 2026) : dans le panneau d'un ticket, « Type » et « Assigné à » (`width="lg"`) débordaient et ne se modifiaient plus. `max-w-full` ne suffisait pas : dans une piste `auto`, la piste prend la largeur fixe du champ.
- Options écartées : demander à chaque conteneur une piste `minmax(0,1fr)` (règle à rappeler partout).
- Validation : story `ComboBox` `ColonneEtroite` (échoue sans le correctif).

## D-620 — WindowFrame : le shell de la fenêtre principale, sans menu
- Date : 2026-12-09
- Portée : `WindowFrame` (options `contentBar`, `contentBarActions`, `contentFrame`) ; bandeau et contenu partagés avec `AppShell` (`ContentArea`, interne). Précise D-583.
- Décision : une fenêtre secondaire reprend le shell de la fenêtre principale, sans menu de gauche ni barre de navigation : sous la barre de titre, le même bandeau gris carré (contrôles à gauche, actions à droite), puis le contenu accolé. Avec un `Workspace`, le centre, une zone droite et une zone du bas, affichables ou fixes, redimensionnables, séparés par des filets ; leurs boutons d'affichage viennent au bout du bandeau. Le titre reste dans la barre de titre ; aucune action n'y va.
- Raison : demande d'Alexandre (9 décembre 2026) : « une fenêtre qu'on ouvre, on n'adopterait pas un peu le même shell que la principale […] une barre qui permet de mettre des boutons et des actions, un premier contenu au milieu, un contenu sur la droite possible, un contenu en bas possible, qui s'affiche ou pas, qui sont fixes ou pas ».
- Options écartées : `AppShell` sans sidebar (sa barre du haut porte la navigation, l'historique et les onglets) ; des actions dans la barre de titre (elle déplace la fenêtre, D-458) ; un nouveau gabarit (deux cadres de fenêtre à tenir).
- Validation : story `Templates/WindowFrame` `ShellComplet`.

## D-621 — Contrôles au rayon standard dans les bandeaux ; état du journal sur une seule ligne de texte
- Date : 2026-12-09
- Portée : bandeau gris (`ZONE_BAND`), bandeau à plat de `LogViewer`, `Terminal` et `DocumentViewer`. Annule D-616 ; précise D-618.
- Décision : (1) les champs, boutons et sélecteurs d'un bandeau gardent le rayon standard du socle ; seuls le bandeau et les zones sont carrés (D-609). (2) Dans le bandeau à plat de `LogViewer`, « En direct » (point `--success`) et l'état de l'app (`status`) sont dans une seule ligne de texte : ils partagent la même ligne de base, quels que soient la police et le zoom de l'écran (Windows à 125 et 150 %). (3) « n sur N » n'occupe de place que pendant une recherche : plus de vide de 64 px après le champ de recherche.
- Raison : retour d'Alexandre (9 décembre 2026) : les contrôles carrés « détonnent », ça fait « composant maison » ; « en direct » et « actualisé » ne sont « pas à la même hauteur », « un pixel ou deux d'écart » ; « un décalage entre la barre de recherche et tout ».
- Options écartées : garder D-616 dans les seuls bandeaux à plat (même écart avec le reste du design) ; aligner les deux textes par centrage de boîtes (dépend des arrondis au zoom).
- Validation : story `LogViewer` `PanneauDesJobs` (densité desktop : mêmes bornes de texte au pixel, pas de vide après la recherche), `APlat` ; `Terminal` `APlat`.

## D-622 — Sidebar : une section qui défile seule
- Date : 2026-12-11
- Portée : `Sidebar.Section` (option `scroll`).
- Décision : avec `scroll`, la section prend la hauteur restante du menu et défile seule ; ce qui la précède (entrées fixes, produits) reste en place et ne défile lui-même qu'au-delà de la moitié du menu. La section et ce qui la suit forment un second arbre, nommé par le titre de la section ; Tab passe d'un arbre à l'autre, comme pour le pied (D-232). Sans l'option, rien ne change.
- Raison : demande d'Alexandre (11 décembre 2026) : avec beaucoup de sessions d'agent, tout le menu défile ; il veut « que la scroll bar ne soit que pour la session agent » et que les icônes des produits restent hors du défilement.
- Options écartées : un en-tête de menu collant (les produits restent dans la zone qui défile) ; une hauteur fixe pour la section (perd la place quand le menu est haut).
- Validation : story `Patterns/Sidebar` `SectionQuiDefile`.

## D-623 — Sidebar : toute section qui déborde défile en elle-même
- Date : 2026-12-11
- Portée : `Sidebar.Section` (par défaut) ; option `scroll` de D-622 rendue sans effet.
- Décision : chaque section est un arbre à part, à sa hauteur. Quand le menu manque de place, les sections rétrécissent, chacune avec sa propre barre de défilement ; une longue section cède plus de hauteur qu'une courte. Les entrées hors section restent en place (elles ne défilent qu'au-delà de la moitié du menu). Les flèches parcourent une section ; Tab passe d'une section à la suivante, chaque arbre est nommé par le titre de sa section.
- Raison : précision d'Alexandre (11 décembre 2026) : « pour une section à gauche, dès qu'il y en a trop, faut que le scroll bar soit dans la section ». Une règle pour toutes les sections, pas une option.
- Options écartées : l'option `scroll` de D-622 au cas par cas (à penser sur chaque section) ; un seul arbre avec des titres collants (les sections ne gardent pas leur barre).
- Validation : story `Patterns/Sidebar` `SectionsQuiDefilent`.

## D-624 — Menu de gauche redimensionnable et plus net
- Date : 2026-12-11
- Portée : AppShell (bord de la sidebar), thème desktop (`--side-w`), Sidebar (lignes), IconButton.
- Décision : (1) le bord droit de la sidebar se tire à la souris, comme le panneau de détail (D-402) : de 200 à 480 px, largeur mémorisée (`shell:sidebar-width`) ; flèches gauche et droite par 16 px ; double-clic : la largeur du thème. La partie de la barre au-dessus du menu et l'overlay replié suivent. (2) Largeur du thème desktop : 260 px (240 avant). (3) Netteté : les libellés et icônes des entrées du menu et les boutons-icônes passent de `--fg-2` à `--fg`. Les textes secondaires (sous-titres, méta, titres de section) gardent leur gris, qui marque la hiérarchie.
- Raison : demande d'Alexandre (11 décembre 2026), en comparant à Claude Code : « les icônes, les textes […] sont un peu effacés […] je préfère que ce soit noir, bien visible » ; « agrandir légèrement le menu de gauche » et pouvoir le redimensionner.
- Options écartées : foncer `--fg-2` partout (la hiérarchie des textes secondaires disparaît) ; une largeur fixe plus grande sans poignée.
- Validation : stories `Patterns/AppShell` `MenuRedimensionnable` ; capture du menu dans OneApp.

## D-625 — Sidebar : action de section toujours visible
- Date : 2026-12-11
- Portée : `SidebarAction.pinned`, utilisé dans `Sidebar.Section` `actions`.
- Décision : une action `pinned` reste visible au repos, après les actions du survol. Pour un réglage de la liste (filtre, tri, regroupement), dont l'état doit se voir et s'atteindre d'un clic.
- Raison : demande d'Alexandre (11 décembre 2026) : un bouton de filtrage à droite de « Agents », comme dans Claude Code, où il est toujours visible.
- Options écartées : toutes les actions de section toujours visibles (le menu se charge de boutons) ; un filtre dans la barre de la page (il ne porte que sur la liste du menu).
- Validation : story `Patterns/Sidebar` `ActionsDuTitre` (`ActionEpinglee` avant D-763).

## D-626 — Sidebar : élément compact sur une ligne
- Date : 2026-12-11
- Portée : `Sidebar.TreeItem` `compact`.
- Décision : l'élément tient sur une ligne, à la hauteur d'un `Sidebar.Item` : titre à gauche, `meta` en étiquette grise à droite, puis les signes d'état (non lu, en cours, succès, à traiter). Le sous-titre n'est pas affiché. Au survol et au focus, les actions prennent la place de l'étiquette et des signes, comme sur deux lignes (D-393).
- Raison : demande d'Alexandre (11 décembre 2026) : « la vue des tchats, c'est une ligne, c'est propre, c'est juste ce qu'il faut », avec le produit visible.
- Options écartées : un nouveau composant de ligne (doublon de `TreeItem`) ; le sous-titre en info-bulle (le titre suffit pour reconnaître une session).
- Validation : story `Patterns/Sidebar` `LigneCompacte`.

## D-627 — ChatComposer : structure stable, le champ garde le focus
- Date : 2026-12-11
- Portée : `ChatComposer` (`queue`, `queuePlacement`).
- Décision : l'enveloppe du compositeur est toujours rendue ; la file au-dessus y prend une place fixe, vide sans elle. Changer `queuePlacement` ou fournir puis retirer `queue` ne change plus la forme de l'arbre : React ne remonte pas le cadre et le champ garde le focus.
- Raison : dans OneApp, après Entrée, un message passe par la file (dedans, puis au-dessus, puis dedans) : le cadre était remonté et le champ perdait le focus (signalé par Alexandre, 11 décembre 2026).
- Options écartées : une clé sur le cadre (elle n'empêche pas le changement de parent) ; corriger dans OneApp (le défaut est dans le composant).
- Validation : story `Components/ChatComposer` `FocusGardeQuandLaFileBouge`, qui échoue sans le correctif.

## D-628 — Icônes plus fines ; état en tête de ligne compacte
- Date : 2026-12-11
- Portée : `--icon-stroke` (1,6 → 1,5) ; icônes Lucide de l'app (`svg.lucide`, dans styles.css) ; `Sidebar.TreeItem` `state` ; icônes internes `MessageCircle`, `MessageCircleQuestion`.
- Décision : (1) toutes les icônes ont un trait de 1,5 : celles de Socle et celles que l'app importe de lucide-react (trait 2 par défaut), que styles.css aligne sur `--icon-stroke`. (2) Une ligne compacte peut porter un état en tête, une icône de 16 px colorée : bulle au repos, roue en cours, bulle « ? » orange pour une question, coche verte pour terminé, alerte rouge pour un arrêt. Elle remplace les points de droite.
- Raison : Alexandre (11 décembre 2026) : « les icônes elles sont pas assez fines […] un peu grossier » ; « une icône devant chaque nom […] une bulle de chat […] un point d'interrogation […] en orange […] vert pour dire que c'est fini, […] rouge pour […] un arrêt ».
- Options écartées : trait 1,25 (trop pâle à 100 % sous Windows) ; garder les points à droite en plus de l'icône (deux signes pour un état).
- Validation : story `Patterns/Sidebar` `EtatEnTete` ; capture du menu dans OneApp.

## D-629 — AgentMessage : nature « Consigne » et noms ouvrables
- Date : 2026-12-11
- Portée : `AgentMessage` (`nature="task"`, `onOpenFrom`, `onOpenTo`) ; `AgentRow` (`interactiveLabel`, interne).
- Décision : (1) nature `task`, libellée « Consigne », pour une tâche confiée à un sous-agent. (2) Avec `onOpenFrom` ou `onOpenTo`, le nom devient un bouton sur la ligne repliée, qui ouvre la conversation de l'agent sans déplier le message. Pas de bouton dans un bouton : celui qui déplie ne porte plus que le robot, nommé comme la ligne ; un clic ailleurs sur la ligne déplie aussi, à la souris.
- Raison : le fil délégation de OneApp : « Information » décrivait mal l'envoi d'une tâche, et l'agent ne s'ouvrait que depuis le contenu déplié.
- Options écartées : réutiliser `info` avec un libellé de l'app (les natures sont fermées) ; un bouton « Ouvrir » au bout de la ligne (le nom est l'endroit attendu).
- Validation : story `Components/AgentActivity` `ConsigneEtNomsCliquables`.

## D-630 — Défilement des zones : repère du contenu, place de la barre réservée
- Date : 2026-12-11
- Portée : Workspace (conteneur défilant de chaque zone), panneau de détail d'AppShell, ContentArea, Drawer.
- Décision : le conteneur qui défile dans chaque zone est `relative` : un élément en position absolue du contenu (le texte masqué d'un Drawer rangeable, par exemple) reste dans ce défilement. Le Drawer est aussi `relative`. Les zones du Workspace et le panneau de détail réservent la place de leur barre (`scrollbar-gutter: stable`) : son apparition ne décale plus le contenu.
- Raison : Alexandre (11 décembre 2026) voyait deux barres de défilement dans le panneau de droite, et « la barre décale tout ». Le texte masqué du Drawer prenait le Workspace pour repère et faisait défiler la zone de contenu en plus.
- Options écartées : corriger dans l'app (`relative` posé par OneApp sur son panneau, contraire à la règle zéro CSS) ; masquer le débordement du Workspace (le défaut resterait ailleurs).
- Validation : stories `Patterns/Drawer` `TexteMasqueDansLeDefilement` (échoue sans le correctif) et `Patterns/Workspace` `DefilementDesZones`.
- Note : la gouttière stable est remplacée par D-642 ; le reste tient.

## D-631 — Interrupteur dans une case du tableau
- Date : 2026-12-11
- Portée : `Table` (option `cellSwitch`), `ListPage` (option `columns[].switch`). Complète D-439 (case à menu) et D-021 (clic sur une ligne).
- Décision : une case peut porter un `Toggle` sans libellé visible, pour un oui / non qui s'applique tout de suite (activer une règle, un skill). Le clic, Espace et Entrée sur l'interrupteur ne sélectionnent pas et n'ouvrent pas la ligne. La case montre la nouvelle valeur tout de suite ; si `onChange` rend une promesse, la case est « en cours » (`aria-busy`) et ignore un autre clic jusqu'à la réponse ; un rejet ramène l'ancienne valeur, l'app dit pourquoi. Pas sur la colonne principale. Dans `ListPage`, la colonne garde sa valeur pour le tri et la recherche, et prend la largeur d'un oui / non.
- Raison : demandé par Alexandre pour Alfred (liste des skills). Une colonne « État » plus une action de ligne « Activer / Désactiver » demandaient deux lectures et un survol pour un simple oui / non.
- Options écartées : une action de ligne (cachée jusqu'au survol, libellé qui change) ; un badge cliquable (pas un contrôle reconnu, pas de rôle `switch`) ; une case à cocher (réservée à la sélection des lignes).
- Validation : demande d'Alexandre, 2026-12-11. Stories `Composants/Table` : `InterrupteurDeCase` ; `Gabarits/ListPage` : `ColonneInterrupteur`.

## D-632 — Taille du texte choisie par l'utilisateur
- Date : 2026-12-14
- Portée : `SocleProvider` (option `textScale`), `useSocle()` (`textScale`, `setTextScale`), jetons de densité (`--fs-*`, `--row-h`, `--row2-h`, `--bar-h`, `--btn-h-sm`), nouveau jeton `--text-scale`. Exports `TEXT_SCALE`, `clampTextScale`.
- Décision : un facteur de 0,9 à 1,3, par pas de 0,05, multiplie les six tailles de texte et les hauteurs de ligne des contrôles, dans les deux densités. Les hauteurs sont arrondies au pixel (`round()`) : pas de trait flou. La hauteur de ligne relative (`--lh`) ne change pas : elle suit déjà la taille. Les icônes, les espacements et les largeurs ne changent pas. Le provider pose `--text-scale` sur `<html>` seulement s'il diffère de 1. Le choix de l'utilisateur est mémorisé comme la densité (`<storageKey>:text-scale`) et passe avant l'option de l'app ; `setTextScale(null)` revient au défaut.
- Raison : demande d'Alexandre (2026-12-14) : régler la taille des caractères dans Alfred, avec les thèmes. Agrandir le texte sans agrandir les lignes faisait déborder les contrôles à 130 %.
- Options écartées : le zoom de la page (agrandit tout, casse la densité compacte) ; un facteur libre (des tailles non testées) ; agrandir aussi les icônes (Fluent garde 16 px).
- Validation : stories `Fondations/Taille du texte` : `ParDefaut`, `Agrandi` (texte dans chaque contrôle, hauteurs entières, champ et bouton alignés), `Reduit`, `ChoixMemorise`, `Bornes`.

## D-633 — Thèmes prêts
- Date : 2026-12-14
- Portée : `SOCLE_THEMES`, `findSocleTheme`, dossier `src/themes/` ; `SocleTheme` reçoit `label` et la variante `signature.focusRing` (`thin` | `thick`, attribut `data-focus-ring`). Complète D-337 : socle-ui livre désormais quelques thèmes, en plus du mécanisme.
- Décision : cinq thèmes, chacun en clair et en sombre : Neutre (aucun token : le rendu de base), Contraste élevé (textes à 7:1 au moins, traits et focus à 3:1 au moins, anneau de 2 px, bouton secondaire en contour), Ardoise, Sable, Forêt (gris teintés et accent sobre, compatibles Fluent 2 compact). Un thème = un fichier de données, inscrit dans une liste ; aucun composant à toucher. Les tests de contraste passent sur chaque thème inscrit.
- Raison : demande d'Alexandre (2026-12-14), « le truc le plus complet possible, qu'on puisse facilement le mettre à jour ».
- Options écartées : des thèmes vifs (contraires à D-001) ; un thème par fichier CSS (non vérifiable par les tests, non lisible par `ThemeEditor`).
- Validation : stories `Fondations/Thèmes prêts` : `ContrastesConformes`, `ContrasteEleve`, `NeutreSansVariable`, `AllerRetourJson` ; `Planche` et `Galerie` pour l'œil. Marche à suivre : docs/themes-et-langues.md.
- Note : les rayons sont retirés par D-654 (fixés par le socle) ; le reste tient.

## D-634 — Thèmes de l'utilisateur : lecture, écriture, accent libre
- Date : 2026-12-14
- Portée : `parseTheme`, `serializeTheme`, `accentIssues`, `isSafeColor`, `isSafeLength`, `isSafeFontStack`, `THEME_FORMAT`, `accentContrasts`, `themeContrastIssues` (désormais exporté).
- Décision : un thème importé ne garde que des valeurs sûres à poser comme variables CSS : couleurs hexadécimales, `rgb()` / `hsl()` à valeurs numériques, `transparent` ; longueurs `0`, px, rem, em (trois chiffres au plus) ; piles de noms de polices simples ; ombres faites de ces valeurs ; tracés d'icônes en commandes SVG. Les clés inconnues sont ignorées ; chaque écart est décrit, dans la langue des messages. Le JSON écrit porte `format: "socle-theme/1"` et se relit à l'identique. `accentIssues` reprend les contrôles d'`accentVariables` (D-029) et dit lequel échoue, avec le rapport obtenu.
- Raison : l'utilisateur pourra partager ou importer un thème ; une valeur comme `url(…)` ou `red; } …` ne doit jamais atteindre le style de l'app.
- Options écartées : accepter toute chaîne et compter sur `style.setProperty` (une `url()` resterait possible) ; refuser tout le thème au premier écart (un thème d'une version plus récente deviendrait illisible).
- Validation : stories `Fondations/Thèmes de l'utilisateur` : `ValeursSures`, `LectureDUnThemeImporte`, `EntreesRefusees`, `Ecriture`, `AccentLibre`.

## D-635 — ThemeEditor
- Date : 2026-12-14
- Portée : nouveau pattern `ThemeEditor` ; fonctions `isThemeSavable`, `themeEditorIssues`, `themePreviewVariables`, `THEME_FONT_STACKS`.
- Décision : éditeur contrôlé (`value`, `onChange`, mode d'aperçu). Il part d'un thème prêt et règle l'accent (décliné en clair et en sombre), les fonds principal et secondaire, le fond et le texte du menu, la police (système, Segoe UI Variable, Inter, chasse fixe), les coins, la graisse des titres et les variantes signature. L'aperçu est dessiné avec les variables du thème posées sur son seul cadre, et complété des valeurs neutres du mode : il montre le mode choisi, quel que soit le mode de l'app. Il dit si le thème est enregistrable et liste les contrastes insuffisants. Composé des seuls contrôles du socle ; libellés dans les messages.
- Raison : demande d'Alexandre (2026-12-14) : choisir une couleur d'accent et changer des détails, avec un rendu visible avant d'appliquer.
- Options écartées : appliquer le thème à toute l'app pendant l'édition (l'éditeur lui-même deviendrait illisible avec un mauvais contraste) ; éditer chaque token (trop de réglages ; l'import JSON couvre ce besoin).
- Validation : à faire par Alexandre. Stories `Patterns/ThemeEditor` : `PartirDUnTheme`, `AccentRefuse`, `FormeEtDetails`, `EnAnglais`.
- Note : les rayons sont retirés par D-654 (fixés par le socle) ; le reste tient.

## D-636 — Langues : français, anglais, espagnol, italien, allemand
- Date : 2026-12-14
- Portée : `SocleProvider` (option `locale`), `useSocle()` (`locale`, `setLocale`), `SOCLE_LOCALES`, `socleMessages`, `isSocleLocale`, `englishMessages`, `spanishMessages`, `italianMessages`, `germanMessages`, dossier `src/i18n/locales/`. Complète D-089.
- Décision : les libellés internes existent dans cinq langues ; le français reste la référence. Une langue = un fichier, inscrit dans une liste. `messages` passe avant la langue, entrée par entrée. Le choix de l'utilisateur est mémorisé (`<storageKey>:locale`) et passe avant l'option de l'app. Avec une langue explicite (option ou choix), le provider pose l'attribut `lang` de `<html>` et la langue de React Aria (`I18nProvider`) ; sans elle, rien ne change. Les dates et les nombres par défaut de `Chart`, `EventTimeline` et `NotificationCenter` suivent `messages.locale`, comme `FormattedValue` et `DatePicker` déjà.
- Raison : demande d'Alexandre (2026-12-14) : un choix de langue « français, anglais, espagnol, italien, allemand », facile à compléter.
- Options écartées : une bibliothèque d'i18n (dépendance pour 600 libellés) ; des fichiers JSON (perdent les pluriels écrits en fonctions et la vérification des types).
- Validation : stories `Fondations/Langues` : `ChoixDeLaLangue`, `LangueDeLApp`, `SansLangue`, `MemesClesPartout` (mêmes clés, mêmes arguments), `FonctionsSansTrou`. Traductions relues par sondage ; une relecture par une personne de chaque langue reste à faire.

## D-637 — Langue sans composant de plus : pas d'I18nProvider à la racine
- Date : 2026-12-14
- Portée : `SocleProvider`, `useSocle()` (`localeTag`), `AttachmentChip`. Précise D-636.
- Décision : `SocleProvider` ne pose plus d'`I18nProvider` de React Aria autour de l'app. La langue explicite passe par le contexte du socle (`localeTag`, balise BCP 47, sinon `null`). Les composants du socle qui formatent posent déjà leur `I18nProvider` (`DatePicker`, `NumberField`, `Slider`, `ColorPicker`) ou lisent `localeTag` (`AttachmentChip`, par `useFormatLocale`, interne). Une app qui utilise React Aria directement pose son propre `I18nProvider` si elle veut qu'il suive la langue choisie.
- Raison : en intégrant 2.12.0, Alfred montait deux composants de plus sur chaque page (`I18nProvider` et `I18nProviderWithLocale`), même sans `locale` : son test des budgets de rendu échouait (297 pour 295). React Aria n'exporte pas son contexte de langue : tout `I18nProvider` coûte deux composants. Le poser seulement avec une langue explicite aurait remonté toute l'app au premier choix de langue.
- Options écartées : un `I18nProvider` conditionnel (remonte l'app, perd l'état) ; un `I18nProvider` dans chaque composant React Aria du socle (coûte à chaque instance) ; relever le budget d'Alfred (contraire à sa règle).
- Validation : story `Fondations/Langues` `SansComposantDePlus` : mêmes composants entre le contenu et le provider avec ou sans `locale` et `textScale`, aucun `I18nProvider`, deux au plus.

## D-638 — Modal : marge du corps au choix
- Date : 2026-12-14
- Portée : `Modal` (option `bodyPadding`). Précise D-555.
- Décision : `bodyPadding="standard"` donne au corps la marge de `lg` (`--dlg-pad`) ; `"none"` le laisse contre les bords. Défaut inchangé : `none` en `xl`, `standard` sinon. `ThemeEditor` dans une `xl` se pose avec `standard`.
- Raison : en intégrant 2.12.0 dans Alfred, `ThemeEditor` dans une modale `xl` collait au bord. Le corps sans marge de `xl` reste voulu pour un gabarit (`SettingsPage`), un tableau à panneau de détail ou un aperçu : Alfred et OneApp en ont plusieurs (réglages, moniteur de performance, secrets), qu'une marge par défaut aurait doublée.
- Options écartées : une marge par défaut en `xl` (double la marge des gabarits existants) ; une marge propre à `ThemeEditor` (ne vaut que pour lui, et doublerait dans une page).
- Validation : story `Composants/Modal` `MargeDuCorps` : `xl` à 0, `xl` avec `standard` égale à `lg`.

## D-639 — Dans ListPage, la description prend la place, le nom se règle
- Date : 2026-12-14
- Portée : `ListPage`, variante `table`. Complète D-172 (le type décide de la largeur), D-067 (colonnes réglables) et D-477 (colonnes `grow`).
- Décision : la première colonne de texte après le nom (type `text`, pas un interrupteur) reçoit `grow` : elle prend la place restante. Le nom part alors de 240 px et se règle comme les autres colonnes ; la largeur choisie est mémorisée. Une liste sans autre colonne de texte ne change pas : le nom prend la place restante.
- Raison : retour d'Alexandre sur Alfred (Plugins → Skills) : « la colonne Nom est trop grande et ne peut pas se réduire ». Le nom prenait toute la place, sans poignée, et la description, souvent la plus longue, restait à 140 px.
- Options écartées : une `width` ou un `grow` réglés par l'app (contraire à D-172) ; une poignée sur le nom sans `grow` ailleurs (la place libre resterait vide à droite).
- Validation : retour d'Alexandre, 2026-12-14. Story `Gabarits/ListPage` : `LargeurDesColonnes`.

## D-640 — Noms des thèmes prêts dans la langue choisie
- Date : 2026-12-14
- Portée : `themeDisplayName`, messages `themePresetNames` (type `SocleThemePresetNames`), `ThemeEditor`, `StatusTiles`, `OnboardingPage`. Complète D-633, D-634 et D-636.
- Décision : le nom affiché d'un thème prêt vient des libellés de la langue (`themePresetNames[name]`). `theme.name` reste l'identifiant stable ; `label` reste le nom français du thème prêt. Un thème est traité comme prêt s'il a le `name` d'un thème de `SOCLE_THEMES` et son `label` d'origine (ou aucun) ; sinon son `label` s'affiche tel quel. Les derniers textes visibles en dur en français passent aussi par les libellés : verdicts de `StatusTiles`, « aucun environnement », bouton de fermeture d'`OnboardingPage`.
- Raison : demande d'Alexandre (2026-12-14) : avec une autre langue, les noms des thèmes restaient en français.
- Options écartées : traduire `label` dans les fichiers de thème (un thème est une donnée sans langue, et `label` est écrit dans les thèmes enregistrés) ; changer `name` (casse `data-socle-theme` et les choix mémorisés).
- Validation : stories `Fondations/Langues` `NomsDesThemes` (chaque langue nomme chaque thème prêt ; noms anglais et allemand ; un thème de l'utilisateur garde son `label`), `Patterns/ThemeEditor` `EnAnglais`, `Composants/StatusTiles` `EnAnglais`.

## D-641 — Pas de gouttière autour d'une page qui défile elle-même
- Date : 2026-12-14
- Portée : Workspace (conteneur défilant de chaque zone), panneau de détail d'AppShell. Précise D-630.
- Décision : la gouttière stable de D-630 ne s'applique plus quand l'enfant direct du défilement prend toute la hauteur (`h-full` : `Page`, `ChatPage`, `ListPage`, une page d'app dans son cadre). Ce contenu défile lui-même : la zone ne défile jamais et n'a pas de barre à garder. Les autres contenus (texte, Drawer, formulaire) gardent la gouttière stable.
- Raison : Alexandre (14 décembre 2026), sur Windows : « un emplacement blanc est apparu sur la droite de toutes les pages ». Avec des barres classiques (Windows, macOS en « toujours afficher »), la gouttière réservée faisait une bande vide d'environ 15 px à droite de chaque page, sous la barre d'outils et le cadre. Invisible sur Mac avec les barres flottantes.
- Options écartées : retirer la gouttière partout (la barre décalerait de nouveau le contenu qui défile dans la zone, le défaut de D-630) ; un correctif dans l'app (contraire à la règle zéro CSS) ; une option de la zone (chaque app devrait y penser pour chaque page).
- Coût : un sélecteur `:has(> .h-full)` par fichier (Workspace, AppShell), porté au relevé de `check-perf`. Il dépend de la structure (l'enfant direct), pas d'un état (focus, survol) : il n'est recalculé qu'au montage du contenu, ce que D-569 permet.
- Validation : story `Patterns/Workspace` `DefilementDesZones` (gouttière `auto` et aucune largeur perdue autour d'une page, `stable` ailleurs). Dans Alfred, sous Chromium à barres classiques : la page touche le bord droit (1400 px au lieu de 1385).
- Note : la gouttière stable est remplacée par D-642.

## D-642 — Aucune place réservée pour la barre de défilement
- Date : 2026-12-14
- Portée : Workspace (défilement de chaque zone), panneau de détail d'AppShell, `ChatTranscript`, `AgentActivity`. Remplace la gouttière stable de D-630 et D-641 ; le défilement `relative` de D-630 reste.
- Décision : aucun défilement du socle ne pose `scrollbar-gutter: stable`. La barre prend sa place quand le contenu déborde, et seulement alors.
- Raison : Alexandre (14 décembre 2026), sous Windows : après D-641, il voyait encore des bandes blanches « un peu partout », dont une « entre le contenu et le panneau de droite » : la gouttière des deux côtés de `ChatTranscript` et celle du panneau de détail. Il préfère aucune bande vide, même si le contenu bouge un peu quand la barre apparaît.
- Options écartées : garder la gouttière là où le contenu défile souvent (la bande reste visible tant qu'il ne défile pas, le cas le plus courant) ; une gouttière d'un seul côté dans `ChatTranscript` (la bande reste contre le panneau de droite).
- Validation : story `Patterns/Workspace` `DefilementDesZones` (aucune largeur perdue dans une zone qui ne défile pas). Dans Alfred sous Chromium à barres classiques : aucun défilement qui ne défile pas ne perd de largeur (page Agent avec son panneau, Activité, Plugins et ses onglets, pages de module, Réglages).

## D-643 — Sections avancées des réglages, sous un repli « Avancé »
- Date : 2026-12-14
- Portée : `SettingsPage` (`SettingsSection.advanced`), libellé `settingsAdvanced`. S'appuie sur `Accordion` (D-320, D-321).
- Décision : une section peut être `advanced`. Les sections avancées d'une rubrique se rangent, dans leur ordre, sous un repli « Avancé » placé après les autres sections, replié par défaut et mémorisé par rubrique. Elles ne sont créées qu'à l'ouverture. Sans section avancée, rien ne change.
- Raison : demande d'Alexandre (2026-12-14) : la configuration d'Alfred est trop compliquée pour un utilisateur qui n'est pas développeur ; il faut la simplifier sans rien retirer. Choix fait sur la carte « Comment ranger les réglages avancés ? » : « Repli “Avancé” par rubrique ». L'essentiel reste visible, le reste à un clic, là où on le cherche.
- Options écartées : un interrupteur global « Afficher les réglages avancés » (un mode qu'on oublie, des réglages qu'on ne trouve plus) ; les deux à la fois ; une option par ligne (`Setting.advanced`) : une section suffit, l'app range ses lignes avancées dans une section à part.
- Validation : stories `Gabarits/SettingsPage` `SectionsAvancees` (essentiel visible, avancé absent puis créé à l'ouverture, ordre gardé, Entrée replie) et `SansSectionAvancee` (pas de repli). Page docs/validation/components/SettingsPage-v5.html.

## D-644 — Rubrique pleine dans les réglages : une liste à la place des sections
- Date : 2026-12-14
- Portée : `SettingsPage` (`SettingsCategory.content`) ; `ListPage` et `Workspace` peuvent s'y poser. Complète D-015, D-200, D-207.
- Décision : une rubrique peut donner un `content` à la place de ses sections. Il prend toute la zone de la rubrique, sans marges, et défile seul ; le gabarit ne dessine pas de titre visible (le contenu a le sien : l'en-tête de `ListPage`), mais garde le `h2` pour les lecteurs d'écran, et l'affiche en étroit avec le bouton de retour. Pour une liste qui ouvre une fiche : un `Workspace`, la liste au centre et un `Drawer` à droite.
- Raison : demande d'Alexandre (2026-12-14) : « Tout doit être dans le panneau Réglages », pour un utilisateur qui n'est pas développeur. Les listes d'Alfred (modules installés, skills, comptes et clés, marketplaces) se cherchent et ouvrent une fiche : elles ne se décrivent pas en lignes de réglage. Jusqu'ici, une app ne pouvait les y mettre qu'en contenu libre de section, avec une hauteur calculée à la main.
- Options écartées : les lignes de réglage pour ces listes (ni recherche, ni filtre, ni fiche) ; un lien des Réglages vers une page à part (deux endroits pour la même chose) ; une `ListPage` dans le contenu libre d'une section (deux titres, hauteur à calculer, défilement double).
- Validation : story `Gabarits/SettingsPage` `RubriquePleine` (un seul titre visible, celui de la liste ; la liste prend la hauteur ; une rubrique à sections inchangée). Page docs/validation/components/SettingsPage-v6.html.

## D-645 — Aperçu des documents Word, PowerPoint et des classeurs dans DocumentViewer
- Date : 2026-12-14
- Portée : `DocumentViewer` (option `loadOffice`), entrée `socle-ui/office`, libellés `officeUnavailable`, `officeInvalid`, `slideOf`, `documentSlides`, `sheetList`, `sheetTruncated`. Complète D-310 à D-316 et D-412. S'appuie sur `Tabs` en `placement="content"` (D-512).
- Décision : `DocumentViewer` montre aussi les .docx, .pptx, .xlsx et .ods. L'app fournit le moteur comme pdf.js (D-311) : `loadOffice={() => import("socle-ui/office")}`, une entrée à dépendances facultatives (D-300) chargée au premier document. Word est mis en pages par docx-preview ; présentations et classeurs sont lus par socle-ui dans leur XML (jszip). Pages Word et diapositives se posent comme des pages de PDF, dans une racine fantôme, et gardent la même barre (« Page n / N » ou « Diapositive n / N », zoom, ajustement) ; un classeur montre ses feuilles visibles en onglets et une grille virtualisée par lignes, jamais réduite sous 50 % en mode ajusté. Les anciens formats binaires (.doc, .xls, .ppt), .odt et .odp restent « Format non pris en charge ».
- Raison : demande d'Alexandre (2026-12-14) : « faire un aperçu d'un docx, Excel et PowerPoint ». Dans Alfred, seul un PDF avait un aperçu ; un fichier Office ne s'ouvrait que dans l'application du système. L'aperçu doit marcher hors ligne, sous macOS et Windows, sans Office ni LibreOffice, et dans le cadre d'une page de module, qui refuse les workers.
- Options écartées : pptx-preview (pas de dépôt source public, echarts en dépendance, un seul mainteneur) ; SheetJS publié sur npm (0.18.5, abandonné sur ce registre, failles connues) ; exceljs (21 Mo, pas de .ods) ; une conversion en PDF par LibreOffice ou Office (à installer, absente hors ligne) ; un composant à part pour chaque format (trois barres et trois zooms pour un seul geste : regarder un document).
- Validation : stories `Composants/DocumentViewer` `Word`, `PowerPoint`, `Classeur`, `ClasseurOds`, `SansMoteurOffice`, `OfficeAbime`. Page docs/validation/components/Documents-v2.html.

## D-646 — Une ligne par élément, par défaut, dans les listes et les tableaux
- Date : 2026-12-14
- Portée : `List` (nouvelle option `lines`), `Table` (défaut de `rowDescriptionPlacement`), et par eux `ListPage`. Modifie D-068 et D-273 ; s'appuie sur D-500.
- Décision : un élément de `List` ou une ligne de `Table` tient sur une seule ligne. Le sous-titre (ou la précision) suit le nom, en `--fs-sm` et `--fg-3`, et se coupe le premier ; le texte complet est dans l'info-bulle. Le statut ou le point de non-lu, la méta et les actions restent à droite, sur la même ligne. Deux lignes restent possibles, sur demande : `lines="two"` pour `List`, `rowDescriptionPlacement="below"` pour `Table`.
- Raison : demande d'Alexandre (14 décembre 2026) : « En règle générale, est-ce que tu peux faire des tableaux qui sont sur une ligne ». Les listes d'Alfred (skills, modules, fonctions, marketplaces, voix) se parcourent pour retrouver un élément par son nom : deux lignes par élément en montrent deux fois moins à l'écran, pour une description qu'on lit rarement.
- Options écartées : retirer la description (on perd l'information) ; une colonne Description à part dans `List` (la liste n'a pas de colonnes ; dans `Table`, l'app peut déjà en déclarer une) ; garder deux lignes par défaut et demander `inline` dans chaque app (la règle s'oublierait).
- Effet de bord : un statut posé sur un élément sans sous-titre s'affiche maintenant ; sur une ligne, il n'avait jusqu'ici pas de place.
- Validation : stories `Composants/List` `UneLigne` et `DeuxLignes`, `Composants/Table` `PrecisionEnLigne` et `LignesDoubles` ; captures avant et après dans Alfred.

## D-647 — Le pied de la page de chat suit la barre de défilement du relevé
- Date : 2026-12-14
- Portée : `ChatPage` (pied), `ChatTranscript` (largeur de sa barre). Complète D-382 et D-642.
- Décision : `ChatTranscript` remonte la largeur de sa barre de défilement à la `ChatPage` qui l'entoure (contexte interne). Le pied prend la largeur du relevé sans sa barre et s'y centre : il reste sur les bords de la colonne de 760 px, barre ou pas.
- Raison : Alexandre (14 décembre 2026), sous Windows, photo à l'appui : « Pk ce décalage ». Depuis D-642, la barre classique du relevé prend sa place quand il déborde : la colonne se centre sur une zone plus étroite et se décale d'une demi-barre vers la gauche, alors que le pied restait centré sur toute la largeur. Le dernier encart (« Non vérifié ») ne tombait plus en face de la saisie.
- Options écartées : remettre la gouttière stable des deux côtés (bande vide refusée en D-642) ; un correctif dans Alfred (règle zéro CSS) ; placer le pied dans la zone qui défile (il défilerait avec le relevé).
- Validation : story `Gabarits/ChatPage` `AlignementAvecDefilement` : relevé qui déborde, barre classique de 15 px forcée, bords de la saisie égaux à ceux de la colonne. Les tests des stories gardent les barres réelles (`vitest.config.ts` retire `--hide-scrollbars`, que Playwright pose en headless) : sans cela, la barre faisait 0 px et la story passait aussi sans le correctif. Sans correctif, elle échoue (écart de 7,5 px). Rien ne change avec des barres flottantes (largeur 0).

## D-648 — Les règles de placement suivent le socle : zones de `Workspace`, panneau de droite à usages, coquille en données
- Date : 2026-12-14
- Portée : layout-rules (tableau AppShell, nouvelle section « Zones d'une page », ListPage, « Vue d'ensemble d'abord ») ; paquet (`ai/shell.json`) ; garde-fou `scripts/check.js`. Précise D-018, D-561, D-575, D-595, D-598 et D-646.
- Décision : layout-rules décrit ce que le socle fait aujourd'hui. Le panneau de droite (`detail` d'AppShell, zone `right` d'un `Workspace`) a un usage choisi d'après le besoin : `detail`, `assistant`, `tools`, `preview` ou `activity` ; le détail n'est plus le seul. Les zones `center`, `right` et `bottom` d'un `Workspace` ont leur ligne, et une page rendue hors de l'arbre d'AppShell fixe ses zones (pas de boutons d'affichage). `ListPage` sous `TopBarActionsProvider` : pas d'en-tête, Actualiser en haut, le reste dans le bandeau ; une ligne par élément. Le paquet livre la coquille en données, `ai/shell.json`, lue dans les specs et les docs : zones et options d'AppShell, zones de `Workspace`, usages du panneau, gabarits, titres des décisions. `check` refuse une zone d'AppShell ou de `Workspace` sans sa ligne dans layout-rules.
- Raison : audit des règles d'Alfred (Alexandre, 14 décembre 2026) : « quand on change les éléments, les règles n'évoluent pas ». layout-rules disait encore que le panneau ne montre que les propriétés de l'élément courant, ne connaissait pas `Workspace`, et donnait un en-tête à `ListPage`. Les apps recopiaient ces règles à la main et ne pouvaient pas vérifier qu'elles suivaient la version installée.
- Options écartées : une option `role` sur `Drawer` (l'usage change le contenu, pas le composant) ; un `shell.json` écrit à la main (il dériverait comme les règles) ; vérifier dans chaque app seulement (le socle doit d'abord tenir ses propres règles).
- Validation : demande d'Alexandre, 14 décembre 2026 (« un shell avec des recommandations sur où placer les éléments, très dirigé ») ; `npm run check` échoue si une zone perd sa ligne (vérifié en retirant les lignes `tabbar` et `bottom`).

## D-649 — Le statut n'a plus de pastille, même teinté
- Date : 2026-12-14
- Portée : `Badge` en `color="tinted"`. Revient sur la partie Badge de D-468 ; D-160 vaut dans tous les modes.
- Décision : `Badge` est un point de 7 px coloré par le ton et un libellé en `--fg-2`, sans fond, sans rayon ni contour, en `neutral` comme en `tinted`. Le reste de D-468 ne change pas (avatars, ligne choisie).
- Raison : Alexandre (14 décembre 2026), capture d'une ligne de réglages à l'appui (« ● Pas donné à l'agent ») : la pastille grise arrondie est « moche ». La couleur du point suffit à repérer un état ; le fond en faisait une gélule qui attire l'œil sur un fait sans enjeu.
- Options écartées : interdire les statuts dans les lignes de réglages (le statut y a sa place, D-456) ; garder le fond pour les seuls tons d'alerte (deux formes pour un même composant) ; un correctif dans Alfred (règle zéro CSS).
- Validation : maquette avant/après validée par Alexandre (« ok »), 14 décembre 2026 ; story `Fondations/CouleurTeintee` : en clair et en sombre, chaque statut est sans fond et sans rayon, son libellé AA sur la surface.

## D-650 — La file d'attente prend le style du suivi du plan
- Date : 2026-12-15
- Portée : `MessageQueue` `variant="stack"`. Remplace l'aspect de la pile de D-443 (carte avec ombre, tranches empilées, cartes séparées) ; le comportement de D-443 ne change pas (dépli au survol et au focus, glisser, modification sur place, ↑ et ×, message qui part en pointillés dans le relevé).
- Décision : repliée, la file est une ligne comme celle de `PlanTracker` : 32 px, bordure `--line`, rayon `--radius-lg`, fond `--surface`, sans ombre ; horloge, prochain message, « +N », chevron. Dépliée, la liste grandit vers le haut, posée sur la ligne dans un seul cadre, une ligne de 28 px par message, coupée d'une ellipse, avec son rang ; ↑ et × au survol.
- Raison : Alexandre (15 décembre 2026) : la liste de tâches au-dessus de la saisie est « très réussie » ; il veut la file dans le même style, le prochain message visible, et au survol tous les messages, « sur une ligne seulement ». Deux éléments empilés au-dessus de la saisie se lisent mieux avec une seule forme.
- Options écartées : garder la pile de cartes (deux styles l'un au-dessus de l'autre) ; un menu déroulant (pas de glisser ni de modification sur place) ; un correctif dans Alfred (règle zéro CSS).
- Validation : demande d'Alexandre, 15 décembre 2026, choix délégués ; story `CommePlanTracker` : même hauteur, bordure, rayon, fond et taille de texte que `PlanTracker` ; liste posée sur la ligne, lignes de 28 px sur une ligne.

## D-651 — Pas de phrase d'attente dans le panneau des recettes
- Date : 2026-12-16
- Portée : recettes `ListDetail`, `Catalog` et `TriageQueue`. `emptyMessage` de `Drawer` ne change pas.
- Décision : sans élément choisi, le panneau est fermé ; il s'ouvre au premier choix. La file de tri ouvre sa première demande à l'arrivée et au changement de vue. Les recettes n'écrivent plus « Sélectionnez… ».
- Raison : un panneau qui demande de choisir prend la place du contenu sans rien montrer. Les agents recopient les recettes : la phrase se retrouvait dans les pages d'Alfred.
- Options écartées : garder la phrase plus courte (toujours un panneau vide) ; retirer `emptyMessage` de `Drawer` (changement cassant, utile ailleurs).
- Validation : plan validé par Alexandre (« Oui go »), 16 décembre 2026 ; stories `Vide`, `RienATrier` et `ChangerDeVue`.

## D-652 — Card étroite : les coins passent à la ligne
- Date : 2026-12-16
- Portée : Card (`corner`, `bottomCorner`). Complète D-534 et D-541.
- Décision : le contenu d'une carte ne lui impose plus de largeur minimale. Un coin reste en face du texte tant que le mot le plus long du texte tient à côté ; sinon il passe à la ligne, entier et calé à droite. Un mot plus long que la carte se coupe.
- Raison : dans une colonne de Kanban étroite (panneau de droite ouvert), la clé et le tag côte à côte élargissaient la carte au-delà de la colonne : tag coupé, avatar du responsable hors de vue.
- Options écartées : couper le tag d'une ellipse (on ne lit plus la version) ; un seuil de largeur fixe (le coin descendrait alors qu'il a la place) ; un correctif dans OneApp (règle zéro CSS).
- Validation : demande d'Alexandre depuis OneApp (« Go »), 16 décembre 2026. Story `CarteEtroite`, qui échoue sans le correctif.

## D-653 — « Arrêter » prend la place de l'envoi
- Date : 2026-12-16
- Portée : `ChatComposer`. Remplace la partie « Arrêter à côté de la flèche » de D-371 (Q1 B) ; le clavier ne change pas.
- Décision : un seul bouton au bout de la ligne. Pendant une réponse, zone vide : « Arrêter » (carré plein). Dès que la zone porte un message (texte, pastille ou pièce jointe) : la flèche « Envoyer maintenant ». Au repos : la flèche. Même case, même taille : ni le champ ni les autres boutons ne bougent. Échap arrête dans tous les cas.
- Raison : Alexandre (16 décembre 2026) : à l'envoi, « Arrêter » paraissait à côté d'une flèche grisée et décalait toute la ligne. Une flèche inactive à côté d'« Arrêter » ne sert à rien.
- Options écartées : « Arrêter » seul pendant toute la réponse (plus d'envoi à la souris ni au toucher d'un message écrit pendant la réponse) ; une case vide réservée à « Arrêter » au repos (un trou dans la ligne) ; un correctif dans Alfred (règle zéro CSS).
- Validation : demande d'Alexandre, choix de détail délégués, 16 décembre 2026. Story `ArreterALaPlaceDeLEnvoi`.

## D-654 — Rayons et bouton d'envoi : fixés par le socle, pas par app
- Date : 2026-12-17
- Portée : `SocleTheme`, `ThemeEditor`, thème `sable`, `ChatComposer`. Retire les rayons de D-337, D-633 et D-635 ; étend à tous les modes la partie « bouton d'envoi » de D-469. D-040 ne change pas.
- Décision : les rayons sont ceux de D-040 (4, 8, 12 px) dans toutes les apps ; un thème ne les change plus. L'envoi possible de `ChatComposer` est plein (`--accent`, `--accent-fg`) dans tous les modes ; la couleur vient de l'accent du thème, la forme est la même partout. « Arrêter » reste sans fond.
- Raison : Alexandre (17 décembre 2026) : la barre de saisie de OneApp (coins de 6 px, flèche sans fond) ne ressemblait pas à celle d'Alfred. « Fixe-le dans le socle. Je ne veux pas de changement par app. »
- Options écartées : aligner le thème de OneApp seul (l'écart peut revenir) ; `color="tinted"` dans OneApp (teinte aussi menus, sélections et avatars) ; une option de `ChatComposer` (encore un réglage par app) ; garder `radius` sans effet (une option qui ment).
- Validation : demande d'Alexandre, 17 décembre 2026. Stories `ThemeDemo`, `LectureDUnThemeImporte`, `FormeEtDetails`, `ChatComposer/Anatomie`.

## D-655 — Markdown : lecture par blocs pendant l'écriture
- Date : 2026-12-17
- Portée : `Markdown`. Aucun changement visible, aucune option.
- Décision : `Markdown` coupe le texte en blocs qui se lisent seuls (`lib/markdownBlocks.ts`) et garde les blocs finis. Un texte dont des blocs éloignés se répondent (définition de lien, note, HTML qui traverse une ligne vide) reste lu d'un seul tenant.
- Raison : une réponse longue était relue en entier à chaque fragment reçu. Dans le relevé d'Alfred, processeur ralenti 4 fois, une mise à jour passe de 101 à 28 ms à 24 000 caractères, de 55 à 19 ms à 12 000, de 20 à 12 ms à 3 000. Comparaison avec le document entier sur un million de textes aléatoires : même HTML (3.0.2 : un bloc de code collé à une balise HTML n'est plus coupé).
- Options écartées : une option `streaming` (un réglage de plus pour un rendu identique) ; un autre moteur Markdown (autre rendu) ; un découpage dans chaque app (copie du composant).
- Validation : par délégation de l'utilisateur, 17 décembre 2026 ; rien ne change à l'écran. Stories `RenduParBlocs`, `EcritureEnCours`.

## D-656 — PageGrid : trait entre les blocs, sans cadre
- Date : 2026-12-17
- Portée : `PageGrid`, option `dividers` (facultative). Complète D-403 ; ne revient pas sur D-423 (`framed` reste, sans changement).
- Décision : `dividers` trace un trait de 1 px `--line` au milieu de l'écart de 24 px entre deux blocs, en ligne comme en colonne, jamais au bord de la grille. L'écart reste de 24 px sous le bandeau (12 px de part et d'autre du trait). Les blocs gardent leur aspect sans cadre ; ceux d'une ligne ont la même hauteur, le pied reste collé en bas. Colonnes 2, 3 ou 4 ; ignoré avec `fill` et `main-side`.
- Raison : Alexandre (17 décembre 2026), page Activité d'Alfred : « je n'ai plus aucun cadre de séparation entre chaque activité ». Ses blocs étaient des `PageSection framed` ; la règle d'Alfred « jamais de cartes » (14 décembre 2026) a retiré le cadre, et un écart seul ne sépare plus des blocs de même rang rangés en grille. Un trait sépare sans refaire une carte (ni fond, ni coins, ni bord extérieur).
- Options écartées : remettre `framed` (une carte, refusée par Alfred) ; `Separator` entre les blocs (ne sait pas suivre une grille dont le nombre de colonnes change) ; trait au bord de la grille aussi (redessine un cadre) ; garder l'écart de 12 px sous le bandeau (6 px entre le trait et le texte, trop serré).
- Validation : demande d'Alexandre, 17 décembre 2026, choix délégués. Page docs/validation/components/PageGrid-traits-v1.html ; story `GrilleATraits`.
- Révision (3.1.1, 17 décembre 2026) : sous le bandeau, la grille à traits est accolée comme un tableau (D-608) : elle sort de la marge de la page et touche le bandeau et les bords gauche et droit ; pas d'écart, chaque bloc a la marge `--pad` et son texte reste aligné sur la page ; un trait sous chaque ligne, dernière comprise, et un entre deux colonnes, du bandeau au bas de la dernière ligne. Hors bandeau, rien ne change. Raison : Alexandre, « Pourquoi il y a tout cet espace blanc autour, et pourquoi ce n'est pas collé au cadre comme le reste du design ? » : en 3.1.0, la grille gardait la marge des blocs et ses traits s'arrêtaient avant le cadre, alors que tableaux et contenus `fill` touchent le bandeau et les bords. Option écartée : garder la marge et ajouter un trait au bord (refait un cadre dans la page). Stories `GrilleATraits`, `GrilleATraitsHorsBandeau`.

## D-657 — Table : action de case toujours visible
- Date : 2026-12-17
- Portée : `Table` (option `cellAction`, type `TableCellAction`).
- Décision : `cellAction(row, columnId)` pose dans la case un bouton secondaire `sm` à libellé, toujours visible (ni survol, ni focus, ni sélection requis). Pour l'action principale d'une ligne, qui dépend de son état : Installer, Mettre à jour, Ouvrir. Un clic, Entrée ou Espace la lancent sans sélectionner ni ouvrir la ligne. Nom accessible : le libellé puis le titre de la ligne (« Installer Jenkins »), ou `accessibleLabel`. `disabledReason` : bouton inactif qui garde le focus, raison en info-bulle. `onPress` peut rendre une promesse : le bouton attend (roue, clics ignorés) jusqu'à la réponse. Pas sur la colonne principale ; `undefined` laisse la case simple. Les actions de ligne au survol (`rowActions`, D-066) ne changent pas.
- Raison : vitrine de modules d'Alfred (17 décembre 2026) : une ligne par module, et un bouton qui se voit sans survol (goûts d'Alexandre : tableaux d'une ligne, tous les boutons visibles, aucune action au survol). Un `Button` posé par `renderCell` n'était ni prévu ni exclu par la spec : sans arrêt de la propagation, un clic sélectionnait la ligne, et chaque app aurait refait le nom accessible.
- Options écartées : `rowActions` au survol (caché, refusé par Alexandre) ; une colonne d'action réservée hors `columns` (moins souple : place, largeur et titre de colonne fixés par le socle) ; un lien texte (ne dit pas qu'il agit) ; plusieurs boutons par case (une case, une action ; les autres vont au menu « … »).
- Validation : demande d'Alexandre, 17 décembre 2026, choix délégués. Page docs/validation/components/Vitrine-accolee-v1.html ; story `ActionDeCase`.

## D-658 — PageSection : contenu accolé sous le bandeau
- Date : 2026-12-17
- Portée : `PageSection` (option `joined`), sous le bandeau (`Page toolbarAppearance="band"`, D-608).
- Décision : `joined` fait sortir le bloc de la marge de la page : son contenu (un `Table`, une `List`) touche les bords gauche et droit, comme le tableau d'une `ListPage`. Le titre, la description, les actions, l'attente, l'erreur, l'état vide et le pied gardent la marge `--pad` : leur texte reste aligné sur celui des autres blocs. 12 px entre deux blocs, comme sous le bandeau. Ignoré hors bandeau et avec `framed`.
- Raison : Alexandre (17 décembre 2026), vitrine des modules d'Alfred : « pourquoi ce n'est pas collé au cadre comme le reste du design ? » ; une page composée de plusieurs tableaux titrés gardait 12 px de blanc autour d'eux, alors que `ListPage` et `PageGrid dividers` (D-656) touchent les bords.
- Options écartées : `ListPage` avec une section secondaire (deux collections dans un gabarit fait pour une seule ; recherche, pied et état vide n'iraient qu'à la première) ; accoler tout le contenu d'une `Page` (casse les blocs de texte et de formulaire, qui ont besoin de la marge) ; `Page fill` (un seul contenu, sans titre).
- Validation : demande d'Alexandre, 17 décembre 2026, choix délégués. Page docs/validation/components/Vitrine-accolee-v1.html ; stories `SectionsAccolees`, `SectionAccoleeHorsBandeau`.

## D-659 — SearchInput : largeur tenue, ou à la mesure du texte d'aide
- Date : 2026-12-17
- Portée : `SearchInput` (option `width` ; précise D-078).
- Décision : la barre garde sa largeur dans une ligne flexible (`Stack direction="row"`, bandeau) : elle ne rétrécit plus quand la ligne se serre. `width="fit"` l'élargit pour montrer son texte d'aide entier, raccourci compris, de 320 à 480 px ; l'attente, le raccourci et « Tout effacer » sont dans une zone de 48 px, pour que ni le focus ni la frappe ne changent sa largeur. `fixed` (défaut) : 320 px, comme avant. Sur mobile, toute la largeur dans les deux cas.
- Raison : vitrine d'Alfred : posée dans une ligne avec un `Select`, la barre tombait à 227 px et coupait son texte d'aide (« Rechercher dans les mo… ») ; et un texte d'aide long (« Rechercher dans les modules proposés ») ne tient pas dans 320 px avec le raccourci.
- Options écartées : élargir toutes les barres à leur texte (change l'existant) ; une largeur réglable en pixels (l'app ne connaît pas la longueur du texte traduit) ; laisser l'app choisir un texte d'aide plus court (ne tient pas dans toutes les langues).
- Validation : demande d'Alexandre, 17 décembre 2026, choix délégués. Page docs/validation/components/Vitrine-accolee-v1.html ; stories `LargeurFixeDansUneLigne`, `LargeurAuTexteDAide`.

## D-660 — Table : colonnes masquées selon la place, colonne collée à droite
- Date : 2026-12-17
- Portée : `Table` (options de colonne `priority` et `pinned`). Précise « Taille d'écran » de la spec et D-657.
- Décision : quand le tableau manque de place, les colonnes à la plus grande `priority` se masquent d'abord, une à une, jusqu'à ce que les autres tiennent dans sa largeur (largeur mémorisée de chaque colonne, sinon sa largeur déclarée). Sans `priority`, une colonne ne se masque jamais ainsi ; la première et les colonnes `pinned` non plus. `pinned: "end"` colle la colonne au bord droit quand le tableau défile encore en largeur ; elle porte alors un trait `--line` à sa gauche, et seulement alors. La largeur se lit par un `ResizeObserver`, posé seulement si une colonne a `priority` ou `pinned`. Sans ces options, rien ne change.
- Raison : vitrine des modules d'Alfred à 760 px : la colonne Action (« Installer », le but de la page) sortait de l'écran, derrière un défilement horizontal.
- Options écartées : coller automatiquement toute colonne qui porte `cellAction` (le tableau ne le sait qu'en appelant `cellAction` sur chaque ligne ; une colonne déclarée est plus prévisible) ; masquer par paliers de largeur de fenêtre (le tableau n'a pas toujours la largeur de la fenêtre : panneau, réglages) ; passer en `List` sous une largeur (autre lecture, change l'existant).
- Validation : demande d'Alexandre, 17 décembre 2026, choix délégués. Page docs/validation/components/Vitrine-accolee-v1.html (v2 des captures) ; story `ColonnesSelonLaPlace`.

## D-661 — Modal : fenêtre d'un élément, avec son état et ses actions visibles
- Date : 2026-12-17
- Portée : `Modal` (options `status`, `actions`, `onActionError`, `onActionDone`, facultatives).
- Décision : une modale peut montrer un élément (un catalogue, un paquet, un compte) : sous le titre, son état en `Badge` devant la description, sur la même ligne ; puis une rangée de boutons à texte visibles (`ActionBar` zone `inline`, D-662). Un trait sépare alors l'en-tête du corps, qui reçoit le contenu utile (une `List` à interrupteurs, du texte). Sans ces options, rien ne change.
- Raison : Alexandre (17 décembre 2026), page Création d'Alfred : « Sors du schéma un tableau, et le panneau de détail à droite » ; un marketplace s'ouvre en fenêtre, le temps de choisir quoi installer, avec un bel en-tête et les boutons visibles ; pas de lignes libellé : valeur en série.
- Options écartées : panneau de droite à forme libre (refusé : panneau par réflexe) ; actions dans le pied (le pied est pour « Annuler » et l'action d'un formulaire, D-124) ; icônes seules dans l'en-tête (les boutons doivent se lire sans survol) ; un nouveau composant « fenêtre d'élément » (double `Modal`).
- Validation : demande d'Alexandre, 17 décembre 2026, choix délégués. Page docs/validation/components/Fenetre-element-v1.html ; story `FenetreDUnElement`.

## D-662 — ActionBar : zone `inline`, des boutons à texte visibles
- Date : 2026-12-17
- Portée : `ActionBar`, nouvelle zone `inline` (et `arrangeActions`).
- Décision : sous le titre d'un élément, l'action principale est un `Button` `primary` `sm`, en premier, à gauche ; puis 3 actions au plus en `Button` `secondary` `sm` à texte, avec leur icône si elles en ont une ; le reste et les actions danger vont dans « … », en dernier. La rangée passe à la ligne si la place manque. Les actions normées (`copy`, `refresh`) gardent leur retour (D-499).
- Raison : D-661 ; les zones existantes cachent les actions sans icône dans « … » et mettent l'action principale à droite.
- Options écartées : zone `section` (2 icônes, le reste dans « … ») ; toutes les actions visibles sans limite (une rangée trop longue devient illisible).
- Validation : demande d'Alexandre, 17 décembre 2026, choix délégués ; story `FenetreDUnElement`.

## D-663 — ListPage : colonne d'action
- Date : 2026-12-17
- Portée : `ListPageColumn` (options `action` et `priority`, facultatives).
- Décision : `action(row)` pose dans la case le bouton toujours visible de `Table cellAction` (D-657) : l'action principale de la ligne selon son état (Installer, Mettre à jour). `undefined` laisse la case vide. La colonne ne se trie pas, ne se masque pas (ni menu « Colonnes » ni manque de place) et reste collée à droite (D-660). `priority` passe la priorité de masquage de `Table` (D-660) aux autres colonnes.
- Raison : liste des modules d'Alfred (17 décembre 2026) : une ligne par module, et « Installer » visible sans survol sur un module proposé, dans une `ListPage` (recherche, filtres, pied) plutôt qu'un `Table` composé à la main.
- Options écartées : `renderCell` libre (exclu par D-172) ; `rowActions` (au survol, refusé).
- Validation : demande d'Alexandre, 17 décembre 2026, choix délégués ; story `ColonneAction`.

## D-664 — List : aide par élément, élément discret, bouton toujours visible
- Date : 2026-12-17
- Portée : `List` (options `itemAction`, `items[].help`, `items[].muted`, facultatives) ; message `aboutItem` ; icône `CircleHelp`.
- Décision : une liste peut montrer tout ce qu'une plateforme offre et ce qu'un objet en retient (une checklist de fonctionnalités, de droits, d'intégrations). Chaque élément peut porter une aide : un bouton « ? » de 22 px en `--fg-3` juste après le titre, dont l'info-bulle dit l'élément en une ou deux phrases. Un élément non retenu est discret (`muted`) : titre, sous-titre et visuel en `--fg-3`, toujours actif. `itemAction` pose au bout de l'élément un `IconButton` toujours visible, l'action qui sert l'élément selon son état (régler ce qui est retenu, ajouter ce qui ne l'est pas) ; même colonne pour tous, place gardée, avant l'interrupteur s'il y en a un ; le clic ne sélectionne pas l'élément. Sans ces options, rien ne change.
- Raison : Alexandre (17 décembre 2026), page de création d'un module d'Alfred : une section « Fonctionnalités », checklist de toutes les fonctionnalités d'Alfred ; pour chacune utilisée, comment le module s'en sert et son réglage ; pour chacune non utilisée, une ligne discrète avec un « + » ; une icône « ? » qui l'explique, sans blabla sur la page ; actions visibles, jamais au survol.
- Options écartées : `itemActions` (au survol, refusé) ; bouton à texte au bout de l'élément (exclu par D-491, et refusé dans une case) ; `Table cellAction` (bouton à texte) ; aide en sous-titre (du texte sur la page) ; un nouveau composant « checklist » (double `List`).
- Validation : demande d'Alexandre, 17 décembre 2026, choix délégués. Page docs/validation/components/List-fonctionnalites-v1.html ; story `Fonctionnalites`.

## D-665 — ListPage : pied sans compteur (`count`)

- Date : 2026-12-17
- Portée : `ListPage` (option `count`, facultative, vraie par défaut).
- Décision : `count: false` retire le compteur du pied. Quand tout est affiché et qu'aucune phrase de `summary` n'est donnée, la liste n'a plus de pied : le tableau va jusqu'en bas. Le pied revient pour « Afficher plus », la pagination ou un résumé ; quand tout tient, sans le nombre.
- Raison : Alexandre (17 décembre 2026), Réglages d'Alfred (Modules, Marketplaces, Skills) : un pied qui compte « 6 modules » sous un tableau court est jugé laid ; le nombre se voit dans le tableau.
- Options écartées : masquer le pied par une règle CSS d'app (interdit) ; retirer le compteur pour tous (changerait le défaut, version majeure) ; un compteur dans l'en-tête (encore un nombre à lire).
- Validation : demande d'Alexandre, 17 décembre 2026, choix délégués ; stories `SansCompteur`, `SansCompteurAvecResume`.

## D-666 — PageSection : contenu accolé dans une page de détail

- Date : 2026-12-17
- Portée : `PageSection` (option `joined`, D-658), dans une `DetailPage` et dans une `Page` hors bandeau.
- Décision : `joined` vaut aussi hors du bandeau. Directement dans la colonne d'une `DetailPage` ou d'une `Page`, le bloc sort de la marge de la page : sa liste ou son tableau touche les bords gauche et droit de la colonne. Le titre, la description, les actions, l'attente, l'erreur, l'état vide et le pied gardent la marge `--pad` ; le texte des lignes d'une `List` tombe sous le titre. Dans une `PageGrid` hors bandeau, `joined` reste ignoré : une cellule n'a pas de marge à traverser. Avec `framed`, toujours ignoré.
- Raison : Alexandre (17 décembre 2026), page d'un module en création dans Alfred (une `DetailPage` : Pages, Fonctions, Fonctionnalités) : ses listes et tableaux gardaient 12 px de blanc dans leurs sections, alors que le reste du design les colle au cadre (`ListPage`, D-608, D-656, D-658).
- Options écartées : une nouvelle option (`edge`, `bleed`) à côté de `joined` (deux noms pour un même rendu) ; accoler toute la colonne d'une `DetailPage` (casse les sections de texte et de formulaire, qui ont besoin de la marge) ; accoler dans une cellule de `PageGrid` hors bandeau (pas de marge à traverser : le bloc déborderait sur sa voisine).
- Compatibilité : une app qui passait `joined` hors bandeau, où il était ignoré, voit maintenant son bloc accolé. Version mineure : c'est le sens annoncé de l'option, étendu.
- Validation : demande d'Alexandre, 17 décembre 2026, choix délégués. Page docs/validation/components/Detail-accolee-v1.html ; stories `SectionAccoleeHorsBandeau` (Page), `SectionsAccolees` (DetailPage).

## D-667 — Boutons-icônes toujours visibles : case d'un tableau, bout d'un élément

- Date : 2026-12-17
- Portée : `Table` (option `cellIconActions`, type `TableCellIconAction`), `ListPage` (`columns[].iconActions`), `List` (`itemAction` accepte un tableau). Facultatif.
- Décision : une case peut montrer un ou deux `IconButton` côte à côte, sans libellé visible, toujours visibles : les actions de la ligne selon son état (proposé : « Installer » ; installé : « Relancer la configuration » et « Désinstaller »). `label` est le nom accessible et l'info-bulle ; un clic, Entrée ou Espace agissent sans sélectionner ni ouvrir la ligne ; une promesse met le bouton en attente. Dans une `ListPage`, la colonne garde la place de deux boutons (88 px), ne se trie pas, ne se masque pas et reste collée à droite, comme celle d'`action` (D-663). Au bout d'un élément de `List`, `itemAction` peut rendre deux boutons ; la place gardée est celle de l'élément qui en a le plus. Au-delà de deux, les suivants sont ignorés. Sans ces options, rien ne change.
- Raison : Alexandre (17 décembre 2026), Réglages d'Alfred → Extensions → Modules et fenêtre d'un marketplace : il ne veut ni interrupteur « Installé » ni bouton à texte dans une case (« c'est moche ») ; un petit bouton icône « Installer » (téléchargement), et sur un module installé deux icônes, « Lancer l'onboarding » et « Désinstaller ».
- Options écartées : `cellAction` avec libellé (refusé dans une case) ; `rowActions` (au survol, refusé) ; une icône dans `cellAction` (une seule action par case, et un bouton à texte n'a pas la même largeur) ; trois boutons ou plus (une case n'est pas une barre d'outils : le reste va dans le menu « … » de la ligne).
- Validation : demande d'Alexandre, 17 décembre 2026, choix délégués ; stories `ColonneIcones` (ListPage), `DeuxBoutons` (List).

## D-668 — SettingsPage : section accolée (`joined`) (remplacée par D-671)

- Date : 2026-12-17
- Portée : `SettingsPage` (`SettingsSection.joined`, facultatif). Reprend D-666 pour les sections de réglages.
- Décision : une section `joined` va d'un bord à l'autre de la rubrique. Un `Table`, ou une `List` à traits, enfant direct de son `content`, sort de la marge `--settings-pad` et touche les bords gauche et droit ; `--joined-pad` met le texte des lignes d'une `List` sous le titre. Le titre, la description, les actions, les lignes de réglage, l'attente, le message vide et le reste du contenu (`Alert`, `EmptyState`) gardent la marge ; 12 px séparent les blocs du contenu. En étroit, même chose avec la marge de 16 px. Sans `joined`, rien ne change.
- Raison : Alfred (17 décembre 2026) applique à tous ses tableaux la règle « le tableau touche les bords de sa zone » ; ses réglages Accès, Skills, Sauvegardes et Marketplaces posent un tableau dans le `content` d'une section, qui gardait 24 à 28 px de blanc de chaque côté, alors que `PageSection joined` (D-658, D-666) et `ListPage` (D-608) les collent au cadre.
- Options écartées : accoler tout le contenu de la section (une `Alert` ou un `EmptyState` toucherait les bords, sans marge ni coins) ; une rubrique pleine pour chaque tableau (perd les lignes de réglage et les autres sections de la rubrique) ; une option sur `Table` (le tableau ne connaît pas la marge de sa zone).
- Validation : demande d'Alexandre, 17 décembre 2026, choix délégués. Page docs/validation/components/Reglages-accoles-v1.html ; stories `SectionAccolee`, `SectionNonAccolee`, `SectionAccoleeEtroite`.

## D-669 — ListPage accolée dans une rubrique pleine de SettingsPage (remplacée par D-671)

- Date : 2026-12-17
- Portée : `ListPage` dans le `content` d'une rubrique de `SettingsPage` (D-644). Étend D-608 hors du bandeau.
- Décision : la rubrique pleine signale une zone accolée (contexte interne). Une `ListPage` posée là met son tableau (ou sa liste) et son pied contre les bords de la rubrique, comme sous un `TopBarActionsProvider` ; son en-tête (titre, description, actions) et sa barre d'outils gardent la marge `--pad`. Un `Modal` ou un `Drawer` ouvert depuis la rubrique remet la marge : leur corps a la sienne. Ailleurs, rien ne change.
- Raison : Alfred (17 décembre 2026), Réglages > Modules, Skills et Comptes : chaque liste gardait 6 px de marge de chaque côté, la seule de l'app à ne pas toucher son cadre.
- Options écartées : une option `joined` sur `ListPage` (la rubrique pleine est sans marge par définition, D-644 : l'app n'a rien à choisir) ; poser un `TopBarActionsProvider` dans la rubrique (les actions monteraient dans une barre du haut qui n'existe pas dans une modale de réglages).
- Compatibilité : une `ListPage` déjà posée dans une rubrique pleine touche maintenant les bords. Version mineure : c'est le rendu annoncé pour une zone sans marge (D-608, D-644).
- Validation : demande d'Alexandre, 17 décembre 2026, choix délégués. Page docs/validation/components/Reglages-accoles-v1.html ; story `RubriquePleine` (SettingsPage).

## D-670 — Table : la colonne qui grandit passe à la dernière colonne affichée

- Date : 2026-12-17
- Portée : `Table` en largeur `fill` (précise D-477, D-530, D-660).
- Décision : quand le tableau déclare des colonnes `grow` et qu'elles sont toutes masquées (manque de place, D-660 ; choix de l'utilisateur, D-346), la dernière colonne affichée, hors `pinned: "end"`, prend leur rôle : elle partage la place restante, sa `width` devient sa largeur minimale. La première colonne garde sa `width` (240 px par défaut) et sa poignée ; le tableau reste plein. Quand une colonne `grow` revient, elle reprend son rôle. Sans aucune colonne `grow` déclarée, rien ne change : la première prend la place restante et ne se règle pas (D-530 : déclarer une colonne `grow`, ou `width="content"`).
- Raison : Alfred, Réglages > Modules : la colonne Marketplace (`grow`, `priority: 1`) se masque quand la place manque ; la première colonne reprenait alors toute la place et perdait sa poignée, alors que le tableau avait demandé une première colonne réglable.
- Options écartées : la dernière colonne grandit toujours, même sans `grow` déclaré (change tous les tableaux `fill` existants : version majeure, sans demande) ; première colonne réglable tout en prenant la place restante (une fois réglée, plus aucune colonne ne prend le reste : vide à droite ou défilement, la raison de D-477) ; ne jamais masquer une colonne `grow` (va contre D-660, qui masque d'abord le moins utile).
- Compatibilité : seul change le cas où toutes les colonnes `grow` sont masquées ; c'est le comportement annoncé par D-477 et D-530 (« dès qu'une colonne grandit, la première prend sa largeur »). Version mineure, en correction.
- Validation : demande d'Alexandre, 17 décembre 2026, choix délégués. Page docs/validation/components/Reglages-accoles-v1.html ; story `ColonneQuiGranditMasquee`.

## D-671 — Réglages : rien ne touche les bords

- Date : 2026-12-17
- Portée : `SettingsPage` (rubrique pleine, D-644 ; `SettingsSection.joined`, D-668) et `ListPage` dans une rubrique pleine (D-669). Remplace D-668 et D-669.
- Décision : dans les Réglages, tout garde la marge de la rubrique (`--settings-pad`, 16 px en étroit). Une rubrique pleine a la même marge que les autres : la `ListPage` qu'elle porte place son titre à l'endroit du titre d'une rubrique (même retrait, même hauteur), et sa barre d'outils, son tableau et son pied gardent la marge. `SettingsSection.joined` devient sans effet et déprécié : le `Table` ou la `List` d'une section reste aligné sur le titre. La marge de la rubrique pleine passe par une variable propre (`--settings-zone-pad`) : `--pad` ne change pas, un `Drawer` ou une `Card` de la rubrique gardent la leur.
- Raison : Alfred, 17 décembre 2026. Alexandre : les rubriques Modules, Skills et Comptes et clés « ne ressemblent absolument pas aux autres pages » des Réglages ; il faut de la marge, et les tableaux ne doivent pas toucher la bordure. Avec D-668 et D-669, le titre d'une rubrique pleine était à 12 px du bord au lieu de 24, et les tableaux touchaient les bords.
- Options écartées : garder `joined` pour les sections et ne corriger que la rubrique pleine (les tableaux de Marketplaces ou d'Accès toucheraient encore les bords, contre la demande) ; retirer `joined` du type (version majeure pour une option sans effet) ; surcharger `--pad` dans la rubrique pleine (agrandit aussi la marge d'un `Drawer` ou d'une `Card` posés là).
- Compatibilité : seul le rendu change, dans les Réglages. Version mineure.
- Validation : demande d'Alexandre, 17 décembre 2026. Page docs/validation/components/Reglages-marges-v1.html ; stories `RubriquePleine`, `TableauDansUneSection`, `TableauDansUneSectionEtroite`.

## D-672 — Contrôles au vert : garde-fous tenus, React Aria figé, navigateur de test de bureau

- Date : 2026-12-17
- Portée : outillage (`npm run check`, `scripts/check-perf.js`, `vitest.config.ts`, dépendances) ; `AppShell`, `WindowFrame`, `Workspace` (précise D-402, D-569, D-572, D-574, D-608).
- Décision :
  - Le glisser des poignées de redimensionnement (bord de la sidebar, bord du panneau de détail, filet d'un `Workspace`) passe par un seul hook, `usePointerDrag` (`lib/pointerDrag.ts`). Ses écouteurs ne vivent que pendant le geste et sont retirés si la poignée est démontée en plein glisser. Ce module est une exception du garde-fou des écouteurs globaux.
  - `AppShell` lit l'état publié par la page à part des refs de la barre : 3 écarts aux règles de React Compiler au lieu de 54. L'overlay du détail suit `isDetailOpen` pendant le rendu, sans `setState` dans un effet.
  - Sous un contenu sans cadre, le `Workspace` recouvre lui-même la marge `--pad` de la zone, sans `:has()`. `ContentBand` et `ContentBody` sont mémoïsés et nommés.
  - Le garde-fou des `:has()` ignore les blocs `@media print` : ils ne sont pas évalués à l'écran (D-588).
  - `react-aria-components` est figé à la version qui embarque le `react-aria` figé (1.22.1 avec 3.53.1).
  - Les tests des stories tournent dans un navigateur de bureau en français : 1280 × 800, `fr-FR`.
- Raison : `npm run check` échouait depuis la 1.80.0 (7 décembre 2026) : le relevé du garde-fou de performance n'avait jamais compté l'impression ni la fusion de socle-1.87-cadre. Le lint, les types et les tests ne tournaient donc plus. Une installation sans fichier de verrouillage prenait `react-aria-components` 1.23.0, qui embarque son propre `react-aria` 3.54.0 : deux contextes de portail, et les surcouches d'un `<dialog>` natif repartaient sous le dialog (D-486). Le navigateur de test s'ouvrait à 414 px de large et en anglais : la barre d'AppShell repliait tout, et un classeur affichait `1,234.50 €`. Le hook commun corrige aussi un oubli : la poignée de la sidebar laissait ses écouteurs sur `window` si elle était démontée en plein glisser.
- Options écartées : réécrire le relevé pour faire passer les hausses (interdit par AGENTS.md) ; passer à `react-aria` 3.54.0 et `react-aria-components` 1.23.0 (montée de version sans demande, non testée dans les apps) ; laisser `^` sur `react-aria-components` (le problème reviendrait à la prochaine mise à jour d'une app).
- Compatibilité : aucun changement d'API ni de rendu attendu. Les apps qui résolvent `react-aria-components` 1.23 ou plus reviennent à 1.22.1. Version corrective.
- Validation : `npm run check` vert deux fois de suite (1150 tests sur 1150). Contrôle dans Chrome AI : story AppShell > AccoleeSansCadre (Workspace bord à bord, marge de 16 px autour du centre, aucun défilement) ; glisser à la souris des quatre poignées (sidebar, détail, Aperçu, Terminal), voile présent pendant le geste puis retiré. Choix délégués.

## D-673 — SettingsPage : contenu en îlots
- Date : 2026-12-17
- Portée : `SettingsPage` (contenu d'une rubrique à sections). Remplace D-207.
- Décision : le contenu d'une rubrique se pose sur un fond en retrait (`--surface-inset`), dans une colonne centrée bornée (`--settings-column` : 620 px en desktop, 660 px en web, marges comprises). Chaque section devient un groupe arrondi (`--surface-group`, `--radius-lg`) : le titre de section au-dessus du groupe (`--fs-sm`, `--fw-semibold`, `--fg-2`, en retrait de `--island-px`), les actions de section à sa droite, la description en note sous le groupe (`--fs-sm`, `--fg-3`). Sans ligne, la description suit le titre. Le message vide et les squelettes sont dans le groupe. Le contenu libre (`content`) suit le groupe, aligné sur ses bords. Sections à 24 px l'une de l'autre ; le repli « Avancé » reste en bas (D-643). Une rubrique pleine (D-644) ne change pas : elle garde `--surface` et la marge de D-671.
- Raison : Alexandre trouvait l'intérieur des Réglages d'Alfred fouillis et terne ; il a choisi la direction « Îlots » des maquettes libres (Alfred, `output/maquettes-reglages/direction-3-ilots.html`). Le groupe borné rapproche chaque contrôle de son libellé et sépare les sujets d'un coup d'œil.
- Options écartées : colonne de lecture sans groupe (direction 1) ; état d'abord, en tableau de bord (direction 2) ; groupes sur toute la largeur (le contrôle reste loin du libellé) ; une option `variant="islands"` (Alexandre ne veut pas de réglage par app : OneApp et Alfred ont le même rendu).
- Compatibilité : seul le rendu change ; l'API ne perd rien. Version mineure, comme D-671.
- Validation : choix de l'utilisateur (Alexandre) parmi trois maquettes, 17 décembre 2026 ; décisions de détail par délégation. Page docs/validation/components/SettingsPage-v7.html ; stories `Ilots`, `IlotsEtroits`.

## D-674 — SettingsPage : ligne dans un groupe
- Date : 2026-12-17
- Portée : `SettingsPage` (toutes les lignes). Remplace D-203.
- Décision : une ligne prend la largeur de son groupe, avec une marge de `--island-px` (14 px en desktop, 16 px en web) et la marge verticale `--setting-py` ; hauteur au moins `--row2-h`. À gauche : la tuile facultative (D-676), puis le libellé (`--fs-md`, `--fg`) et la description (`--fs-sm`, `--fg-2`, 72 caractères par ligne au plus) ; à droite, le contrôle, dans le groupe borné. Un trait `--line` sépare deux lignes ; il part du texte (après la tuile quand les deux lignes en ont une), jamais du bord. Le reste de D-203 tient : libellé jamais coupé, nom accessible du contrôle, largeurs `md` par défaut de `select` et `text`.
- Raison : dans la colonne bornée, le contrôle reste près de son libellé ; le trait en retrait garde le groupe d'un seul bloc.
- Options écartées : trait sous chaque ligne, pleine largeur (D-203) ; aucun trait (lignes qui se confondent).
- Validation : comme D-673.

## D-675 — SettingsPage : en-tête de rubrique
- Date : 2026-12-17
- Portée : `SettingsPage` (`SettingsCategory.hue`, `intro`, `status`). Remplace la partie « titre » de D-207.
- Décision : en tête du contenu, centrés : la tuile de la rubrique (`--tile-lg`, son icône à 28 px, D-676), le titre (`h2`, `--fs-2xl`, gras), puis l'intro facultative (`intro`, une phrase, `--fs-md`, `--fg-2`, 52 caractères par ligne au plus), puis l'état facultatif (`status` : `{ label, tone }`, `--fs-sm` moyen, en couleur de son ton avec son icône ; `role="status"`) ou la progression (`progress`, D-677). En étroit, la flèche « Retour aux rubriques » passe au-dessus de la tuile, à gauche. La navigation ne change pas : elle garde ses icônes de 16 px et son style.
- Raison : chaque rubrique dit son sujet et son état avant les réglages ; le débutant sait où il est et ce qui manque.
- Options écartées : en-tête aligné à gauche (moins lisible dans la colonne centrée) ; état en `Badge` (trop discret pour une phrase).
- Validation : comme D-673.

## D-676 — Tuile d'icône teintée
- Date : 2026-12-17
- Portée : `SettingsPage` (en-tête, D-675 ; `ItemSetting.icon` et `hue`), tokens `--tile-*`. Assouplit D-012 et D-466.
- Décision : une tuile est un carré arrondi qui porte une icône : `--tile-lg` (`--radius-lg`) dans l'en-tête, `--tile-md` (`--radius-md`) dans une ligne `item`. En couleur `tinted`, une tuile qui a une teinte (`hue`) est pleine de cette teinte et son icône est blanche (`--tile-fg`) ; en sombre, la teinte est assombrie (`--tile-mix`, 82 %, mêlée à `--tile-shade`) pour garder l'icône lisible. Sans teinte, ou en couleur `neutral`, la tuile reste neutre : fond `--field`, icône `--fg-2`. La couleur ne porte jamais seule le sens : le libellé reste.
- Raison : la maquette choisie repère chaque rubrique et chaque élément par une couleur, prise dans les teintes de section déjà utilisées par le menu (D-466). En `neutral`, le principe monochrome de D-012 tient.
- Options écartées : icône seule en couleur, sans fond (D-466 : trop discret à 56 px) ; couleurs propres aux Réglages (deux palettes pour un même sens).
- Validation : comme D-673.

## D-677 — SettingsPage : parcours d'étapes
- Date : 2026-12-17
- Portée : `SettingsPage` (`StepSetting`, `SettingsCategory.progress`), messages `settingsProgress`, `settingsStepDone`, `settingsStepCurrent`, `settingsStepTodo`, `settingsStepOptional`.
- Décision : une ligne `step` porte `state` (`done`, `current`, `todo`, `optional`) et une `action` facultative. Marque à gauche, dans la largeur d'une tuile : coche blanche sur `--success` (faite), anneau accent à point (en cours), cercle `--fg-3` (à faire), cercle en tirets (facultative). Faite : libellé en `--fg-2`, sans description, un chevron (`IconButton` nommé par l'action) à droite. En cours : fond `--step-current` (accent à 9 %), libellé `--fs-lg` semi-gras, description, bouton principal sous le texte. À faire ou facultative : description et bouton secondaire à droite. L'état est lu avant le libellé (« À faire maintenant : … »). `progress: { done, total }` met sous l'intro un anneau de 32 px (piste `--line`, arc `--success`) et « 3 étapes sur 6 faites » ; `role="progressbar"`. Les étapes facultatives vont dans leur propre section (titre « Facultatif » donné par l'app).
- Raison : la rubrique « Bien démarrer » d'Alfred guide le débutant ; le même parcours sert à toute app (mise en route d'un compte, d'un projet).
- Options écartées : `PlanTracker` (suivi d'un agent, pas une action de l'utilisateur) ; `ProgressBar` (moins lisible pour 4 à 8 étapes) ; une rubrique pleine faite par l'app (rendu différent d'une app à l'autre).
- Validation : comme D-673 ; story `BienDemarrer`.

## D-678 — Tokens des îlots
- Date : 2026-12-17
- Portée : tokens.
- Décision : nouveaux tokens. Couleurs : `--surface-inset` (clair : `--surface` mêlé à 5 % de `--fg` ; sombre : `--surface` mêlé à 38 % de noir), `--surface-group` (`--surface-raised`), `--step-current` (accent à 9 % sur `--surface-group`), `--tile-fg` (blanc), `--tile-shade` (noir), `--tile-mix` (100 % en clair, 82 % en sombre). Densité : `--settings-column` (620 / 660 px), `--island-px` (14 / 16 px), `--tile-md` (30 / 32 px), `--tile-lg` (56 / 60 px). Utilitaires Tailwind : `bg-surface-inset`, `bg-surface-group`, `bg-step-current`, `text-tile-fg`. Les couleurs dérivent des surfaces : un thème (D-338) qui change `--surface` change aussi le fond en retrait.
- Raison : un rôle par couleur (D-009) ; pas de valeur en dur dans le gabarit.
- Options écartées : réutiliser `--surface-side` comme fond en retrait (il est teinté en `tinted`, comme le menu).
- Validation : comme D-673.

## D-679 — Action principale d'un élément des Réglages
- Date : 2026-12-17
- Portée : SettingsPage (ligne `item`).
- Décision : dans une ligne `item`, l'action marquée `primary` (la première, sans `danger`) devient un bouton à texte secondaire, visible, à droite de l'état et avant les icônes. Les autres actions suivent la règle de la zone `row` (D-114). Sans action `primary`, rien ne change. Assouplit D-114 pour cette ligne seulement.
- Raison : dans les îlots (D-673), le geste attendu d'un élément (« Reprendre le réglage », « Mettre à jour ») doit se voir sans ouvrir « … » ; la maquette des Réglages d'Alfred (direction « Îlots ») le montre ainsi.
- Options écartées : bouton d'accent plein (plusieurs lignes en auraient chacune un ; la page perdrait son action principale) ; une nouvelle zone `ActionBar` (la règle ne vaut que pour cette ligne).
- Validation : docs/validation/components/SettingsPage-v7.html

## D-680 — Compteur d'une rubrique des Réglages
- Date : 2026-12-18
- Portée : SettingsPage (navigation).
- Décision : `SettingsCategory.count` affiche un compteur gris à droite de l'entrée du menu, « 99+ » au-delà de 99, comme une entrée de `Sidebar` (D-044). L'en-tête de la rubrique garde le libellé seul ; ce qui attend un geste se dit dans son état (`status`, D-675).
- Raison : l'app mettait le compteur dans le libellé (« Modules (1) ») ; avec l'en-tête centré (D-675), il devenait le grand titre de la rubrique.
- Options écartées : compteur dans l'en-tête (il double l'état) ; pastille colorée (un nombre de mises à jour n'est pas une alerte).
- Validation : docs/validation/components/SettingsPage-v7.html

## D-681 — Rubrique large des Réglages
- Date : 2026-12-18
- Portée : SettingsPage (rubrique en îlots).
- Décision : `SettingsCategory.wide` élargit la colonne des îlots à `--settings-column-wide` (960 px en desktop, 1040 px en web) au lieu de `--settings-column` (D-673). L'en-tête reste centré ; les lignes de réglage restent en groupes arrondis.
- Raison : dans OneApp, les rubriques Produits, Outils connectés, Environnements et Accès sont des tableaux de 5 ou 6 colonnes. Dans 620 px, ils défilaient de côté et leurs actions de ligne sortaient de la vue.
- Options écartées : rubrique pleine (D-644) avec `ListPage` (les tableaux de l'app ont des groupes, des interrupteurs et un ordre manuel que `ListPage` ne décrit pas, et ils perdaient l'en-tête centré) ; colonne large pour toutes les rubriques (les lignes de réglage s'étirent et le contrôle s'éloigne du libellé, D-673).
- Validation : par délégation de l'utilisateur (Alexandre), 2026-12-18.

## D-682 — Champ texte d'une ligne de réglage à sa largeur
- Date : 2026-12-18
- Portée : SettingsPage (ligne `text`).
- Décision : la case du contrôle d'une ligne `text` prend la largeur annoncée par `width` (`xs` 96 px, `sm` 160 px, `md` 240 px, `lg` 360 px, D-133). Sous 640 px, le champ reste sur toute la largeur.
- Raison : la case se réglait sur son contenu ; le `w-full` du champ s'y réduisait à son texte. Un champ `lg` faisait 170 px et coupait son exemple.
- Validation : par délégation de l'utilisateur (Alexandre), 2026-12-18.

## D-683 — Surface flottante sombre dans les deux modes
- Date : 2026-12-19
- Portée : tokens, FloatingPill, FloatingCard, SocleProvider.
- Décision : la pastille et la carte flottantes sont sombres en mode clair comme en mode sombre. Elles posent une portée sombre (`data-socle-scheme="dark"`) qui applique les valeurs du mode sombre à leur contenu et redéclare les rôles dérivés (`--primary`, `--focus`…). L'accent de l'app y garde sa valeur sombre (SocleProvider) ; le thème d'organisation et la couleur teintée ne s'y appliquent pas. Fond `--float-bg` (94 % d'opacité), ombre `--float-shadow`.
- Raison : la pastille est posée sur le bureau, au-dessus d'autres apps dont le fond est inconnu ; une surface sombre se lit partout, comme l'info-bulle (D-030). La portée garde Button, Badge, Avatar et Spinner tels quels, sans variante « sur fond sombre ».
- Options écartées : suivre le mode de l'app (une pastille claire se perd sur des fenêtres claires) ; des tokens `--pill-*` dédiés (il faudrait redessiner chaque composant posé dessus).
- Validation : docs/validation/components/FloatingPill-v1.html (Q1 A, par délégation de l'utilisateur)

## D-684 — Pastille flottante compacte
- Date : 2026-12-19
- Portée : FloatingPill.
- Décision : `FloatingPill` est une capsule d'une ligne (40 px de haut au moins, 560 px au plus) : avatar de 24 px, puis l'état. Cinq états exclusifs (`state.kind`) : `listening` (flux de la voix, transcription en direct, raccourci), `typing` (champ qui prend le focus, Entrée envoie), `thinking` (roue et libellé), `done` (message, coche, « Annuler »), `ask` (message, 3 actions au plus, indice). Une transcription trop longue garde sa fin visible et efface son début : c'est un texte en cours, pas un contenu à valider.
- Raison : parler à un assistant sans ouvrir la grande fenêtre (dictée façon Handy) ; un état à la fois se lit d'un coup d'œil.
- Options écartées : un seul composant pour la capsule et la carte (une API énorme sans options communes) ; des briques libres à composer (l'app n'écrit pas de CSS).
- Validation : docs/validation/components/FloatingPill-v1.html (Q2 A, par délégation de l'utilisateur)

## D-685 — Carte de question flottante
- Date : 2026-12-19
- Portée : FloatingCard, layout-rules (rayons).
- Décision : `FloatingCard` (440 px, rayon 20 px `--radius-float`) : en-tête (avatar, nom, contexte, « Fermer »), question, puis éléments numérotés (titre, détail, `Badge` d'état, élément choisi en `--accent`) ou choix courts en grille (une rangée de 4 au plus), rangée d'actions (bouton principal inversé, D-102) et indice « Répondre à la voix », compteur « +n ». Touches 1 à 9 quand le focus est dans la carte. Le texte n'est jamais coupé ; les limites (question 120, titre 50, détail 70, 4 éléments, 4 choix, 3 actions, 20 caractères par libellé) sont contrôlées par l'app. Assouplit D-040 pour cette surface seulement : la capsule est en `--radius-full`, la carte en 20 px.
- Raison : la carte sort de la capsule et grandit vers le haut ; un rayon de 12 px casserait le lien visuel avec la capsule. Une phrase coupée peut changer de sens.
- Options écartées : réutiliser ChoicePrompt (fait pour la colonne d'une conversation, suit le thème, champ libre) ; couper à une ligne (perd du sens).
- Validation : docs/validation/components/FloatingPill-v1.html (Q2 A, Q6 A, par délégation de l'utilisateur)

## D-686 — Passage repris d'une source : Mark
- Date : 2026-12-19
- Portée : Mark, tokens.
- Décision : `Mark` surligne un passage repris d'une source (fond `--mark-bg`, texte `--mark-fg`, clair et sombre) ; sa source, facultative, est lue par les lecteurs d'écran. Les sources visibles vont dans le pied du contenu.
- Raison : une provenance n'est pas une recherche ; Highlight reste en gras, sans fond (D-518), et garde un seul sens.
- Options écartées : un fond pour Highlight (deux sens pour un composant) ; du gras seul (ne se distingue pas d'une emphase).
- Validation : docs/validation/components/FloatingPill-v1.html (Q4 A, par délégation de l'utilisateur)

## D-687 — Calque d'aperçu pour fenêtre transparente
- Date : 2026-12-19
- Portée : PreviewOverlay, layout-rules.
- Décision : le gabarit `PreviewOverlay` remplit une fenêtre transparente : fond transparent (le flou vient de l'effet natif de la fenêtre), feuille centrée de 560 px au plus qui suit le mode de l'app (`--surface-raised`), champs d'en-tête, corps qui défile, pied des sources ; la pastille d'action en bas au centre. Échap appelle `onDismiss`.
- Raison : voir un contenu préparé avant d'agir, sans perdre ce qu'on faisait ; le contenu appartient à l'app, seule la pastille, posée sur le bureau, reste sombre.
- Options écartées : feuille papier (`--paper`), blanche dans les deux modes (bonne pour un document imprimable, pas pour un courriel préparé) ; un flou CSS (ne floute pas les autres apps).
- Validation : docs/validation/components/FloatingPill-v1.html (Q5 A, par délégation de l'utilisateur)

## D-688 — Annuler avec compte à rebours
- Date : 2026-12-19
- Portée : FloatingPill (état `done`).
- Décision : l'app donne `undo.expiresAt` ; la pastille affiche « Annuler · 5 s », décompte, puis retire le bouton à zéro. L'app tient seule le minuteur qui rend l'action définitive.
- Raison : si la pastille tenait le minuteur, une pastille démontée (fenêtre fermée) ne validerait jamais l'action.
- Options écartées : minuteur dans la pastille avec `onExpire` ; secondes restantes passées par l'app (un rendu de l'app par seconde).
- Validation : docs/validation/components/FloatingPill-v1.html (Q3 A, par délégation de l'utilisateur)

## D-689 — Flux de la voix
- Date : 2026-12-19
- Portée : FloatingPill (état `listening`).
- Décision : 7 barres de 3 px ; chaque hauteur vaut 4 + niveau × 14 px, d'après `levels` (0 à 1, du plus ancien au plus récent) donnés par l'app. Sans niveaux, les barres ondulent. Mouvements réduits : barres figées à 8 px sans niveaux, sans transition.
- Raison : la voix se voit sans être un graphique ; l'app connaît le signal du micro, le socle seulement son dessin.
- Options écartées : anneau de niveau d'IconButton (D-578 : fait pour un bouton, pas pour une capsule qui parle) ; forme d'onde continue (plus lourde à dessiner, sans gain de lecture).
- Validation : docs/validation/components/FloatingPill-v1.html (par délégation de l'utilisateur)

## D-690 — Activité en arrière-plan dans la pastille
- Date : 2026-12-20
- Portée : FloatingPill (état `activity`).
- Décision : la pastille montre une activité que l'assistant mène sans attendre l'utilisateur : un signe par genre (`listening` : flux du son de D-689, avec niveaux ou qui ondule ; `reading`, `writing`, `searching`, `waiting` : icône qui bat ; `working` : roue), un libellé court (40 caractères au plus, contrôlé par l'app, jamais coupé), l'avancement en pourcentage s'il est connu. « +n » nomme les autres activités. Avec `onExpand`, le contenu est un bouton qui déplie la liste (`aria-expanded`, chevron).
- Raison : une app qui travaille en arrière-plan (écoute d'une réunion, lecture, attente) doit le montrer d'un coup d'œil, hors de sa fenêtre, sans voler le focus ; les cinq états de D-684 décrivent un échange, pas un travail qui dure.
- Options écartées : réutiliser `thinking` (une roue ne dit pas ce qui se fait) ; durée dans la pastille (la ligne doit rester courte, la durée va dans la liste) ; une pastille par activité (empilement au bas de l'écran).
- Validation : docs/validation/components/FloatingPill-v2.html (par délégation de l'utilisateur)

## D-691 — Liste dépliée des activités
- Date : 2026-12-20
- Portée : FloatingActivityList.
- Décision : la liste reprend la surface et la largeur de la carte (D-685) : en-tête avatar, nom, « n activités en cours », « Replier » (chevron) ; une rangée `--surface-side` par activité : signe de D-690, libellé `--fw-semibold`, précision et durée en `--fg-2` (« Depuis 12 min », rafraîchie toutes les 30 s), `ProgressBar` sans libellé (ton `running`) si l'avancement est connu, 2 actions `sm` au plus à droite. Au-delà de `--float-activities-max` (360 px), la liste défile. Échap et « Replier » appellent `onClose`. Rien n'est coupé.
- Raison : voir tout ce qui tourne et l'arrêter ou l'ouvrir depuis la pastille, avec les mêmes briques que la carte de question.
- Options écartées : ListBox à sélection (rien à choisir, seulement des actions) ; menu déroulant (actions trop petites, pas de place pour la durée ni l'avancement).
- Validation : docs/validation/components/FloatingPill-v2.html (par délégation de l'utilisateur)
- Correctif (3.15.1) : la colonne du signe fait 40 px, la largeur du flux du son (7 barres de 3 px et 6 espaces de 3 px). À 28 px, il débordait sur le libellé.

## D-692 — Section d'entité dans la sidebar
- Date : 2026-12-20
- Portée : Sidebar (`Sidebar.Section` : `avatar`, `count`, `countLabel`, `indicator`), Avatar (`hue`, `icon`), exports `hueOf` et `HUES`.
- Décision : une section peut représenter une entité (personne, agent, compte) qui a ses éléments dessous. Avec `avatar`, son titre devient une ligne d'élément de la hauteur d'un `Sidebar.Item` (bordures transparentes de 2 px, D-395) : `Avatar` de 24 px au fond `--selected` (D-169), masqué aux lecteurs d'écran, nom en `--fg`, chevron, puis le compteur gris (`count`, « 99+ », nommé par `countLabel`) ou le point « En cours » (`indicator`) ; les actions du survol prennent leur place (D-053). Elle reste affichée sans élément, ses actions alors visibles au repos (c'est par elles qu'on crée le premier). Un clic sur le titre replie la section, comme toute section. `Avatar` prend une teinte donnée par l'app (`hue`, sinon tirée du nom, D-468) et une icône à la place des initiales (`icon`), pour une identité qui n'est pas une personne nommée.
- Raison : une app d'agents (Alfred, AP-6) montre chaque agent comme une entrée toujours visible, avec son état et ses conversations repliables dessous. Un titre de section seul ne dit ni qui est l'agent ni ce qu'il fait, et disparaît quand l'agent n'a pas encore de conversation. Le même besoin vaut pour des boîtes de messagerie par compte ou des fils par personne.
- Options écartées : un `Sidebar.Item` à sous-pages (les conversations ont leurs délégués en enfants : troisième niveau, exclu par D-056) ; un `TreeItem` parent (même raison, et pas d'avatar) ; un avatar de 20 px (une quatrième taille d'Avatar pour un gain de 4 px ; le compte du pied tient déjà 24 px dans une ligne d'élément) ; garder les sections vides cachées (l'agent sans conversation disparaît).
- Validation : docs/validation/components/Sidebar-entite-v1.html (par délégation de l'utilisateur)

## D-693 — Monter à l'usage : info-bulles, menus, sections d'entité
- Date : 2026-12-20
- Portée : Tooltip (et tout ce qui l'utilise : IconButton, actions de ligne), DropdownMenu, liste des onglets de Tabs, NotificationCenter, Sidebar (sections d'entité, contexte).
- Décision : la bulle d'un `Tooltip`, la fenêtre d'un `DropdownMenu`, la liste « Toutes les vues » de `Tabs` et le panneau de `NotificationCenter` se montent à leur première ouverture, puis restent montés (fondu de sortie). `Tooltip` écrit le déclencheur de React Aria par ses hooks (`useTooltipTriggerState`, `useTooltipTrigger`, contexte du focusable) : deux composants de moins par info-bulle, même comportement. Dans la sidebar, les sections d'entité qui se suivent (D-692) forment un seul arbre, qui défile d'un bloc ; le contexte du menu ne change que si la sélection, ce qui est déplié ou la forme du menu change, si bien qu'un nouveau rendu de l'app ne rend plus chaque ligne. Une section d'entité vide n'a pas de chevron (rien à replier) et ses actions viennent au survol ou au focus, comme partout (D-053) : elles ne sont plus épinglées au repos (révise D-692).
- Raison : une entrée par agent, toujours visible (AP-6 d'Alfred), ajoutait près de 100 composants montés par page, au-delà des budgets de rendu de l'app. Une page compte des dizaines d'info-bulles et de menus, presque tous jamais ouverts ; chacun montait sa bulle ou sa fenêtre fermée. Mesure dans Alfred (faux cœur, parcours des budgets) : page Suivi 295 → 270 composants montés, Modules 566 → 386, Réglages 595 → 400, démarrage 1569 → 1335 rendus, avec les deux entrées d'agent en plus.
- Options écartées : relever les budgets de l'app (interdit) ; un arbre par section d'entité (environ 12 composants et une reconstruction de plus par entité) ; garder les actions épinglées d'une entité vide (environ 7 composants par entité, alors que le survol et le focus les montrent).
- Validation : docs/validation/components/Sidebar-entite-v2.html (par délégation de l'utilisateur)

## D-694 — Conversation à la voix dans la pastille : état « parle » et « Terminer »
- Date : 2026-12-20
- Portée : FloatingPill (état `speaking`, `actions` des états `listening` et `thinking`), message `floatingSpeaking`.
- Décision : la pastille suit une conversation à la voix qui dure (on parle, l'assistant répond à voix haute, puis réécoute). Nouvel état `speaking` : le flux de la voix de l'assistant (les 7 barres de D-689, à l'`--accent` pour se distinguer de l'écoute, nommées « Réponse à voix haute » ; elles suivent `levels` ou ondulent), ce qu'il dit (`status`, va à la ligne, jamais coupé) et 2 actions au plus. `listening` et `thinking` prennent des actions facultatives (2 au plus), après leur contenu : « Terminer » arrête la conversation d'un clic. `onAction` les reçoit, comme celles de `ask`. Rien ne change sans `actions`.
- Raison : en conversation continue (Alfred, AP-12), l'utilisateur doit voir à tout moment si l'assistant écoute, réfléchit ou parle, et pouvoir arrêter sans clavier ni raccourci. `ask` montrait la réponse dite sans signe de voix, et l'écoute n'avait aucun bouton.
- Options écartées : `ask` avec « Arrêter la voix » pour la parole (aucun signe que l'assistant parle, le message pris pour une question) ; une couleur de barres pour l'écoute en conversation (le micro ouvert reste le même signe, D-689) ; un chronomètre de silence dans la pastille (bruit visuel ; l'app tient la fin de la conversation).
- Validation : docs/validation/components/FloatingPill-v3.html (par délégation de l'utilisateur)

## D-695 — Texte préparé dans la carte flottante
- Date : 2026-12-20
- Portée : FloatingCard (`body`, `bodyLabel`), message `floatingBody`.
- Décision : la carte flottante peut porter un texte préparé sous la question : un bloc `--surface-side` (rayon `--radius-lg`, marges 8 × 10 px), une étiquette facultative en `--fg-2` (« Réponse préparée »), puis le texte, qui va à la ligne et n'est jamais coupé (300 caractères au plus, limite tenue par l'app). Le bloc est un `group` nommé par l'étiquette, ou « Texte préparé ». Les actions restent dessous. Rien ne change sans `body`.
- Raison : un assistant prépare un texte à valider avant de le dire ou de l'envoyer (Alfred, AP-13 : la question repérée en réunion et la réponse qu'il dira, avec « Dire » et « Annuler »). La question et les éléments (titre 50, détail 70) ne portent pas deux ou trois phrases ; `ask` n'a qu'un message d'une ligne et perd la question.
- Options écartées : la réponse dans un élément numéroté (détail limité à 70 caractères, et un élément se choisit, ce qui n'a pas de sens ici) ; `ask` avec la réponse en message (la question repérée disparaît) ; le calque `PreviewOverlay` (plein écran, il couvre l'app de réunion pour deux phrases).
- Validation : docs/validation/components/FloatingPill-v4.html (par délégation de l'utilisateur)

## D-696 — Sous-pages dépliées par défaut
- Date : 2026-12-20
- Portée : Sidebar (`Sidebar.Item` : `defaultExpanded`).
- Décision : `Sidebar.Item` prend `defaultExpanded`, comme `Sidebar.TreeItem` (D-420) : l'élément s'ouvre déplié, sous-pages visibles, tant que l'utilisateur ne l'a ni replié ni déplié. L'option est relue à chaque rendu, jamais mémorisée ; le choix de l'utilisateur, mémorisé, l'emporte toujours. Le rendu des sous-pages ne change pas (sans icône, libellé dans la colonne des libellés, trait et coude, D-042, D-056).
- Raison : Alfred (AP-15) range ses agents dans une section « Agents » : Alfred, l'agent principal, a une entrée comme une page, et les agents qui travaillent sous lui sont ses sous-pages, en retrait. Repliées par défaut, elles restaient cachées tant que l'utilisateur ne dépliait pas Alfred.
- Options écartées : une section d'entité par agent (avatar rond de 24 px, qui décale l'icône et le libellé des pages) ; tous les agents au même niveau (rien ne montre qu'ils travaillent sous Alfred) ; un troisième niveau (exclu par D-056).
- Validation : docs/validation/components/Sidebar-sous-pages-v1.html (par délégation de l'utilisateur)

## D-697 — ChatTranscript virtualisé : tout le fil, seul l'écran monté
- Date : 2026-12-20
- Portée : ChatTranscript (modifie D-375, complète D-389, D-396, D-397). Version majeure 4.0.0.
- Décision :
  - Le relevé reçoit tout le fil, chaque enfant direct étant un élément à `key` stable. Il ne monte que les éléments de l'écran, d'une marge d'une hauteur visible (600 px au moins) au-dessus et au-dessous, et le dernier élément ; un espace vide (`aria-hidden`) de la hauteur mesurée, sinon estimée, tient la place des autres. Chaque élément est un bloc `flow-root` mesuré par un `ResizeObserver`.
  - Les hauteurs mesurées sont gardées par conversation (`scrollKey`, 50 conversations au plus). L'estimation d'un élément jamais mesuré est la moyenne des hauteurs mesurées ; elle ne change qu'en bas, pendant le suivi, pour que le haut des éléments montés ne bouge pas d'un rendu à l'autre.
  - Lecture gardée : hors du suivi, l'élément en tête de lecture (le premier qui commence à l'écran, sinon celui qui couvre son haut) garde sa place quand une hauteur change au-dessus de lui (éléments montés puis mesurés, image chargée, largeur). Un clic ou une touche dans un élément en fait l'élément gardé : un groupe déplié ne pousse pas son bouton. L'ancrage du navigateur reste coupé.
  - Suivi inchangé (D-389, D-396, D-397). « Nouveaux messages ↓ » vient d'un élément ajouté à la fin ou du dernier élément qui grandit, jamais des mesures du dessus.
  - `scrollKey` garde l'élément en tête de lecture et l'écart à son haut, plus la position brute en secours ; changer de `scrollKey` reprend la position et les hauteurs de l'autre conversation, dans la même zone, sans la remonter.
  - Seul un changement de valeur de `followKey` ramène en bas. Avant, un effet rejoué par React en mode strict (Alfred en développement) passait pour un envoi : une conversation rouverte repartait du bas au lieu de sa position gardée.
  - Un élément sans hauteur (zone pas encore dessinée, jsdom) ne recale pas les éléments montés : sa position ne dit rien, et le recalage poursuivrait une valeur fausse d'un rendu à l'autre.
  - `hasEarlier`, `onShowEarlier` et le message `transcriptShowEarlier` sont retirés.
- Raison : Alexandre veut remonter très loin dans un fil d'agent sans voir les anciens messages se recharger, comme dans T3 Code. Alfred ouvrait sur 6 tours puis ajoutait les autres par paquets au-dessus de la lecture : la lecture sautait si l'on remontait pendant le chargement, et tout restait monté ensuite (lourd sous WebView2).
- Options écartées : `@legendapp/list` comme T3 Code (T3 Code la corrige par un patch de 364 lignes sur 3.9.0 ; son suivi du bas, `maintainScrollAtEnd`, ne connaît ni la zone de reprise au tiers ni le décrochage au seul geste, qu'il faudrait refaire contre lui ; une dépendance de plus, patchée, dans chaque app) ; le `Virtualizer` de React Aria (fait pour les collections, sans garde de la lecture quand une hauteur change) ; `items` + `renderItem` + `getKey` (les enfants à `key` gardent l'API et les apps sans changement, seuls les montés sont rendus) ; garder `hasEarlier` à côté (deux façons de faire la même chose).
- Validation : docs/validation/components/ChatTranscript-virtualise-v1.html (par délégation de l'utilisateur). Stories `LongueConversation`, `RemonterSansSaut`, `HauteurQuiChange`, `GroupeDeplie`, `RetourDansUnLongFil`, `RetourEnModeStrict`, `ChangerDeConversation` ; `RemonterSansSaut` et `HauteurQuiChange` échouent sans la garde de la lecture, `GroupeDeplie` sans l'élément gardé au clic, `RetourEnModeStrict` avec l'ancien test du premier `followKey`.

## D-698 — Indicateur d'état à gauche du titre de section du Drawer
- Date : 2026-12-20
- Portée : Drawer (`Drawer.Section` et `DetailSection` : `indicator` ; `Drawer` : `sectionIndicators`). Complète D-183. Version mineure 4.1.0.
- Décision :
  - Une section peut porter un indicateur d'état : `indicator: { tone, label, count? }`. Le point (celui de `Badge`, 7 px, couleur du `StatusTone`) se place à gauche du titre, dans le bouton du titre, centré sur sa ligne de 24 px, à 6 px du libellé. Le clic sur le point replie la section comme le titre.
  - Colonne commune : dès qu'une section du panneau a un indicateur, ou que le `Drawer` déclare `sectionIndicators`, chaque titre garde la colonne du point (vide sans indicateur). Les titres restent alignés entre eux ; avec `sectionIndicators`, rien ne bouge quand un point apparaît ou disparaît. Sans l'un ni l'autre, rien ne change.
  - `label` est lu par les lecteurs d'écran, en description du bouton du titre (`aria-describedby`) ; le nom du bouton et de la section reste le titre. Le point et le nombre sont `aria-hidden`.
  - `count`, facultatif : un nombre court après le titre, avant le chevron, dans la couleur du titre (`--fg-3`), en chiffres tabulaires. Il sert quand le nombre compte section repliée (questions en attente) ; il est déjà dans `label`.
  - Un état se dit par `indicator` ou par `summary`, pas les deux. `summary` (pastille après le chevron) ne change pas.
- Raison : Alexandre (2026-12-20, panneau d'agent d'Alfred) n'aime pas une pastille à droite de chaque titre de section ; il préfère un petit indicateur coloré à gauche, bien aligné avec le titre.
- Options écartées : le point dans la marge, à gauche de la colonne du texte (il tient en 16 px de marge web, mais en bureau, 12 px, il touche presque le bord du panneau : 2 px) ; une colonne toujours réservée (changerait tous les Drawer existants) ; une colonne gardée seulement quand une section a un point, sans option (les titres bougent quand le dernier point disparaît) ; le nombre dans une pastille (c'est ce qu'on retire) ; changer le rendu de `summary` (casserait les autres apps).
- Validation : docs/validation/components/Drawer-indicateur-v1.html (par délégation de l'utilisateur). Stories `IndicateurDeSection` (point à gauche, centré à 0,5 px près sur la ligne du titre, titres alignés, rien ne bouge au retrait, description accessible, aucune pastille à droite) et `SansIndicateur`.

## D-699 — Relevé fluide en remontant, écarts d'avant la virtualisation
- Date : 2026-12-20
- Portée : ChatTranscript (complète D-697), Markdown (complète D-655). Aucune option ne change. Versions correctives 4.1.1 et 4.1.2.
- Décision :
  - `Markdown` garde le rendu de chaque bloc lu, par texte, dans une mémoire partagée par toutes les instances : 2 000 blocs et 2 millions de caractères au plus, le plus ancien sort d'abord. Un bloc remonté n'est pas relu. Pour que ce rendu ne dépende que du texte, les composants du texte sont les mêmes pour toutes les instances et lisent `headingLevel`, `renderImage` et `renderCode` dans un contexte posé par chaque `Markdown`.
  - `ChatTranscript` monte la marge en transition de React : le travail se découpe entre les images, le défilement ne fige pas. Seul un écran qui manque d'éléments (défilement plus rapide que le montage : barre, Début, Page préc.) est monté d'urgence, et seulement l'écran, avec ce qui est déjà monté autour ; la marge suit en transition.
  - Les éléments ne sont plus des blocs `flow-root` : les marges de deux voisins fusionnent comme dans un flux ordinaire. Deux bulles de l'utilisateur sont à 28 px (44 en 4.0.0), la ligne de contexte à 16 px de la première bulle (20 en 4.0.0), comme en 3.19.0. La hauteur mesurée d'un élément devient son pas, de son haut au haut de ce qui le suit, marge fusionnée comprise ; elle se relit après chaque rendu (un voisin monté change le pas sans changer la boîte).
- Raison : remonter un long fil saccadait. Profil (Alfred, faux cœur, 500 échanges, processeur ralenti 4 fois) : l'analyse du Markdown, refaite à chaque montage, faisait 40 % du temps en développement (deux fois par rendu en mode strict) et la première part en production ; chaque rendu urgent montait trois écrans d'un coup. Et la 4.0.0 avait élargi l'écart entre deux bulles de 28 à 44 px.
- Mesures (Alfred, faux cœur, 500 échanges, processeur ralenti 4 fois), 4.0.0 → 4.1.1. Production : remontée jusqu'au début d'un écran à la fois toutes les 3 images, images de plus de 50 ms 1 → 0 sur 942, tâches longues 33 (1,75 s) → 0, image au 95e centile 33 → 17 ms ; machine chargée par d'autres travaux, 47 à 49 → 26 à 29 images lentes, tâches longues 3,8 → 2,0 s ; molette continue de 100 px par image pendant 15 s, images lentes 32 à 33 → 0 sur machine chargée, tâches longues 5 à 12 → 0 à 2 sur machine calme ; ouverture 85 à 95 → 37 à 47 ms. Développement (mode strict) : images lentes en remontant 116 à 137 → 48 à 50 sur 942 (80 à 117 sur machine chargée), 3.19.0 : 58 à 65 sur 1 132 à 1 198, avec 32 sauts. Sauts : 0 ; écran vide : 0 ; position retrouvée à 0,2 px près ; écarts 16, 28, 28, 16 px (contexte → bulle, bulle → bulle, bulle → travail, travail → bulle), comme en 3.19.0, contre 20, 44, 28, 16 en 4.0.0.
- Options écartées : la mémoire dans chaque app (le Markdown est à socle-ui, et le partage entre instances demande des composants communs) ; garder `flow-root` et retirer à la main l'écart de deux marges voisines (mesure de chaque marge, juste pour les seuls composants connus) ; un `memo` au niveau du relevé (un élément démonté perd son rendu).
- Complément 4.1.2 : une liste sans hauteur (zone cachée, pas encore dessinée ou sans mise en page : onglet masqué, jsdom) ne mesure rien. En 4.1.1, ses positions nulles donnaient des pas de 0 : sous jsdom, l'estimation tombait à 0 et tout le fil se montait (tests de OneApp, 1 000 messages pour 500 échanges). Story `ZoneCachee`.
- Validation : par délégation de l'utilisateur (« Go », 20 décembre 2026). Stories `BlocDejaLu`, `EcartsEntreElements`, `MoletteContinue` ; `RemonterSansSaut`, `HauteurQuiChange`, `RetourDansUnLongFil`, `ChangerDeConversation` inchangées.

## D-700 — SettingsPage : saisir un raccourci global
- Date : 2026-12-21
- Portée : SettingsPage (ligne `shortcut`), `isUsableShortcut`, `shortcutFromEvent`. Complète D-463. Version mineure 4.2.0.
- Décision :
  - `isGlobal: true` marque un raccourci que le système prend hors de l'app. Alt y suffit comme modificateur, en plus de Mod, Ctrl et des touches de fonction. Maj seule reste refusée : elle gênerait la frappe. Le refus nomme les deux touches (« Ajoutez Ctrl ou Alt… »).
  - `onRecordingChange(isRecording)` dit le début et la fin de la saisie, démontage compris. L'app suspend alors ses raccourcis globaux.
  - Sur macOS, ⌥ Espace donne une espace insécable : la touche se lit par son code, « Space ».
  - Sans ces options, rien ne change : dans l'app, Alt seul reste refusé.
- Raison : Alt+Espace est une combinaison courante pour un assistant. Elle pouvait être la valeur par défaut, mais pas être saisie. Un raccourci global déjà actif est pris par le système avant la page : il s'exécutait pendant la saisie.
- Options écartées : accepter Alt partout (Alt et une lettre écrivent un caractère sur macOS) ; un nouveau type de ligne (même contrôle, une règle de plus) ; laisser l'app suspendre ses raccourcis tant que les Réglages sont ouverts (l'assistant ne répondrait plus).
- Validation : docs/validation/components/SettingsPage-v8.html (par délégation de l'utilisateur). Story `RaccourciGlobal`.

## D-701 — Pastille et carte flottantes : largeur propre
- Date : 2026-12-21
- Portée : FloatingPill, FloatingCard, FloatingActivityList. Complète D-684, D-685 et D-691. Version mineure 4.3.0.
- Décision : la pastille prend la largeur de son contenu, 560 px au plus ; la carte et la liste ont toujours 440 px. Aucune ne se comprime à la largeur de son parent.
- Raison : la fenêtre de l'app suit la taille de la surface. Avec `max-w-full`, une carte ouverte après une petite pastille se comprimait à la largeur de la fenêtre, et la fenêtre mesurait cette largeur : elle restait étroite, les choix s'écrivaient lettre par lettre (vu sous Windows).
- Options écartées : une fenêtre de largeur fixe (sa zone transparente prendrait les clics du bureau) ; une mesure à part dans chaque app (le même défaut reviendrait ailleurs).
- Validation : docs/validation/components/FloatingPill-largeur-v1.html (par délégation de l'utilisateur). Story `FenetreEtroite`.

## D-702 — SettingsPage : navigation plus large, une seule colonne
- Date : 2026-12-21
- Portée : SettingsPage. Modifie les mesures de D-201 et D-673, complète D-644 et D-671. Version mineure 4.3.0. Aucune option ne change.
- Décision :
  - Navigation : 264 px en web (220), 248 px en desktop (200).
  - Colonne du contenu : 800 px en web (660), 760 px en desktop (620), la même pour les îlots et pour une rubrique pleine, au même centre.
  - La place de la barre de défilement est toujours réservée (`scrollbar-gutter: stable`).
  - `wide` garde sa colonne large.
- Raison : Alexandre (2026-12-21) : le panneau de gauche est trop étroit ; d'une rubrique à l'autre, le contenu se décale. Deux causes : la barre de défilement (17 px sous Windows) déplaçait le centre des rubriques longues, et une rubrique pleine partait du bord gauche.
- Options écartées : garder 620 px et y mettre les rubriques pleines (leurs tableaux seraient coupés) ; tout aligner à gauche (revient sur le choix des îlots centrés).
- Validation : docs/validation/components/SettingsPage-v9.html (par délégation de l'utilisateur). Stories `MemeColonne`, `RubriquePleine`.

## D-703 — ProfilePanel : panneau d'un interlocuteur, à l'accent
- Date : 2026-12-21
- Portée : nouveau pattern `ProfilePanel` ; `layout-rules.md` (usage `detail` d'un interlocuteur) ; `principles.md` (aplat d'accent). Version mineure 4.4.0. `Drawer` ne change pas.
- Décision :
  - Un agent ou une personne ne se montre pas dans un `Drawer`. Son panneau a un en-tête plein de `--accent` : icône, nom, mission, jauge.
  - Le reste est en vues. Une seule est montée ; le choix est mémorisé.
  - Les sections ont un titre en `--accent-text`. Leur contenu : lignes à icône teintée, chiffres en grand, noms sur fond teinté.
  - Aucun point ni pastille d'état. L'état se dit en mots ; seul le texte d'un échec est en `--danger`.
  - Sur l'accent, le texte est en `--accent-fg` plein. Les boutons inversent la paire ou prennent un trait : le contraste reste celui de la paire.
- Raison : Alexandre (2026-12-21), sur le panneau d'agent d'Alfred : « pas de saveur, pas de couleur », pas de panneau de type détail, l'accent présent, et les indicateurs de couleur supprimés.
- Options écartées : un `Drawer` avec un en-tête coloré (il garde ses lignes libellé et valeur) ; un en-tête seulement teinté (trop pâle avec un accent gris ou bleu) ; un dégradé (exclu par les principes) ; tout sur une seule colonne (douze sections à faire défiler).
- Validation : docs/validation/components/ProfilePanel-v1.html (par délégation de l'utilisateur). Stories `ParDefaut`, `LigneDepliable`, `ActionInactive`.

## D-704 — Pastille : tout visible, plus large que haute
- Date : 2026-12-21
- Portée : FloatingPill, FloatingCard. Remplace D-691 (liste dépliée) et la version compacte de D-690 ; modifie les mesures de D-684, D-685 et D-701. Version majeure 5.0.0.
- Décision :
  - L'état `activity` montre toutes les activités, une ligne chacune : signe, libellé, précision, durée, avancement, actions. `FloatingActivityList`, `onExpand` et `others` disparaissent.
  - La pastille fait 880 px au plus (560), la carte 640 px (440).
  - Le compteur « +n » et les agents au travail (`agents`) sont dans la ligne, centrés avec le reste.
  - Dans la carte, l'indice de voix va dans l'en-tête ; les actions d'une question seule vont à droite de la question. Le numéro d'un élément est centré.
- Raison : Alexandre (2026-12-21) : « je veux une pastille qui par défaut affiche toutes les infos », sans replier ni déplier, plus en longueur qu'en hauteur ; et tout n'était pas centré (compteur posé sur le bord, marges inégales, numéro en haut).
- Options écartées : garder le dépli en option (deux formes pour la même chose) ; les activités côte à côte (dépasse l'écran dès la troisième).
- Validation : docs/validation/components/FloatingPill-v5.html (par délégation de l'utilisateur). Stories `Activite`, `ActivitesPlusieurs`, `AgentsAuTravail`, `CarteCourte`.

## D-705 — Pastille et carte flottantes sans ombre
- Date : 2026-12-21
- Portée : FloatingPill, FloatingCard. Modifie D-683 (ombre). Version corrective 5.0.1.
- Décision : la surface flottante n'a plus d'ombre portée. Son fond sombre et son bord `--line` la détachent du bureau. `--float-shadow` reste défini jusqu'à la prochaine version majeure.
- Raison : Alexandre (2026-12-21) : « sous la pastille y a un petit fond flou, à supprimer ». La fenêtre suit la taille du contenu : elle coupait l'ombre (12 px de décalage, 32 px de flou) à 16 px.
- Options écartées : agrandir la fenêtre pour toute l'ombre (une zone transparente plus grande prend les clics de l'app dessous) ; une ombre plus courte (le fond flou reste).
- Validation : demande directe de l'utilisateur. Story `ToujoursSombre`.

## D-706 — ProfilePanel : un condensé sobre, ponctué d'accent
- Date : 2026-12-21
- Portée : `ProfilePanel`. Remplace la forme de D-703 (aplat d'accent, vues, icônes teintées) et retire l'aplat d'accent de `principles.md`. Version majeure 6.0.0.
- Décision :
  - Une seule colonne, sans onglets : identité et mission, travaux en cours, rendez-vous, puis le reste, une ligne par sujet, à déplier.
  - Fond neutre. L'accent ponctue : arc de l'anneau, icône, état, heures, avancement, action attendue.
  - La jauge est l'anneau autour de l'icône. Une automatisation se lit par son heure, dans sa colonne.
  - Un sujet fermé ne monte pas son contenu ; son dépli est mémorisé.
- Raison : Alexandre (2026-12-21) a trouvé la forme de D-703 moche. Il veut « un header de l'agent, les travaux en cours, les automatisations, la mission, un condensé », « sobre mais ponctué de couleur ».
- Options écartées : trois maquettes montrées, dont un fil de la journée (mêle passé et futur), une grande phrase de l'agent (dépend de son texte) et des cartes sur fond teinté (trop coloré) ; garder les onglets (cachent les automatisations ou la mission).
- Validation : docs/validation/components/ProfilePanel-v2.html (par délégation de l'utilisateur). Stories `ParDefaut`, `LigneDepliable`, `Reste`.

## D-707 — Pastille à deux étages, rien de masqué
- Date : 2026-12-21
- Portée : FloatingPill, FloatingAgents (nouveau), FloatingCard. Remplace D-704 (lignes larges). Version majeure 7.0.0. Retire `--float-activities-max`.
- Décision :
  - En haut, `FloatingAgents` : les autres agents et activités, un mot chacun. En bas, la surface de l'assistant.
  - L'état `activity` montre une seule activité, sur deux lignes courtes, actions en icônes.
  - Quand l'utilisateur parle à l'assistant, l'activité de l'assistant monte dans la pastille du haut, avec son signe. Rien n'est masqué.
  - Un clic en haut montre l'activité et ses actions.
  - Pastilles : 480 px au plus. Carte : 380 px, question à côté de l'avatar, quatre choix sur deux rangées, plus d'indice de voix par défaut.
- Raison : Alexandre (2026-12-21) : « pas sur toute une ligne, les agents en cours pastille en haut » ; puis, sur la maquette : « si je lui parle ça va masquer l'activité en cours ».
- Options écartées : une vignette par agent, côte à côte (trop large dès trois agents) ; un seul bloc (grossit à chaque agent) ; la ligne large de D-704.
- Validation : docs/validation/components/FloatingPill-v6.html, option A choisie par l'utilisateur. Stories `AgentsEnHaut`, `ActivitePendantLaParole`, `Activite`, `CarteChoix`.

## D-708 — Pastille et ProfilePanel expérimentaux
- Date : 2026-12-21
- Portée : FloatingPill, FloatingAgents, FloatingCard, ProfilePanel.
- Décision : ces quatre composants sont marqués « expérimental » (règle 6 du skill design). Exception unique : la mention se pose normalement à la création.
- Raison : ils changent encore souvent, et seul Alfred les utilise (OneApp et Argos vérifiés le 2026-12-21).
- Options écartées : les garder stables (une version majeure à chaque retour visuel).
- Validation : sans page, aucun changement visuel ; accord de l'utilisateur le 2026-12-21.

## D-709 — Pastille : 400 px fixes, un avatar par agent, ses tâches au clic
- Date : 2026-12-21
- Portée : FloatingPill, FloatingAgents, FloatingTasks (nouveau), FloatingCard, AgentReport (`time`). Modifie D-684 (transcription sur une ligne) et D-707 (un mot par agent, 480 et 380 px). Version mineure 7.1.0 (composants expérimentaux).
- Décision :
  - Toutes les surfaces ont 400 px de large, dans tous les états (`--float-w`). Le texte va à la ligne, la surface grandit vers le haut.
  - La transcription en direct se lit en entier jusqu'à cinq lignes ; au-delà, la fin reste visible.
  - L'étage du haut montre un avatar par agent. Un anneau tourne autour de celui qui travaille. Un clic montre ses tâches (`FloatingTasks`).
  - La surface montre la main : l'app déplace la fenêtre.
  - `AgentReport` porte l'heure de fin, comme `AgentMessage`.
- Raison : Alexandre (2026-12-21) : la largeur doit être fixe, le texte dicté doit s'afficher au fur et à mesure, la pastille doit se déplacer en la prenant, et un clic sur l'avatar d'un agent doit montrer ses tâches en cours.
- Options écartées : un seul bloc (grossit à chaque agent) ; une seule ligne avec les agents à droite (moins de place pour le texte).
- Validation : docs/validation/components/FloatingPill-v7.html, option A choisie par l'utilisateur. Stories `LargeurFixe`, `TachesDUnAgent`, `AgentsEnHaut`, `TranscriptionLongue`, `AvecHeure`.

## D-710 — Pastille : avatars visibles, comme dans la maquette validée
- Date : 2026-12-21
- Portée : FloatingPill, FloatingAgents, portée sombre. Précise D-683 et D-709. Version corrective 7.1.1.
- Décision :
  - Les avatars des deux étages ont 32 px. Les deux étages ont 48 px de haut.
  - La portée sombre garde la teinte des avatars. Les surfaces y restent neutres.
  - Un agent libre est à 55 % d'opacité. L'agent choisi est inversé, clair sur sombre.
- Raison : Alexandre (2026-12-21) ne voyait pas les avatars des agents. Avec la couleur teintée, leur disque avait la couleur de la surface.
- Validation : docs/validation/components/FloatingPill-v7.html, option A.

## D-711 — Carte de la pastille : une réponse longue se lit sur place
- Date : 2026-12-21
- Portée : FloatingCard (`content`). Précise D-685 et D-695. Version mineure 7.2.0.
- Décision : `content` porte une réponse mise en forme (liste, tableau). Au-delà de 320 px, elle défile dans la carte. Son texte se sélectionne.
- Raison : Alexandre (2026-12-21) demande ses dix derniers mails à la pastille et veut la réponse dans la pastille, pas un renvoi vers la conversation.
- Options écartées : allonger `body` (300 caractères, texte simple) ; ouvrir le calque « Montre-moi » (il couvre tout l'écran).
- Validation : story `CarteReponseLongue`, choix délégué par l'utilisateur.

## D-712 — Calque d'aperçu : une maquette se juge en grand
- Date : 2026-12-21
- Portée : PreviewOverlay (`image`), token `--overlay-sheet-wide-w`. Précise D-687. Version mineure 7.3.0.
- Décision : avec `image`, la feuille passe de 560 à 1 200 px au plus. L'image prend toute la largeur, sans être agrandie au-delà de sa taille. Plus haute que l'écran, elle défile. Pendant la lecture ou en cas d'échec, la pastille et ses actions restent là.
- Raison : Alexandre (2026-12-21) valide les maquettes de pages dans la pastille ; une page de 1 280 px ne se lit pas dans 560 px.
- Options écartées : `ImageThumbnail` dans la feuille de 560 px (une vignette de 360 px, un clic de plus) ; un gabarit séparé (même calque, mêmes actions).
- Validation : stories `Maquette`, `MaquetteEnLecture`, `MaquetteEnEchec`, choix délégué par l'utilisateur.

## D-713 — Pastille : la maquette validée fait foi, au pixel ; la barre du bas ne sert qu'à parler
- Date : 2026-12-21
- Portée : FloatingPill, FloatingAgents, FloatingTasks, FloatingCard, FloatingWindow (nouveau), tokens `--float-*`, `--radius-float`. Modifie D-709, D-710 et D-711. Version mineure 7.4.0 (composants expérimentaux).
- Décision :
  - Les cotes, les couleurs et les traits sont ceux de la maquette choisie, gardée en entier dans docs/validation. Une page de validation garde la maquette, pas seulement sa description.
  - La barre où l'on parle est au bord fixe de la fenêtre. Réponses, questions, comptes rendus et tâches s'empilent de l'autre côté. En haut de l'écran, l'ordre s'inverse.
  - Elle ne dit jamais qui travaille : l'avatar et son anneau le disent, un clic montre les tâches.
  - Un seul signe de travail : l'anneau autour de l'avatar, pour l'assistant comme pour un agent. Aucune roue ailleurs.
  - La largeur suit l'écran : un tiers, entre 400 et 720 px, la même pour tous les étages. La maquette est dessinée à 400 px ; seule la largeur s'en écarte, à la demande de l'utilisateur.
  - Rien ne défile, sauf une vraie longue liste ou réponse, avec une barre fine et sombre.
- Raison : Alexandre (2026-12-21) : « quand je valide une maquette, avoir exactement le rendu » ; « la barre du bas ne sert qu'à discuter » ; « si je mets la pastille en haut, il faut inverser l'ordre ». Le rendu avait dérivé de la maquette, et l'anneau qui tourne ouvrait une barre de défilement sous Windows, invisible sur Mac.
- Options écartées : garder la teinte des avatars (couleur différente de la maquette) ; masquer la barre de défilement (le débordement resterait).
- Validation : docs/validation/components/FloatingPill-v7-maquette.html, option A ; demandes de l'utilisateur du 2026-12-21. Stories `FenetreVersLeHaut`, `FenetreVersLeBas`, `AgentsEnHaut`, `TachesDUnAgent`.

## D-714 — Pastille teintée de l'accent, agents sans barre, activité au bout de la barre
- Date : 2026-12-21
- Portée : FloatingPill, FloatingAgents, FloatingTasks, FloatingCard, tokens `--float-*`. Modifie D-683 (fond), D-705 (ombre) et D-713 (couleurs, activité). Version mineure 7.5.0.
- Décision :
  - Surface foncée teintée de l'accent de l'app, avatar de l'assistant à l'accent, halo court qui tient dans la marge de la fenêtre.
  - Les avatars des agents flottent au-dessus, sans barre noire.
  - Ce que l'assistant fait en arrière-plan prolonge sa barre à droite, avec « Arrêter ». Les autres agents gardent leur avatar.
  - La largeur donnée par l'app utilise l'écran : un texte tient sur une ligne quand il le peut.
- Raison : Alexandre (2026-12-21) : icônes « grises sur fond noir », « pas très lisible » ; « une couleur d'accentuation, tu la reprends pour la pastille » ; « prolonger la barre sur la droite » ; « utilise bien la largeur ».
- Options écartées : flouter le bureau sous chaque surface (l'effet du système vaut pour toute la fenêtre, un rectangle) ; variante claire (montrée, non retenue).
- Validation : docs/validation/components/FloatingPill-v8-rendu.html, « Teintée », validée par l'utilisateur. Stories `ActiviteDansLaBarre`, `ActivitePendantLaDictee`, `AgentsEnHaut`.

## D-715 — Le calque d'aperçu utilise la largeur
- Date : 2026-12-21
- Portée : PreviewOverlay, token `--overlay-sheet-w`. Modifie D-687 (560 px). Version corrective 7.5.1.
- Décision : la feuille de texte fait 720 px au plus, et la pastille d'action prend sa largeur, dans la limite de l'écran.
- Raison : Alexandre (2026-12-21) : « c'est condensé sur plusieurs lignes, mais utilise bien la largeur ». À 400 px, les boutons passaient sous la question.

## D-716 — Pastille fine
- Date : 2026-12-21
- Portée : FloatingPill, FloatingAnswer (nouveau), FloatingAgents, FloatingTasks, FloatingCard, FloatingWindow, tokens `--float-*`. Remplace la largeur unique (D-709, D-713), le halo (D-714) et la moitié d'écran (D-715). Version mineure 7.6.0.
- Décision :
  - Barre de 40 px de haut, 280 px de large au repos. Elle s'allonge avec son contenu, 560 px au plus.
  - Au repos, des points discrets. Les mots de l'utilisateur et la réponse se lisent au-dessus, sans avatar.
  - Avatars de 24 et 28 px, anneau de 2 px, boutons de 24 px sans fond sauf l'action attendue. Pas de halo.
  - `align` : posée près d'un bord de l'écran, la barre ne bouge pas quand une réponse s'ouvre.
- Raison : Alexandre (2026-12-21) : « trop large », « trop haute », « regarde comment est faite celle d'Handy, plus fine et délicate ». Puis, sur le rendu à 172 et 392 px : « plus large mais même hauteur oui ».
- Validation : docs/validation/components/FloatingPill-v9-fine.html.

## D-717 — Agent en échec dans la pastille
- Date : 2026-12-21
- Portée : FloatingAgents. Version mineure 7.7.0.
- Décision : `isFailed` pose un anneau rouge fixe (`--danger`) autour de l'agent ; son nom accessible dit « en échec ». Pendant un nouvel essai, l'anneau qui tourne passe devant. L'avatar de l'assistant ne le porte pas.
- Raison : Alexandre (2026-12-21) : « l'icône en mode erreur ». Entre l'agent et l'assistant, ou l'agent seul : « Agent seulement ». L'anneau reste le seul signe de la pastille (D-713).
- Validation : docs/validation/components/FloatingPill-v10-echec.html.

## D-718 — Contenus au centre : un contenu, une feuille, aucun bouton
- Date : 2026-12-21
- Portée : PreviewOverlay (`sheets`). Version mineure 7.8.0. La feuille seule avec sa pastille (D-687) ne change pas.
- Décision :
  - Un seul cadre pour tout contenu : une petite ligne, un titre, le contenu. Un courriel et sa réponse sont deux feuilles.
  - Aucun bouton dans une feuille. L'utilisateur dit ou écrit quoi faire ; la pastille de l'app reste nette, par-dessus le calque.
  - À voir ensemble : côte à côte, 2 au plus, 3 à partir de 1 920 px de large. À parcourir : une devant, les autres derrière.
  - Au-delà du maximum, la suivante dépasse derrière la dernière ; les flèches ou l'app la font venir.
  - Le texte suit la taille de l'écran : il se lit d'un coup d'œil. Les tailles de l'échelle sont redéfinies dans la feuille.
- Raison : Alexandre (2026-12-21) : « arrête de me mettre des boutons d'action dans les choses que tu vas me montrer » ; « je veux un affichage hyper générique, donc pourquoi mail et réponse dans la même fenêtre » ; sur le nombre et le rendu : « ça me va », « tu peux coder ce rendu ».
- Options écartées : trois feuilles sur un portable (420 px, trop étroit) ; quatre sur deux rangées (moitié moins de hauteur) ; un gabarit séparé (même calque, même fenêtre).
- Validation : docs/validation/components/PreviewOverlay-v1-feuilles.html, validée par l'utilisateur. Stories `UneFeuille`, `DeuxFeuilles`, `TroisFeuilles`, `Pile`.

## D-719 — Police Inter embarquée ; tâches de fond sans icône
- Date : 2026-12-21
- Portée : tokens, BackgroundTasks, ThemeEditor
- Décision : `--font-sans` commence par « Inter Variable », embarquée dans `styles.css` (variable 100 à 900, latin et latin étendu, `fonts/`) : le même texte sur macOS et Windows, sans réseau. Le choix de police par défaut du `ThemeEditor` s'appelle « Par défaut ». `BackgroundTasks` ne montre plus d'icône de type : une ligne = libellé, durée, arrêt ; `kind` reste accepté, sans effet visible.
- Raison : l'utilisateur veut le rendu d'Inter partout, Windows compris (Segoe UI y faisait daté), et une liste de tâches sans signe superflu : la liste dit déjà que ce sont des tâches de fond.
- Options écartées : Inter chargée depuis le réseau ; Inter seulement sur Windows ; une autre icône d'agent (robot, cloche, nœud papillon, chauve-souris).
- Validation : docs/validation/components/BackgroundTasks-v4.html

## D-720 — Présentation : une suite, un élément en grand
- Date : 2026-12-22
- Portée : PreviewOverlay (`sheets`, `arrangement="present"`). Version mineure 7.10.0. `row` et `stack` ne changent pas.
- Décision :
  - Un élément en grand, au centre, aussi grand que la place le permet. Une image seule se montre nue, entière ; un contenu à lire garde la feuille habituelle.
  - En haut, la bande des vignettes numérotées dit qu'il y en a d'autres ; 13 au plus, elle glisse avec celle de devant. Sous la bande, l'étiquette : « 4 / 10 », le nom, la petite ligne.
  - Aucun bouton. Flèches gauche et droite, Début, Fin, un numéro puis Entrée ; Échap et le clic sur le fond ferment. Un clic sur une vignette la met devant.
  - Pas de boucle : au bout, on y reste ; l'app le dit.
  - La pastille de l'app en haut (`clearEdge="top"`) : la bande passe en bas.
- Raison : Alexandre (2026-12-22) : « si Alfred montre 10 photos, ou un PowerPoint, ça ne rentre pas » ; variante A de la maquette : « ok pour A ».
- Options écartées : la planche puis le zoom (variante B : deux écrans, deux Échap) ; un carrousel en boucle (on perd le début et la fin) ; des numéros sans vignette (on ne voit pas ce qui suit).
- Validation : docs/validation/components/PreviewOverlay-v2-presentation.html, validée par l'utilisateur (variante A). Stories `Presentation`, `PresentationLongue`.

## D-721 — Agents de la pastille au début de la barre
- Date : 2026-12-22
- Portée : FloatingAgents, FloatingDock
- Décision : nouveau `FloatingDock` : la barre et ses agents ensemble. Les avatars s'alignent sur le début de la barre (à gauche), au-dessus d'elle ; la rangée passe à la ligne dans la largeur de la barre, qui ne bouge pas. Sans `FloatingDock`, rien ne change (agents au centre). Complète D-709 et D-714.
- Raison : validé le 2026-12-21 par l'utilisateur sur la maquette de la pastille (agents au-dessus du début de la barre) ; la spec disait encore « au centre ».
- Options écartées : décaler les agents par mesure en JavaScript ; positionnement par ancre CSS (support inégal dans WKWebView) ; changer le centre par défaut (casserait OneApp).
- Validation : output/taches-de-fond/p-vocal.png (dépôt Alfred, maquette validée)

## D-722 — Logo de marque et couleur d'un agent
- Date : 2026-12-22
- Portée : Avatar, FloatingAgents
- Décision : `Avatar` reçoit `logo` : un logo de marque dans ses couleurs, entier, à la taille de l'icône (14, 16, 20 px), centré sur un disque clair (`--avatar-logo-bg`) cerné d'un trait `--line`, dans tous les modes. `src` passe devant ; en erreur, l'icône, sinon les initiales. `FloatingAgent` reçoit `logo` (même rendu, contour `--float-line`) et `hue` : l'icône en blanc sur la teinte pleine, celle du mode clair (7.14.2 ; la 7.12.0 l'assombrissait comme une tuile, D-676, et s'écartait de la maquette). Le logo y fait 14 px. Sans ces options, rien ne change (D-713, D-714). Un agent libre reste désaturé ; l'agent choisi reste inversé (D-710).
- Raison : un agent lié à un service (Telegram, Gmail, Jira) doit pouvoir porter le logo de la marque, et chaque agent sa couleur. Demande de l'utilisateur, maquette validée le 2026-12-22 (dépôt Alfred, output/personnalisation-agent/).
- Options écartées : image qui remplit le cercle (`src`) : un logo carré est rogné ; logo sur le fond de la pastille : une marque sombre disparaît ; couleur libre : hors des teintes d'identité (D-466).
- Validation : docs/validation/components/Personnalisation-agent-v1/ (captures de la maquette d’Alfred, validée par l’utilisateur le 2026-12-22)

## D-723 — Voix coupée dans la barre de la pastille
- Date : 2026-12-22
- Portée : FloatingPill
- Décision : `muted` (la raison, en texte) : un haut-parleur barré au bout de la barre. La raison se lit au survol, au focus ou au clic (épinglée), dans une bulle au-dessus de la barre, sur son bord de fin, à la surface de la pastille. La bulle est dans le flux : la fenêtre de la pastille, ajustée à son contenu, la garde ; elle ne dépasse pas la largeur de la barre, qui ne bouge pas. La barre est toujours enveloppée dans la même pile (`data-floating-bar`) : la voix qui se coupe ou revient ne remonte pas la barre. Nouvelle icône interne `VolumeX`.
- Raison : demande de l'utilisateur du 2026-12-22 (Alfred se taisait pendant un son sans le dire) ; maquette validée par l'utilisateur.
- Options écartées : `Tooltip` (en couche du dessus, coupé par la fenêtre ajustée au contenu) ; `title` natif (absent d'un panneau non activant sous macOS) ; la raison sur la carte de la réponse (ne dit rien quand Alfred n'a rien à dire).
- Validation : docs/validation/components/FloatingPill-v11-voix-coupee.html

## D-724 — Destinataire d'une demande dans la pastille
- Date : 2026-12-22
- Portée : FloatingAnswer
- Décision : `target: { name }`, facultatif : « → *nom* » à droite du texte, sur sa première ligne, en `--fs-sm` `--fg-2`, flèche de 12 px (nouvelle icône interne `ArrowRight`). Il ne se clique pas. Un nom long se coupe à 40 % de la largeur. Un lecteur d'écran entend « Confié à *nom* », et l'entend de nouveau si le nom change. Sans `target`, rien ne change.
- Raison : un assistant qui confie une demande à un agent sans tour de parole doit dire à qui, sans une carte de plus. Demande de l'utilisateur, maquette validée le 2026-12-22 (dépôt Alfred, docs/maquettes/aiguilleur.html, AP-91). Besoin générique : tout assistant à plusieurs agents.
- Options écartées : écrire « → Mails » dans `message` (ni plus petit ni gris, et mêlé aux mots de l'utilisateur) ; une action à icône (elle ne se clique pas) ; un `Badge` (plus lourd que la maquette) ; un nœud libre `trailing` (ouvre la porte à n'importe quel contenu).
- Validation : docs/validation/components/FloatingPill-v12-destinataire.html

## D-725 — Agents de la pastille alignés sur l'avatar de l'assistant
- Date : 2026-12-22
- Portée : tokens, FloatingDock, FloatingAgents
- Décision : dans un `FloatingDock`, le bord gauche du premier disque d'agent est celui du disque de l'assistant, sans compter l'anneau de travail. Le décalage est `--float-line-w` + `--float-pad`, les deux tokens qui placent aussi l'avatar dans la barre. Précise D-721.
- Raison : demande de l'utilisateur : « que les icônes au-dessus de la barre soient pile alignées avec l'icône d'Alfred ».
- Options écartées : bord gauche de la barre (D-721) ; centres alignés (28 et 24 px : l'agent dépasserait de 2 px à gauche).
- Validation : demande précise de l'utilisateur, sans maquette ; stories `AgentsAlignesSurLAvatar` et `AgentsAlignesVersLeBas`

## D-726 — Cadres d'une conversation au rayon du champ de saisie ; « ? » et « ! » dessinés
- Date : 2026-12-22
- Portée : ChoicePrompt, PlanTracker, MessageQueue (`stack`), layout-rules (rayons). Version corrective 7.14.3. Précise D-040 ; modifie le rayon de D-377, D-610 et D-650.
- Décision :
  - La question, l'autorisation, la ligne du plan et celle de la file d'attente, repliées ou dépliées, ont le rayon de `ChatComposer` : `--radius-md` (8 px), au lieu de 12 px. Les cadres du relevé (bulle, code, encart, pièce jointe, panneau d'activité) l'avaient déjà.
  - Un menu qui flotte (`DropdownMenu`, `Popover`, suggestions de `MentionInput`) garde 12 px : il est le même partout dans l'app.
  - Le « ? » et le « ! » de la pastille sont des tracés (Lucide), centrés dans le disque de 16 px, plus des caractères. Couleur et taille du disque ne changent pas.
- Raison : demande de l'utilisateur (2026-12-22) : le point d'interrogation « n'est pas centré » ; les bordures n'ont « pas les mêmes rayons que la text box », « celle de la textbox, c'est ce que je veux ».
- Options écartées : décaler le caractère de quelques dixièmes de pixel (dépend de la police) ; passer le champ de saisie à 12 px ; une option de rayon (D-654).
- Validation : demande précise de l'utilisateur, sans maquette ; stories `ChoicePrompt/PastilleCentree` et `ChatPage/MemeRayonQueLaSaisie`.

## D-727 — Pastille : même avatar pour l'assistant et ses agents, rangée resserrée
- Date : 2026-12-22
- Portée : tokens, FloatingPill, FloatingAgents, FloatingDock. Version corrective 7.14.4. Précise D-713, D-716, D-721 et D-725.
- Décision :
  - L'avatar de l'assistant dans la barre et ceux de ses agents ont le même disque, 28 px (`--float-face-w`), et la même icône, 14 px. C'est la plus grande taille qui tient dans la barre de 40 px : l'anneau ajoute 4 px autour, soit 36 px, et garde 1 px avant le trait de la barre. À 30 px, l'anneau colle au trait ; à 32 px, il le recouvre.
  - Le disque est à 6 px du bord gauche, du haut et du bas : il suit l'arrondi de la barre. La barre garde ses 40 px ; ni le texte ni les barres de la voix ne bougent.
  - 6 px entre la rangée et la barre, au lieu de 12 px. L'anneau garde 2 px.
  - Dans un dock, la rangée tient dans la largeur de la barre au repos : sept avatars par ligne, puis une autre ligne. Un avatar ne change pas de place quand la barre s'allonge.
  - Le départ de la rangée est une bordure transparente puis un retrait, comme dans la barre : le navigateur arrondit les deux pareil à 125 et 150 %.
  - Mesuré dans les pixels : bords et centres confondus à 100, 125, 150 et 200 %. Cotes entières à 100, 150 et 200 %. À 125 %, un disque de 35 px dans une barre de 50 px ne peut pas être au milieu d'un nombre entier de pixels : 7,5 px de chaque côté, lissés pareil pour l'assistant et ses agents.
  - L'avatar de l'en-tête de `FloatingCard` ne change pas (24 px).
- Raison : demande de l'utilisateur (2026-12-22) : « j'ai l'impression que l'avatar d'Alfred n'est pas du tout aligné », « c'est pas pixel-pixel », puis « tu mets la même taille, assez grosse, et tu les rapproches ». Avec 24 et 28 px, D-725 alignait les bords gauches mais décalait les centres de 2 px et les bords droits de 4 px ; l'icône de 13 px tombait à un demi-pixel.
- Options écartées : 24 px pour tous (la demande est « assez grosse ») ; 32 px, exact à 125 % mais l'anneau recouvre le bord ; une rangée qui défile (la spec l'interdit) ; un « +8 » (cache des agents).
- Validation : principe validé par l'utilisateur ; planche avant / après et mesures en pixels dans le dépôt Alfred, output/pastille-alignee/. Stories `AgentsAlignesSurLAvatar`, `AgentsAlignesVersLeBas`, `BeaucoupDAgents`.

## D-800 — Socle 8 : texte plus grand, coins plus carrés, lignes de 42 px
- Date : 2026-12-22
- Portée : tokens (`--fs-*`, `--lh`, `--radius-*`, `--list-row-h`, `--bar-h`, `--icon-btn`, `--side-w`, `--detail-w`, `--fw-medium`), Tailwind (`rounded-composer`). Version majeure 8.0.0.
- Décision :
  - Desktop : texte 13,5 px (13), second texte 12,5 px (11,5), le plus petit texte 12 px (10,5), titres 16, 19 et 26 px. Interligne de 20 px. Web : 14, 13 et 12 px.
  - Rayons : 4 px pour une petite pièce, 6 px pour un contrôle (8), 8 px pour un cadre et pour ce qui flotte (12). Nouveau `--radius-composer` : 10 px, pour la saisie d'une conversation et ce qui est posé dessus.
  - Nouveau `--list-row-h` : 42 px, la ligne d'une liste ou d'un tableau. `--row-h` (28 et 34 px) reste la hauteur d'un contrôle.
  - Desktop : barre du haut de 44 px (38), bouton-icône de 28 px (24), menu de 244 px (260). Panneau de droite : de 300 à 400 px selon la fenêtre (272).
- Remplace : les rayons de D-040 (8, 4 et 12 px) et de D-726 (la saisie à 8 px) ; les tailles de D-004.
- Raison : validé par l'utilisateur le 2026-12-22 (maquette).
- Validation : dépôt Alfred, output/socle-nouveau/ (`proposition.html`, `2-devis.png`, `3-ventes.png`, `4-sombre.png`). Story `Fondations/Tokens/Cotes`.

## D-801 — Couleurs : gris froids teintés, fond léger, piste
- Date : 2026-12-22
- Portée : tokens (`--soft`, `--track`, `--row-selected`, `--hover`, `--fg-3`, `--success`, `--warning`, `--info`), `color="tinted"`, thèmes Ardoise et Sable.
- Décision :
  - `--soft` : fond léger d'une ligne survolée ou d'une proposition. `--track` : piste d'une barre ou d'une échelle.
  - `--row-selected` est un fond léger, plus le gris de `--selected`. La ligne choisie d'un tableau porte aussi un trait d'accent.
  - Couleur teintée : les mélanges de la maquette. En sombre, la page est à #1d1f23 et le menu est plus sombre qu'elle. `--accent-text` y est un peu plus marqué que l'accent, pour se lire sur une ligne choisie.
  - Contrastes : 4,5:1 au moins pour chaque texte et chaque état, sur chaque fond où il se pose, dans les cinq thèmes, en clair et en sombre, avec et sans la teinte. Une exception écrite : `--fg-3` ne va pas sur `--selected`.
  - Correction : `--running` manquait quand l'app force le mode sombre (2,5:1).
- Écart avec la maquette : le gris le plus pâle (#838a95, 3,5:1) n'est pas repris.
- Raison : validé par l'utilisateur le 2026-12-22 (maquette). Précise D-464 et D-468.
- Validation : story `Fondations/Thèmes prêts/ContrastesPeints`.

## D-802 — Mouvements courts
- Date : 2026-12-22
- Portée : tokens `--ease`, `--dur-*`.
- Décision : une seule courbe, `cubic-bezier(.22, 1, .3, 1)`. `--dur-fast` 120 ms : une couleur, rien ne bouge. `--dur-base` 200 ms (180) : un menu. `--dur-slow` 300 ms (260) : une sélection qui glisse, un panneau, une ligne qui part. `--dur-long` 460 ms, nouveau : une liste ou des barres qui arrivent. Rien au-delà. Tout est à zéro si le système demande moins d'animations.
- Remplace : la courbe et les durées de D-014.
- Raison : validé par l'utilisateur le 2026-12-22 (maquette).

## D-803 — La pastille garde ses cotes validées
- Date : 2026-12-22
- Portée : tokens `--float-fs-xs`, `--float-fs-sm`, `--float-fs-md`, `--float-lh`, `--float-radius-*`, `--float-fw-medium`, `--float-ease`, `--float-dur-*` ; classes `socle-float` et `socle-float-agents`.
- Décision : dans la pastille, l'échelle de l'app prend les valeurs de la 7.14.4. Une nouvelle taille ou un nouveau rayon de l'app ne la touche pas.
- Raison : les cotes de la pastille sont validées à part (D-713 à D-727) et une autre session y travaille.
- Validation : 47 stories relevées avant et après, en web et en desktop, en clair et en sombre, en neutre et en teinté (376 vues) : aucune taille, aucune place ne change. `PreviewOverlay` n'est pas figé : le texte de ses feuilles suit l'échelle de l'app, et leurs lignes bougent de 5 px au plus en desktop.

## D-728 — L'assistant vit près de l'heure : Companion
- Date : 2026-12-22
- Portée : Companion (nouveau), layout-rules. Version mineure 7.15.0. Les composants `Floating*` restent, sans changement.
- Décision :
  - Une seule icône, dans la barre du système. Une fenêtre transparente porte tout le reste. Au repos, elle est vide et cachée.
  - Le texte se déroule dans la barre, à gauche de l'icône. Pas de place, ou le système refuse : il se pose au-dessus de la barre (dessous sous macOS). L'app choisit, l'utilisateur ne règle rien.
  - La pastille ne se déplace plus à la main. Sa place vient de l'icône (`place`).
  - L'écoute, la saisie et la parole sont une même forme. À l'envoi, les mots rentrent dans l'icône.
  - Surfaces au thème et à l'accent de l'app, en clair et en sombre ; un objet reste du papier clair dans les deux.
- Raison : demande de l'utilisateur (2026-12-22) : « une seule icône près de l'heure », rien de posé sur l'écran quand l'assistant n'a rien à dire.
- Options écartées : changer les composants `Floating*` (une autre app les utilise) ; la pastille au bas de l'écran ; un réglage de place
- Validation : maquette, film et décisions validés par l'utilisateur le 2026-12-22, avant le code ; docs/validation/components/Companion-v1.html.

## D-729 — Un seul visage : le smoking, en une couleur
- Date : 2026-12-22
- Portée : Tuxedo (nouveau)
- Décision :
  - Un smoking noir et blanc, plein, sans dégradé ni couleur, lisible à 16 px. `currentColor` : le même dessin sur fond clair ou sombre.
  - Un anneau : il tourne quand l'assistant travaille ; il est plein quand il a quelque chose à dire. `isBarred` : une barre, il se tait.
- Raison : choix de l'utilisateur : une icône du système en une couleur, pour Windows et macOS.
- Options écartées : la cloche ; l'or ; une tuile orange ; un visage par système
- Validation : maquette, film et décisions validés par l'utilisateur le 2026-12-22, avant le code ; docs/validation/components/Companion-v1.html.

## D-730 — Une demande : l'objet dépasse, les réponses sont dessous
- Date : 2026-12-22
- Portée : Companion (`asking`)
- Décision :
  - L'objet (lettre, montant, dossier) sort de la bulle ; 18 px restent dessous. Un clic le montre en grand.
  - Deux lignes : ce qui se passe, puis la question. Les réponses sont hors du cadre, en pastilles.
  - Un contenu long défile dans la bulle, 320 px au plus.
- Raison : l'objet dit de quoi on parle avant le texte ; le cadre reste court.
- Options écartées : une carte à en-tête ; des boutons dans le cadre ; un aperçu séparé de la question
- Validation : maquette, film et décisions validés par l'utilisateur le 2026-12-22, avant le code ; docs/validation/components/Companion-v1.html.

## D-731 — Six gestes communs
- Date : 2026-12-22
- Portée : Companion (`sheet`, `gesture`)
- Décision :
  - Envoyer, Changer, Poser, Ranger, Lancer, Valider. L'action choisit ; elle n'apporte jamais le sien. Valider sert pour tout le reste.
  - Environ une seconde, au clic, sans attendre le service. Refusé : l'objet revient avec la raison. Irréversible : l'app attend la confirmation.
  - « Changer » : la valeur part vers le haut et s'efface. La page ne connaît pas la place de la valeur dans le document.
  - Mouvement réduit : la phrase seule.
- Raison : un geste reconnu vaut une phrase ; six suffisent, un de plus se confondrait avec les autres.
- Options écartées : une animation par module ; un geste après la réponse du service (l'attente se voit)
- Validation : maquette, film et décisions validés par l'utilisateur le 2026-12-22, avant le code ; docs/validation/components/Companion-v1.html.

## D-732 — Les agents sur une ligne dans la barre ; en arc sans place
- Date : 2026-12-22
- Portée : Companion (`agents`)
- Décision :
  - Les agents sont dans la pastille, à gauche du visage, sur une ligne horizontale. Une phrase dit ce que fait l'un d'eux.
  - Le contour épouse les disques : le même écart à gauche, en haut et en bas du premier agent qu'autour du visage.
  - La ligne ne tient pas dans la barre : des arcs autour de l'icône, 104 px puis 54 px de plus par arc. Tous restent visibles.
  - « Arrêter » est à droite de la phrase, au survol ou au focus de l'agent.
- Raison : demandes de l'utilisateur (2026-12-22), devant le rendu : les agents « dans la même barre, en horizontal » ; « il faut bien que le contour s'adapte », il était « décollé par rapport à la bordure » (15 px à gauche du premier agent, 5 px autour du visage) ; l'arc prévu reste permis quand la ligne n'a pas la place.
- Options écartées : une deuxième pastille horizontale au-dessus de la barre ; une liste dans un carré ; un « +n » ; une ligne qui défile.
- Validation : demandes précises de l'utilisateur ; stories `Agents`, `AgentsAuDessus`, `BeaucoupDAgents`.

## D-733 — La souris passe à côté ; rien ne tourne au repos
- Date : 2026-12-22
- Portée : Companion (`onAreas`, `onRest`)
- Décision :
  - `Companion` donne les rectangles où la souris agit. L'app laisse passer les clics partout ailleurs.
  - Au repos, aucun élément, aucune minuterie, aucune animation. `onRest` dit à l'app de cacher la fenêtre.
  - Bords de la pastille et des disques posés sur un pixel à 100, 125 et 150 %.
- Raison : la fenêtre couvre un coin de l'écran : elle ne doit gêner ni la souris ni la batterie.
- Options écartées : une fenêtre redimensionnée à chaque phrase (elle clignote sous Windows)
- Validation : stories `Repos`, `Phrase`, `Demande`, `BeaucoupDAgents`.

## D-734 — Companion en carré arrondi, comme l'application
- Date : 2026-12-23
- Portée : Companion
- Décision :
  - Avatars des agents et visage de l'assistant : carrés arrondis, coin de 28 % du côté (7 px pour 26 px).
  - Le contour les épouse : pastille à 12 px (9 px dans la barre des menus), bulle à 12 px, réponses et phrase d'un agent à 8 px.
  - L'anneau de travail a la même forme ; la lumière en fait le tour, l'anneau ne tourne pas.
  - L'app dessine l'anneau de l'icône du système avec le même coin, sous Windows et sur le Mac.
  - Précise D-728, D-730 et D-732 : seules les formes changent.
- Raison : question de l'utilisateur (2026-12-23) : l'application va vers des avatars carrés, le rond « dénote ». Un même agent garde une seule forme partout.
- Options écartées : tout rond (deux formes pour un agent) ; avatars carrés dans une pastille ronde (les coins et les bouts se gênent)
- Validation : trois rendus du vrai composant côte à côte ; l'utilisateur a choisi « tout carré » le 2026-12-23.

## D-740 — Neuf carrés : un agent travaille
- Date : 2026-12-22
- Portée : WorkSquares (nouveau), WorkStatus.
- Décision : neuf petits carrés en accent remplacent la roue et la phrase « Réflexion en cours ». Leur mouvement dit ce que l'agent fait : réfléchir, chercher, lire, écrire, lancer, regarder, confier. Un seul par travail. Un mot reste seulement s'il apprend quelque chose.
- Remplace : l'affichage de D-376.
- Raison : validé par l'utilisateur le 2026-12-22 (maquette).
- Validation : dépôt Alfred, output/socle-nouveau/ (`proposition.html`, `6-conversation.png`). Stories `WorkSquares`, `WorkStatus`.

## D-741 — Le travail de l'agent tient sur une ligne
- Date : 2026-12-22
- Portée : ActivityGroup, AgentActivity, WorkSummary. Version majeure : `groupAbove` et `toolCount` retirés.
- Décision : une ligne de 28 px, pour 3 actions comme pour 70. En cours : les neuf carrés, l'action, le temps ; l'action change au plus toutes les 600 ms. Fini : une icône et un nombre par sorte, les échecs en rouge, la durée. Un clic ouvre la liste, qui défile dans 212 px. Aucune case colorée, aucune autre animation au centre de la conversation.
- Remplace : D-390, D-391, D-394, D-471, le seuil de D-376.
- Raison : validé par l'utilisateur le 2026-12-22 (maquette).
- Validation : dépôt Alfred, output/socle-nouveau/ (`proposition.html`, `6-conversation.png`). Stories `AgentActivity` › `EnCours`, `Fini`, `Echecs`.

## D-742 — Tout ce qui attend est posé sur la saisie
- Date : 2026-12-22
- Portée : ChatDock (nouveau), ChatPage (`queue`), PlanTracker (`isPaused`, `onResume`, `durationMs`).
- Décision : plan, messages en attente, question, saisie : un seul tenant, dans cet ordre. Le plan est une ligne : l'étape en cours et un petit carré par étape. Au survol, il s'agrandit vers le haut, par-dessus la conversation. Une étape finie se coche, puis la suivante monte.
- Remplace : la présentation de D-610, D-650 et D-726.
- Raison : validé par l'utilisateur le 2026-12-22 (maquette).
- Validation : dépôt Alfred, output/socle-nouveau/ (`proposition.html`, `6-conversation.png`). Stories `ChatDock`, `PlanTracker`, `ChatPage` › `ToutSurLaSaisie`.

## D-743 — Le visuel d'une action s'ouvre dans la conversation
- Date : 2026-12-22
- Portée : ActivityVisual (nouveau), AgentActivity (`visual`).
- Décision : un clic sur une action ouvre ce qu'elle a donné, sous sa ligne, un seul à la fois, sans animation : lignes trouvées, texte lu ou écrit, essais, pages. Jamais dans un panneau ni un onglet à droite. L'objet s'ouvre ailleurs par un lien, dans le détail.
- Remplace : l'objet en lien sur la ligne de D-384.
- Raison : validé par l'utilisateur le 2026-12-22 (maquette).
- Validation : dépôt Alfred, output/socle-nouveau/ (`proposition.html`, `6-conversation.png`). Story `AgentActivity` › `VisuelsSurPlace`.

## D-744 — Messages en attente : une ligne chacun
- Date : 2026-12-22
- Portée : MessageQueue. Version majeure : `variant` retiré ; `queue` et `queuePlacement` de ChatComposer passent à ChatPage et ChatDock.
- Décision : une ligne de 36 px par message, sous le plan. Envoyer maintenant, modifier et retirer sont toujours visibles. La ligne entière se tire. À son tour, le message devient une bulle.
- Remplace : D-443 (pile), D-650, la file dans le cadre de D-373, D-442.
- Raison : validé par l'utilisateur le 2026-12-22 (maquette).
- Validation : dépôt Alfred, output/socle-nouveau/ (`proposition.html`, `6-conversation.png`). Stories `MessageQueue`.

## D-745 — Une question courte tient sur une ligne
- Date : 2026-12-22
- Portée : ChoicePrompt (`isPrimary`).
- Décision : un ou deux choix courts, sans détail : la question et ses boutons sur une ligne, posée sur la saisie. Sinon, la liste numérotée. Le titre « Question de l'agent » n'est plus écrit : la marque le dit.
- Remplace : l'en-tête de D-377.
- Raison : validé par l'utilisateur le 2026-12-22 (maquette).
- Validation : dépôt Alfred, output/socle-nouveau/ (`proposition.html`, `6-conversation.png`). Story `ChoicePrompt` › `SurUneLigne`.

## D-746 — La saisie : une barre seule
- Date : 2026-12-22
- Portée : ChatComposer (`voice`), ChatOptions.
- Décision : une barre de 46 px, rayon 10 px : « + », texte, dictée, envoi. Pendant une dictée, l'onde de la voix remplace le texte. « Arrêter » est un carré rouge. Dessous, à gauche où l'agent travaille (dossier, branche), à droite comment (modèle, réflexion, permission).
- Remplace : « Arrêter » sans fond (D-654), pour ce bouton.
- Raison : validé par l'utilisateur le 2026-12-22 (maquette).
- Validation : dépôt Alfred, output/socle-nouveau/ (`proposition.html`, `6-conversation.png`). Stories `ChatComposer` › `Anatomie`, `Arreter`, `VoixEntendue`.

## D-747 — Repères de mes messages
- Date : 2026-12-22
- Portée : ChatTranscript (`marks`), ChatPage.
- Décision : un trait par message de l'utilisateur, dans la marge de gauche ; l'endroit lu est marqué. Le survol ouvre la liste ; un clic remonte au message. Alt + flèches passent de l'un à l'autre, depuis toute la page.
- Raison : validé par l'utilisateur le 2026-12-22 (maquette).
- Validation : dépôt Alfred, output/socle-nouveau/ (`proposition.html`, `6-conversation.png`). Stories `ChatTranscript` › `Reperes`, `ChatPage` › `RemonterAMesMessages`.

## D-748 — Revenir en bas, sans cacher le texte ni sauter
- Date : 2026-12-22
- Portée : ChatTranscript (`isWorking`).
- Décision : le bouton est dans la marge de droite, dès que l'utilisateur a remonté. Il porte les neuf carrés si l'agent travaille. Ouvrir une ligne de travail la garde sous le pointeur : la page ne saute pas. La zone de reprise du suivi reste celle de D-396.
- Remplace : la pastille centrée « Nouveaux messages ».
- Raison : validé par l'utilisateur le 2026-12-22 (maquette).
- Validation : dépôt Alfred, output/socle-nouveau/ (`proposition.html`, `6-conversation.png`). Stories `ChatTranscript` › `RevenirEnBas`, `OuvrirSansSaut`.

## D-749 — Conversation : colonne de 720 px, bulle bordée
- Date : 2026-12-22
- Portée : ChatMessage, ChatTranscript, ChatPage.
- Décision : colonne de 720 px (760), marges de 28 px (16). La bulle de l'utilisateur a un filet et 80 % de la largeur au plus. Les espaces entre messages sont resserrés à la place de leurs actions.
- Remplace : les mesures de D-375 et de D-382.
- Raison : validé par l'utilisateur le 2026-12-22 (maquette).
- Validation : dépôt Alfred, output/socle-nouveau/ (`proposition.html`, `6-conversation.png`). Story `ChatPage` › `ConversationComplete`.

## D-760 — Bande de gauche : la recherche en haut, puis les pages
- Date : 2026-12-22
- Portée : AppShell, Sidebar. Version majeure.
- Décision :
  - La recherche de l'app est à côté du bouton de repli (`Sidebar` `search`). C'est un bouton, pas un champ : il ouvre la palette de commandes de l'app (D-006).
  - Son raccourci est montré à droite s'il y a la place. `shortcut={null}` : l'utilisateur l'a retiré, rien n'est montré. Info-bulle seulement dans la bande repliée : ouverte, le bouton dit déjà son nom.
  - Les pages commencent juste dessous, sans titre.
  - Cotes, les mêmes à toutes les densités : bande de 244 px, 208 px dans une fenêtre de 1180 px au plus ; barre du haut de 44 px ; ligne de 32 px, 1 px entre deux lignes ; icône de 17 px dans une colonne de 20 px. La largeur réglée par l'utilisateur garde la priorité (D-624).
  - AppShell et Sidebar posent ces cotes sur leur racine (`--side-w`, `--bar-h`, `--row-h`) ; les tokens ne changent pas.
- Raison : la recherche est l'accès le plus rapide, elle doit être visible. Un titre « Pages » au-dessus des pages n'apprend rien.
- Contredit : l'exclusion « pas de champ de recherche dans la sidebar » de la spec (il reste vrai qu'on n'y saisit rien) ; D-395 (4 px entre deux fonds, maintenant 1 px) ; D-624 (largeur de départ de 260 px).
- Validation : Validé par l'utilisateur le 2026-12-22 (maquette).

## D-761 — Bande repliée : une colonne d'icônes de 52 px
- Date : 2026-12-22
- Portée : AppShell, Sidebar. Version majeure. Remplace D-017.
- Décision :
  - Repliée, la bande reste à l'écran : pages, agents, recherche, « + », espace, compte et réglages, en icônes, avec leur nom en info-bulle à droite. Rien ne s'ouvre au survol.
  - Le centre des icônes est à 26 px du bord dans les deux états : seule la largeur change, en 240 ms.
  - Compteur : badge dans le coin. État : anneau du carré, ou point dans le coin. Élément sans icône : première lettre de son nom.
  - Les sections restent dépliées. Le menu « … » reste au clic droit, à l'appui long et à Maj+F10. Le renommage et les actions sans menu demandent la bande ouverte.
  - macOS : les boutons de fenêtre sont plus larges que la bande ; le bouton de repli reste après eux, la colonne commence sous la barre.
  - `OverflowTooltip` `beside` s'ouvre au survol de toute la ligne, et au focus clavier de la ligne.
- Raison : un menu caché fait perdre de vue ce qui attend. Une colonne garde les compteurs et l'état des agents sous les yeux.
- Options écartées : garder l'overlay en plus de la colonne (deux façons d'afficher la même liste, et des ouvertures non voulues) ; mettre les lettres à la place de toutes les icônes.
- Validation : Validé par l'utilisateur le 2026-12-22 (maquette). La maquette ne montre ni la recherche, ni la roue des réglages, ni les sous-pages dans la bande repliée : choix de l'agent.

## D-762 — La sélection glisse d'une ligne à l'autre
- Date : 2026-12-22
- Portée : Sidebar.
- Décision :
  - Le fond choisi va de l'ancienne ligne à la nouvelle en 240 ms, d'une liste à l'autre aussi. Au repos, c'est le fond de la ligne : rien à suivre pendant un défilement.
  - Les deux lignes sont mesurées une fois, dans un effet, au changement de page. Aucun écouteur, aucun observateur, aucun rendu React de plus. Le mouvement est un `transform`.
  - Pas de glissement si une des deux lignes est absente ou hors de vue.
  - Un élément ajouté seul s'ouvre en 420 ms.
  - Rien ne bouge si le système demande moins d'animations.
- Contredit : D-026 pour ces deux mouvements et pour la largeur de la bande. Le repli d'une section et l'ouverture du panneau de détail restent immédiats.
- Validation : Validé par l'utilisateur le 2026-12-22 (maquette).

## D-763 — Les agents calés en bas, avec un « + » visible
- Date : 2026-12-22
- Portée : Sidebar.
- Décision :
  - `Sidebar.Section placement="bottom"` cale une section contre le pied, sous un filet. Elle prend 52 % de la hauteur au plus, puis défile seule ; son titre et ses actions restent en place. Elle n'a pas de « Afficher plus » par défaut.
  - Les actions du titre d'une section sont toujours visibles, en boutons de 28 px, dans toutes les sections. `pinned` n'a plus d'effet sur un titre.
  - Le chevron d'une section dépliée n'apparaît qu'au survol et au focus.
  - Les sections d'entité (D-692) ne changent pas : leurs actions restent au survol.
- Raison : créer un agent est une action fréquente ; cachée au survol, elle ne se trouve pas.
- Contredit : D-386, D-392 et D-625 pour le titre d'une section.
- Validation : Validé par l'utilisateur le 2026-12-22 (maquette).

## D-764 — Un carré dit qui
- Date : 2026-12-22
- Portée : Sidebar (`Sidebar.Mark`, `tile`, `indicator="waiting"`), AppShell (`pageIcon`).
- Décision :
  - Une page a une icône nue ; un agent, une personne ou un compte a la sienne dans un carré de 20 px à sa couleur. La forme sépare les deux, sans titre à lire.
  - Au repos, la couleur est pâle. Au travail, elle est pleine et un arc tourne autour. En attente, l'anneau est plein. Plus de point gris à droite pour un agent.
  - Le même carré est devant le nom, dans la barre du haut.
  - Le compte passe d'un rond de 24 px à un carré de 20 px.
- Contredit : D-055 et D-395 (point « En cours ») pour un élément avec `tile` ; D-169 et D-394 (avatar rond du compte).
- Validation : Validé par l'utilisateur le 2026-12-22 (maquette).

## D-765 — Réglages de l'objet affiché, contre son nom
- Date : 2026-12-22
- Portée : AppShell (`pageSettings`), `AppShell.PageBar` (`settings`).
- Décision : un bouton à deux curseurs (`Settings2`) suit le nom de l'agent ou de la page. L'app choisit ce qu'il ouvre. La roue dentée reste aux réglages de l'app, dans le pied.
- Raison : on règle ce dont on lit le nom ; un bouton à l'autre bout de la barre se lit comme un réglage de l'app.
- Validation : Validé par l'utilisateur le 2026-12-22 (maquette).

## D-766 — Un compteur est ce qui attend l'utilisateur
- Date : 2026-12-22
- Portée : Sidebar.
- Décision : les compteurs de la bande sont en couleur d'accent, en demi-gras. Repliée : un badge plein. Un nombre qui n'attend rien (un total) ne va pas dans la bande.
- Contredit : D-044 (compteur gris).
- Validation : Validé par l'utilisateur le 2026-12-22 (maquette).

## D-767 — Pas d'onglet pour une vue seule
- Date : 2026-12-22
- Portée : AppShell.
- Décision : les onglets de vues s'affichent à partir de deux vues. Avec une seule, le nom de la page suffit.
- Raison : aucun titre répété.
- Contredit : D-021 pour une page à une seule vue.
- Validation : Validé par l'utilisateur le 2026-12-22 (maquette). La maquette n'a pas ce cas : choix de l'agent d'après la règle « le nom s'écrit une seule fois ».

## D-768 — Précédent et suivant avant le nom de la page
- Date : 2026-12-22
- Portée : AppShell.
- Décision : la recherche prend la place de précédent/suivant au-dessus de la bande. Ils passent dans la barre, juste avant l'icône et le nom. `history` garde son défaut.
- Raison : la maquette ne les montre pas, mais une app web en a besoin. Une app sans historique met `history={false}`.
- Validation : choix de l'agent, à confirmer par l'utilisateur.

## D-780 — Tabs : style « Fond », à partir de deux vues
- Date : 2026-12-22
- Portée : Tabs, dans la barre d'AppShell et dans l'en-tête d'une zone. Version majeure 8.0.0.
- Décision :
  - Un seul style : l'onglet choisi a un fond plein. Pas de filet, pas de trait. Hauteur : 28 px dans les deux densités.
  - Il y a un seul fond pour la rangée. Il glisse d'un onglet à l'autre en 240 ms. Le contenu, lui, change tout de suite.
  - Le fond est un simple élément de l'onglet, animé une fois au changement, comme la bande (D-762). `SelectionIndicator` monterait trois composants par onglet.
  - La rangée d'onglets existe à partir de deux vues. Avec une seule vue, rien ne s'affiche. Si cette vue se ferme, est modifiée ou a un menu, son nom reste, avec son ×, son point ou son menu : aucune fonction ne se perd.
  - Clavier, menu d'onglet, débordement, fermeture et compteur ne changent pas.
- Décisions contredites : D-512 (onglets soulignés de 2 px dans le contenu) et la hauteur `--row-h` moins 4 px. D-026 (changement sans animation) vaut encore pour le contenu, plus pour le fond de l'onglet. D-038 (fond plein) s'étend aux onglets dans le contenu. La signature `underline` d'un thème (D-337) reste.
- Raison : deux dessins d'onglets sur le même écran ; un onglet seul n'apprend rien et prend une ligne.
- Options écartées : trait à l'accent ; onglets collés au contenu ; garder la rangée pour une vue.
- Validation : validé par l'utilisateur le 2026-12-22 (maquette). Stories `LeFondGlisse`, `UneSeuleVue`, `DansLeContenu`.

## D-781 — Workspace : en-tête sans filet et seulement utile, zone du bas fermée
- Date : 2026-12-22
- Portée : Workspace. Version majeure 8.0.0.
- Décision :
  - L'en-tête d'une zone n'a plus de filet. Il existe seulement s'il a quelque chose à montrer : deux onglets, un titre donné par l'app, ou des actions.
  - `title` n'a plus `label` pour défaut : la barre du haut porte déjà le nom.
  - La zone du bas est fermée la première fois. La zone droite s'ouvre à 400 px.
  - La vue choisie à droite arrive en 200 ms. La largeur du panneau ne s'anime pas : le navigateur referait la mise en page à chaque image.
- Décisions contredites : D-598 (en-tête à filet, titre par défaut, zone du bas ouverte, 420 px) et D-613 (filets alignés ; la hauteur commune reste).
- Raison : des filets et des titres répétés autour d'un contenu qui se nomme déjà.
- Options écartées : garder le filet sous les onglets ; un réglage par app.
- Validation : validé par l'utilisateur le 2026-12-22 (maquette). Stories `EnTeteSeulementUtile`, `Onglets`, `Reference`.

## D-782 — FileThumbnail : un fichier produit est une vignette
- Date : 2026-12-22
- Portée : nouveau composant `FileThumbnail`, `FileThumbnailGrid`. Version majeure 8.0.0.
- Décision :
  - Un fichier produit se montre en vignette : un dessin de sa sorte, son nom dessous. Une image se montre elle-même.
  - Le même objet sert à deux endroits : dans le fil, à droite du texte (`size="sm"`, 150 px), et dans le suivi, en grille.
  - Un clic ouvre le fichier dans la zone droite. Ouvert, il porte un trait à l'accent.
  - Un fichier nouveau se pose en 460 ms dans la grille ; les autres glissent.
- Raison : le nom seul ne dit ni la sorte du fichier ni qu'il s'ouvre.
- Options écartées : une ligne avec icône, taille et date (retour au « libellé : valeur ») ; étendre `ImageThumbnail` (elle agrandit sur place, elle n'ouvre pas à droite) ; étendre `AttachmentChip` (une pièce avant l'envoi).
- Validation : validé par l'utilisateur le 2026-12-22 (maquette). Stories `Sortes`, `ADroiteDuTexte`, `Etats`, `Arrivee`.

## D-783 — ActivityPanel : à droite d'une conversation, le suivi
- Date : 2026-12-22
- Portée : nouveau pattern `ActivityPanel` ; usage `activity` de la zone droite. Version majeure 8.0.0.
- Décision :
  - À droite d'une conversation se montre le suivi, pas la fiche.
  - Il a une seule liste : les tâches en cours, puis les automatisations, de la plus proche à la plus lointaine. Dessous, les fichiers produits, en vignettes.
  - Un assistant qui suit plusieurs agents montre les tâches de tous, avec leur icône, et trois automatisations au plus. Une automatisation en échec se montre toujours.
  - Aucun titre de section, aucune ligne « sujet … valeur ».
- Décision contredite : D-706 (l'interlocuteur prend `ProfilePanel` à droite) ; la fiche s'ouvre maintenant à la demande (D-785).
- Raison : pendant une conversation, on veut savoir ce qui tourne, ce qui arrive et ce qui est prêt. On règle un agent rarement.
- Options écartées : trois sections titrées ; un onglet par sujet ; `EventTimeline` (il raconte le passé).
- Validation : validé par l'utilisateur le 2026-12-22 (maquette). Stories `UnAgent`, `PlusieursAgents`, `UnFichierArrive`, `Vide`.

## D-784 — BackgroundTasks : un repère, ou l'icône de celui qui travaille
- Date : 2026-12-22
- Portée : BackgroundTasks, ActivityPanel. Version majeure 8.0.0.
- Décision :
  - Chaque tâche en cours porte un repère de 14 px, un anneau qui tourne. L'app peut le remplacer par `icon` : celui qui fait la tâche.
  - Une tâche tient sur une ligne de 40 px : libellé, étape, durée, arrêt. L'étape passe après le libellé et se coupe d'abord.
  - Une seule minuterie sert toutes les durées ; seul leur texte se redessine.
  - Les tâches d'une conversation vont dans le suivi, plus dans la zone du bas.
- Décision contredite : D-719 (aucune icône devant une tâche). Une icône revient, avec un autre sens : elle dit qui travaille, pas le type de la tâche. `kind` reste sans effet. D-472 est précisée (l'étape était sous le libellé).
- Raison : dans le suivi, une tâche en cours et une automatisation à venir se suivent ; le repère les distingue. Un assistant mêle plusieurs agents ; sans icône, on ne sait pas qui fait quoi.
- Options écartées : une icône par type ; un point de couleur ; une roue de chargement.
- Validation : validé par l'utilisateur le 2026-12-22 (maquette). Stories `EnCours`, `AvecIcones`.

## D-785 — ProfilePanel : une fiche qui se règle là où elle se lit
- Date : 2026-12-22
- Portée : ProfilePanel (expérimental, D-708). Version majeure 8.0.0.
- Décision :
  - La fiche s'ouvre par le bouton de réglage à côté du nom (`pageSettings` d'AppShell, D-765). Elle n'est plus affichée d'office.
  - Tout se règle sur place : mission, couleur, heures sur une échelle de 24 heures, étiquettes (modules, dossiers, accès, modèle), règles. Pas de bouton « Enregistrer ».
  - Plus de ligne « sujet … valeur », plus de texte d'aide.
  - `caption`, `action`, `Items`, `Schedule`, `More` et `Stats` sont retirés. `Hours`, `Tags` et `Rules` arrivent. `Section` reste pour un contenu propre à l'app.
  - `gauge` devient une barre fine en bas, avec son action.
  - `hue` et `onHueChange` : une app dont l'identité est une teinte (D-466) la règle ici, par `HuePicker` ; le carré est celui de la bande.
  - Sans teinte, couleur ni logo, le carré est à l'encre du texte, comme `Sidebar.Mark` (D-764). `logo` : aucun fond.
- Décision contredite : D-706 (condensé avec travaux, rendez-vous, anneau et sujets à déplier). Travaux et rendez-vous vont dans `ActivityPanel` (D-783).
- Raison : on ouvre une fiche pour régler. Lire un condensé, puis chercher le réglage ailleurs, faisait deux trajets.
- Options écartées : un formulaire dans une modale ; garder l'ancien condensé à côté du nouveau.
- Validation : validé par l'utilisateur le 2026-12-22 (maquette). Stories `ParDefaut`, `MissionEtCouleur`, `Heures`, `Etiquettes`, `Regles`, `LectureSeule`.

## D-787 — Mouvement d'une liste courte
- Date : 2026-12-22
- Portée : `src/lib/listMotion.ts` ; FileThumbnail, BackgroundTasks, ActivityPanel, ProfilePanel.
- Décision : une ligne qui arrive se pose, celles qui restent glissent à leur nouvelle place, en 240 ms. Seuls `transform` et `opacity` bougent. Les places sont lues dans un effet, jamais pendant le rendu (D-570). Rien ne bouge au premier affichage, ni si le système demande moins d'animations. Pour des listes de quelques lignes seulement.
- Raison : dans un suivi, l'œil doit voir ce qui vient d'arriver et ce qui a bougé.
- Options écartées : une bibliothèque d'animation ; animer la hauteur des lignes.
- Validation : validé par l'utilisateur le 2026-12-22 (maquette).

## D-804 — Bouton secondaire : fond de la page et trait d'un pixel
- Date : 2026-12-22
- Portée : Button, SplitButton
- Décision : `secondary` a le fond `--surface` et un trait intérieur `--line-strong`. Survol `--soft`, pressé `--hover`. Tout bouton cède de 3 % à l'appui. Sa taille ne change pas. La pastille garde son bouton plein (D-803).
- Remplace : le fond `--field` sans contour de D-103.
- Raison : validé par l'utilisateur le 2026-12-22 (maquette).
- Validation : stories `Composants/Button`.

## D-805 — Un état se lit par une icône et un mot
- Date : 2026-12-22
- Portée : FormattedValue (`status`), Badge (`icon`), StatusMap (`icon`), ListPage (`statusText`)
- Décision : dans une liste, un détail ou une barre d'états, un état est une icône de 14 px dans sa couleur, puis le mot, à la taille du texte, en `--fg`. L'app donne l'icône dans `statuses` ; sinon le ton choisit la sienne. `statusText` donne le mot propre à une ligne (« Expire demain ») sans changer l'état. `Badge` seul garde son point.
- Remplace : pour `FormattedValue status`, le point et le petit texte de D-160 et D-161.
- Raison : validé par l'utilisateur le 2026-12-22 (maquette).

## D-806 — Une liste simple n'a pas d'en-têtes ; ses actions se voient
- Date : 2026-12-22
- Portée : ListPage (`headers`), Table (`headers`, `rowActions`, hauteur de ligne)
- Décision :
  - Une ligne fait `--list-row-h`, 42 px. En `compact`, 25 px.
  - `ListPage` n'a pas d'en-têtes jusqu'à quatre colonnes. Elle les garde au-delà, avec des cases à cocher, et quand une valeur ne se comprend pas seule : un oui / non, un nombre sans unité, deux dates ou deux montants. `headers` force l'un ou l'autre.
  - Sans en-têtes, le tri passe dans un bouton « Trier ». Les en-têtes restent lus par le lecteur d'écran et reviennent quand le clavier y monte. Les largeurs ne se règlent plus.
  - `Table` seul garde ses en-têtes : c'est un tableau de données. L'app peut les cacher.
  - Les actions de ligne se voient toujours. Hors de la ligne active, seul leur dessin est là : les boutons, les info-bulles et les menus se montent au survol, au focus et à la sélection. La règle de D-571 tient.
- Remplace : D-066 (actions au survol, « … » toujours visible écarté), D-062 et D-063 pour la hauteur.
- Raison : validé par l'utilisateur le 2026-12-22 (maquette).
- Validation : stories `Gabarits/ListPage/ListeSimple`, `Gabarits/ListPage/EnTetesAuClavier`, `Composants/Table/SansEnTetes`.

## D-807 — Deux actions de ligne : deux icônes, même pour supprimer
- Date : 2026-12-22
- Portée : ActionBar (zone `row`), Action (`confirm: false`)
- Décision : une ligne qui a une ou deux actions à icône les montre toutes les deux, la destructrice en dernier. « … » ne vient qu'à partir de trois actions, ou pour une action sans icône. Une action `danger` demande toujours confirmation, sauf `confirm: false` : l'app sait l'annuler et montre « Annuler » dans une notification.
- Remplace : D-114 et D-115, qui mettaient toujours une action `danger` dans « … » et la confirmaient toujours.
- Raison : validé par l'utilisateur le 2026-12-22 (maquette).

## D-808 — Une proposition se pose sous la ligne
- Date : 2026-12-22
- Portée : Table et ListPage (`rowNotice`)
- Décision : ce qu'un agent ou un contrôle propose sur un élément se lit juste sous sa ligne : fond `--soft`, qui propose, une phrase, une ou deux actions à texte. Elle s'ouvre en 300 ms. Elle ne se choisit pas et ne compte pas dans les éléments.
- Raison : validé par l'utilisateur le 2026-12-22 (maquette).

## D-809 — Barre d'états proportionnelle
- Date : 2026-12-22
- Portée : nouveau composant `StateBar` ; ListPage (`states`)
- Décision : au-dessus d'une liste, une part par état, large comme son montant ou son nombre. Un clic filtre, un second clic rend tout. Un état vide n'est pas montré. Une part garde 104 px ; la barre passe à la ligne quand la place manque. Les poids suivent la recherche et les autres filtres. La barre remplace le filtre `Select` de la même colonne. En `remote`, l'app donne les poids (`totals`) ; sans eux, pas de barre.
- Précise : D-174 (les filtres d'une liste sont des `Select`).
- Raison : validé par l'utilisateur le 2026-12-22 (maquette).
- Validation : stories `Composants/StateBar`, `Gabarits/ListPage/ListeSimple`.

## D-810 — Un nom s'écrit une fois ; pas de phrase sous un titre
- Date : 2026-12-22
- Portée : ListPage, PageSection, DetailPage.Section, Page, sections de SettingsPage
- Décision :
  - Le nom de la page est dans la barre du haut, et nulle part ailleurs.
  - `description` disparaît de `ListPage` et de `PageSection`. À la place : `meta`, un fait court en gris sur la ligne du titre (« Production ») ; `hint`, une explication dans l'info-bulle d'un « ? », au survol et au focus. La plupart des titres n'ont ni l'un ni l'autre.
  - Un bloc qui se comprend seul n'a pas de titre. `label` le nomme pour le lecteur d'écran.
  - Dans les Réglages, une section a le même `hint`. Sa `description` reste, en note sous les lignes, pour un fait qui change (un compte, une panne).
  - Une section qui porte le nom de sa rubrique n'affiche pas son titre ; il reste pour le lecteur d'écran, et son « ? » suit le titre de la rubrique.
  - Titre de bloc en `--fs-md`. Hors bandeau, 30 px entre deux blocs de `Page` ; 24 px dans une `PageGrid`. Une page sans barre d'outils n'a pas de bandeau : elle a ces 30 px, même sous un `TopBarActionsProvider`.
  - Les recettes tournent sous un `TopBarActionsProvider` : les gabarits n'y écrivent pas le nom une seconde fois.
- Remplace : la description et la taille du titre de D-213 ; les 24 px entre blocs de D-213 et D-217.
- Raison : validé par l'utilisateur le 2026-12-22 (maquette).
- Validation : stories `Gabarits/Page/TitreSansPhrase`, `Gabarits/SettingsPage/NomEcritUneFois`, `Recettes/Tableau de bord/UnEcran`.

## D-811 — La fiche dessine ce qui se compare
- Date : 2026-12-22
- Portée : Drawer (forme déclarative), ActionBar (zone `panel`), nouveaux composants `Breakdown` et `DateScale`
- Décision :
  - En-tête : un repère carré de 32 px (`mark`), le nom en `--fs-lg`, le chiffre de l'objet à sa droite (`figure`). Seule cette ligne reste en haut. Dessous : de quoi il s'agit, l'état en icône et mot, puis les actions.
  - Actions en zone `panel` : deux boutons à texte au plus. Une seule action de suppression à icône se voit au bord droit ; elle demande toujours confirmation. « … » ne vient qu'au-delà.
  - Une section peut porter une répartition (`breakdown`), une échéance (`deadline`) ou une note (`note`). Elle n'a alors pas besoin de titre, et sans titre elle ne se replie pas.
  - Les lignes « libellé : valeur » restent pour ce qui se lit sans se comparer.
  - Marge de 20 px dans la forme déclarative ; la forme à composants garde `--pad`.
- Remplace : D-181 (actions en icônes, statut en pastille, sous-titre d'une ligne) et D-529 (titre en `text-md`). Précise D-182.
- Raison : validé par l'utilisateur le 2026-12-22 (maquette).
- Validation : stories `Patterns/Drawer/FicheDessinee`, `Patterns/Drawer/FicheQuiDefile`.

## D-812 — Un classement en barres, une part en carrés
- Date : 2026-12-22
- Portée : nouveaux composants `BarList` et `UnitGrid`
- Décision : `BarList` compare jusqu'à dix éléments par une barre et sa valeur ; la ligne ouvre l'élément. `UnitGrid` montre combien d'éléments sont faits sur un tout, un carré par élément, 120 carrés au plus. Les deux remplacent un petit tableau ou une carte de chiffre dans une vue d'ensemble.
- Remplace : dans la recette « Tableau de bord » (D-407), le tableau des meilleures ventes et les cartes de chiffres clés.
- Raison : validé par l'utilisateur le 2026-12-22 (maquette).
- Validation : stories `Composants/BarList`, `Composants/UnitGrid`.

## D-813 — Ce qui attend une décision se règle sur place
- Date : 2026-12-22
- Portée : nouveau composant `DecisionList`
- Décision : une ligne par élément, avec sa valeur et une ou deux actions à texte. La réponse remplace l'objet et les boutons ; la ligne reste à sa place. Dans une vue d'ensemble, ce bloc est le dernier.
- Raison : validé par l'utilisateur le 2026-12-22 (maquette).
- Validation : story `Composants/DecisionList`.

## D-814 — Créer par la conversation
- Date : 2026-12-22
- Portée : nouveau composant `StartPrompt`, Drawer (`isArriving`), nouvelle recette « Création par la conversation »
- Décision : créer un assistant commence par une question et quelques réponses, au-dessus de la saisie. Une réponse part comme un message. L'app crée l'objet ; sa fiche arrive à droite, partie par partie (260 ms, 70 ms d'écart), une seule fois. La conversation propose ensuite de le lancer.
- Raison : validé par l'utilisateur le 2026-12-22 (maquette).
- Validation : stories `Composants/StartPrompt`, `Recettes/Création par la conversation`.

## D-815 — Le graphique porte son chiffre
- Date : 2026-12-22
- Portée : Chart (`figure`, `reference`)
- Décision :
  - Avec `figure` et une seule série, le total de la période est écrit au-dessus du graphique, avec son évolution. Ni axe, ni graduation, ni étiquette, ni info-bulle.
  - Au survol, au focus et aux flèches, le chiffre devient celui de la catégorie, avec son écart à `reference` (la période d'avant), dessinée par un trait de 2 px sur chaque barre.
  - Les barres prennent toute la largeur, en accent à 34 % ; la dernière, ou celle qu'on lit, est pleine. Elles montent une fois, à l'arrivée ; rien ne bouge si le système demande moins d'animations.
  - Sans `figure`, le dessin ne change pas : plusieurs séries, ou des valeurs à lire sur un axe.
- Remplace : avec `figure`, l'axe, la largeur des barres, l'étiquette, l'info-bulle et l'absence d'animation de D-429. Dans une vue d'ensemble, une carte `metric` ne répète pas le chiffre d'un graphique (D-407).
- Raison : validé par l'utilisateur le 2026-12-22 (maquette).
- Validation : story `Composants/Chart/AvecSonChiffre`.

## D-816 — Ce qui arrive et ce qui part se voit
- Date : 2026-12-23
- Portée : `Table`, `List`, `ListPage` (grille), `Workspace`, `ChatPage`, `ChatDock`, `PlanTracker`, `MessageQueue`, `ChoicePrompt`, `ChatTranscript`, `ChatComposer`.
- Décision :
  - Une liste arrive ligne par ligne, une seule fois : 260 ms, 24 ms d'une ligne à la suivante, 15 lignes au plus. Un rafraîchissement, un filtre ou un défilement ne rejoue rien. Les lignes descendent de 8 px : vers le haut, la dernière ferait apparaître une barre de défilement.
  - Une zone ouverte à droite ou en bas entre par son bord. La colonne centrée d'une conversation glisse vers son nouveau centre, à l'ouverture et à la fermeture. La largeur change d'un coup : une seule mise en page (D-781).
  - Un message envoyé part de la saisie, ou de sa ligne dans la file, et devient sa bulle.
  - Le plan, un message en attente et une question se replient quand ils partent. Une question se déplie quand elle arrive. L'envoi se change en arrêt.
  - Seuls `transform` et `opacity` bougent, sauf la hauteur d'une pièce de la saisie. Aucune minuterie, aucun état React. Rien ne bouge si le système demande moins d'animations.
- Contredit : « rien ne bouge au premier affichage » (D-787), pour une liste seulement ; D-026 pour ces mouvements.
- Raison : demande de l'utilisateur, transmise le 2026-12-23 : les animations rendent l'app vivante.
- Options écartées : animer la largeur du panneau (une mise en page par image) ; animer les outils au centre de la conversation (« trop d'animation », D-741) ; faire apparaître la réponse mot à mot (chaque fragment redessine le texte).
- Validation : mouvements de la maquette validée le 2026-12-22. Stories `ArriveeLigneParLigne`, `LaZoneEntreParSonBord`, `LeMessageDevientSaBulle`.

## D-820 — Le temps d'un toast se voit
- Date : 2026-12-23
- Portée : Toast (`duration`, `mark`)
- Décision :
  - Un anneau autour de la croix montre le temps qui reste. Il ne change ni la taille de la carte ni la place du texte.
  - Durées : 5 s ; 8 s avec une action ou pour une alerte ; 12 s pour une erreur. Une question (`duration: null`) attend : pas d'anneau, un bouton plein, et le carré de qui parle (`mark`).
  - Le temps de toute la pile s'arrête sous la souris, au focus au clavier et quand la fenêtre est inactive. L'anneau prend l'accent. Il reprend où il en était.
  - Un toast arrivé quand la fenêtre est inactive attend lui aussi. Avant, son temps courait et il partait sans être vu.
  - Entrée 240 ms, sortie 180 ms, glissement des voisins 240 ms. Avec moins d'animations, rien ne glisse et l'anneau avance par huitièmes.
  - L'anneau est une animation CSS de `transform` : aucun rendu React, aucune minuterie de plus par toast. Tant qu'un toast est affiché, l'état de la fenêtre est relu toutes les 500 ms : une page dans un cadre peut garder le focus sans que la fenêtre soit prévenue. Sans toast, rien ne tourne.
- Remplace : D-153 pour les durées et l'erreur sans durée ; D-154 pour la sortie immédiate.
- Raison : demande de l'utilisateur : « il manque un timer pour les notifications ».
- Options écartées : un trait en bas de la carte ; les secondes en chiffres ; un compte à rebours en React.
- Validation : choix de l'orchestrateur, à confirmer par Alexandre. Stories `Duree`, `TempsRestant`, `Pause`, `FenetreInactive`, `PileQuestion`, `Sortie`.

## D-821 — Une alerte répétée compte ses fois
- Date : 2026-12-23
- Portée : Toast, NotificationCenter (`dedupeKey`, `count`)
- Décision :
  - Une alerte ou une erreur identique (même texte, même source), sans action, garde une seule carte et une seule ligne, avec « 2 fois ». La carte reprend tout son temps ; la ligne remonte et redevient non lue.
  - Avec une action, deux erreurs de même texte peuvent réparer deux choses : elles restent séparées, sauf si l'app donne la même `dedupeKey`.
  - Un succès ou une information n'est regroupé que par `dedupeKey`, et ne compte pas.
- Raison : la répétition d'une erreur est une information ; la perdre cache un problème qui dure.
- Options écartées : une carte par répétition ; remplacer la ligne sans compter (Alfred).
- Validation : choix de l'orchestrateur, à confirmer par Alexandre. Story `Repetee`.

## D-822 — Le centre garde les actions
- Date : 2026-12-23
- Portée : NotificationCenter, Toast (`action`, `secondaryAction`)
- Décision :
  - La ligne du centre garde l'action du toast, et une seconde action s'il y en a une. Le toast n'en montre toujours qu'une (D-155).
  - Une action ne se fait qu'une fois : elle part du toast et de la ligne, la ligne devient lue, le toast et le panneau se ferment.
- Remplace : D-156, pour l'action qui expirait avec le toast.
- Raison : un toast parti seul emportait son bouton ; il ne restait aucun moyen d'agir.
- Hors de ce travail : une app qui ne donne pas `initial` et `onChange` perd son centre au redémarrage, et une action ne se persiste pas ; deux fenêtres de la même app ont chacune leur liste.
- Validation : choix de l'orchestrateur, à confirmer par Alexandre. Story `Actions`.

## D-823 — Une page seule prend toute la fenêtre
- Date : 2026-12-23
- Portée : `Stack` (`height`)
- Décision : `height="window"` donne à une pile la hauteur de la fenêtre. Pour une page ouverte seule, sans `AppShell` autour.
- Raison : la fenêtre détachée des conversations d'Alfred n'avait plus que la hauteur de son contenu depuis le retrait du CSS de l'app.
- Options écartées : une hauteur posée par l'app ; un `AppShell` vide.
- Validation : correction d'un défaut. Story `TouteLaFenetre`.

## D-824 — Une rubrique pleine ressemble aux autres
- Date : 2026-12-23
- Portée : SettingsPage (`content` d'une rubrique, D-644), ListPage et Workspace posés dans cette rubrique
- Décision :
  - Une rubrique pleine a le fond en retrait (`--surface-inset`) et l'en-tête centré (tuile, titre, état) des autres rubriques. Le contenu prend le reste de la hauteur et défile seul.
  - Une `ListPage` posée là n'écrit plus son titre. Ses actions vont au bout de sa barre d'outils ; elles gardent cette place pendant le chargement et sur une liste vide.
  - Un `Workspace` posé là laisse voir le fond de la rubrique au centre ; sa zone droite garde le sien.
- Remplace : D-644, pour le titre invisible du gabarit ; D-671, pour la place du titre de la liste ; D-673, pour le fond `--surface` d'une rubrique pleine.
- Raison : dans Alfred, « Skills » et « Comptes et clés » montraient deux bandes grises de chaque côté de la colonne, sans l'icône des autres rubriques. La colonne bornée (D-702) avait laissé voir la modale derrière.
- Options écartées : étendre `--surface` sur toute la zone (les bandes partent, la rubrique reste différente) ; un titre dans la liste en plus de celui de la rubrique.
- Compatibilité : seul le rendu change. Version mineure.
- Validation : demande de l'orchestrateur pour Alexandre, 2026-12-23, à confirmer par Alexandre. Story `RubriquePleine`.

## D-825 — Les Réglages prennent toute la fenêtre
- Date : 2026-12-23
- Portée : `SettingsPage` (cadre), `Modal` (`size="window"`), `ActionBar` (zone `bar`), tokens `--settings-*`
- Décision :
  - `SettingsPage` prend toute la fenêtre : menu teinté de 252 px à gauche, barre du haut, contenu sur `--surface`, colonne de 920 px (1120 px pour `wide`). Conteneur : `Modal` `window`, sans titre ni ×. `onBack` donne la flèche en haut du menu, et Échap.
  - Le nom de la rubrique s'écrit une seule fois, dans la barre. Après lui : ses onglets (`tabs`, à partir de deux) ; au bout : ses boutons (`actions`, trois au plus, à texte) et son interrupteur (`mainSwitch`), avec son état écrit. Une rubrique coupée est estompée, jamais bloquée.
  - Un élément qui a ses réglages ouvre sa page dans la rubrique (`page`) : flèche, tuile, nom et boutons à lui.
  - Le menu montre ce qui attend l'utilisateur (`count`), ou l'avancée d'un parcours (`progress`, « 2/5 »), en accent. Le fond choisi glisse.
  - Retirés : `intro`, `status` et `hue` de rubrique, `joined` de section, les tokens `--tile-lg`, `--island-px`, `--surface-inset`, `--surface-group`, `--step-current`.
- Remplace : D-120 et D-208 pour le conteneur des Réglages ; D-201 et D-702 pour les largeurs ; D-675 (en-tête à tuile) ; D-677 pour l'anneau de progression ; D-680 pour le compteur gris ; D-824 pour le fond et l'en-tête d'une rubrique pleine.
- Raison : une fenêtre dans la fenêtre laissait peu de place aux réglages dessinés, et chaque rubrique répétait son nom au-dessus de son contenu. La barre du haut est à la même place que dans le reste de l'app.
- Options écartées : garder la modale à 75 % ; une fenêtre système à part (deux fenêtres à ranger) ; une option par app (OneApp et Alfred ont le même rendu) ; une fiche à droite pour un module.
- Compatibilité : version majeure, 9.0.0.
- Validation : choix de l'utilisateur (Alexandre), maquette des Réglages essayée et validée le 2026-12-23 ; page docs/validation/components/SettingsPage-v10.html ; stories `Onglets`, `PageDUnElement`, `Mac`, `Etroite`, `TouteLaFenetre`.

## D-826 — Chercher un réglage, pas seulement une rubrique
- Date : 2026-12-23
- Portée : `SettingsPage` (recherche, `searchEntries`, `searchFallback`), `lib/searchShortcut`
- Décision :
  - La recherche lit les noms des rubriques, les titres et les noms de réglage de leurs sections, et les `searchEntries` données par l'app pour ce qui n'est pas encore chargé. Le menu montre les rubriques trouvées et, dessous, six réglages au plus.
  - Un clic ouvre la rubrique, l'onglet et le repli s'il le faut, amène le réglage au centre et l'entoure pendant 1,9 s. Une rubrique qui charge est attendue 5 s.
  - Sans résultat : « Aucun réglage », et un bouton de l'app (`searchFallback`) qui reçoit le texte tapé.
  - Mod+F : un seul écouteur pour toutes les recherches ; la dernière montée et non masquée répond.
- Remplace : D-202, qui ne trouvait que les rubriques.
- Raison : l'utilisateur cherche « micro », pas « Voix ».
- Options écartées : une page de résultats à droite (un écran de plus) ; une recherche floue (des réponses sans rapport).
- Validation : choix de l'utilisateur (Alexandre), maquette des Réglages essayée et validée le 2026-12-23 ; page docs/validation/components/SettingsPage-v10.html ; story `ReglageTrouve`.

## D-827 — Réglages sans îlots, interrupteur à gauche
- Date : 2026-12-23
- Portée : `SettingsPage` (sections et lignes)
- Décision :
  - Plus de groupe arrondi ni de fond en retrait : des sections à 40 px, sur le fond de la page.
  - Un interrupteur est à gauche, son nom et sa phrase à sa droite. Un champ, un choix ou un bouton est sous son nom. Une ligne de liste (`item`, `info`, `shortcut`, `step`) garde ses actions au bout, avec un trait entre deux lignes.
  - Un nom déjà écrit par la rubrique, la section ou le bouton n'est pas répété. Plusieurs boutons seuls se suivent sur une rangée.
  - Un contrôle segmenté est permis dans une ligne de réglage.
- Remplace : D-673, D-674 ; D-203 pour la place du contrôle ; D-137 et D-454 pour l'interdit du contrôle segmenté.
- Raison : le contrôle calé au bord droit était loin de son nom ; les cadres ajoutaient des lignes sans rien dire.
- Options écartées : garder les îlots dans la pleine fenêtre ; le nom et le contrôle toujours sur une ligne (les noms longs les séparent).
- Validation : choix de l'utilisateur (Alexandre), maquette des Réglages essayée et validée le 2026-12-23 ; page docs/validation/components/SettingsPage-v10.html ; stories `Lignes`, `LignesEtroites`.

## D-828 — Interrupteur carré
- Date : 2026-12-23
- Portée : `Toggle`, partout
- Décision : 32 × 19 px, coins de 6 px, un carré de 11 px qui glisse. Éteint : contour et carré en `--fg-3` sur `--surface`. Allumé : fond d'accent. La description est liée au contrôle, elle n'est plus dans son nom.
- Remplace : D-136, pour la forme et la taille.
- Raison : la direction de la 8.0 est carrée (D-800) ; éteint, le contour se voit mieux que le fond gris.
- Options écartées : le garder rond dans les formulaires (deux formes pour un même contrôle).
- Validation : choix de l'utilisateur (Alexandre), maquette des Réglages essayée et validée le 2026-12-23 ; page docs/validation/components/SettingsPage-v10.html ; story `Etats` de `Toggle`.

## D-829 — Un choix qui se voit : tuiles dessinées
- Date : 2026-12-23
- Portée : `ChoiceTiles`, `ChoiceDrawing`, `SettingsPage` (`choice`)
- Décision :
  - Une tuile porte un dessin, puis un nom. Deux rendus : `card` (le dessin dans une tuile à bord) et `picture` (le dessin est la tuile). Le choix fait a un bord ou un anneau d'accent et un nom semi-gras.
  - `ChoiceDrawing` donne quatre dessins fixes : un chemin (trait plein : il passe ; « ? » : il demande), un écran, une rangée d'icônes, une icône.
  - La ligne `choice` a quatre formes (`display`) : `list` par défaut, `segments`, `tiles`, `pictures`. `hideLabel` retire un nom que les choix disent déjà.
  - Une tuile peut avoir son bouton, toujours visible, et une dernière tuile en tirets peut créer un choix.
- Remplace : D-451, pour la forme unique du choix ; D-454, pour « 2 à 5 choix : radio ».
- Raison : les listes de boutons radio avec une phrase chacune se lisaient ; un dessin se compare d'un coup d'œil.
- Options écartées : une coche dans le coin (un signe de plus) ; un composant par sujet (droits, fenêtre, thème) ; des dessins faits par chaque app (rendus différents).
- Compatibilité : options facultatives, 9.1.0.
- Validation : choix de l'utilisateur (Alexandre), maquette des Réglages essayée et validée le 2026-12-23 ; page docs/validation/components/ChoiceTiles-v1.html ; stories `Cartes`, `Ecrans`, `Images` de `ChoiceTiles`, `Apparence` et `Droits` de `SettingsPage/Choix`.

## D-830 — Miniature de thème
- Date : 2026-12-23
- Portée : `ThemePreview`, `provider/themePreview`
- Décision : Un dessin de fenêtre fixe, dans les couleurs du thème montré, en clair, en sombre, ou coupé en biais pour « comme l'ordinateur ». Les couleurs viennent du calcul déjà utilisé par `ThemeEditor`.
- Raison : un nom de thème ne dit rien ; une pastille de couleur ne montre pas le menu teinté.
- Options écartées : une vraie capture par thème (fausse dès que le thème change) ; une page réelle réduite (lourde, illisible).
- Compatibilité : options facultatives, 9.1.0.
- Validation : choix de l'utilisateur (Alexandre), maquette des Réglages essayée et validée le 2026-12-23 ; page docs/validation/components/ChoiceTiles-v1.html ; stories `Modes`, `ThemesPrets`, `Accent`.

## D-831 — Échelle de niveaux nommés
- Date : 2026-12-23
- Portée : `LevelScale`, `SettingsPage` (`level`, `scale` de `selects`)
- Décision : Des barres qui montent, de la plus basse au niveau choisi en accent, et le niveau écrit à côté (« Réflexion élevée »). 3 à 7 niveaux. Après le menu du modèle, sur la même rangée.
- Remplace : D-454, pour « une échelle : comme un choix ».
- Raison : le mot seul ne dit pas où il se place entre le moins et le plus.
- Options écartées : un curseur (laisse croire à une valeur continue) ; un second menu (il cache l'échelle).
- Compatibilité : options facultatives, 9.1.0.
- Validation : choix de l'utilisateur (Alexandre), maquette des Réglages essayée et validée le 2026-12-23 ; page docs/validation/components/ChoiceTiles-v1.html ; stories `ParDefaut`, `Etats` de `LevelScale`, `Modeles`.

## D-832 — La clé se donne sur place
- Date : 2026-12-23
- Portée : `KeyForm`
- Décision : Un champ masqué, un bouton qui essaie et garde, un bouton qui renonce, sous la ligne qui a besoin de la clé. Refusée, la clé reste dans le champ et la raison est dessous. Échap renonce sans quitter la page.
- Raison : envoyer l'utilisateur dans une autre rubrique lui faisait perdre son geste.
- Options écartées : une modale (cache la ligne qu'on règle) ; un lien vers « Comptes » ; garder la clé avant de l'essayer.
- Compatibilité : options facultatives, 9.1.0.
- Validation : choix de l'utilisateur (Alexandre), maquette des Réglages essayée et validée le 2026-12-23 ; page docs/validation/components/ChoiceTiles-v1.html ; story `ParDefaut` de `KeyForm`, `CleDemandee`.

## D-833 — Un travail et l'endroit où il se fait
- Date : 2026-12-23
- Portée : `SettingsPage` (`place`)
- Décision :
  - Une ligne par travail, nommé par ce que l'utilisateur obtient. Trois colonnes alignées : le travail, sa place, puis son modèle, ou le bouton qui manque, ou le téléchargement en cours.
  - Une seule place possible s'écrit (« Toujours ici »), sans contrôle grisé. `below` s'ouvre sous la ligne.
- Raison : chaque travail a sa place : un réglage général « ici ou en ligne » mentait sur ceux qui n'ont pas le choix.
- Options écartées : un réglage général ; une page par travail ; un tableau (`Table`), trop dense pour cinq à dix lignes à régler.
- Compatibilité : options facultatives, 9.1.0.
- Validation : choix de l'utilisateur (Alexandre), maquette des Réglages essayée et validée le 2026-12-23 ; page docs/validation/components/ChoiceTiles-v1.html ; stories `Travaux`, `CleDemandee`, `TravauxEtroits`.

## D-834 — Valeur imposée
- Date : 2026-12-23
- Portée : `SettingsPage` (`lockedReason` d'une partie de `selects`)
- Décision : La valeur sur fond `--soft`, un cadenas à la place de la flèche, et qui l'a choisie dans l'info-bulle et dans le nom accessible. Elle reste atteignable au clavier, en pleine lisibilité.
- Raison : un contrôle grisé à 40 % se lit mal et ne dit pas pourquoi.
- Options écartées : une phrase sous la ligne (du texte à chaque fois) ; cacher la ligne (l'utilisateur la cherche).
- Compatibilité : options facultatives, 9.1.0.
- Validation : choix de l'utilisateur (Alexandre), maquette des Réglages essayée et validée le 2026-12-23 ; page docs/validation/components/ChoiceTiles-v1.html ; story `Modeles`.

## D-835 — Curseur carré, valeur au bout de la piste
- Date : 2026-12-23
- Portée : `Slider`, partout ; `SettingsPage` (`slider`)
- Décision :
  - Poignée carrée de 15 × 20 px, pleine, détachée par 3 px de fond ; piste de 5 px en `--track`.
  - `layout="inline"` : la valeur est au bout de la piste, avec un repère à chaque bout si besoin (« Lente », « Rapide »). `hideValue` quand les repères suffisent.
- Remplace : D-366, pour la forme de la poignée et la couleur de la piste.
- Raison : la direction est carrée (D-800) ; la valeur au-dessus, à droite, était loin de la poignée.
- Options écartées : garder la poignée ronde hors des Réglages (deux formes pour un contrôle).
- Compatibilité : options facultatives, 9.2.0.
- Validation : choix de l'utilisateur (Alexandre), maquette des Réglages essayée et validée le 2026-12-23 ; page docs/validation/components/Voix-clavier-v1.html ; story `SurUneLigne` de `Slider`.

## D-836 — Écouter une voix, voir un son
- Date : 2026-12-23
- Portée : `VoicePreview`, `SoundWave`
- Décision :
  - Un bouton de 56 px, la phrase dite, l'onde qui se remplit. L'app joue le son ; le composant montre où il en est, sans nouveau rendu.
  - L'onde est un seul tracé. Sans niveaux, elle a une forme dessinée, stable pour une même voix. Ouvrir une page n'ouvre jamais le micro.
- Raison : on choisit une voix en l'écoutant, pas en lisant son nom.
- Options écartées : la barre de lecture du navigateur (un minuteur et un volume inutiles) ; un élément par barre (110 éléments).
- Compatibilité : options facultatives, 9.2.0.
- Validation : choix de l'utilisateur (Alexandre), maquette des Réglages essayée et validée le 2026-12-23 ; page docs/validation/components/Voix-clavier-v1.html ; stories `ParDefaut`, `Etats` de `VoicePreview`, `ElleParle`.

## D-837 — Silences sur une même échelle
- Date : 2026-12-23
- Portée : `PauseScale`
- Décision : Une ligne par silence, une seule graduation en secondes. La même seconde est à la même place partout. Seules les valeurs permises se choisissent ; « au clic » est le dernier cran.
- Raison : deux curseurs avec chacun son échelle montraient un silence court plus long qu'un silence long.
- Options écartées : `Slider` avec des crans nommés (interdit, D-454) ; un menu par ligne (on ne compare plus) ; une échelle par ligne.
- Compatibilité : options facultatives, 9.2.0.
- Validation : choix de l'utilisateur (Alexandre), maquette des Réglages essayée et validée le 2026-12-23 ; page docs/validation/components/Voix-clavier-v1.html ; stories `ParDefaut`, `Etroit` de `PauseScale`, `VousParlez`.

## D-838 — Clavier dessiné, touches une par une
- Date : 2026-12-23
- Portée : `Keyboard`, `KeyCaps`, `SettingsPage` (`keyboard`, `shortcut`)
- Décision :
  - Le clavier montre les touches prises. La ligne survolée, au focus ou en saisie allume les siennes ; en saisie, elles s'allument une à une.
  - Un raccourci s'écrit en touches séparées. Sans raccourci : « Choisir… », en tirets. Un raccourci fixe est plus pâle et sans bouton.
  - La place des lettres suit la langue de l'app ; l'app peut la donner. Espace a son nom traduit.
- Remplace : D-463, pour la pastille « Ctrl+Maj+D ».
- Raison : une liste de raccourcis ne dit pas quelles touches sont libres.
- Options écartées : un clavier cliquable (deux façons de faire la même chose) ; lire la vraie disposition du système (indisponible dans WebKit).
- Compatibilité : options facultatives, 9.2.0.
- Validation : choix de l'utilisateur (Alexandre), maquette des Réglages essayée et validée le 2026-12-23 ; page docs/validation/components/Voix-clavier-v1.html ; stories de `Keyboard`, `Raccourcis`, `RaccourcisEtroits`.

## D-839 — Chaîne de points reliés
- Date : 2026-12-23
- Portée : `LinkChain`
- Décision : De la source à l'arrivée, 2 à 4 étapes, une étape pouvant avoir plusieurs entrées. Un lien est allumé si ses deux points marchent ; les tirets avancent seulement quand quelque chose passe.
- Raison : « le micro virtuel est installé mais pas utilisé » se comprend en voyant où le lien s'éteint.
- Options écartées : `NodeDiagram` (libre, à placer à la main, fait pour des schémas) ; une phrase d'explication.
- Compatibilité : options facultatives, 9.2.0.
- Validation : choix de l'utilisateur (Alexandre), maquette des Réglages essayée et validée le 2026-12-23 ; page docs/validation/components/Voix-clavier-v1.html ; stories `DeuxEntrees`, `Coupee`, `Etats` de `LinkChain`, `EnReunion`.

## D-840 — Réglages : ce qui tient sur une ligne
- Date : 2026-12-23
- Portée : `SettingsPage` (`aside`, `labelPlacement`, `columns`, `width`), `Toggle` (`icon`), `ColorPicker` (`defaultOption`, `size`, `allowsCustom="swatch"`)
- Décision :
  - Un interrupteur peut avoir une icône, et au bout de sa ligne ce qu'il met en marche.
  - Un choix qui finit sa phrase est sur la même ligne qu'elle. Deux sections courtes vont côte à côte. Une suite de lignes à lire va sur 2 ou 3 colonnes.
  - `ColorPicker` commence par « Thème », en toutes lettres, et finit par une couleur à soi.
- Raison : une rubrique à courtes lignes laissait la moitié de la largeur vide.
- Options écartées : une grille libre de réglages (chaque rubrique aurait sa mise en page).
- Compatibilité : options facultatives, 9.2.0.
- Validation : choix de l'utilisateur (Alexandre), maquette des Réglages essayée et validée le 2026-12-23 ; page docs/validation/components/Voix-clavier-v1.html ; stories `VousParlez`, `Raccourcis`, `AvecDefautEtCouleurASoi` de `ColorPicker`.

## D-841 — Réglages : le menu ne suit que ce qu'il montre
- Date : 2026-12-23
- Portée : `SettingsPage`
- Décision :
  - L'app refait ses groupes à chaque réponse. Le menu compare ce qu'il affiche : identifiants, noms, icônes, nombres, avancements, titres de groupe. Il ne lit les sections que pendant une recherche, et suit alors chaque réponse.
  - Une icône refaite avec le même composant et les mêmes options est la même. Au moindre doute, le menu se redessine.
  - Le menu donne l'identifiant d'une rubrique, jamais son objet : la rubrique et les fonctions appelées sont les dernières reçues.
  - Une app qui pilote `activeTab` garde seule l'onglet : le gabarit ne le retient pas en double.
  - Seule la zone du contenu suit le lien avec l'onglet affiché.
- Raison : dans une app aux nombreuses rubriques, un clic sur un onglet coûtait 331 rendus pour un budget de 213. Sur la story `ChangerOnglet`, 184 rendus avant, 94 après.
- Options écartées : demander à l'app des groupes stables (chaque app le referait, et l'oubli ne se voit pas) ; comparer les groupes en profondeur (coûteux, et les sections contiennent des fonctions).
- Compatibilité : aucune option changée, 9.2.1.
- Validation : défaut mesuré dans une app qui essaie la 9.2.0 ; correction sans effet visible ; stories `ChangerOnglet`, `OngletGarde`, `MenuAJour`.

## D-842 — Des travaux et leur journée
- Date : 2026-12-23
- Portée : `JobList`
- Décision :
  - La journée de 24 heures et la liste sont une seule pièce : survoler l'une éclaire l'autre, sans que l'app s'en occupe.
  - Une ligne dit tout : barre, durée, arrêt ; ou l'heure et « lancer » ; ou la raison d'un échec et ce qui le répare. Deux places de bouton, alignées.
  - La durée a une seule unité. La journée est un dessin pour la souris ; le clavier et les lecteurs d'écran ont la liste.
- Raison : on veut savoir ce qui tourne et ce qui part ensuite, sans lire des horaires.
- Options écartées : `BackgroundTasks` avec des heures (fait pour un panneau étroit, sans travaux à venir) ; deux composants à relier par l'app ; `ScheduleGrid` (des jours, pas des heures).
- Compatibilité : nouveaux composants et options facultatives, 9.3.0.
- Validation : choix de l'utilisateur (Alexandre), maquette des Réglages essayée et validée le 2026-12-23 ; page docs/validation/components/Temps-v1.html ; stories de `JobList`, `Automatisations`, `AutomatisationEnPanne`.

## D-843 — Une poignée dans le temps
- Date : 2026-12-23
- Portée : `RetentionBars`
- Décision :
  - On voit ce qu'on garde en entier, et on tire la limite. La poignée ne s'arrête qu'aux durées permises.
  - L'app n'apprend la durée qu'au relâché : raccourcir peut effacer. Un clic sur une barre ne change rien.
- Raison : « 90 jours » ne dit rien ; les barres montrent ce que cela représente.
- Options écartées : un menu de durées ; `Slider` (un second dessin sous les barres).
- Compatibilité : nouveaux composants et options facultatives, 9.3.0.
- Validation : choix de l'utilisateur (Alexandre), maquette des Réglages essayée et validée le 2026-12-23 ; page docs/validation/components/Temps-v1.html ; stories de `RetentionBars`, `Memoire`.

## D-844 — Choisir un jour parmi des barres
- Date : 2026-12-23
- Portée : `HistoryBars`, `LinkChain`
- Décision :
  - Une barre par jour, un trait sur celles d'avant une mise à jour. La ligne du dessous montre les deux bouts, puis le jour survolé, puis le jour choisi et ses boutons, sans changer de hauteur.
  - `LinkChain` : le bouton d'un point est à droite de son nom ; à deux points, la chaîne ne dépasse pas 500 px.
- Raison : une liste de dates ne montre ni la taille, ni les jours qui manquent.
- Options écartées : `DatePicker` (des jours sans sauvegarde) ; `Chart` avec sélection (un graphique se lit, il ne se choisit pas).
- Compatibilité : nouveaux composants et options facultatives, 9.3.0.
- Validation : choix de l'utilisateur (Alexandre), maquette des Réglages essayée et validée le 2026-12-23 ; page docs/validation/components/Temps-v1.html ; stories de `HistoryBars`, `Sauvegardes`, `SauvegardesEnPanne`.

## D-845 — Des tuiles à cocher
- Date : 2026-12-23
- Portée : `CheckTiles`, `SettingsPage` (`checks`, `selects` `hideLabel`)
- Décision :
  - Plusieurs choix courts se cochent en tuiles. `sm` pour des mots qui se suivent.
  - Un menu peut se poser parmi des boutons, sans nom écrit au-dessus.
- Raison : une colonne d'interrupteurs prend dix lignes pour dix noms.
- Options écartées : `ChoiceTiles` à plusieurs choix (un rôle et des tuiles différents) ; `SegmentedControl` multiple (illisible à dix choix).
- Compatibilité : nouveaux composants et options facultatives, 9.3.0.
- Validation : choix de l'utilisateur (Alexandre), maquette des Réglages essayée et validée le 2026-12-23 ; page docs/validation/components/Temps-v1.html ; stories de `CheckTiles`, `Memoire`.

## D-846 — Un élément se répare sur sa ligne
- Date : 2026-12-23
- Portée : `SettingsPage` (`item`, `filterLabel`), `KeyForm` (`autoFocus`)
- Décision :
  - La ligne `item` dit qui se sert de l'élément, où il en est, et peut porter son interrupteur. Ce qui ne marche plus se répare dessous, sans fenêtre.
  - Au-delà de 12 lignes, un champ filtre la section.
- Raison : une clé refusée demandait une fenêtre, et la fenêtre cachait la liste.
- Options écartées : un composant « ligne de compte » (la ligne `item` existe, et la recherche des Réglages la trouve) ; une `Modal`.
- Compatibilité : nouveaux composants et options facultatives, 9.4.0.
- Validation : choix de l'utilisateur (Alexandre), maquette des Réglages essayée et validée le 2026-12-23 ; page docs/validation/components/Objets-v1.html ; stories `Comptes`, `ComptesARefaire`, `BeaucoupDeComptes`, `Skills`.

## D-847 — Un programme qui manque dit quoi faire
- Date : 2026-12-23
- Portée : `ProgramList`, `ProgramCards`, `CopyCommand`
- Décision :
  - Trouvé, trop ancien, introuvable, à préparer, muet : chaque état a une phrase et un seul geste.
  - L'app ne lance pas l'installation : la commande se copie, puis « C'est fait » vérifie.
- Raison : « Programme introuvable » ne dit pas comment continuer.
- Options écartées : `Alert` par programme (une pile d'encarts) ; `Code` avec un bouton à côté (deux éléments pour un geste).
- Compatibilité : nouveaux composants et options facultatives, 9.4.0.
- Validation : choix de l'utilisateur (Alexandre), maquette des Réglages essayée et validée le 2026-12-23 ; page docs/validation/components/Objets-v1.html ; stories de `ProgramList`, `ProgramCards`, `CopyCommand` ; `Moteurs`, `MoteursAPreparer`, `PageDunModule`.

## D-848 — Un dossier ressemble à un dossier
- Date : 2026-12-23
- Portée : `FolderCards`
- Décision :
  - Le dessin montre la teinte, le contenu et le dossier ouvert. Le nom se change sur place. Tous les boutons se voient.
- Raison : on reconnaît un dossier à son contenu plus vite qu'à son chemin.
- Options écartées : `Card` (rien ne dit qu'elle s'ouvre comme un dossier) ; une liste de chemins.
- Compatibilité : nouveaux composants et options facultatives, 9.4.0.
- Validation : choix de l'utilisateur (Alexandre), maquette des Réglages essayée et validée le 2026-12-23 ; page docs/validation/components/Objets-v1.html ; stories de `FolderCards`, `Espaces`.

## D-849 — Des éléments par leur icône
- Date : 2026-12-23
- Portée : `TileGrid`
- Décision :
  - Une grande icône et un nom. Un seul bouton, et seulement si l'élément attend quelque chose. Avec une phrase : `cards`.
- Raison : un tableau de modules se lit ; une grille se reconnaît.
- Options écartées : `Card` dans une grille (la page referait l'icône, la barre et l'attente) ; une étiquette « À jour » (elle ne demande rien).
- Compatibilité : nouveaux composants et options facultatives, 9.4.0.
- Validation : choix de l'utilisateur (Alexandre), maquette des Réglages essayée et validée le 2026-12-23 ; page docs/validation/components/Objets-v1.html ; stories de `TileGrid`, `Modules`, `Agents`.

## D-850 — Qui touche à quoi
- Date : 2026-12-23
- Portée : `AccessList`, `AccessChips`
- Décision :
  - Un trait relie l'élément à ses accès. Un clic retire, et l'app propose d'annuler.
  - Le mode d'un dossier se change dans sa puce.
- Raison : un tableau de droits croise trop de colonnes vides.
- Options écartées : `TagGroup` (ni icône, ni mode, ni bouton) ; une question avant chaque retrait.
- Compatibilité : nouveaux composants et options facultatives, 9.4.0.
- Validation : choix de l'utilisateur (Alexandre), maquette des Réglages essayée et validée le 2026-12-23 ; page docs/validation/components/Objets-v1.html ; stories de `AccessList`, `Acces`, `PageDunModule`.

## D-851 — `valueText` remplace toujours la valeur
- Date : 2026-12-23
- Portée : `ProgressBar`
- Décision : `valueText` passe avant la fraction et le pourcentage, à l'écran comme pour un lecteur d'écran.
- Raison : D-586 le disait déjà ; avec `max` autre que 100, l'écran montrait « 2 / 5 » et le lecteur d'écran disait « 2 modules sur 5 ».
- Options écartées : une option de plus pour choisir entre les deux.
- Compatibilité : correction, 9.5.0.
- Validation : demande de la session Alfred (lot A2) transmise par l'orchestration, choix socle-ui délégués par l'utilisateur ; page docs/validation/components/Reglages-ajustements-v1.html ; stories `AvancementEnClair`.

## D-852 — Une liste en ligne se lit à l'ouverture du menu
- Date : 2026-12-23
- Portée : `SettingsPage` (`SettingSelectPart` : lignes `selects` et `place`)
- Décision :
  - `onOpen` part à chaque ouverture ; l'app décide de relire ou non.
  - `options` contient déjà la valeur choisie. `isLoading` ajoute « Chargement… » après elle, sans la bloquer.
  - Avec `onOpen`, le filtre est là dès l'ouverture : la liste s'allonge sans refaire le menu, ni perdre le focus ou la saisie.
- Raison : ouvrir les Réglages ne doit pas interroger un service que l'utilisateur ne regarde pas.
- Options écartées : lire toutes les listes à l'ouverture de la page ; une option « Plus de modèles… » qui ouvre une fenêtre ; un cache dans socle-ui (l'app a le sien).
- Compatibilité : options facultatives, 9.5.0.
- Validation : demande de la session Alfred (lot A2) transmise par l'orchestration, choix socle-ui délégués par l'utilisateur ; page docs/validation/components/Reglages-ajustements-v1.html ; stories `ListeLueALOuverture`.

## D-853 — L'icône d'un élément se change sur sa tuile
- Date : 2026-12-23
- Portée : `IconButton`
- Décision : `hue` donne au bouton la tuile de teinte de l'élément (D-676). Une action garde le bouton transparent.
- Raison : dans la liste du menu, l'icône colorée fait reconnaître la page ; c'est la même tuile que dans les Modules.
- Options écartées : une couleur libre (elle sort des huit teintes et du mode sombre) ; un nouveau composant (l'info-bulle, le clavier et la raison d'inactivité existent déjà ici) ; une bascule teintée (deux sens pour un fond).
- Compatibilité : option facultative, 9.5.0.
- Validation : demande de la session Alfred (lot A2) transmise par l'orchestration, choix socle-ui délégués par l'utilisateur ; page docs/validation/components/Reglages-ajustements-v1.html ; stories `TuileDUnElement`.

## D-854 — L'app met sa propre icône
- Date : 2026-12-23
- Portée : `LinkChain`, `ChoiceDrawing`
- Décision : la place d'une icône prend un `svg` ou une `img`, à la même taille. Un `svg` en `currentColor` suit la couleur de la place ; une `img` garde ses couleurs.
- Raison : l'app se montre dans une voix à choisir ou dans une chaîne. Une `img` gardait sa taille d'origine et débordait.
- Options écartées : une option `logo` à côté de `icon` ; livrer l'icône d'une app dans socle-ui.
- Compatibilité : correction, 9.5.0.
- Validation : demande de la session Alfred (lot A2) transmise par l'orchestration, choix socle-ui délégués par l'utilisateur ; page docs/validation/components/Reglages-ajustements-v1.html ; stories `IconeDeLApp` des deux composants.

## D-855 — `fill` dans une rangée prend sa hauteur
- Date : 2026-12-23
- Portée : `Stack`
- Décision :
  - Une colonne `fill` posée dans un `Stack` en ligne s'étire sur toute la rangée, même quand la rangée prend la hauteur de son contenu.
  - Son contenu part du haut : c'est l'usage prévu, celui des colonnes d'une page. `justify="center"` sur la colonne le centre.
- Raison : la spec promettait « toute sa hauteur ». Une hauteur de 100 % sans hauteur de rangée annule l'étirement : le bloc restait petit, en haut, et `justify` ne pouvait rien.
- Options écartées : centrer le contenu par défaut (une conversation commence en haut) ; retirer `h-full` partout (une zone qui défile n'est pas flex).
- Compatibilité : correction, 9.5.0. Une rangée à hauteur fixe ne change pas.
- Validation : demande de la session Alfred (lot A2) transmise par l'orchestration, choix socle-ui délégués par l'utilisateur ; page docs/validation/components/Reglages-ajustements-v1.html ; story `ColonneDansUneRangee`.

## D-856 — Une section qui arrive ne remonte pas les autres
- Date : 2026-12-23
- Portée : `SettingsPage`
- Décision :
  - Toutes les sections d'une rubrique sont sœurs, sur une grille de deux colonnes. Une section `half` en paire prend une colonne, les autres les deux. Leur clé est leur `id`.
  - Un groupe de lignes prend pour clé son rang parmi ceux de son genre, pas sa première ligne.
- Raison : une section lue plus tard et posée devant faisait démonter les suivantes. Une saisie en cours, le focus et un menu ouvert y étaient perdus.
- Options écartées : un fragment à clé par groupe (une section `half` qui trouve sa paire change de parent, et remonte) ; réserver une place vide à la section attendue (l'app ne sait pas si elle viendra).
- Compatibilité : correction, 9.5.1. Le dessin ne change pas.
- Validation : défaut décrit par la session Alfred des Réglages ; story `SectionsQuiArrivent`.

## D-857 — Une précision ne coupe pas la valeur
- Date : 2026-12-23
- Portée : `SettingsPage`, lignes `selects`
- Décision : la valeur se lit en entier jusqu'à 384 px, sa précision en plus. La pastille ne dépasse jamais la rangée.
- Raison : la limite de 280 px comptait l'icône, la valeur, la précision et la flèche ensemble. « Libre dans ses dossiers » se coupait à côté d'une rangée vide.
- Options écartées : aucune limite (un nom de modèle peut faire cent caractères) ; la précision sous la pastille (une ligne de plus pour deux mots).
- Compatibilité : correction, 9.5.1. Au bout d'une ligne de liste, la limite de 280 px reste.
- Validation : défaut décrit par la session Alfred des Réglages ; story `ValeurEtPrecision`.

## D-858 — Un son en direct se lit hors de React
- Date : 2026-12-23
- Portée : `SoundMeter`, `SoundWave` (`meter`), `MeetingTime`
- Décision :
  - L'app donne un objet stable : `subscribe` et `read`. L'onde écrit son tracé dans le DOM ; la durée rend son seul texte, une fois par seconde.
  - Rien n'est planifié : sans nouveau niveau, aucun travail.
- Raison : dix rendus par seconde pendant deux heures ralentissent la page sous WebView2.
- Options écartées : `levels` en props (un rendu de toute la liste par niveau) ; un `requestAnimationFrame` permanent ; une animation CSS (elle tourne aussi quand personne ne parle).
- Compatibilité : option facultative, 9.6.0. `levels` ne change pas.
- Validation : maquette de la réunion en direct validée par l'utilisateur le 2026-12-23 (choix 1A, 2A, 3A, 4A), transmise par la session Alfred « Réunion en direct » ; page docs/validation/components/Reunion-v1.html ; stories `DeuxHeures`, `Enregistrement`.

## D-859 — Une réunion se lit pendant qu'elle se dit
- Date : 2026-12-23
- Portée : `MeetingTranscript`
- Décision :
  - La vue suit la fin. Un geste de l'utilisateur l'emporte toujours ; un bouton ramène au direct.
  - Une phrase garde sa place quand sa voix est reconnue ou nommée.
  - Le ruban montre qui a parlé quand : une couleur par personne, hachuré sans nom, 160 traits au plus.
  - « Garder sa voix » est décochée au départ.
- Raison : on relit une phrase pendant que la réunion continue ; perdre sa place oblige à la chercher. Une voix gardée est une donnée biométrique.
- Options écartées : `Thread` (ses bulles et ses outils sont ceux d'un assistant) ; nommer les voix dans une fenêtre à part (on ne voit plus la phrase) ; relire chaque phrase à voix haute au lecteur d'écran (la réunion parle déjà).
- Compatibilité : nouveau composant, 9.6.0.
- Validation : maquette de la réunion en direct validée par l'utilisateur le 2026-12-23 (choix 1A, 2A, 3A, 4A), transmise par la session Alfred « Réunion en direct » ; page docs/validation/components/Reunion-v1.html ; stories `EnDirect`, `SuiviDuDirect`, `DeuxHeures`, `Nommer`, `Clavier`.

## D-860 — Une feuille peut garder son en-tête
- Date : 2026-12-23
- Portée : `PreviewOverlay` (`sheets`)
- Décision :
  - `fill` : la petite ligne, le titre et le ruban restent, le contenu défile seul. Les touches du calque vont à ce contenu.
  - `caption` accepte un élément, pour une durée en direct.
  - La feuille reste sans bouton (D-718).
- Raison : la fin d'une réunion est en bas ; si toute la feuille défile, on perd le titre et le ruban.
- Options écartées : un en-tête collant (le texte passe dessous, et la feuille a deux ascenseurs) ; un bouton « Arrêter » dans la feuille (choix 4A : il est dans le signe).
- Compatibilité : options facultatives, 9.6.0.
- Validation : maquette de la réunion en direct validée par l'utilisateur le 2026-12-23 (choix 1A, 2A, 3A, 4A), transmise par la session Alfred « Réunion en direct » ; page docs/validation/components/Reunion-v1.html ; stories `Reunion`, `ReunionEtCompteRendu`.

## D-861 — Un enregistrement a son signe, toujours visible
- Date : 2026-12-23
- Portée : `Companion` (`recording`)
- Décision :
  - Le signe est à part de `state` : une question, une phrase ou des agents peuvent se montrer en même temps.
  - Dans la barre, une pastille prend sa place un moment, puis il revient. Hors de la barre, il ne part jamais.
  - Il ne coûte presque rien : un tracé, 5 fois par seconde au plus ; une durée, une fois par seconde ; aucune animation.
- Raison : on doit savoir à tout moment que le son s'enregistre, et pouvoir l'arrêter d'un clic.
- Options écartées : un état de plus dans `state` (une question le cacherait) ; un point sur l'icône (1B : il ne dit ni la durée, ni comment arrêter).
- Compatibilité : option facultative, 9.6.0. Le composant reste expérimental.
- Validation : maquette de la réunion en direct validée par l'utilisateur le 2026-12-23 (choix 1A, 2A, 3A, 4A), transmise par la session Alfred « Réunion en direct » ; page docs/validation/components/Reunion-v1.html ; stories `Enregistrement*`.

## D-862 — Une tuile à cliquer garde de l'air
- Date : 2026-12-23
- Portée : `IconButton` avec `hue`
- Décision : la tuile fait 4 px de moins que le bouton, dans la même place. L'air est le bord du bouton : il se clique, et il se colore au survol.
- Raison : dans une `SortableList`, la tuile prenait toute la hauteur de la ligne. Les teintes formaient une colonne continue.
- Options écartées : des lignes plus hautes dans `SortableList` (toutes les listes changent pour une tuile) ; une tuile réduite seulement dans une liste (deux tailles pour le même objet).
- Compatibilité : correction, 9.5.2. La hauteur et la largeur prises ne changent pas. Les numéros D-858 à D-861 sont ceux de la réunion en direct (9.6.0).
- Validation : défaut vu par la session Alfred des Réglages, image à l'appui ; choix socle-ui délégués par l'utilisateur ; stories `TuileDUnElement`, `TuilesDansUneListe`.

## D-863 — L'anneau suit la forme du dossier
- Date : 2026-12-23
- Portée : `FolderCards`
- Décision :
  - L'anneau du dossier ouvert fait le tour du corps et de l'onglet, d'un seul trait.
  - La carte réserve en haut la place de l'onglet et de l'anneau.
- Raison : l'anneau croisait l'onglet, et une zone qui défile coupait l'onglet de la première rangée. La marge prévue pour lui s'annulait dans une pile (D-560).
- Options écartées : l'anneau sur le corps seul (l'onglet semble alors ne pas être au dossier) ; un dessin SVG (sa largeur suit la grille, il faudrait la mesurer).
- Compatibilité : correction. Un dossier descend de 16 px dans sa carte ; l'écart entre deux rangées passe de 28 à 24 px.
- Validation : défaut vu par la session Alfred des Réglages, images à l'appui ; choix socle-ui délégués par l'utilisateur ; story `ParDefaut`.

## D-864 — Une section ne coupe jamais ce qui dépasse d'elle
- Date : 2026-12-23
- Portée : `lib/offscreen` : sections de `SettingsPage`, `Page`, `FormPage` et `Drawer`, groupes de `List`. Complète D-573.
- Décision : `content-visibility: auto` seulement si le moteur connaît `overflow-clip-margin`. WebKit ne la connaît pas : il dessine la section entière.
- Raison : sur Mac, le cadre du choix actif était coupé à gauche, et en haut pour la première ligne.
- Mesure, dans le WebKit de macOS 27, page Apparence, sans et avec le confinement : ouvrir prend 2 ms au lieu de 1 ; avec 12 sections, 13 au lieu de 7 ; avec 60, 65 au lieu de 40. WebView2 (Windows) garde tout le gain.
- Options écartées : 8 px de marge intérieure repris en marge extérieure (cinq usages, dont certains ont déjà leur marge, leur bordure ou leur cadre) ; un cadre dessiné à l'intérieur du choix (il change le dessin validé).
- Compatibilité : correction, 9.6.0. Aucun élément ne bouge.
- Validation : défaut vu à l'essai final d'Alfred, cause trouvée par la session Stabilité ; images dans WebKit, clair et sombre ; story `Apparence`.

## D-865 — Rien n'est choisi à l'ouverture, un repos ne s'écrit pas
- Date : 2026-12-23
- Portée : `Companion`, état `agents`. Remplace la phrase qui passe d'un agent à l'autre (D-728 à D-733).
- Décision :
  - À l'ouverture, aucun agent n'a d'étiquette. Elle paraît quand la souris bouge sur lui, ou au clavier par Tab.
  - Elle part 0,2 s après la souris, et à la fermeture. Ce délai sert à atteindre « Arrêter » ou le voisin.
  - `doing` est facultatif : un agent au repos montre son nom seul.
  - `isPointerAway` : dans une fenêtre qui laisse passer les clics, l'app dit que la souris est partie.
- Raison : sans agent au travail, le premier de la ligne parlait d'office. L'utilisateur lisait « Builder se repose » sans avoir rien choisi. Le dernier agent survolé gardait aussi son étiquette.
- Options écartées : garder le passage d'un agent au travail à l'autre (un choix que personne n'a fait) ; un survol simple (il se déclenche sous une souris immobile quand la ligne s'ouvre).
- Compatibilité : 9.7.0. Une app qui donne encore `doing` au repos la voit écrite, au survol seulement.
- Validation : demande de l'utilisateur ; stories `Agents`, `AgentsSansChoix`.

## D-866 — Une suite reste au centre, même avec une longue petite ligne
- Date : 2026-12-23
- Portée : `PreviewOverlay`, `arrangement="present"`
- Décision : la colonne de la grille ne dépasse jamais la fenêtre (`minmax(0, 1fr)`). L'étiquette se coupe.
- Raison : une petite ligne longue élargissait la colonne ; la feuille partait à droite.
- Mesure, dans WebKit, avec 18 courriels : 100 px d'écart sur 1 440 × 900, 64 sur 1 512 × 982, 180 sur 1 280 × 720 ; 0 après.
- Compatibilité : correction, 9.7.1.
- Validation : défaut vu par l'utilisateur dans Alfred ; story `PresentationLongue`.

## D-867 — La feuille d'un message, et des tailles plus petites
- Date : 2026-12-23
- Portée : PreviewOverlay (`sheets`)
- Décision : une feuille connaît l'en-tête d'un message (`message`), les champs courts (`fields`), les messages précédents (`earlier`), les plis (`extras`) et les pièces jointes (`files`). La tête et les pièces jointes restent en place, le contenu défile. Un message à envoyer montre toujours chaque destinataire, copie et copie cachée. Le texte passe de 16 à 14 px sur 1 440 × 900, la feuille à 38 em, le rayon à 10 px. Une image seule porte son nom dessous.
- Raison : un mail affichait son en-tête sur une ligne de 80 caractères, puis toute sa citation et sa signature. Alexandre trouve la vue trop grosse et choisit la direction A, « La feuille ».
- Options écartées : B, tout le fil dans une colonne ; un résumé du message ; des boutons « Envoyer » et « Modifier ».
- Validation : docs/validation/components/PreviewOverlay-v3-la-feuille.html

## D-868 — Un contenu à juger, ceux dont il parle sur une ligne
- Date : 2026-12-23
- Portée : PreviewOverlay (`arrangement="recall"`)
- Décision : la réponse à juger est seule, au centre. Le mail d'origine tient sur une ligne en tête de sa feuille ; un clic, ou la flèche gauche, l'ouvre à gauche à la même taille.
- Raison : côte à côte, le regard hésite entre deux feuilles égales. Seule la réponse attend un oui.
- Options écartées : les deux feuilles toujours ouvertes ; le mail d'origine sous la réponse.
- Validation : docs/validation/components/PreviewOverlay-v3-la-feuille.html

## D-869 — Une suite de textes a sa liste à gauche
- Date : 2026-12-23
- Portée : PreviewOverlay (`arrangement="list"`)
- Décision : la liste à gauche, un contenu à droite, dans une seule feuille de taille fixe. Pas de boucle. Ce qui n'est pas lu ne donne que sa ligne.
- Raison : 18 mails ouverts l'un après l'autre, avec une bande de numéros, ne disent ni qui écrit ni ce qui reste. `present` reste pour les images.
- Options écartées : la bande de numéros ; une pile de feuilles.
- Validation : docs/validation/components/PreviewOverlay-v3-la-feuille.html

## D-870 — Des passages surlignés dans un texte mis en forme
- Date : 2026-12-23
- Portée : Markdown (`marks`)
- Décision : `marks` surligne des passages du texte lu, une fois chacun, sans toucher à la mise en forme. Un passage traverse le gras et les liens, pas les blocs.
- Raison : surligner obligeait à montrer le texte brut ; listes et tableaux se perdaient.
- Options écartées : une balise dans le Markdown ; un second composant.
- Validation : docs/validation/components/PreviewOverlay-v3-la-feuille.html

## D-871 — Les feuilles s'effacent avec leur fenêtre
- Date : 2026-12-23
- Portée : PreviewOverlay (`isLeaving`)
- Décision : `isLeaving` efface les feuilles d'un fondu de `--dur-base`. L'app garde les feuilles montées et baisse son flou pendant ce temps, puis détruit la fenêtre.
- Raison : les feuilles disparaissaient d'un coup et le flou restait seul un instant : sous Windows, le fond clignotait.
- Options écartées : l'app retarde seule la destruction, sans fondu ; un voile dessiné par socle-ui, qui doublerait celui du système.
- Validation : demande d'Alexandre du 2026-12-23, « un seul fondu ».

## D-872 — L'assistant peut vivre dans la barre des tâches, avec son équipe
- Date : 2026-12-23
- Portée : `Companion` (`place.home`, `team`, `hasNews`, `onFaceMenu`), `ChoiceDrawing` (`taskbar`)
- Décision :
  - Sous Windows, son visage et tous ses agents restent en ligne dans la barre, au repos aussi. Aucun bouton de repli.
  - L'app centre l'ensemble dans la place libre et donne sa place ; le composant y va doucement.
  - La pastille se déroule toujours vers la gauche. Son visage ne bouge pas, son équipe rentre, puis revient.
  - Le choix se dessine : l'assistant près de l'heure, ou avec les applications.
- Raison : l'utilisateur veut un assistant présent dans la barre, pas une icône repliée.
- Options écartées : dérouler à droite quand Démarrer est à gauche (deux dessins pour une seule forme, et la place libre centrée suffit) ; un repli des agents (refusé par l'utilisateur) ; un cadre au repos (il pèse dans la barre).
- Compatibilité : options facultatives. Sans `place.home`, rien ne change.
- Validation : maquette et film validés par l'utilisateur le 2026-12-23, place corrigée par lui le même jour ; stories `ChezLui*`, `BarreDesTaches`.

## D-873 — Un clic sur une demande n'ouvre rien en grand
- Date : 2026-12-23
- Portée : Companion (`asking`, `onOpenSheet`)
- Décision : l'objet et la bulle ne se cliquent pas. « Voir en grand » est une petite icône dans le coin de la bulle, à côté de « Fermer ».
- Raison : demande de l'utilisateur. Un clic sur la notification couvrait l'écran sans qu'il le veuille : « il faut qu'il y ait vraiment une action ».
- Options écartées : un grand bouton sous la bulle, trop lourd ; l'objet cliquable, pris pour la carte elle-même.
- Validation : demande directe de l'utilisateur le 2026-12-23

## D-874 — Un tableau large se lit : mots entiers, et un fondu là où il continue
- Date : 2026-12-23
- Portée : Markdown (tableau), PreviewOverlay (`sheets`)
- Décision : un mot reste entier. Une cellule alignée à droite tient sur une ligne. Un texte de plus de 24 caractères garde 12 em. Quand la place manque, le tableau défile seul et s'efface du côté où il continue. Dans une feuille, cinq colonnes ou plus élargissent la feuille à 54 em. Le texte d'une feuille s'efface aussi en haut quand on a défilé.
- Raison : dans une feuille étroite, les colonnes s'écrasaient et les mots se coupaient lettre par lettre. Rien ne disait qu'il restait des colonnes, et le texte défilé touchait le titre.
- Options écartées : réduire la police du tableau ; couper le texte avec des points de suspension, qui cache le contenu.
- Validation : demande d'Alexandre du 2026-12-23, « tableau large » lisible ; story `TableauLarge`.

## D-875 — Une notification lue ailleurs est lue dans la cloche
- Date : 2026-12-23
- Portée : Toast (`notifications.markRead`), NotificationCenter
- Décision : `markRead(...ids)` marque les lignes données comme lues et ferme leur toast. La ligne et ses actions restent : la cloche est un historique.
- Raison : une app peut montrer la même notification ailleurs, par exemple dans son assistant flottant. Sans cela, le compteur de la cloche annonçait encore ce que l'utilisateur venait de lire.
- Options écartées : retirer la ligne (`remove`), qui perd l'historique ; tout marquer comme lu, qui cache les autres.
- Compatibilité : une méthode de plus. Rien ne change sans elle.
- Validation : défaut constaté dans Alfred pendant la refonte des notifications demandée par l'utilisateur

## D-876 — La présentation montre tout fichier, ou sa fiche
- Date : 2026-12-23
- Portée : PreviewOverlay (`sheets`, `present`, `file`), DocumentViewer (CSV, document Office protégé)
- Décision : une seule présentation pour tout : images, diapositives, PDF, Word, classeurs, CSV, texte, code, page web, son, vidéo. La bande des vignettes reste en haut ; celle de devant est cernée d'accent ; le nom se lit dessous, sans fond, avec trois gestes en icônes. Un document en largeur, seul, se parcourt page par page. Un format inconnu, abîmé ou protégé a sa fiche : icône, nom, raison, gestes en toutes lettres.
- Raison : l'utilisateur demande « mes cinq derniers documents » et les voit dans une seule vue. Un aperçu raté vaut moins qu'une fiche claire.
- Options écartées : un deuxième carrousel pour les documents ; `DocumentViewer` tel quel dans le calque, sa barre d'outils ajoute dix boutons à une vue qui se lit ; monter toutes les pages, trop lent à cent diapositives.
- Compatibilité : `file` est facultatif. La présentation d'une suite d'images change d'aspect : bande en haut même quand la pastille est en haut, vignettes un peu plus larges, nom sans fond.
- Validation : maquette `maquette-visionneuse.html` validée par l'utilisateur le 2026-12-23 ; stories `SuiteMelangee`, `CentDiapositives`, `SonIllisible`.

## D-877 — L'app raconte ce qu'elle montre : ses mots sous l'image
- Date : 2026-12-23
- Portée : PreviewOverlay (`sheets`, `present`, `narration`, classeurs)
- Décision : les mots de l'app se lisent sous l'élément montré, dans une carte de deux lignes, et s'éclairent au rythme de la voix. La vignette de devant se remplit d'un filet. Voix coupée : les mots avancent seuls, une icône le dit. Un petit tableau grandit jusqu'à remplir la place, au plus 1,8 fois la taille de lecture ; un grand classeur ne change pas.
- Raison : une présentation racontée doit se suivre sans le son, en réunion ou en silence. Un petit classeur était minuscule au milieu de la vue.
- Options écartées : les mots sur l'image, qui cachent son bas ; le texte entier affiché, sept lignes qui réduisent l'image ; des boutons pause et suivant, la vue se pilote à la voix et au clavier.
- Compatibilité : `narration` est facultatif. Sans lui, seul le petit tableau change.
- Validation : maquette `32-presentation-racontee.png` validée par l'utilisateur le 2026-12-23, mots sous l'image ; petit classeur : retour du même jour ; stories `Racontee`, `RaconteeEnPause`, `PetitTableau`.

## D-878 — Companion : les notifications s'empilent, une carte à la fois
- Date : 2026-12-23
- Portée : Companion (`stack`, `count`, `onFaceOpen`, `onAgentOpen`), NotificationCenter (`notifications.setWaiting`)
- Décision : ce qui attend l'utilisateur est une pile de cartes à côté de la barre. Une seule est entière. Répondre ou fermer passe à la suivante. Le compte ouvre la liste. Un seul dessin de carte sert à tous les genres : l'agent et son action, le titre, le contenu, une ligne de gestes. Le nombre remplace l'anneau de `hasNews`. Un clic sur un agent montre son plan dans la même carte ; un double clic ouvre l'app. La cloche peut porter le même nombre : l'app le donne.
- Raison : la bulle portait un gros bouton « Ouvrir » seul, et une question empilait lettre, bulle, lignes et boutons. L'anneau ne disait pas combien.
- Options écartées : la liste d'abord, utile à vingt et lourde à trois ; un centre de notifications dans un panneau ; attendre un second clic avant d'agir au premier.
- Validation : maquette jouable et film, proposition A choisie par l'utilisateur le 2026-12-23

## D-879 — Companion : « Tout voir » agrandit la carte coupée
- Date : 2026-12-26
- Portée : Companion (`stack` : `CompanionCard.isBrief`)
- Décision : une carte dont le texte, le contenu ou le code est coupé porte « Tout voir », sous le texte, à l'endroit de la coupure. La carte grandit sur place : 560 px au plus, la hauteur libre à 12 px du bord. Le reste défile. « Réduire » la ramène. Le clic sur le corps ne déplie plus rien. L'aperçu d'un texte passe de trois lignes à 88 px.
- Raison : une longue réponse s'arrêtait à 300 px sans le dire ; un compte rendu déplié sortait de la fenêtre ; une commande longue était coupée avant « Autoriser ».
- Options écartées : un bouton dans la ligne des gestes (proposition B) ; ouvrir la vue en grand ; une carte toujours large.
- Compatibilité : `isBrief` est facultatif. Un `text` de plus de 130 caractères ne se déplie plus au clic : le bouton le remplace.
- Validation : maquette avant et après, proposition A choisie par l'utilisateur le 2026-12-26 ; stories `PileToutVoir`, `PileToutVoirMac`, `PileToutVoirAuFil`.

## D-880 — L'icône d'un agent n'a pas de fond
- Date : 2026-12-26
- Portée : Sidebar (`Sidebar.Mark`, `tile`), AppShell (`pageIcon`), ProfilePanel, JobList (`Job.isAgent`), TileGrid, AccessList et les lignes d'objets (`isAgent`), CheckTiles (`CheckTile.isAgent`), SettingsPage (`item.isAgent`), Avatar (`isAgent`), Companion.
- Décision :
  - Plus de carré ni de disque de couleur derrière l'icône d'un agent. Plus de fond blanc derrière un logo.
  - La boîte garde la taille de l'ancien carré. Le dessin visible en prend 85 %, trait, logo ou image, entier (`--agent-share`, une seule valeur). La marge transparente d'une image est rattrapée, lue à son chargement : le logo a la largeur du dessin d'Alfred. Le trait fin d'une image pleine est à l'intérieur de cette taille.
  - Dans la bande (`Sidebar`), la référence est l'icône des pages. Un trait garde leur boîte de 17 px. Un dessin plein (image, logo, visage d'Alfred) a un grand côté de 15 px (`--side-full`). Le compte, la lettre d'une ligne repliée et l'avatar d'une section d'entité suivent la même taille.
  - Dans la barre de la pastille, à côté du visage d'Alfred et de son carré, un logo a la taille de ce carré. Alfred garde son carré.
  - La teinte choisie colore le trait, avec les jetons `--hue-*`. Sans teinte : l'encre du texte. Un logo garde ses couleurs.
  - L'anneau reste : il tourne au travail, il est plein en attente, rouge en échec.
  - Une image est lue une fois, à son chargement. Une marque noire ou blanche sur fond transparent est inversée dans le mode de même ton. Une image pleine qui se confond avec le fond est cernée d'un trait `--line-strong`.
  - Sur le bureau (arc, barre des tâches), l'agent est posé sur un disque neutre de la taille de son avatar (couleur de la surface, ombre courte). Le dessin y prend 75 %. Les anneaux sont ronds. Dans la barre de la pastille et les cartes, pas de disque.
  - Les modules et les personnes gardent leur tuile et leur disque.
  - Une pièce interne, `lib/agentFace`, porte la règle. Aucun composant public nouveau.
- Raison : un logo sur un carré blanc était petit et cerné de blanc. L'utilisateur veut le même rendu que l'icône d'une page.
- Options écartées : garder une teinte pâle derrière le trait ; un contour fin autour du dessin posé sur le bureau (montré, moins lisible que le disque) ; le visage d'Alfred sans carré ; une option par app.
- Remplace : le carré de D-764 et le disque clair de D-722, pour un agent. `Sidebar.Mark` et `ProfilePanel` servent aussi à une personne ou à un compte : eux aussi perdent leur fond, dans toutes les apps.
- Changement visible sans option : dans la bande de toutes les apps, le carré du compte passe de 20 à 15 px et l'avatar d'une section d'entité de 24 à 15 px.
- Compatibilité : les `isAgent` sont facultatifs. Sans eux, rien ne change dans les listes, les tuiles, les Réglages et `Avatar`.
- Validation : validée par l'utilisateur le 2026-12-26, sur les images du panneau et de la pastille.

## D-881 — IconButton : l'anneau du micro épouse le bouton
- Date : 2026-12-26
- Portée : IconButton (`activity="recording"`)
- Décision : l'anneau garde l'arrondi du bouton, 8 px, au lieu d'un cercle. Couleur, épaisseur et niveau ne changent pas (D-578).
- Raison : au survol, le fond arrondi du bouton paraissait dans un cercle. Tous les boutons ont la même forme.
- Numéro D-880 : réservé aux icônes d'agents sur fond transparent.
- Validation : demandé par l'utilisateur le 2026-12-26 ; story `Activite`.

## D-888 — ChatMessage : le contexte ajouté tient sous un « i »
- Date : 2026-12-27
- Portée : ChatMessage
- Décision : `ChatMessage` reçoit `context` (titre et texte). Un « i » de 14 px, à gauche de la bulle et hors du flux, ouvre un volet qui les montre : au survol après 200 ms, au focus clavier, au clic ou au toucher (il reste alors ouvert). Volet monté seulement ouvert, sans animation. Il se ferme en sortant, avec Échap ou au défilement, comme un volet non modal.
- Raison : « Les pastilles, demandes vocales, aiguilleurs, ça prend beaucoup d'espace et c'est à chaque fois. […] peut-être juste un petit rond i pour voir les éléments. »
- Options écartées : des `AttachmentChip` au-dessus de la bulle (la hauteur d'une ligne à chaque message).
- Validation : demande de l'utilisateur du 2026-12-27 (AP-154) ; stories `ContexteAjoute`, `ContexteAuClavier`, `ContexteBulleLarge`, `ContexteSansBulle`.

## D-887 — Companion : un libellé de réponse n’est jamais coupé
- Date : 2026-12-27
- Portée : Companion (pile, réponses au centre), PreviewOverlay (`ask`)
- Décision : un libellé de réponse n’est jamais coupé. Les réponses et « Ouvrir » passent à la ligne quand ils ne tiennent pas ; les icônes restent à droite. Un libellé plus large que la carte passe sur deux lignes, dans son bouton. La carte grandit avec ses lignes.
- Raison : « Fusionner et pousser » et « Fusionner seulement » coupés se ressemblaient. L’un d’eux pousse sur GitHub.
- Validation : défaut signalé le 2026-12-27 (AP-152) ; stories `PileReponsesEntieres`, `PileReponsesEntieresSombre`, `PileReponsesAgrandie`, `PileDeuxChoix`, `ReponsesEntieres`, `AJugerReponsesEntieres`.

## D-886 — Companion : la carte « suite », des actions à cocher et un compte rendu
- Date : 2026-12-26
- Portée : Companion (pile)
- Décision : `CompanionCard` reçoit `meta`, `isWide` (440 px), `checklist` (question, lignes à cocher avec précision, heure et répliques dépliables) et `columns` (compte rendu). La pile reçoit `onCheck`. L'app tient les cases et écrit le bouton. Une case qui a le focus donne la réponse principale à Entrée. Échap ferme les passages, puis lance le geste `escape`, sinon ferme.
- Raison : à la fin d'une conversation, l'utilisateur choisit la suite sans relire le texte.
- Validation : validée le 2026-12-26 (maquette acceptée) ; stories `PileSuite`, `PileCompteRendu`.

## D-885 — Markdown : la phrase dite à voix haute se voit et se réécoute
- Date : 2026-12-26
- Portée : Markdown
- Décision : `Markdown` reçoit `spoken` : la phrase du texte dite à voix haute. Elle a un fond doux et un haut-parleur « Réécouter » ; un contour quand elle se dit. Sans `onReplay` (voix éteinte), pas de haut-parleur.
- Raison : la voix disait une phrase qui n'était pas écrite. La phrase dite est maintenant dans le texte, et se voit.
- Validation : validée le 2026-12-26 (maquette acceptée) ; story `PhraseDite`.

## D-884 — Companion : une carte à juger rappelle la demande, montre, et répond sur place
- Date : 2026-12-26
- Portée : Companion (pile)
- Décision : `CompanionCard` reçoit `request`, `preview`, `isGrowable`, `problem`, `field.value`, `field.send` et `field.skip` ; une réponse `isOpener` se range à droite ; `onOpen` prévient l'app. En grand, `PreviewOverlay` reçoit `ask` : la demande, la question, la note et les réponses au bas de la vue. La carte agrandie fait 600 px au plus, montre deux images côte à côte et le champ de la note.
- Raison : une carte seulement quand l'utilisateur doit agir. Il lui faut la demande, l'objet à juger et sa réponse au même endroit.
- Validation : validée le 2026-12-26 (maquette acceptée) ; stories `PileAJuger`, `PileEnvoiRate`, `AJuger`.

## D-883 — Companion : le compte reste entier, quel que soit le nombre d'agents
- Date : 2026-12-26
- Portée : Companion (pile, ligne des agents)
- Décision : la place à gauche de l'icône ne dépasse jamais la scène (`x` moins la marge), même si la barre a plus de place libre. Le compte garde ses trois formes : entier, serré, puis sur sa ligne entre la barre et la pile. Quand les agents ont leur propre ligne, leur écart se resserre pour lui laisser sa place.
- Raison : l'app donne la place libre de la barre, mais sa fenêtre est plus étroite. À partir de huit agents, le début du compte était coupé.
- Numéro D-882 : réservé au rappel de la demande dans la pile.
- Validation : défaut signalé par l'utilisateur le 2026-12-26 ; stories `PileBeaucoupDAgents…` et `PileFoule…`.

## D-882 — Companion : une carte dit de quoi elle parle
- Date : 2026-12-26
- Portée : Companion (pile)
- Décision : `CompanionCard` reçoit `subject`, facultatif. La carte le met à la place grise d'`action`. La liste l'écrit en gras à la place de « by · action » ; la réponse (`line`, sinon `title`, sinon `text`) suit en texte normal sur une ligne. Le nom accessible garde l'agent.
- Raison : plusieurs réponses à la suite se confondent. Le sujet relie chaque réponse à sa demande.
- Validation : validée le 2026-12-26 (maquette acceptée) ; story `PileSujets`.

## D-889 — Companion : la carte est un résumé court
- Date : 2026-12-27
- Portée : Companion (pile)
- Décision : Dans la pile, une carte dit qui parle, la demande d'origine sur une ligne, la question ou le titre, puis trois lignes au plus. L'aperçu cliquable (`preview`), « Tout voir », « Réduire », l'agrandissement sur place (`isGrowable`, `isBrief`) et la réponse `isOpener` sont retirés. `toSee` dit en une ligne ce qu'il y a à voir au centre.
- Raison : l'utilisateur ne voyait ni les boutons ni la suite ; la carte grandissait et le texte prenait la place des actions.
- Validation : demandée par l'utilisateur le 2026-12-27 (plan « pop-up près de l'icône », AP-155 à AP-157).

## D-890 — Companion : une seule façon d’ouvrir
- Date : 2026-12-27
- Portée : Companion (pile)
- Décision : Une petite icône en haut à droite, avant « Fermer » : « Ouvrir au centre de l'écran » (`canOpen`, `onOpen`, V). Sans `canOpen`, elle paraît quand un texte est coupé. Le même nom sert à l'icône de la bulle.
- Raison : deux chemins pour ouvrir, dont un sans le dire : « Pourquoi j'ai les deux choix ? ».
- Validation : demandée par l'utilisateur le 2026-12-27 (plan « pop-up près de l'icône », AP-155 à AP-157).

## D-891 — Companion : boutons entiers et info-bulles
- Date : 2026-12-27
- Portée : Companion, PreviewOverlay
- Décision : De une à trois réponses sur une ligne, sinon une par ligne ; au-delà, une liste. Un contour pour chacune, une seule pleine. `hint` sur les réponses, les choix et les gestes ; chaque bouton et icône porte un `Tooltip` (`hint`, sinon le libellé). La carte tient dans l'écran : le texte défile, jamais les boutons.
- Raison : « Il faut à minima que les boutons soient entièrement visibles » ; aucune info-bulle ne s'ouvrait sur les réponses.
- Validation : demandée par l'utilisateur le 2026-12-27 (plan « pop-up près de l'icône », AP-155 à AP-157).

## D-892 — PreviewOverlay : à juger, une seule fenêtre
- Date : 2026-12-27
- Portée : PreviewOverlay (`sheets` avec `ask`)
- Décision : Un cadre : le titre une fois et la croix, le contenu qui défile seul, la barre d'actions. `SheetAsk.request` est retiré.
- Raison : le panneau du bas couvrait le contenu et répétait la demande et la question.
- Validation : demandée par l'utilisateur le 2026-12-27 (plan « pop-up près de l'icône », AP-155 à AP-157).

## D-893 — Companion : dictée et saisie en cinq lignes
- Date : 2026-12-27
- Portée : Companion (`listening`, `typing`)
- Décision : Cinq lignes au plus. La dictée montre toujours les dernières, avec un fondu en haut ; la molette remonte. La saisie garde son curseur. Un lecteur d'écran lit les mots nouveaux.
- Raison : une longue dictée prenait tout l'écran.
- Validation : demandée par l'utilisateur le 2026-12-27 (plan « pop-up près de l'icône », AP-155 à AP-157).

## D-894 — À juger : la question toujours écrite, les boutons d'un seul tenant
- Date : 2026-12-27
- Portée : PreviewOverlay (`ask`), Companion
- Décision : Le titre de la fenêtre est la question, en entier (six lignes, puis elle défile) ; pas de `title`. Les boutons sont tous sur une ligne ou tous empilés ; empilés, ils prennent au plus 40 % de la hauteur puis défilent. Tout ce qui défile sous des boutons a un fondu, et 8 px avant eux. Titre, texte et note partent du même bord. 8 px entre « + N autres » et le texte.
- Raison : avec un sujet en titre, « OK » ne disait plus à quoi ; un mélange de lignes et de piles se lisait mal ; un texte se coupait à mi-ligne.
- Validation : relecture du 2026-12-27.

## D-895 — Une info-bulle ne couvre pas un autre geste
- Date : 2026-12-27
- Portée : Tooltip (`isBesideFrame`), Companion, PreviewOverlay (`ask`)
- Décision : Réponses et lignes à choisir : la bulle se pose au-dessus si aucun autre geste n'est là. Empilées, ou sous un autre geste, elle se pose à côté du cadre, à gauche, à droite sans place, au-dessus en dernier recours.
- Raison : sur des boutons empilés, la bulle cachait les derniers mots du bouton du dessus.
- Validation : relecture du 2026-12-27.

## D-896 — Companion : le titre d'une ligne n'est pas coupé
- Date : 2026-12-27
- Portée : Companion (lignes de la carte)
- Décision : Le titre passe à la ligne. Le détail reste à côté si la place suffit, sinon dessous. Les titres courts gardent une colonne de 104 px : « À » et « Objet » restent alignés.
- Raison : « Comparatif d… » ne disait plus de quel contenu il s'agit.
- Validation : relecture du 2026-12-27.

## D-897 — Des réponses longues : chaque ligne est le bouton
- Date : 2026-12-27
- Portée : Companion (pile), PreviewOverlay (`ask`)
- Décision : Des réponses courtes qui tiennent sur une ligne restent des boutons. Sinon, une liste : une ligne par choix, avec sa lettre et son texte entier, et la ligne est le bouton. Aucun second bouton par choix. La lettre, le chiffre et le clic choisissent. Remplace l'empilement des boutons de D-891 et D-894.
- Raison : de gros boutons pleins de texte ne se lisent pas. Avec des petits boutons « A », « B », « C » sous la liste, l'œil fait l'aller-retour.
- Validation : choix de l'utilisateur sur maquettes (la 2), 2026-12-27.

## D-898 — Companion : un seul rangement des agents, au choix de l'utilisateur
- Date : 2026-12-27
- Portée : Companion (agents, pile), `agentsLayout`
- Décision : Les agents sont sur une ligne (`line`, défaut) ou en arcs (`arc`), avec ou sans pile. L'app en fait un réglage. Sur la ligne, la place du compte est toujours gardée : aucun agent ne bouge quand la pile arrive ou part. En arcs, la pile se pose après le dernier arc. Chez lui dans la barre, toujours une ligne. Remplace l'arc d'office de D-732 et le passage à la ligne de D-878 et D-883.
- Raison : les mêmes agents changeaient de place et de taille selon qu'une carte était ouverte.
- Validation : choix de l'utilisateur, 2026-12-27.

## D-899 — Companion : le sujet et la demande de la carte se lisent en entier
- Date : 2026-12-27
- Portée : Companion (carte de la pile)
- Décision : `subject` et `request` passent à la ligne au lieu d'être coupés. La liste garde une ligne par carte.
- Raison : « Deux affichages d… » ne disait plus de quoi parle la carte.
- Validation : demande de l'utilisateur, 2026-12-27.

## D-900 — Markdown : la phrase dite est une étiquette dans sa ligne
- Date : 2026-12-27
- Portée : Markdown (`spoken`), Conversation
- Décision : La phrase dite reste dans son paragraphe, avec un contour et de l'espace autour du texte. Coupée par la fin de la ligne, chaque morceau garde un cadre entier, et les cadres ne se touchent pas. Gras et liens restent dans la même étiquette. Le haut-parleur ne se sépare pas du premier mot. Remplace le fond à fleur de texte de D-885.
- Raison : le fond touchait les lettres, et se voyait mal après « : ».
- Validation : visuel C choisi par l'utilisateur sur trois maquettes, 2026-12-27.

## D-901 — Companion : un contenu à voir est un lien dans le texte
- Date : 2026-12-27
- Portée : Companion (carte de la pile), `toSee`, `onSee`, `isLink`
- Décision : La carte dit « Voici la maquette. », et « maquette » est un lien (`Link`) qui ouvre ce contenu au centre. Plusieurs contenus : un lien par nom. Une ligne à lire a son titre en lien. L'icône « Ouvrir au centre de l'écran » reste seulement où elle agrandit la carte elle-même. Précise D-890.
- Raison : l'icône « agrandir » n'agrandissait pas la carte, elle ouvrait un autre contenu.
- Validation : demande de l'utilisateur, 2026-12-27.

## D-902 — PreviewOverlay : une page web se voit comme une page
- Date : 2026-12-28
- Portée : PreviewOverlay (`present`), `file.page`
- Décision : Un fichier HTML ne passe plus par `HtmlContent`, fait pour les courriels : sans `<html>` ni `<body>`, il perdait ses styles et ses `vw` valaient la fenêtre. La page s'affiche dans une iframe `srcdoc`, sous la politique d'`ArtifactPreview`, avec `sandbox="allow-same-origin"` et SANS `allow-scripts`. Aucun script ne tourne : la page n'atteint rien, et l'app peut la mesurer. Jamais les deux permissions ensemble. Une diapositive se voit entière en 16:9 ; une page longue se lit à l'échelle 1. WebKit n'appelle pas les écouteurs du parent dans une iframe sans scripts : un calque transparent prend la souris sur toutes les plateformes, et le clavier reste à la vue.
- Raison : des diapositives s'affichaient géantes, coupées et sans image.
- Validation : défaut signalé par l'utilisateur, 2026-12-28.

## D-903 — PreviewOverlay : un son ou une vidéo se pilote, un lien vers un fichier part à l’app
- Date : 2026-12-28
- Portée : PreviewOverlay (`present`), `file.media`
- Décision : `media` reçoit `position` (`{ at, token }`, aller à un instant), et dit `onProgress` (position et durée, 4 fois par seconde au plus), `onEnded` et `onError`. Une lecture que le navigateur refuse se dit par `onPlayingChange(false)`. `page` reçoit `onLocalLink` : un lien vers un chemin ou un `file:`, tel qu’écrit, jamais un autre schéma. Tout est facultatif. Aucun dessin ne change.
- Raison : une app pilote la lecture à la voix (« va à deux minutes ») et doit savoir où elle en est.
- Options écartées : un son coupé (`isMuted`), sans usage aujourd'hui ; une fin d'extrait dans le socle, l'app l'arrête avec `onProgress`.
- Validation : aucun changement visible, pas de page.

## D-904 — Companion : du gras, de l’italique et du code dans la phrase de la barre
- Date : 2026-12-28
- Portée : Companion (`saying`)
- Décision : `marks` facultatif (`{ from, to, kind: "strong" | "em" | "code" }`, positions dans `text`). `text` reste le texte sans signe et le nom accessible. Ni bloc, ni lien. Gras : la graisse de `by` ; code : la police à chasse fixe. Aucun autre changement de dessin.
- Raison : une réponse d’agent en Markdown montrait ses étoiles dans la barre.
- Options écartées : Markdown lu par le socle, l’app a déjà la lecture pour ses cartes et sa voix ; `text` en `ReactNode`, il perdrait l’arrivée mot à mot et le nom accessible.
- Validation : défaut signalé par l'utilisateur, 2026-12-28.
