# Principes du design system

## Contexte

### Apps visées
- **Desktop** : apps Tauri.
- **Web** : apps responsives sur trois formats (bureau, tablette, mobile).
- Ce sont de **vraies applications de travail** : on y saisit, on y consulte et on y pilote. Pas de landing pages ni de sites vitrines.

### Inspiration
- **Référence principale** : l'application desktop Claude. On reprend sa structure et son comportement :
  - un AppShell à trois colonnes (sidebar, contenu, panneau de détail) ;
  - une sidebar repliable, qui revient en overlay au survol ;
  - des sections repliables, avec des éléments imbriqués sur deux lignes ;
  - un en-tête minimaliste ;
  - des réglages dans un espace à part, avec recherche, groupes et lignes pleine largeur ;
  - un style neutre où la couleur ne porte que du sens.
- **On ne reprend pas** son identité : ni le nom, ni le logo, ni les icônes, ni les textes, ni les couleurs propres.
- Les observations détaillées et les captures sont dans `docs/inspirations/claude-desktop/`.

### Apps existantes
- Aucune app n'est à analyser pour l'instant. La première app pilote sera choisie à la fin de l'init.

### Contraintes
- **Marque** : style neutre, sans marque imposée. Une seule couleur d'accent, configurable par app.
  - une organisation peut imposer sa marque par un thème passé au `SocleProvider` (option `theme`, D-337) : tokens et variantes signature, jamais la mise en page ni la densité ; il peut aussi fixer les couleurs des graphiques, la graisse des titres, le bouton secondaire et un jeu d'icônes (D-338).
- **Langues** : apps en français, composants prêts pour d'autres langues :
  - aucun texte en dur : les libellés internes viennent d'un dictionnaire, en français par défaut, que l'app traduit avec l'option `messages` de `SocleProvider` (D-089) ;
  - les mises en page tolèrent des textes plus longs.
- **Plateformes** : macOS et Windows, pour le desktop Tauri comme pour le web. Les raccourcis, leur affichage, les contrôles de fenêtre et les conventions de chaque système sont pris en compte.
- **Accessibilité** : WCAG 2.2 niveau AA :
  - contrastes suffisants dans les deux modes, y compris pour le texte secondaire ;
  - tout est utilisable au clavier, avec un focus visible : un seul anneau de 2 px `--focus`, à 1 px du bord, jamais rogné par un conteneur qui défile (D-425) ;
  - zones cliquables d'au moins 24 px ;
  - libellés accessibles, y compris pour les boutons-icônes.

## Principes

### Les sept règles (validées par l'utilisateur le 2026-12-22)
1. **Un nom s'écrit une fois**, dans la barre du haut (D-810).
2. **Pas de sous-titre ni de description sous un titre** (D-810).
3. **Ce qui se compare se dessine** : une barre, une échelle, des carrés. Pas « libellé : valeur » (D-811, D-812, D-815).
4. **Les boutons utiles se voient.** Pas de « … » pour deux actions (D-806, D-807, D-811).
5. **La couleur dit qui ou où ça en est** : une page ou un agent, ou un état. L'état a une icône et un mot (D-805).
6. **Carré** : 4 à 8 px ; 10 px pour la saisie (D-800).
7. **Une barre d'onglets n'existe qu'à partir de deux onglets.**

### Ton
- **Sobre fidèle** (D-001) : neutres légèrement chauds, rayons moyens, respiration confortable.
- **La couleur porte du sens** : l'accent dit ce qui est choisi, ce qui se compare (barres, parts) et l'action attendue. Les états succès, alerte, erreur et info ont leurs propres couleurs.
- **Teinté, sur demande** (D-464 à D-469) : une app peut demander `color="tinted"`. L'accent teinte alors le menu et les sélections, l'action principale, les statuts, les personnes et la conversation ; chaque section peut avoir sa teinte (`--hue-*`). La couleur garde un sens et ne remplace jamais un libellé. Ni dégradé, ni ombre de plus.
- **Accent de l'objet ouvert, sur demande** (D-470) : une app peut changer son thème selon l'objet ouvert. Un seul accent est visible à la fois ; les fonds et les états ne changent pas.
- **Surfaces par rôle** : surface principale, surface secondaire (sidebar), sélection, survol, champ, trait. La hiérarchie s'inverse entre clair et sombre.
- **Pas de décoration** : pas de dégradés, des ombres réservées à ce qui flotte (overlay, menus, feuilles), des traits fins pour séparer.

### Graphiques (D-338)
- **Couleurs de série** : `--chart-1` à `--chart-8`, dans cet ordre, toujours. La série 1 prend `--chart-1`, la 2 `--chart-2`. On ne reprend jamais la liste au début : au-delà de 8 séries, on regroupe le reste (« Autres ») ou on change de graphique.
- **Échelle séquentielle** : `--chart-seq-1` à `--chart-seq-5`, du clair au foncé en mode clair (l'ordre suit l'intensité en sombre). Pour une valeur qui monte (carte de chaleur, densité).
- **Les couleurs d'état ne sont pas des couleurs de graphique** : `--success`, `--warning`, `--danger` et `--info` disent un état, pas une série.
- Un thème d'organisation peut redéfinir ces tokens, clair et sombre.

### Densité
- **Deux densités portées par les tokens** (D-004) : web confortable, desktop compact. Les composants sont les mêmes dans les deux cas.

### Clair et sombre
- **Les deux modes** sont pris en charge. Par défaut, l'app suit le système, avec un choix manuel dans les réglages (D-005).

### Formats
- **Bureau et tablette** : sidebar repliable, qui revient en overlay au survol.
- **Mobile** : barre d'onglets en bas avec « Plus », qui ouvre le menu complet dans une feuille (D-003).

### Clavier et souris
- **La souris suffit**, et tout se fait aussi au clavier.
- **Raccourcis « Mod »** : ⌘ sur macOS, Ctrl sur Windows, avec un affichage propre à chaque système. Aucun conflit avec le navigateur.
- **Palette de commandes** : Mod+K (D-006).

### Réduction des clics (D-007)
1. **Actions au survol**, avec un équivalent tactile.
2. **Application immédiate** des réglages.
3. **Bonnes valeurs par défaut** et mémorisation des choix.
4. **Confirmation seulement pour l'irréversible**, sinon annulation possible.
