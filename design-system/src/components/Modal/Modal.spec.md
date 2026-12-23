# Modal
Statut : validé (2026-11-23) — Version : depuis la version qui suit 0.1.0
Validation : docs/validation/components/Dialog-v1.html, docs/validation/components/Panneaux-formulaires-v1.html (1.52, choix de l'utilisateur, 2026-12-05) ; taille `window` depuis 9.0.0 : docs/validation/components/SettingsPage-v10.html (choix de l'utilisateur, 2026-12-23, D-825)

Cette spec couvre deux éléments :
- `Modal`, la modale : titre, contenu, pied d'actions ;
- `useConfirm`, la confirmation d'une action irréversible.

## Rôle
`Modal` ouvre une fenêtre secondaire, bloquante, posée sur l'app : un formulaire court (créer, renommer), un aperçu à vérifier, un espace à part comme les Réglages (D-015). AppShell y renvoie pour toute fenêtre secondaire de dialogue ; une fenêtre détachée qui montre une page entière avec sa navigation prend AppShell (D-490).
`useConfirm` demande une confirmation avant une action irréversible (supprimer, vider, révoquer), selon D-007.

Ne pas l'utiliser pour :
- un contenu lié à l'élément courant et consultable en travaillant : prendre le panneau de détail (`Drawer`) ;
- un petit contenu ancré à un bouton (filtres, choix) : prendre `DropdownMenu` ou un Popover ;
- un message après une action : prendre une notification ;
- un long formulaire ou un écran de travail : prendre une page (`FormPage`, `DetailPage`) ;
- une confirmation d'action réversible : la faire tout de suite, avec une annulation possible (D-007).

## Anatomie
### Modal
1. Fond (obligatoire) : `--scrim` sur toute la fenêtre.
2. Fenêtre (obligatoire) : surface `--surface-raised`, rayon 12 px (D-040), ombre `--shadow-lg`, bord `--line` (comme DropdownMenu).
3. En-tête (obligatoire) :
   - titre (obligatoire), en `--fs-lg` et `--fw-semibold` ;
   - description (facultative), en `--fg-2`, sous le titre ;
   - bouton × (`IconButton`, libellé « Fermer »), en haut à droite.
4. Corps (facultatif) : marges `--dlg-pad`, défile seul quand il est trop haut. En `xl`, sans marge, sauf `bodyPadding="standard"` (D-638).
5. Trait sous l'en-tête et au-dessus du pied : seulement quand le corps défile (D-123).
6. Pied (facultatif) : boutons calés à droite, « Annuler » puis l'action (D-124).

### Confirmation
1. Fenêtre `sm`, sans × ni icône (D-126).
2. Titre (obligatoire) : la question (« Supprimer « Atelier » ? »).
3. Message (facultatif) : la conséquence, en une ou deux phrases.
4. Erreur (pendant un échec, D-128) : en `--danger`, au-dessus du pied.
5. Pied : « Annuler » (`secondary`), puis le bouton de confirmation (`danger` par défaut, `primary` pour une action irréversible non destructrice).

## Variantes
| Taille | Largeur | Usage |
|---|---|---|
| `sm` | 400 px | Une question, un champ ; la confirmation. |
| `md` (défaut) | 560 px | Un formulaire court. |
| `lg` | 800 px | Un tableau, un aperçu. |
| `xl` | 75 % de la fenêtre en largeur et en hauteur, au moins 1080 × 720 px si la fenêtre le permet ; suit le redimensionnement ; corps sans marge (D-555) | Les modales riches : un tableau à panneau de détail, une fiche complète. Pas pour un choix simple (une personne, une confirmation). |
| `window` | Toute la fenêtre, sans fond, ni bord, ni titre, ni × (D-825) | Un gabarit qui a sa barre du haut et sa flèche de retour : `SettingsPage`. `title` reste le nom accessible ; `description`, `status`, `actions` et `toolbar` ne s'affichent pas. |

Les autres tailles restent à 32 px au moins des bords de la fenêtre (D-120).

## Options
### Modal
| Option | Type | Défaut | Description |
|---|---|---|---|
| `isOpen` | `boolean` | — (obligatoire) | Ouverte ou fermée. L'app pilote la modale. |
| `onOpenChange` | `(isOpen: boolean) => void` | — (obligatoire) | Appelée avec `false` par Échap, le × et le clic hors (sauf refus, D-122). |
| `title` | `string` | — (obligatoire) | Titre, et nom accessible. |
| `description` | `ReactNode` | aucune | Phrase sous le titre, annoncée avec lui. |
| `status` | `{ label: string; tone?: StatusTone }` | aucun | État de l'élément montré, en `Badge`, devant la description, sur sa ligne (D-661). |
| `actions` | `ReadonlyArray<Action>` | aucune | Actions sur l'élément montré : une rangée de boutons à texte visibles sous le titre, `ActionBar` zone `inline` (D-661, D-662). L'action principale d'abord, puis 3 au plus ; le reste et les actions danger dans « … ». Un trait sépare alors l'en-tête du corps. |
| `onActionError` / `onActionDone` | comme `ActionBar` | aucun | Transmis à la rangée d'actions de l'en-tête (D-116). |
| `children` | `ReactNode` | aucun | Corps. |
| `footer` | `ReactNode` | aucun | Pied : des `Button`, « Annuler » puis l'action (D-124). |
| `size` | `"sm" \| "md" \| "lg" \| "xl" \| "window"` | `"md"` | Taille (D-120). |
| `isBusy` | `boolean` | `false` | Action en cours : rien ne ferme la modale, le × est désactivé, `aria-busy`. L'app met son bouton en chargement (`Button isPending`). |
| `returnFocusTo` | `HTMLElement \| () => HTMLElement \| null` | aucun | Élément qui reçoit le focus à la fermeture, à la place du déclencheur. Sans lui : le déclencheur, ou le focus de repli s'il a disparu (voir Comportement). |
| `isMovable` | `boolean` | `false` | Fenêtre non modale, sans fond, déplaçable (en-tête, Alt+Maj+flèches), position mémorisée (D-516). |
| `isMaximizable` | `boolean` | `false` | « Agrandir » / « Restaurer » et double-clic sur l'en-tête (D-516). Inutile avec `xl`, qui prend déjà 75 % de la fenêtre (D-555). |
| `storageId` | `string` | le titre | Mémoire de la position d'une fenêtre déplaçable. |
| `toolbar` | `ReactNode` | aucune | Barre d'outils sous le titre, pour `xl` (D-521). |
| `detail` | `ReactNode` | aucun | Panneau de détail de 360 px à droite du corps, pour `xl` (D-521). |
| `bodyPadding` | `"standard" \| "none"` | `"none"` en `xl`, `"standard"` sinon | Marge du corps (D-638) : `standard`, celle de `lg` ; `none`, contenu contre les bords (gabarit, tableau). |

### useConfirm
`const confirm = useConfirm();` puis `const ok = await confirm(options);`. La promesse rend `true` si l'utilisateur confirme, `false` s'il annule.

| Option de `confirm` | Type | Défaut | Description |
|---|---|---|---|
| `title` | `string` | — (obligatoire) | La question. |
| `message` | `ReactNode` | aucun | La conséquence. |
| `confirmLabel` | `string` | — (obligatoire) | Libellé du bouton de confirmation : le verbe de l'action (« Supprimer »). |
| `cancelLabel` | `string` | « Annuler » (`messages.cancel`) | Libellé du bouton d'annulation. |
| `tone` | `"danger" \| "default"` | `"danger"` | `danger` : bouton rouge. `default` : bouton `primary`, pour une action irréversible non destructrice (envoyer). |
| `onConfirm` | `() => Promise<void> \| void` | aucune | Action lancée au clic ; la confirmation reste ouverte pendant l'action, et montre l'erreur si elle échoue (D-128). |
| `returnFocusTo` | `HTMLElement \| () => HTMLElement \| null` | aucun | Comme pour `Modal` : élément qui reçoit le focus à la fermeture. |

## Exclus
- Pas de position libre ni de glisser pour une modale bloquante : une fenêtre qu'on garde à côté est `isMovable`, non modale (D-516).
- Pas de saisie du nom de l'élément pour confirmer.
- Pas de modale sans × (sauf la confirmation, et `window`, dont le contenu porte la flèche de retour) : une modale doit toujours pouvoir se fermer.
- Pas de clic hors désactivable par option : la règle D-122 vaut partout.
- Pas d'icône dans la confirmation (D-126).
- Pas d'ordre des boutons selon le système (D-124).
- Pas de `className` ni de `style`.

## États
| État | Rendu |
|---|---|
| Ouverture | Fondu du fond et de la fenêtre, avec un léger zoom (97 % → 100 %), en `--dur-slow` (260 ms, D-014). Aucun mouvement si l'utilisateur réduit les animations. |
| Fermeture | Fondu en `--dur-base` (180 ms). |
| Défilement | Trait sous l'en-tête dès que le corps a défilé ; trait au-dessus du pied tant qu'il reste du contenu (D-123). |
| Fermeture refusée | Court rebond de la fenêtre (102 %, 260 ms) ; aucun rebond si l'utilisateur réduit les animations (D-122). |
| Occupée (`isBusy`) | × désactivé ; Échap et clic hors sans effet. |
| Confirmation en cours | Bouton en chargement (D-105), « Annuler » désactivé (D-128). |
| Confirmation en erreur | Message en `--danger` au-dessus du pied, `role="alert"` ; bouton de nouveau actif (D-128). |

## Comportement
| Règle | Niveau de réglage | Test (story) |
|---|---|---|
| Fenêtre d'un élément : état en `Badge` devant la description ; actions en boutons à texte visibles sous le titre, rien au survol ; le reste et les actions danger dans « … » ; trait sous l'en-tête (D-661, D-662) | réglable par l'app (`status`, `actions`) | `FenetreDUnElement` |
| Échap ferme la modale la plus haute, et seulement elle (layout-rules) | verrouillé | `Echap`, `Empilement` |
| Le × ferme la modale | verrouillé | `Echap` |
| Clic hors : ferme, sauf si une saisie a commencé depuis l'ouverture ; alors rebond, la modale reste (D-122) | verrouillé | `ClicHors` |
| `isBusy` : ni Échap, ni clic hors, ni × ne ferment (D-122) | verrouillé | `Occupee` |
| Focus à l'ouverture : `autoFocus`, sinon premier champ du corps, sinon la modale (D-125) | verrouillé | `FocusFormulaire`, `FocusModale` |
| Tab et Maj+Tab restent dans la modale (D-008) | verrouillé | `FocusFormulaire` |
| À la fermeture, le focus revient au déclencheur (D-125) | verrouillé | `Echap` |
| Déclencheur disparu (ligne supprimée) : focus sur l'élément suivant de sa collection (`row`, `option`, `treeitem`, `gridcell`, place notée à l'ouverture), sinon le précédent, sinon la collection, sinon `main` ; jamais sur `body` (WAI-ARIA APG, Dialog) | verrouillé | `FocusApresSuppression` |
| `returnFocusTo` remplace le déclencheur à la fermeture | réglable par l'app (`returnFocusTo`) | `RetourDuFocus` |
| Traits seulement quand le corps défile (D-123) | verrouillé | `Defilement` |
| La page sous la modale ne défile pas | verrouillé | — (React Aria) |
| Confirmation : focus sur « Annuler » ; Échap ou « Annuler » rendent `false` ; le bouton rend `true` (D-125, D-127) | verrouillé | `Confirmation` |
| Confirmation : une nouvelle demande annule la précédente (`false`) (D-127) | verrouillé | `ConfirmationRemplacee` |
| Confirmation avec `onConfirm` : chargement, fermeture bloquée ; succès → fermeture et `true` (D-128) | verrouillé | `ConfirmationLongue` |
| Confirmation avec `onConfirm` qui échoue : message sur place, bouton de nouveau actif (D-128) | verrouillé | `ConfirmationErreur` |
| Sur mobile, `sm` et `md` centrées, `lg` et `xl` en plein écran (D-121) | verrouillé | `Tailles` (selon la largeur de la fenêtre de test), `Mobile` (visuel) |
| Fenêtre déplaçable : non modale, sans fond ; glisser par l'en-tête, Alt+Maj+flèches ; gardée dans l'écran, position mémorisée ; Échap la ferme, le focus revient au déclencheur (D-516) | réglable par l'app (`isMovable`, `isMaximizable`) | `Deplacable` |
| Modale de travail : barre d'outils sous le titre, panneau de détail à droite (D-521) | réglable par l'app (`toolbar`, `detail`) | `ModaleDeTravail` |
| Taille `window` : toute la fenêtre ; Échap appelle `onOpenChange(false)`, le focus revient au déclencheur (D-825) | verrouillé | `TouteLaFenetre` |
| Marge du corps : `xl` sans marge par défaut, `bodyPadding="standard"` donne celle de `lg` (D-638) | réglable par l'app (`bodyPadding`) | `MargeDuCorps` |

Persistance : aucune. Le contenu n'est rendu que pendant l'ouverture : une saisie abandonnée repart de zéro.

## Contenu
- Titre : court, sans point final ; il passe à la ligne s'il est trop long, sans troncature.
- Description et message : une ou deux phrases. Le message d'une confirmation dit ce qui sera perdu (« Le projet et ses 12 tâches seront supprimés. »).
- Bouton de confirmation : le verbe de l'action, jamais « OK » ni « Oui ».
- Corps trop haut : il défile seul ; l'en-tête et le pied restent visibles.
- Langues plus longues : les boutons du pied passent à la ligne s'ils manquent de place.

## Densité
| | Web | Desktop |
|---|---|---|
| Marge intérieure `--dlg-pad` | 20 px | 16 px |
| Titre | `--fs-lg` (16 px) | `--fs-lg` (15 px) |
| Boutons | `--row-h` (34 px) | `--row-h` (28 px) |

Les largeurs sont les mêmes dans les deux densités.

## Clavier
- Tab et Maj+Tab parcourent la modale en boucle ; le focus n'en sort pas.
- Échap ferme la modale la plus haute (sauf `isBusy`). Un menu ouvert dans la modale se ferme d'abord.
- Entrée dans un champ envoie le formulaire si l'app a placé un `<form>` et un `Button type="submit"` (option `form` de Button).
- Focus à l'ouverture et à la fermeture : voir D-125.

## Accessibilité
- Modal : rôle `dialog`, `aria-modal`, nommé par le titre (`aria-labelledby`), décrit par la description (`aria-describedby`).
- Confirmation : rôle `alertdialog`, nommée par le titre, décrite par le message.
- Le reste de l'app est masqué aux lecteurs d'écran pendant l'ouverture (React Aria).
- Erreur de la confirmation : `role="alert"`, annoncée tout de suite.
- Focus à la fermeture : le déclencheur ; s'il a disparu, l'élément voisin de sa collection, puis la collection, puis `main` (rendus focusables par `tabindex="-1"` si besoin). Un déclencheur dans un menu ouvert compte pour le bouton du menu. Le focus ne tombe jamais sur `body`.
- `isBusy` : `aria-busy="true"` sur la fenêtre.
- Contrastes : ceux des tokens (AA) ; le fond `--scrim` n'est pas une information.

## Taille d'écran
- Mobile (≤ 640 px, D-013) : `sm` et `md` centrées, sur toute la largeur moins 16 px de marge ; `lg` et `xl` en plein écran, sans rayon ni bord (D-121).
- Sur mobile, les boutons du pied se partagent la largeur.
- Tablette et bureau : tailles de D-120 (`xl` : 75 % de la fenêtre, D-555), réduites si la fenêtre est plus petite.

## Erreurs
- Modal : l'app montre l'erreur dans le corps (message sous le champ, D-022) et garde la modale ouverte.
- Confirmation : voir D-128. On en sort par « Annuler » ou en réessayant.

## Niveau de réglage
Tout est verrouillé, sauf ce que l'app passe par props : taille, description, pied, `isBusy` ; pour la confirmation, libellés, `tone` et `onConfirm`. Les libellés internes (« Fermer », « Annuler ») passent par `messages` (D-089). L'hôte de la confirmation est dans `SocleProvider` (D-127).

## Placement
- Au-dessus de l'AppShell, jamais dans une de ses zones.
- Réglages : `SettingsPage` dans un Modal `window` (D-015, D-825).
- Une confirmation peut s'ouvrir au-dessus d'un Modal. Deux Modal empilés sont permis mais à éviter : préférer une seule modale.
- Jamais à l'ouverture d'un écran sans action de l'utilisateur.

## Composition
- Contient : `IconButton` (×), `Button` (pied et confirmation), des champs, `Table`, `List`, un gabarit (`xl`).
- Ne contient pas : `AppShell`, `Sidebar`, ni une autre `Modal` dans son corps (l'empilement passe par une seconde `Modal` à côté).
- `Action.confirm` (modèle Action, P2) appelle `useConfirm`.

## Décisions
D-661, D-662, D-007, D-008, D-013, D-014, D-015, D-022, D-040, D-089, D-105, D-120, D-121, D-122, D-123, D-124, D-125, D-126, D-127, D-128, D-490, D-516, D-521, D-555, D-825

## Questions ouvertes
Aucune.
