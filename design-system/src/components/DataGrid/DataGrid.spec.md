# DataGrid
Statut : validé (2026-12-05) — Version : depuis 1.51.0
Validation : docs/validation/components/DataGrid-v1.html (choix de l'utilisateur, 2026-12-05)

## Rôle
Saisir et corriger des données en masse, comme dans un tableur : case active, plage, saisie dans la case, copier-coller avec un tableur, cases à cocher, annulation.
Ne pas l'utiliser pour :
- lister, trier, ouvrir des objets : `Table` (D-502), qui reçoit aussi les lignes enfants en lecture ;
- modifier un seul champ d'un objet : `InlineEdit` ou un formulaire (`FormPage`).

## Anatomie
1. En-tête des colonnes (obligatoire), collé en haut au défilement.
2. Cases, avec un trait vertical et horizontal entre elles (obligatoire).
3. Case active (obligatoire) : contour de 2 px à l'accent quand la grille a le focus, `--fg-3` sinon.
4. Plage (si plus d'une case) : fond à 10 % de l'accent, contour de 2 px ; la case active, sans fond, garde un contour de 1 px (D-508).
5. Champ de saisie dans la case (pendant la saisie) ; menu à coche sous la case pour une colonne `select`.
6. Chevron et retrait de 16 px par niveau dans la première colonne (lignes enfants, D-506) ; indicateur d'attente pendant le chargement des enfants.
7. Ligne de groupe (si `groupBy`) : chevron, nom en gras, « · n lignes ».
8. Message sous la grille (si besoin) : valeur refusée (`role="alert"`), cases ignorées ou enregistrement refusé (`role="status"`).
9. Menu de la plage (clic droit, Maj+F10, touche Menu) : Copier, Couper, Coller, Effacer, puis les entrées de l'app.

## Variantes
Densité `default` ou `compact` (lignes de 25 px).

## Options
| Option | Type | Défaut | Description |
|---|---|---|---|
| `label` | `string` | — (obligatoire) | Nom accessible de la grille. |
| `columns` | `DataGridColumn[]` | — (obligatoire) | `id`, `label`, `type` (`text`, `number`, `select`, `checkbox`), `options`, `align`, `width`, `readOnly`, `required`. |
| `rows` | `T[]` | — (obligatoire) | Lignes ; `children` ou `hasChildren` en font des lignes parentes. |
| `getValue` | `(row, columnId) => DataGridValue` | `row[columnId]` | Valeur d'une case. |
| `onChange` | `(changes) => void \| Promise<void>` | — (obligatoire) | Un lot par geste ; promesse rejetée : retour aux valeurs d'avant (D-507). |
| `isCellReadOnly` | `(row, columnId) => boolean` | aucune | Case en lecture seule, en plus des colonnes `readOnly`. |
| `validate` | `(value, row, columnId) => string \| undefined` | aucune | Refus d'une valeur, avec son message. |
| `renderCell` | `(row, columnId, value) => ReactNode` | valeur mise en forme | Affichage hors saisie (pastille, lien). |
| `rangeMenu` | `(range) => ReactNode` | aucun | Entrées de l'app dans le menu de la plage. |
| `expandedIds`, `defaultExpandedIds`, `onExpandedChange` | | aucune ligne dépliée | Lignes dépliées. |
| `loadChildren` | `(row) => Promise<T[]>` | aucun | Enfants chargés au premier dépliage. |
| `density` | `"default" \| "compact"` | `default` | Hauteur des lignes. |
| `groupBy` | `(row) => string` | aucun | Groupes repliables des lignes du premier niveau, mémorisés. |
| `cellTone` | `(row, columnId) => "warning" \| "danger" \| undefined` | aucun | Case en écart, comme `Table` (D-440). |
| `storageId` | `string` | `label` | Mémorisation des groupes repliés. |

## Exclus
- Pas de formule ni de calcul : l'app calcule et renvoie ses lignes.
- Pas de tri ni de filtre dans l'en-tête : l'app trie ses `rows` (une grille en saisie ne se réordonne pas sous le curseur).
- Pas de redimensionnement ni de masquage des colonnes, pas de colonnes figées.
- Pas de virtualisation : au-delà de quelques centaines de lignes, découper (groupes, pages).
- Pas de recopie par poignée (glisser le coin de la plage) : coller une seule valeur remplit la plage.
- Pas de `className` ni de `style`.

## États
Normal ; plage ; saisie ; valeur refusée ; enregistrement en attente (valeur affichée tant que la promesse court) ; ligne en chargement d'enfants ; lecture seule (texte `--fg-2`, case à cocher atténuée).

## Comportement
| Règle | Niveau de réglage | Test (story) |
|---|---|---|
| Composant distinct de `Table` (D-502) | verrouillé | `ParDefaut` |
| Taper remplace la valeur ; F2, Entrée ou double-clic gardent la valeur, curseur à la fin ; Entrée enregistre et descend (Maj : monte), Tab enregistre et passe à droite (Maj : à gauche), Échap annule ; sortir de la case enregistre (D-503) | verrouillé | `Saisie` |
| Colonne `select` : Entrée, F2, double-clic ou une lettre ouvrent le menu sous la case ; le choix enregistre (D-503) | verrouillé | `Choix` |
| Nombre : virgule ou point décimal, espaces ignorés ; sinon « Saisissez un nombre. » | verrouillé | `ValeurRefusee` |
| `validate` ou `required` refusent : message sous la grille, la case reste en saisie | réglable par l'app (`validate`, `required`) | `ValeurRefusee` |
| Copier : la plage en TSV, cases à cocher en VRAI et FAUX, choix par leur libellé, nombres sans séparateur de milliers (D-504) | verrouillé | `Copie` |
| Coller : un bloc part du coin de la plage ; un seul texte remplit toute la plage ; cases en lecture seule, hors de la grille ou refusées sautées et comptées sous la grille ; la plage devient la zone collée (D-504) | verrouillé | `PlageEtCollage` |
| Couper : copie, puis efface la plage, en un lot | verrouillé | `MenuDeLaPlage` |
| Suppr ou Retour arrière effacent la plage ; une case obligatoire garde sa valeur et compte comme ignorée | verrouillé | `Effacer` |
| Case à cocher : clic sur la case ou Entrée basculent la case ; Espace bascule toutes les cases à cocher de la plage vers la même valeur, en un lot (D-505) | verrouillé | `CasesACocher` |
| Ctrl+Z annule le dernier lot, Ctrl+Y ou Ctrl+Maj+Z le refait ; l'historique vit tant que la grille est affichée (D-507) | verrouillé | `CasesACocher` |
| Promesse rejetée : la valeur d'avant revient, le lot sort de l'historique, « La modification n'a pas été enregistrée. » (D-507) | réglable par l'app (`onChange`) | `EnregistrementRefuse` |
| Lignes enfants : chevron et retrait dans la première colonne, Espace sur la première colonne déplie ou replie, enfants chargés au premier dépliage (D-506) | réglable par l'app (`children`, `loadChildren`) | `LignesEnfants` |
| Menu de la plage : clic droit (hors de la plage, il la remplace), Maj+F10, touche Menu ; entrées de l'app après un séparateur | réglable par l'app (`rangeMenu`) | `MenuDeLaPlage` |
| Groupes : clic, Entrée ou Espace sur la ligne de groupe replient ; état mémorisé | réglable par l'app (`groupBy`) | `GroupesCompacts` |
| Plage dessinée : fond à 10 %, contour de 2 px, case active entourée (D-508) | verrouillé | `PlageEtCollage` |

## Contenu
Texte coupé par des points de suspension ; nombres alignés à droite en chiffres de largeur égale, mis en forme selon `messages.locale`. Case vide : rien (pas de tiret, la case doit pouvoir se remplir). Libellés internes : dictionnaire `messages` (`gridCopy`, `gridCut`, `gridPaste`, `gridClear`, `gridSkipped`, `gridNotSaved`, `gridNumberExpected`, `gridPasteKeyboard`, `gridLoadingChildren`, `gridTrue`, `gridFalse`, `groupCount`, `requiredField`).

## Densité
`default` : `--row-h` ; `compact` : 25 px. En-tête de la même hauteur que les lignes.

## Clavier
- La grille est un seul arrêt de tabulation : Tab en dehors de la saisie quitte la grille.
- Flèches : case voisine ; Maj+flèches : étendent la plage ; Ctrl+flèches : bord de la grille.
- Début et Fin : début et fin de la ligne ; Ctrl+Début et Ctrl+Fin : première et dernière case. Page précédente et suivante : 10 lignes.
- Ctrl+A : toute la grille. Échap : la plage revient à la case active.
- Entrée, F2 : saisie ; une lettre : saisie qui remplace. Suppr, Retour arrière : effacer.
- Ctrl+C, Ctrl+X, Ctrl+V ; Ctrl+Z, Ctrl+Y.
- Espace : case à cocher, ou dépliage sur la première colonne d'une ligne parente.
- Maj+F10, touche Menu : menu de la plage.

## Accessibilité
`role="grid"` (ou `treegrid` avec des lignes enfants), `aria-multiselectable`, `aria-rowcount` et `aria-colcount`. Lignes : `aria-rowindex`, `aria-level` et `aria-expanded` dans un arbre, `aria-busy` pendant le chargement. Cases : `role="gridcell"`, `aria-selected` dans la plage, `aria-readonly`, `aria-required`. Focus mobile (une seule case à `tabindex=0`). Case à cocher : `role="checkbox"` et `aria-checked`. Champ de saisie : nom de la colonne, `aria-invalid` et message lié. Cases ignorées et enregistrement refusé : `role="status"`.

## Taille d'écran
La grille défile dans les deux sens ; la première colonne prend la place restante. Sur écran tactile, double-tap pour saisir.

## Erreurs
Valeur refusée : message sous la grille, la case reste en saisie. Enregistrement refusé : retour aux valeurs d'avant et message. Chargement des enfants en échec : la ligne se replie, message sous la grille. Lecture du presse-papiers refusée (menu « Coller ») : « Pour coller ici, utilisez Ctrl+V. »

## Placement
Seule dans sa zone (page ou onglet), remplit la hauteur disponible. Les actions sur la sélection vont dans la barre d'outils au-dessus (`ActionBar` en `toolbar`) et dans `rangeMenu`.
