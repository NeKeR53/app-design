# DocumentViewer
Statut : validé (2026-11-23) — Version : depuis la version qui suit 0.2.0
Validation : docs/validation/components/Documents-v1.html (par délégation de l'utilisateur, 2026-11-23) ; docs/validation/components/Documents-v2.html (Word, PowerPoint, classeurs, par délégation de l'utilisateur, 2026-12-14)

## Rôle
Montrer l'aperçu d'un document dans une page : PDF (dessiné par pdf.js), image (D-310), document Word (.docx), présentation PowerPoint (.pptx), classeur (.xlsx, .ods) ou CSV (.csv, .tsv, D-876), dessinés par le moteur `socle-ui/office` (D-645).
Ne pas l'utiliser pour :
- du texte brut ou du code : `Code` en bloc ;
- du Markdown : `Markdown` ;
- un HTML reçu (courriel, page) : `HtmlContent` ;
- une vignette d'image : `ImageThumbnail`, qui affiche l'image seule en grand (D-383, D-614) ; une photo de personne : `Avatar`.

## Anatomie
1. Cadre (obligatoire) : bord `--line`, rayon `--radius-lg`, fond `--surface`.
2. Barre d'outils (obligatoire), hauteur `--bar-h`, trait bas `--line` (D-312) :
   - position : « Page n / N » pour un PDF ou un document Word, « Diapositive n / N » pour une présentation, sinon le nom ; `--fs-sm`, `--fg-2`, chiffres tabulaires, coupé par « … » ;
   - page précédente, page suivante (PDF, Word ou présentation prêts) ;
   - zoom arrière, pourcentage, zoom avant, « Ajuster à la largeur » (bascule) (document prêt) ;
   - « Télécharger » (si `onDownload`) ;
   - actions de l'app (`actions`, `ActionBar` zone `toolbar`).
   Un trait vertical `Separator` sépare les groupes.
3. Zone du document : fond `--surface-side`, marge 16 px, défilement propre, focusable.
4. Page d'un PDF : fond `--paper` (blanc dans les deux thèmes, D-315), ombre `--shadow-sm`, espacées de 12 px, centrées.
5. Image : centrée, sans fond.
6. Page Word, diapositive (D-645) : comme une page de PDF (papier blanc, ombre, espacées de 12 px, centrées), dessinées en HTML dans une racine fantôme : les styles du document ne sortent pas de l'aperçu. Une police d'Office absente (Calibri, Cambria, Aptos) est remplacée par une police proche installée.
7. Classeur (D-645) : onglets des feuilles visibles (`Tabs`, `placement="content"`) sous la barre, s'il y en a plusieurs ; grille sur papier blanc, en haut à gauche de la zone : en-têtes de colonnes (A, B, C…) et numéros de lignes fixes au défilement, en `--surface-side` et `--fg-3` ; cellules avec leur texte affiché, gras, italique, couleurs, alignement et fusions. Un texte déborde sur la cellule vide qui le suit. Au-delà de 2 000 lignes ou 200 colonnes, une ligne `--fg-2` sous la grille le dit.
8. Message (chargement, erreur, format non pris en charge) à la place de la zone.

## Variantes
Aucune. Le format choisit le contenu de la zone.

## Options
| Option | Type | Défaut | Description |
|---|---|---|---|
| `label` | `string` | — (obligatoire) | Nom accessible du document : « Facture F-2026-114 ». |
| `src` | `string` | — | Adresse `data:`, `blob:` ou `https:`. Une seule source : `src` ou `data`. |
| `data` | `Blob \| ArrayBuffer \| Uint8Array` | — | Octets du document (un `File` déposé, une réponse lue). |
| `initialZoom` | `"width" \| "page"` | `"width"` | Zoom à l'ouverture : ajuster à la largeur, ou page entière (largeur et hauteur). Le bouton « Page entière » de la barre fait de même à tout moment (D-527). |
| `name` | `string` | nom du `File` | Nom du fichier : affiché dans la barre, sert à reconnaître le format. |
| `type` | `string` | type du `Blob` | Type MIME, quand la source ne le dit pas. |
| `loadPdf` | `() => Promise<PdfEngine>` | aucun | Charge pdf.js : `() => import("pdfjs-dist")` (D-311). Sans lui, un PDF est en erreur. |
| `loadOffice` | `() => Promise<OfficeEngine>` | aucun | Charge le moteur Office : `() => import("socle-ui/office")` (D-645). Dépendances facultatives de l'app : `docx-preview` et `jszip`. Sans lui, un document Word, PowerPoint ou un classeur est en erreur. |
| `onDownload` | `() => void` | aucun | Affiche « Télécharger » ; l'app crée le fichier. |
| `actions` | `Action[]` | `[]` | Actions de l'app à la fin de la barre (zone `toolbar`, D-111). |
| `height` | `"fixed" \| "fill"` | `"fixed"` | `fixed` : hauteur bornée entre 360 et 720 px ; `fill` : remplit son conteneur flex. |
| `appearance` | `"framed" \| "flat"` | `"framed"` | `flat` (D-607) : dans une zone déjà encadrée (contenu d'AppShell sous le bandeau, zone d'un `Workspace`). Ni cadre ni coins, toute la largeur et la hauteur du conteneur, pendant la lecture comme une fois prêt ; la barre d'outils devient un bandeau fin, en haut. Jamais de cadre dans un cadre. |
| `page` | `number` | aucune | Page à montrer (PDF, à partir de 1) : à l'ouverture, puis à chaque nouvelle valeur, la zone y défile ; bornée au nombre de pages. Une source citée ouvre ainsi le document à sa page (D-412). |

## Exclus
- Pas de texte, de Markdown, de vidéo. Pas d'annotation, de recherche dans le PDF, de sélection de texte, d'impression.
- Pas d'édition d'un document Office. Pas d'anciens formats binaires (.doc, .xls, .ppt), ni de .odt et .odp : « Format non pris en charge » (D-645).
- Classeur : pas de recalcul de formule (la dernière valeur enregistrée s'affiche), pas de graphique, d'image, de mise en forme conditionnelle ni de bordure de cellule. Présentation : pas d'animation, d'ombre, d'effet 3D ni de graphique (un cadre « Graphique » à sa place) ; un SmartArt ne s'affiche que par son image de repli. Word : pagination d'après les sauts de page enregistrés par Word, pas recalculée.
- Pas de saisie du numéro de page, pas de vignettes, pas de rotation. L'app choisit la page à montrer par `page` (D-412) ; elle ne surligne pas de passage.
- Pas de `className`, pas de couleur de page réglable.

## États
| État | Rendu |
|---|---|
| Chargement | `SkeletonGroup` en forme de page, « Lecture du document… », après 200 ms (D-316). |
| Prêt | Pages ou image. |
| Erreur | `EmptyState` compact « Document illisible » + cause + « Réessayer » (D-316). |
| Format non pris en charge | `EmptyState` compact « Format non pris en charge » + extension + « Télécharger » si `onDownload`. |

## Comportement
| Règle | Niveau de réglage | Test (story) |
|---|---|---|
| Format par type MIME, puis par extension (D-310) | verrouillé | `FormatInconnu`, `ImagePetite` |
| Ouverture ajustée à la largeur ; image jamais agrandie au-delà de 100 % en mode ajusté (D-313) | verrouillé | `ImagePetite` |
| Zoom par paliers 25 → 400 % ; boutons désactivés aux bornes (D-313) | verrouillé | `Zoom` |
| Ctrl/⌘ + « + », « − », « 0 » dans la visionneuse (D-313) | verrouillé | `ZoomClavier` |
| Ctrl/⌘ + molette : zoom continu autour du pointeur (D-313) | verrouillé | décrit, non testé |
| Pages dessinées à l'approche de la zone visible ; dessin gardé pendant le zoom (D-314) | verrouillé | `Pdf` |
| « Page n / N » suit la page en haut ; précédente/suivante y font défiler (D-314) | verrouillé | `Pages` |
| `page` : ouverture à cette page, puis défilement à chaque nouvelle valeur ; la même valeur ne fait pas défiler de nouveau (lecture gardée) ; bornée à [1, N] (D-412) | réglable (`page`) | `PageDemandee` |
| Sans `loadPdf` : erreur « Aperçu PDF indisponible » (D-311) | verrouillé | `SansPdfJs` |
| Word : pages à la taille du document, ajustées à la largeur, « Page n / N » d'après les sauts de page enregistrés (D-645) | verrouillé | `Word` |
| Présentation : diapositives à leur format, fond, formes, images, textes hérités du masque, puces, tableaux ; « Diapositive n / N » (D-645) | verrouillé | `PowerPoint` |
| Classeur : un onglet par feuille visible ; nombres, dates, pourcentages et montants mis en forme d'après le format de la cellule ; fusions ; jamais agrandi au-delà de 100 % ni réduit sous 50 % en mode ajusté (D-645) | verrouillé | `Classeur`, `ClasseurOds` |
| Feuille longue : seules les lignes proches de la zone visible sont dessinées (D-645) | verrouillé | décrit, non testé |
| CSV, TSV : une feuille ; séparateur (`;`, `,`, tabulation, `\|`) et encodage (UTF-8, UTF-16, Windows-1252) devinés ; nombres à droite (D-876) | verrouillé | `SuiteMelangee` (PreviewOverlay) |
| Sans `loadOffice` : erreur « Aperçu Word, Excel et PowerPoint indisponible » ; fichier Office abîmé : « Document illisible », cause, « Réessayer » (D-645) | verrouillé | `SansMoteurOffice`, `OfficeAbime` |
| PDF invalide : erreur, « Réessayer » relance la lecture (D-316) | verrouillé | `Erreur` |
| « Télécharger » appelle `onDownload`, présent aussi en erreur (D-312, D-316) | verrouillé | `Erreur` |
| Une adresse `blob:` créée par le composant est libérée au démontage | verrouillé | — |
| Sous `<Activity>` de React, une vue cachée puis remontrée garde le document ouvert : ni relecture, ni état de chargement, même page et même défilement ; libéré au changement de source, ou 5 min après sa disparition (démontage) (D-558) | verrouillé | `SousActivity` |

## Contenu
Nom long : coupé par « … ». PDF d'une page : précédente et suivante désactivées. Grande image : défile dans la zone.

## Densité
La barre suit `--bar-h` et `--icon-btn` ; le document garde sa taille.

## Clavier
Tab : boutons de la barre, puis la zone du document. Dans la zone : flèches et Page préc./suiv. défilent. Ctrl/⌘ + « + » / « − » / « 0 » partout dans la visionneuse.

## Accessibilité
Cadre `section` nommé par `label`. Barre `role="toolbar"`, nommée « Affichage du document ». Position en `aria-live="polite"`. Zone `role="document"`, nommée « {label}, N pages » (« N diapositives » pour une présentation, « {label}, {feuille} » pour un classeur). Chaque page de PDF `role="img"` « Page n ». Le texte d'un document Word ou d'une présentation reste lisible par un lecteur d'écran. Grille d'un classeur : `table` avec en-têtes de colonnes et de lignes, `aria-rowcount` et `aria-colcount` ; onglets des feuilles nommés « Feuilles du classeur ». Image : `alt` = `label`. Libellés dans le dictionnaire `messages` (D-089).

## Taille d'écran
Mobile : la barre garde position, zoom et Télécharger ; les actions de l'app passent dans « … » (ActionBar, D-117).

## Erreurs
Messages : PDF ou document Office protégé par mot de passe ; PDF invalide ou abîmé ; aperçu PDF indisponible (pas de `loadPdf`, ou chargement de pdf.js en échec) ; aperçu Word, Excel et PowerPoint indisponible (pas de `loadOffice`, ou chargement du moteur en échec) ; fichier Office abîmé ou illisible ; lecture impossible.

## Placement
Corps d'une page de détail, panneau de détail large, modale `xl`. Pas dans une ligne de liste.

## Composition
Contient `IconButton`, `Separator`, `ActionBar`, `SkeletonGroup`, `EmptyState`, `Button`, `Tabs` (feuilles d'un classeur).

## Décisions
D-011, D-035, D-089, D-111, D-165, D-166, D-310 à D-316, D-383, D-412, D-558, D-645, D-876

## Questions ouvertes
Aucune.
