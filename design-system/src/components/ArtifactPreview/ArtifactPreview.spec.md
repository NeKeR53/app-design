# ArtifactPreview
Statut : validé (2026-12-08) — Version : depuis 1.85.0
Validation : demande d'Alexandre, 2026-12-08, choix délégués (une page Alfred qui crée des slides HTML avec un agent)

## Rôle
Afficher un document HTML **produit par l'app** (une présentation générée par un agent, un rapport, une page à publier) : isolé dans une iframe, page par page quand il est découpé en slides, avec la navigation, le plein écran et les actions de l'app (Publier, Exporter) dans sa barre.
Ne pas l'utiliser pour :
- un HTML venu d'ailleurs à lire dans la page (courriel, page de wiki) : `HtmlContent`, qui le nettoie ;
- un PDF ou une image : `DocumentViewer` ;
- une page servie à une adresse : `FrameView`.

## Anatomie
1. **Barre** (fixe, trait dessous, hauteur `--row-h`) : à gauche, la navigation entre pages quand il y en a plusieurs (précédente, « 2 / 12 », suivante) ; à droite, les actions de l'app (`ActionBar` zone `toolbar`), puis « Plein écran ».
2. **Scène** (le reste) : l'iframe du document. En `fill`, elle remplit la scène et le document défile. En `16:9` ou `4:3`, la page garde sa taille de slide (1280 × 720 ou 1024 × 768), réduite pour tenir, centrée sur `--field`.
3. **Barre de mise à jour** (avec `isUpdating`) : 2 px `--accent` en haut de la scène, comme une relecture (D-426).

## Variantes
Format : `fill` (défaut), `16:9`, `4:3`.

## Options
| Option | Type | Défaut | Description |
|---|---|---|---|
| `html` | `string` | — (obligatoire) | Le HTML produit par l'app, document entier ou fragment. Vide : `empty` à la place. |
| `title` | `string` | — (obligatoire) | Nom accessible du document (titre de l'iframe) ; sujet des actions par défaut. |
| `paging` | `"none" \| "sections" \| "marker"` | `"none"` | `sections` : chaque `<section>` enfant de `<body>` est une page. `marker` : le corps est coupé à chaque `marker`. Sans section ni marqueur : une seule page. |
| `marker` | `string` | `<!-- slide -->` | Marqueur de page en mode `marker`. |
| `page`, `defaultPage`, `onPageChange` | `number`, `number`, `(page) => void` | non contrôlé, 0 | Page montrée, à partir de 0. |
| `aspect` | `"fill" \| "16:9" \| "4:3"` | `"fill"` | Format de la page. |
| `allowScripts` | `boolean` | `false` | Permet les scripts du document (`sandbox="allow-scripts"`, `script-src 'unsafe-inline'`). |
| `allowNetwork` | `boolean` | `false` | Permet ses ressources en `https:` (images, polices, feuilles ; requêtes de ses scripts). |
| `actions` | `Action[]` | aucune | Actions de l'app, zone `toolbar` : une seule `primary` (Publier). |
| `actionsLabel` | `string` | `title` | Sujet des actions. |
| `onActionError`, `onActionDone` | | aucun | Comme `Page`. |
| `isUpdating` | `boolean` | `false` | Le document est en train d'être réécrit : barre de 2 px, contenu gardé, `aria-busy`. |
| `empty` | `ReactNode` | aucun | Un `EmptyState` (avec `suggestions`) montré quand `html` est vide. |
| `frameRef` | `Ref<HTMLIFrameElement>` | aucun | L'iframe, pour l'app (focus, impression). Jamais pour changer son rendu. |

## Exclus
- Jamais `allow-same-origin` : le document n'atteint ni l'app, ni ses données, ni son stockage. Pas de `src` : le document passe par `srcdoc`.
- Pas d'édition dans l'aperçu : l'app réécrit `html` (par son agent, par un formulaire).
- Pas de vignettes des pages : la barre suffit ; une liste de slides, si l'app en a besoin, va dans sa colonne latérale.
- Pas de `className` ni de `style`.

## États
| État | Rendu |
|---|---|
| Document | Barre, document. |
| Plusieurs pages | Navigation dans la barre ; « Page précédente » inactive sur la première (elle garde le focus, raison « Première page »), « Page suivante » sur la dernière. |
| Vide (`html` vide) | `empty` au centre de la scène ; ni navigation ni plein écran ; les actions de l'app restent (l'app les rend inactives). |
| Mise à jour (`isUpdating`) | Barre de 2 px en haut de la scène, nommée « Mise à jour du document… » ; la page affichée reste. |
| Plein écran | L'aperçu prend tout l'écran, barre comprise ; le bouton devient « Quitter le plein écran » ; Échap le quitte. |

## Comportement
| Règle | Niveau de réglage | Test (story) |
|---|---|---|
| Iframe isolée : `srcdoc`, bac à sable sans scripts, politique sans réseau ; jamais `allow-same-origin` (D-596) | verrouillé | `ParDefaut` |
| Scripts et réseau seulement sur demande de l'app (D-596) | réglable par l'app (`allowScripts`, `allowNetwork`) | `ScriptsPermis` |
| Découpage en pages par `<section>` ou par marqueur ; la tête du document (styles) suit chaque page (D-596) | réglable par l'app (`paging`, `marker`) | `Slides`, `Marqueur` |
| Navigation : boutons, ← →, Page préc. / suiv., Début / Fin ; un bouton au bout garde le focus (D-596) | verrouillé | `Slides` |
| `16:9` / `4:3` : la slide garde sa taille, réduite pour tenir, centrée (D-596) | réglable par l'app (`aspect`) | `Slides` |
| Actions de l'app dans la barre, zone `toolbar` (D-111, D-596) | réglable par l'app (`actions`) | `Actions` |
| Mise à jour : contenu gardé, barre de 2 px, `aria-busy` (D-426, D-596) | verrouillé | `MiseAJour` |
| Vide : `empty` à la place du document (D-596) | réglable par l'app (`empty`) | `Vide` |

## Contenu
- `title` dit ce qu'est le document : « Présentation : Bilan 2026 ».
- Une présentation générée est en `paging="sections"` et `aspect="16:9"` : une `<section>` par slide, d'une hauteur de `100vh`.
- Les liens du document restent dans l'iframe : un lien suivi y remplace le document. L'app qui veut l'éviter les retire du HTML qu'elle produit.

## Densité
Barre : hauteur `--row-h`, marges 8 px ; mêmes règles en web et en desktop.

## Clavier
Tab : navigation, actions, plein écran ; puis le document. Dans l'aperçu (hors du document) : ← et → (ou Page préc. et Page suiv.) changent de page, Début et Fin vont à la première et à la dernière. Dans le document, le clavier appartient au document.

## Accessibilité
- Barre : `role="toolbar"` nommé par `actionsLabel` ou `title`.
- Position « 2 / 12 » annoncée (`aria-live="polite"`).
- Iframe nommée par `title`. Scène en mise à jour : `aria-busy`, barre `role="progressbar"`.

## Taille d'écran
L'aperçu suit sa zone. En `16:9`, la slide se réduit sans limite basse ; sous 480 px de large, l'app passe plutôt à `fill`.

## Erreurs
Un HTML mal formé s'affiche comme le navigateur le répare. Une action en échec : toast de l'app (D-154).

## Placement
L'objet principal d'une page : colonne principale d'une `PageGrid columns="main-side"` dans une `Page fill` (recette « Atelier »), ou seul dans une `Page fill`. Dans une `Modal` (`size="xl"`) pour un aperçu ponctuel. Jamais dans une ligne de liste.

## Composition
Contient `IconButton`, `ActionBar`, la barre de relecture. Reçoit un `EmptyState` dans `empty`.

## Décisions
D-111, D-426, D-569, D-570, D-572, D-596.
