# Table
Statut : validé (2026-11-22, options denses le 2026-11-23) — Version : depuis 0.1.0 ; options denses à la prochaine mineure ; `cellAction` depuis 3.2.0 ; colonnes `priority` et `pinned` depuis 3.3.0 ; `cellIconActions` depuis 3.8.0 (D-667) ; relais de `grow` depuis 3.9.0 (D-670)
Validation : docs/validation/components/Table-v1.html, docs/validation/components/Table-v3.html (menu de case, 2026-11-28), docs/validation/components/Table-v4.html (case teintée, 2026-11-28), docs/validation/components/Results-states-v1.html (états des résultats), docs/validation/components/Table-v2.html (tableau dense ; par délégation de l'utilisateur, 2026-11-23), docs/validation/components/DataGrid-v1.html (lignes enfants, 2026-12-05)

## Rôle
Tableau de données : des éléments en lignes, leurs propriétés en colonnes, avec tri et sélection. Il sert dans la zone `list` du gabarit `ListPage` quand on compare plusieurs propriétés d'un élément à l'autre.
Ne pas l'utiliser pour :
- une liste où chaque élément se lit seul (titre, sous-titre, méta) : prendre `List` ;
- la navigation : prendre la `Sidebar` ;
- les propriétés d'un seul élément : prendre `Drawer`.

## Anatomie
1. **En-tête** (obligatoire) : un libellé par colonne, en `--fs-sm`, `--fg-2` ; collé en haut quand le tableau défile. Le bord droit de chaque en-tête se glisse pour régler la largeur, de 80 à 480 px (D-067).
2. **Ligne** (au moins une) : une cellule par colonne.
3. **Colonne principale** (obligatoire, la première après la sélection) : le nom de l'élément, en `--fg`, avec une icône facultative.
4. **Case de sélection** (si la sélection multiple est activée) : visible au survol et au focus, puis sur toutes les lignes dès qu'une est cochée ; la case « Tout sélectionner » de l'en-tête est toujours visible, avec un état mixte ; toujours visible sur tactile (D-065).
5. **Actions de ligne** (facultatives, deux au plus) : à droite, dans une colonne réservée ; toujours visibles (D-806) ; « … » ouvre un `DropdownMenu`, comme le clic droit (D-066).
6. **Ligne de groupe** (si `groupBy`) : sur toute la largeur, fond `--field`, chevron de 14 px en `--fg-3`, nom en `--fg-2`, petit texte de graisse moyenne ; le nombre de lignes n'est que dans le nom accessible. Un clic n'importe où sur la ligne la replie ou la déplie (D-272, D-535, D-546).
7. **Précision** (si `rowDescription`) : dans la colonne principale, en `--fs-sm` et `--fg-3`, sur la même ligne, après le nom, coupée la première (défaut, D-500, D-646) ; ou sous le nom avec `rowDescriptionPlacement="below"` (D-273).
8. **Case à menu** (si `cellMenu`) : la case entière est un bouton qui ouvre le menu de l'objet qu'elle montre (D-439).
9. **Case à interrupteur** (si `cellSwitch`) : un `Toggle` sans libellé visible, pour un oui / non qui s'applique tout de suite (D-631).
9. **Case à action** (si `cellAction`) : un `Button` secondaire `sm` à libellé, toujours visible, pour l'action principale de la ligne selon son état : Installer, Mettre à jour, Ouvrir (D-657).
9. **Case à boutons-icônes** (si `cellIconActions`) : un ou deux `IconButton` côte à côte, sans libellé visible, toujours visibles, pour les actions de la ligne selon son état : Installer ; Relancer et Désinstaller (D-667).
9. **Lignes enfants** (si une ligne porte `children` ou `hasChildren`) : chevron dans la colonne principale, retrait de 16 px par niveau ; attente pendant le chargement des enfants (D-506).
10. **Barre de sélection** (automatique) : quand au moins une ligne est cochée, la barre d'outils du gabarit affiche « n sélectionnés » et les actions groupées.

## Variantes
Aucune. Le tableau occupe toute la largeur, sans cadre (D-062). Lignes compactes (D-063), séparées par un trait horizontal `--line` ; pas de trait vertical ni de zébrage (D-064). Le tableau dense n'est pas un second composant : ce sont les options `density`, `groupBy` et `rowDescription` (D-270).

Variante signature d'un thème d'organisation (`theme.signature.tableHeader`, D-337) ; valeur par défaut : inchangée. `plain` (défaut) : en-tête sans fond propre. `tinted` : en-tête teinté en `--table-head-bg`.

## Options
| Option | Type | Défaut | Description |
|---|---|---|---|
| `columns` | `{ id, label, align?, width?, grow?, sortable?, required?, priority?, pinned? }[]` | — (obligatoire) | Colonnes. `priority` : ordre de masquage quand la place manque, la plus grande d'abord ; sans elle, jamais masquée ainsi (D-660). `pinned: "end"` : collée au bord droit pendant le défilement horizontal, jamais masquée par manque de place ; pour la colonne d'une `cellAction` (D-660). `align: "end"` pour les nombres. Une `width` sous 80 px est aussi la largeur minimale, 32 px au moins (D-274). `required` : jamais masquée par `hiddenColumns` (D-346). `grow` : la colonne partage la place restante avec les autres colonnes `grow`, sa `width` devient sa largeur minimale ; la première colonne prend alors sa `width` (240 px par défaut) (D-477). Si toutes les colonnes `grow` sont masquées (manque de place, `hiddenColumns`), la dernière colonne affichée, hors `pinned`, prend leur rôle : la première garde sa largeur et sa poignée, le tableau reste plein (D-670). |
| `rows` | `{ id, … }[]` | — (obligatoire) | Lignes. |
| `width` | `"fill" \| "content"` | `"fill"` | `content` : chaque colonne garde sa `width`, la première comprise (240 px par défaut), réglable comme les autres ; le tableau prend la largeur de ses colonnes et la place libre reste à droite. Pour des colonnes étroites et répétées (un environnement, un mois par colonne). `grow` est alors ignoré. Avec `fill` et des colonnes `grow`, la première colonne garde sa `width` et se règle aussi (D-530), même quand ces colonnes sont masquées (D-670). Avec `fill` sans aucune colonne `grow`, la première prend la place restante et ne se règle pas : déclarer une colonne `grow` pour la régler. |
| `selectionMode` | `"none" \| "single" \| "multiple"` | `"single"` | Sélection. |
| `sortDescriptor` / `onSortChange` | — | aucun | Tri courant. Avec `allowsUnsort`, `onSortChange` reçoit `null` pour l'ordre d'origine. |
| `allowsUnsort` | `boolean` | `false` | Tri à trois états : croissant, décroissant, puis ordre d'origine (D-347). |
| `hiddenColumns` | `Iterable<string>` | aucune | Colonnes masquées, par `id`. La première colonne et les colonnes `required` restent affichées (D-346). |
| `searchTerms` / `onClearSearch` | `string[]` / `() => void` | aucun | Critères de la recherche en cours, pour l'état « aucun résultat » (D-086) et la mise en gras du texte trouvé (D-087). |
| `onAction` | `(id) => void` | — | Ouverture d'une ligne (double-clic ou Entrée). |
| `rowActions` | `(row) => { icon, label, onPress }[]` (2 au plus) | aucune | Actions de ligne, toujours visibles ; « … » et le clic droit ouvrent le même menu (D-066, D-806). |
| `headers` | `"visible" \| "hidden"` | `"visible"` | `hidden` : liste simple, où chaque valeur se comprend seule. Les en-têtes restent lus et reviennent quand le clavier y monte (D-806). |
| `rowNotice` | `(row) => { icon?, text, actions? } \| undefined` | aucune | Proposition posée sous la ligne : fond `--soft`, une phrase, une ou deux actions à texte (D-808). |
| `cellMenu` | `(row, columnId) => { label, title?, items } \| undefined` | aucun | Matrice d'objets : la case entière ouvre ce `DropdownMenu` sous elle ; `undefined` laisse la case simple. Pas sur la colonne principale (D-439). |
| `cellSwitch` | `(row, columnId) => { label, isSelected, onChange, isDisabled? } \| undefined` | aucun | Interrupteur dans la case : `label` est son nom accessible (« Activer pptx-maison »). `onChange(isSelected)` peut rendre une promesse : la case montre la nouvelle valeur tout de suite, reste « en cours » (`aria-busy`) jusqu'à la réponse, et revient à sa valeur si la promesse échoue. Pas sur la colonne principale (D-631). |
| `cellAction` | `(row, columnId) => { label, onPress, disabledReason?, accessibleLabel? } \| undefined` | aucun | Bouton secondaire `sm` à libellé, toujours visible, dans la case. `onPress` peut rendre une promesse : le bouton attend jusqu'à la réponse. `disabledReason` : inactif, focusable, raison en info-bulle. `accessibleLabel` : nom accessible, sinon « <label> <titre de la ligne> ». Pas sur la colonne principale ; une action par case (D-657). |
| `cellIconActions` | `(row, columnId) => { icon, label, onPress, disabledReason? }[] \| undefined` | aucun | Un ou deux boutons-icônes toujours visibles dans la case, côte à côte. `label` : nom accessible et info-bulle (« Installer Jenkins »). `onPress` peut rendre une promesse : le bouton attend jusqu'à la réponse. `disabledReason` : inactif, focusable, raison en info-bulle. Au-delà de deux, les suivants sont ignorés. Pas sur la colonne principale (D-667). |
| `cellTone` | `(row, columnId) => "warning" \| "danger" \| undefined` | aucun | Case en écart : fond à 10 % et trait de son ton ; la pastille et le mot de l'état restent. Jamais pour une case saine (D-440). |
| `density` | `"default" \| "compact"` | `"default"` | `compact` : lignes de 25 px, en-tête de 28 px, marge de case de 8 px (D-271). |
| `groupBy` | `(row) => string` | aucun | Range les lignes sous des lignes de groupe repliables, dans l'ordre de première apparition (D-272). |
| `defaultCollapsedGroups` | `string[]` | `[]` | Groupes repliés au premier affichage ; ensuite l'état est mémorisé (D-272). |
| `collapsedGroups` / `onCollapsedGroupsChange` | `string[]` / `(groups) => void` | aucun | Groupes repliés contrôlés par l'app, pour « Tout replier / Tout déplier » dans le bandeau de la page (`AppShell` `contentBarActions`, D-553). Sans eux, le tableau mémorise l'état (D-554). |
| `rowDescription` | `(row) => string \| undefined` | aucune | Précision du nom : sur la même ligne par défaut ; sous le nom, lignes doubles, avec `rowDescriptionPlacement="below"` (D-273, D-646). |
| `expandedIds`, `defaultExpandedIds`, `onExpandedChange` | `Iterable<string>`, `(ids: Set<string>) => void` | aucune ligne dépliée | Lignes enfants dépliées (D-506). |
| `loadChildren` | `(row) => Promise<T[]>` | aucun | Enfants d'une ligne `hasChildren`, chargés au premier dépliage ; en échec, la ligne se replie (D-506). |
| `rowDescriptionPlacement` | `"below" \| "inline"` | `"inline"` | `inline` : la précision suit le nom sur la même ligne, en `--fg-3`, et se coupe la première, texte complet en info-bulle ; les lignes restent simples (D-500). `below` : sous le nom, toutes les lignes deviennent doubles (D-273). Défaut `inline` depuis 2.19.0 (D-646). |

## Exclus
- Pas de cellule modifiable sur place : on modifie dans le panneau de détail, dans `FormPage`, ou dans une `DataGrid` (D-502).
- Pas de colonne figée à gauche dans cette version.
- Pas de couleur de fond par ligne ; par case, seulement le ton d'un écart (`cellTone`, D-440). Sinon la couleur sert aux pastilles de statut : `BadgeDot` ou `Badge` dans `renderCell` (D-276).
- Pas de menu de case sur la colonne principale : la ligne a son menu « … » (D-066, D-439).
- Pas de bouton posé à la main par `renderCell` : une action de case passe par `cellAction` ; une seule par case, ni icône seule ni bouton primaire (D-657) ; des boutons-icônes passent par `cellIconActions`, deux au plus (D-667).
- Pas de ligne de groupe en bande teintée ; pas de tri des groupes par le tableau (l'app trie `rows`).
- Pas de `className` ni de `style`.

## Volume
Au-delà de 50 lignes affichées (lignes de groupe comprises), seules les lignes visibles sont rendues (D-474, seuil abaissé par D-565). L'apparence, le clavier et la sélection ne changent pas. Story `Volume`.

## États
| État | Rendu |
|---|---|
| Ligne par défaut | Sans fond. |
| Ligne survolée | Fond `--soft`. |
| Ligne sélectionnée | Fond `--row-selected` et trait `--accent` de 2 px au début de la ligne (D-801), fixe au survol (D-039). Texte tertiaire en `--fg-2` (AA). |
| Focus clavier | Anneau commun (`--focus`, 2 px) tracé dans la ligne, ou dans la cellule atteinte aux flèches ; jamais l'anneau du navigateur. La zone qui défile s'arrête à `--focus-room` du contrôle (D-425). |
| Case à menu | Sans fond propre au survol : la ligne se teinte. Menu ouvert : fond `--selected` sur la case. Focus : anneau commun dans la case (D-439, D-425). |
| Case en écart | Fond `--warning` ou `--danger` à 10 %, trait à 60 % ou 55 %, coins de 6 px ; menu ouvert : trait plein (D-440). |
| Ligne de groupe | Sans fond ; survol `--hover` ; jamais sélectionnée. Repliée : chevron tourné vers la droite, lignes masquées, titre gardé (D-272). |
| Chargement | Premier chargement : 6 lignes squelettes. Nouvelle recherche : anciens résultats gardés, barre de 2 px `--accent` en haut de la zone, `aria-busy` (D-084). |
| Vide | Géré par le gabarit (`empty` de ListPage) : icône, titre, phrase, action principale. |
| Aucun résultat (recherche) | « Aucun résultat pour « … » », « Vérifiez l'orthographe ou retirez un critère. », bouton « Effacer la recherche » (D-086). |
| Erreur | Premier chargement : message centré « Impossible de charger les résultats » et « Réessayer ». Nouvelle recherche : anciens résultats gardés, bandeau « Résultats non mis à jour » avec « Réessayer » au-dessus (D-085) ; avec `updatedAt`, l'âge des données suit (« Dernière mise à jour il y a 12 minutes. », D-434). |

## Comportement
| Règle | Niveau de réglage | Test (story) |
|---|---|---|
| Un clic sélectionne la ligne et affiche son détail ; un double-clic ou Entrée l'ouvre dans une vue fermable (layout-rules, D-021) | verrouillé | `Selection` |
| Tri : un clic sur un en-tête triable trie ; un second clic inverse ; une flèche indique le sens | verrouillé | `Tri` |
| Tri à trois états : un troisième clic rend l'ordre d'origine (`onSortChange(null)`), sans flèche ni `aria-sort` ; l'état, ordre d'origine compris, est mémorisé (D-347, D-007) | réglable par l'app (`allowsUnsort`) | `TriTroisEtats` |
| Colonnes masquées : `hiddenColumns` retire les colonnes, sauf la première et les `required` (D-346) | réglable par l'app (`hiddenColumns`) | `ColonnesMasquees` |
| En-tête collé en haut quand le tableau défile | verrouillé | `Defilement` |
| Le tri et la largeur des colonnes sont mémorisés par tableau (D-007) | verrouillé | `Memorisation` |
| Colonnes redimensionnables de 80 à 480 px ; double-clic : largeur par défaut ; flèches au clavier par 16 px ; la colonne principale prend la place restante (D-067) | verrouillé | `Redimension` |
| Cases de sélection : au survol ; toutes visibles dès qu'une ligne est cochée ; en-tête toujours visible (D-065) | verrouillé | `SelectionMultiple` |
| Actions de ligne : toujours visibles ; leur dessin seul au repos, les boutons et leurs menus au survol, au focus et sur la ligne sélectionnée (D-806) ; clic droit ou Maj+F10 ouvrent le menu « … » (D-066), avec ou sans sélection (D-462) | verrouillé | `ActionsDeLigne`, `ActionsSansSelection` |
| Case à menu : un clic, Entrée ou Espace ouvrent son menu sous la case ; Échap le ferme et rend le focus à la case ; les flèches naviguent ; le clic droit ouvre le menu de la ligne (D-439) | réglable par l'app (`cellMenu`) | `MenuDeCase` |
| Case à interrupteur : un clic ou Espace bascule la valeur sans sélectionner ni ouvrir la ligne ; la valeur change tout de suite ; pendant l'écriture, un autre clic est ignoré ; un échec ramène l'ancienne valeur, et l'app dit pourquoi (D-631) | réglable par l'app (`cellSwitch`) | `InterrupteurDeCase` |
| Case à action : bouton toujours visible ; un clic, Entrée ou Espace le lancent sans sélectionner ni ouvrir la ligne ; pendant une promesse, roue et clics ignorés ; `disabledReason` : focusable, un clic ne fait rien (D-657) | réglable par l'app (`cellAction`) | `ActionDeCase` |
| Sans en-têtes (`headers="hidden"`) : zéro pixel, toujours lus ; ↑ depuis la première ligne les fait revenir avec leur tri ; proposition sous une ligne, à la hauteur d'une ligne, virtualisée comme les autres, jamais choisie (D-806, D-808) | réglable par l'app (`headers`, `rowNotice`) | `SansEnTetes` |
| Case à boutons-icônes : toujours visibles ; un clic, Entrée ou Espace les lancent sans sélectionner ni ouvrir la ligne ; info-bulle au survol et au focus ; pendant une promesse, roue et clics ignorés (D-667) | réglable par l'app (`cellIconActions`) | `ColonneIcones` (ListPage) |
| Manque de place : les colonnes à la plus grande `priority` se masquent d'abord, jusqu'à ce que les autres tiennent ; la première et les `pinned` jamais ; une colonne `pinned: "end"` reste collée à droite pendant le défilement horizontal, avec un trait à sa gauche seulement quand le tableau défile (D-660) | réglable par l'app (`priority`, `pinned`) | `ColonnesSelonLaPlace` |
| Colonnes `grow` toutes masquées : la dernière colonne affichée, hors `pinned`, grandit à leur place ; la première garde sa `width` et sa poignée (D-670) | verrouillé | `ColonneQuiGranditMasquee` |
| Aucune animation au tri ni à la sélection (D-026) | verrouillé | `Tri` |
| Densité compacte : lignes de 25 px, en-tête de 28 px ; sans l'option, rien ne change (D-271) | réglable par l'app (`density`) | `Compacte`, `DensiteParDefaut` |
| Lignes de groupe : clic, Entrée ou Espace replient ; état mémorisé ; jamais sélectionnées ni ouvertes (D-272) | verrouillé | `Groupes` |
| Précision sur la même ligne, coupée la première ; une ligne par élément (D-500, D-646) | réglable par l'app (`rowDescriptionPlacement`) | `PrecisionEnLigne` |
| Lignes doubles, sur demande (`below`) : `--list-row-h` + 12 px (D-273) | réglable par l'app (`rowDescriptionPlacement`) | `LignesDoubles` |
| Lignes enfants : chevron, retrait de 16 px par niveau ; sur la ligne, → déplie, ← replie puis remonte au parent ; clic sur le chevron ; enfants chargés au premier dépliage (D-506) | réglable par l'app (`children`, `hasChildren`, `loadChildren`, `expandedIds`) | `LignesEnfants` |
| Largeur déclarée sous 80 px respectée (D-274) | verrouillé | `LargeurEtroite` |
| En-tête coupé : libellé complet en info-bulle (D-275) | verrouillé | `EnTeteCoupe` |

## Contenu
- Texte trop long, en-tête compris : coupé avec une ellipse, et texte complet dans une info-bulle (D-275).
- Nombres et montants : alignés à droite, chiffres de largeur égale (`tabular-nums`).
- Valeur vide : « — » en `--fg-3`.
- Texte qui correspond à la recherche : en `--fw-semibold`, sans casse ni accents (D-087).
- Dates au format court de la langue (« 21 nov. »), avec la date complète en info-bulle.

## Densité
Hauteur de ligne : `--list-row-h`, 42 px (D-806). En-tête : `--row-h` (34 px en web, 28 px en desktop) (D-063). Texte `--fs-md` ; en-tête `--fs-sm`.
`density="compact"` : lignes de 25 px et en-tête de 28 px, en web comme en desktop ; le texte garde sa taille (D-271). Lignes doubles : 12 px de plus, soit 54 ou 37 px (D-273).

## Clavier
- Tab entre dans le tableau sur la ligne sélectionnée (ou la première), puis en sort.
- Flèches haut et bas : ligne précédente ou suivante. Flèches gauche et droite : cellule par cellule (React Aria `Table`).
- Espace : coche ou décoche la ligne (sélection multiple). Mod+A : tout cocher.
- Entrée : ouvre la ligne ; sur une case à menu, ouvre son menu (Espace aussi) (D-439). Maj+F10 ou touche Menu : menu « … » de la ligne.
- Sur une ligne de groupe : Entrée ou Espace replient ou déplient (D-272).
- Sur une ligne parente : → déplie, puis entre dans les cases ; ← replie ; sur une ligne enfant, ← remonte au parent (D-506).

## Accessibilité
- Rôle `grid` (React Aria `Table`), avec `aria-sort` sur la colonne triée ; sans tri (ordre d'origine), aucune colonne ne porte `aria-sort` croissant ou décroissant.
- La poignée de largeur a le rôle `separator`, nommée « Largeur de la colonne <libellé> ».
- La case « tout cocher » de l'en-tête a un nom : « Tout sélectionner ».
- Les actions de ligne ont un nom qui reprend la ligne : « Archiver Rapport trimestriel ».
- Un bouton de case à action a un nom qui reprend la ligne : « Installer Jenkins » (D-657). Un bouton-icône de case aussi, par son `label` (D-667).
- Une case à menu est un bouton `aria-haspopup="menu"` qui porte `aria-expanded` ; son menu est nommé par `label` (D-439).
- Avec des lignes enfants, rôle `treegrid` ; chaque ligne porte `aria-level`, une ligne parente `aria-expanded`, `aria-busy` pendant le chargement (D-506).
- La ligne de groupe porte `aria-expanded` ; elle n'est pas sélectionnable (`disabledBehavior="selection"`).

## Taille d'écran
Bureau et tablette : tableau ; quand la place manque, les colonnes à la plus grande `priority` se masquent d'abord, et une colonne `pinned: "end"` reste visible à droite (D-660). Mobile : voir les questions ouvertes (proposition : le tableau s'affiche comme une `List`, avec la colonne principale et deux colonnes secondaires).

## Erreurs
Voir États (erreur de chargement). Une action groupée qui échoue affiche une notification avec « Réessayer » (D-007).

## Placement
Zone `list` de `ListPage`, seul. Jamais dans le panneau de détail ni dans la sidebar.

## Composition
Contient `Checkbox` (à spécifier), `IconButton`, `Button` (case à action, D-657), `DropdownMenu`, `Tooltip` `Skeleton` (D-165) et `EmptyState` (D-166) pour ses états (D-169). Une cellule de statut reçoit un `Badge` ou un `BadgeDot` (D-160, D-162).

## Couleur teintée
Avec `SocleProvider color="tinted"` : ligne choisie en accent à 9 % (D-468). Sans elle, rendu inchangé.

## Décisions
D-004, D-007, D-021, D-025, D-026, D-039, D-040, D-053, D-054, D-062, D-063, D-064, D-065, D-066, D-067, D-084, D-085, D-086, D-087, D-270, D-271, D-272, D-273, D-274, D-275, D-276, D-277 (remplacée), D-337, D-434, D-439, D-440, D-500, D-502, D-506, D-554, D-631, D-657, D-660, D-667

## Questions ouvertes
Aucune.
