# List
Statut : validé (2026-11-22) — Version : depuis 0.1.0 ; interrupteur par élément : 1.48.0 (D-491) ; une ligne par défaut : 2.19.0 (D-646) ; aide, élément discret et bouton visible : 3.5.0 (D-664) ; deux boutons visibles : 3.8.0 (D-667)
Validation : docs/validation/components/List-v1.html, docs/validation/components/Results-states-v1.html (états des résultats), docs/validation/components/List-interrupteur-v1.html (interrupteur par élément, D-491), docs/validation/components/Panneaux-formulaires-v1.html (1.52, choix de l'utilisateur, 2026-12-05), docs/validation/components/List-fonctionnalites-v1.html (D-664, choix délégués, 2026-12-17)

## Rôle
Liste d'éléments qui se lisent un par un : un titre, un sous-titre, une méta. Elle sert dans la zone `list` du gabarit `ListPage` (messages, demandes, tâches, contacts) et remplace le tableau sur mobile (spec de Table).
Ne pas l'utiliser pour :
- comparer plusieurs propriétés d'un élément à l'autre : prendre `Table` ;
- la navigation : prendre la `Sidebar` ;
- un choix dans un formulaire : prendre `Select` ou `RadioButtonGroup`.

## Anatomie
1. **Élément** (au moins un) :
   1. visuel à gauche (facultatif) : un seul type par liste, icône 16 px, avatar 32 px ou vignette 40 px ; 24 px sur une seule ligne ; place gardée si un élément n'en a pas (D-069) ;
   2. ligne du titre : titre en `--fg`, coupé ; puis, sur la même ligne (défaut, D-646), sous-titre en `--fs-sm`, `--fg-3`, coupé le premier ; à droite, statut (`Badge`, D-160, D-169) ou point de non-lu (D-044), puis méta courte en `--fs-sm`, `--fg-3` (date, montant) ;
   3. ligne 2 (seulement avec `lines="two"`) : sous-titre en `--fg-2`, coupé ; à droite, statut ou point de non-lu ; la méta reste sur la ligne 1 ;
   4. actions de ligne au survol, deux au plus, à la place de la méta (D-066) ; elles ne changent pas la hauteur de l'élément (D-379) ;
   5. aide (facultative, `help`) : bouton « ? » de 22 px en `--fg-3`, juste après le titre ; son info-bulle dit l'élément en une ou deux phrases (D-664) ;
   6. bouton toujours visible (facultatif, `itemAction`) : `IconButton` au bout de l'élément, avant l'interrupteur ; même colonne pour tous, place gardée pour un élément qui n'en a pas (D-664) ; deux au plus, côte à côte, la place gardée étant celle de l'élément qui en a le plus (D-667) ;
   7. interrupteur (facultatif, `itemToggle`) : `Toggle` sans libellé visible, au bout de l'élément, centré sur sa hauteur, toujours visible ; même colonne pour tous les éléments, place gardée pour un élément qui n'en a pas (D-491).
2. **En-tête de groupe** (facultatif) : `--fs-sm`, `--fg-3`, sans chevron ; collé en haut pendant le défilement (D-070).
3. **Pied** : compteur et « Afficher plus » (layout-rules, ListPage).

## Variantes
Aucune. Les éléments sont séparés par un trait horizontal `--line`, sans rayon, comme le tableau (D-064, D-068). Une courte liste posée dans une section de `Drawer` (étapes d'un plan) peut s'en passer : `dividers={false}` (D-400).

## Options
| Option | Type | Défaut | Description |
|---|---|---|---|
| `items` | `{ id, title, subtitle?, meta?, status?, unread? }[]` | — (obligatoire) | Éléments. |
| `lines` | `"one" \| "two"` | `"one"` | `one` : chaque élément tient sur une ligne, le sous-titre suit le titre et se coupe le premier, texte complet en info-bulle. `two` : sous-titre et statut sur une deuxième ligne, pour une liste qui se lit élément par élément (messages, demandes) (D-646). |
| `selectionMode` | `"none" \| "single" \| "multiple"` | `"single"` | Sélection ; en multiple, case au survol (D-065). |
| `searchTerms` / `onClearSearch` | `string[]` / `() => void` | aucun | Critères de la recherche en cours, pour l'état « aucun résultat » (D-086) et la mise en gras du texte trouvé (D-087). |
| `onAction` | `(id) => void` | — | Ouverture (double-clic ou Entrée), dans une vue fermable (D-021). |
| `itemActions` | `(item) => { icon, label, onPress }[]` (2 au plus) | aucune | Actions au survol (D-066). |
| `itemAction` | `(item) => { icon, label, onPress, isDisabled? } \| { … }[] \| undefined` | aucun | Bouton-icône toujours visible au bout de l'élément : l'action qui sert l'élément selon son état (« Régler la mémoire » sur ce qui est retenu, « Ajouter la mémoire » sur ce qui ne l'est pas). `label` : nom accessible et info-bulle. Le clic ne sélectionne pas l'élément et n'ouvre rien (D-664). Un tableau pose deux boutons au plus, côte à côte (« Relancer », « Désinstaller ») (D-667). |
| `items[].help` | `string` | aucune | Aide de l'élément : un bouton « ? » après le titre, son texte en info-bulle au survol et au focus ; nom accessible « À propos de <titre> » (D-664). |
| `items[].muted` | `boolean` | `false` | Élément discret : titre, sous-titre et visuel en `--fg-3` ; un élément offert mais pas retenu, qui reste actif (D-664). |
| `itemToggle` | `(item) => { label, isSelected, onChange, isDisabled? } \| undefined` | aucun | Interrupteur au bout de l'élément : activer ou suspendre l'élément sur place (une règle, un abonnement), effet immédiat (Toggle, D-137). `label` est son nom accessible (« Activer Relevé du matin »). Le clic sur l'interrupteur ne sélectionne pas l'élément et n'ouvre rien (D-491). |
| `leading` | `"icon" \| "avatar" \| "thumbnail"` | aucun | Type de visuel à gauche, le même pour toute la liste (D-069). Chaque élément fournit son icône, ses initiales ou son image. |
| `dividers` | `boolean` | `true` | Trait entre les éléments. `false` pour une courte liste dans une section de `Drawer`, où les lignes se lisent sans trait ; le texte s'aligne alors sur le bord du contenu de la section ; le fond du survol et de la sélection déborde de 8 px de chaque côté, aux coins arrondis, pour que le texte ne touche pas son bord (D-400, D-542). |
| `groups` | `{ id, title, items }[]` | aucun | Groupes avec en-tête collé ; ils ne se replient pas (D-070). |
| `onMove` | `(ids, { id, position }) => void` | aucun | Réordonner : poignée au début de l'élément ; souris, doigt, clavier (D-517). |
| `dragType` | `string` | aucun | Glisser vers une autre zone : la même poignée emmène l'élément, ou toute la sélection s'il est sélectionné, vers un composant qui accepte ce type (`TreeView` `dropType`), qui reçoit les `id` (D-589). |

## Exclus
- Pas plus de deux lignes de texte par élément, et une seule par défaut (D-646) : un contenu plus long va dans le panneau de détail.
- Pas d'image en grand format dans un élément : prendre une grille de cartes (à spécifier).
- Pas d'autre contrôle au bout de l'élément que l'interrupteur (`itemToggle`) et un bouton-icône (`itemAction`, D-664) : une case, un champ ou un bouton à texte n'y vont pas ; les autres actions passent par `itemActions` (D-491).
- Pas d'aide longue : deux phrases au plus dans l'info-bulle ; un contenu riche va dans le panneau de détail (D-664).
- Pas de `className` ni de `style`.

## Volume
Au-delà de 100 éléments, sans groupes, seuls les éléments visibles sont rendus (D-475). L'apparence, le clavier et la sélection ne changent pas. Story `Volume`.

## États
Mêmes états que les lignes du tableau : survol `--hover`, sélection `--selected` fixe au survol (D-039), focus, chargement (squelettes au premier chargement, barre fine ensuite, D-084), vide (gabarit), aucun résultat avec rappel des critères et « Effacer la recherche » (D-086), erreur (message au premier chargement, bandeau au-dessus des anciens résultats ensuite, D-085).

## Comportement
| Règle | Niveau de réglage | Test (story) |
|---|---|---|
| Clic : sélectionne et affiche le détail ; double-clic ou Entrée : ouvre une vue fermable (layout-rules, D-021) | verrouillé | `Selection` |
| Actions au survol, deux au plus ; clic droit ou Maj+F10 : menu « … » (D-066) | verrouillé | `Actions` |
| Sélection multiple : case au survol, toutes visibles dès qu'une est cochée (D-065) | verrouillé | `SelectionMultiple` |
| « Afficher plus » charge la suite ; la position de lecture ne bouge pas | verrouillé | `AfficherPlus` |
| Groupes : l'en-tête du groupe en cours reste collé en haut (D-070) | verrouillé | `Groupes` |
| Pas d'animation (D-026) | verrouillé | `Selection` |
| Une ligne par élément : sous-titre après le titre, coupé le premier ; statut et méta à droite ; hauteur `--row-h` (D-646) | réglable par l'app (`lines`) | `UneLigne`, `DeuxLignes` |
| Bouton visible (`itemAction`) : toujours visible au bout de l'élément ; clic, Entrée ou Espace dessus : l'action, sans sélectionner ni ouvrir l'élément ; même colonne pour tous. Aide (`help`) : « ? » après le titre, info-bulle au survol et au focus. Élément discret (`muted`) : texte en `--fg-3` (D-664) | réglable par app (`itemAction`, `help`, `muted`) | `Fonctionnalites` |
| Interrupteur (`itemToggle`) : toujours visible, au bout de l'élément ; clic ou Espace dessus : bascule, sans sélectionner ni ouvrir l'élément ; flèche droite depuis l'élément l'atteint ; même colonne pour tous (D-491) | réglable par app (`itemToggle`) | `Interrupteur` |
| Réordonner : poignée au survol et au focus ; Entrée saisit, flèches, Entrée dépose, Échap annule ; l'app range ses éléments (D-517) | réglable par l'app (`onMove`) | `Reordonner` |

## Contenu
- Titre et sous-titre coupés avec une ellipse ; texte complet en info-bulle.
- Texte qui correspond à la recherche : en `--fw-semibold`, sans casse ni accents ; un titre non lu ne passe pas en gras, le point accent suffit (D-044, D-087).
- Une liste a une seule hauteur d'élément : avec `lines="two"`, si un élément a un sous-titre, tous gardent la place de la ligne 2.
- Méta : date courte (« 21 nov. », « 14:32 » pour aujourd'hui), montant aligné à droite en chiffres de largeur égale.

## Densité
Élément sur une ligne (défaut) : `--row-h` ; sur deux lignes (`lines="two"`) : `--row2-h` (52 px en web, 44 px en desktop) (D-646).

## Clavier
Flèches haut et bas : élément suivant ou précédent. Espace : coche (sélection multiple). Entrée : ouvre. Origine et Fin. Lettre : premier élément dont le titre commence par elle (React Aria `GridList`). Flèches gauche et droite : passent de l'élément à ses actions et à son interrupteur ; Espace sur l'interrupteur le bascule (D-491).

## Accessibilité
- Rôle `grid` (React Aria `GridList`), avec `aria-multiselectable` en sélection multiple.
- Chaque élément est nommé par son titre ; le non-lu est annoncé « non lu ».
- Chaque groupe est nommé par son en-tête, qui n'est pas focusable (D-070).
- L'interrupteur a le rôle `switch`, nommé par `label` (D-491).

## Taille d'écran
Identique ; sur mobile, les éléments passent à 44 px au moins par ligne de texte, et les actions passent par l'appui long.

## Erreurs
Voir États.

## Placement
Zone `list` de `ListPage`. Dans une section de page, une liste courte peut être encadrée (rayon 12 px, D-040).

## Composition
Contient `Checkbox` (à spécifier), `Toggle` (D-491), `IconButton`, `DropdownMenu`, `Tooltip`, `Badge` (D-160), `Skeleton` (D-165) et `EmptyState` (D-166) pour ses états (D-169).

## Couleur teintée
Avec `SocleProvider color="tinted"` : ligne choisie en accent à 9 % (D-468). Sans elle, rendu inchangé.

## Décisions
D-021, D-026, D-039, D-040, D-044, D-064, D-065, D-066, D-068, D-069, D-070, D-084, D-085, D-086, D-087, D-400, D-434, D-491, D-517

## Questions ouvertes
Aucune.
