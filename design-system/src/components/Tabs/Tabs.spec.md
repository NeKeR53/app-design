# Tabs
Statut : validé (2026-11-21) — Version : depuis 0.1.0
Validation : docs/validation/components/Tabs-v1.html, docs/validation/components/Panneaux-formulaires-v1.html (1.52, choix de l'utilisateur, 2026-12-05) ; style « Fond » validé par l'utilisateur le 2026-12-22 (maquette, D-780)

## Rôle
Onglets de vues d'une page, dans la barre supérieure d'AppShell (D-021), ou dans l'en-tête d'une zone (`placement="content"`, D-512). Ils passent d'une vue à l'autre de la même page : « Tous les documents », « Créer un rapport », « Édition du rapport ».
Ne pas les utiliser pour :
- changer de page : c'est le rôle de la `Sidebar` ;
- des sections de réglages : prendre `SettingsPage`.

## Anatomie
1. Liste d'onglets, sur une seule rangée, à partir de deux vues (D-780). Avec une seule vue, rien ne s'affiche ; si cette vue est fermable, modifiée ou a un menu, son nom reste avec son ×, son point ou son menu, sans fond ni rôle d'onglet.
2. Onglet (au moins un) : libellé, puis × s'il est fermable. Le × apparaît au survol, au focus et sur l'onglet actif ; sa place reste réservée (D-041).
3. Chevron « Toutes les vues » (automatique) : visible seulement quand la rangée déborde (D-027).
4. Fond de l'onglet choisi : un seul fond pour la rangée, qui glisse d'un onglet à l'autre (D-780).
5. Menu des vues (automatique) : toutes les vues, avec leur × ; il remplace la rangée sur mobile (D-021, D-027).

## Variantes
Une seule, « Fond ». L'onglet actif a un fond plein et un texte `--fg`, comme l'élément actif de la sidebar (D-038). Pas de filet, pas de trait, dans la barre comme dans le contenu (D-780).

Variante signature d'un thème d'organisation (`theme.signature.tabs`, D-337) ; valeur par défaut : inchangée.
- `pill` (défaut) : le rendu ci-dessus.
- `underline` : l'onglet actif n'a plus de fond ; texte en `--accent-text` et trait de 3 px en `--accent` sous le libellé. Le survol garde son fond `--hover`. Tailles et espacements inchangés.

## Options
| Option | Type | Défaut | Description |
|---|---|---|---|
| `items` | `{ id, label, closable?, isDirty? }[]` | — (obligatoire) | Vues de la page. Les vues déclarées par la page sont fixes ; une vue ouverte depuis un élément est fermable (D-021). `isDirty` : vue modifiée, non enregistrée (D-349). |
| `selectedId` / `onSelectionChange` | `string` / `(id) => void` | — (obligatoire) | Vue active. |
| `onClose` | `(id) => void \| boolean` | aucun | Fermeture d'une vue fermable, appelée avant tout changement de vue. Rendre `false` annule (par exemple pour confirmer). La vue de gauche ne s'active que quand l'app retire la vue active de `items`. Obligatoire si une vue a `closable`. |
| `placement` | `"bar" \| "content"` | `bar` | `content` : onglets dans le contenu ou dans l'en-tête d'une zone, même rendu, sans Mod+1 à 9 ; nom accessible `pageTitle` (D-512, D-780). |
| `items[].meta` | `string \| number` | aucun | Compteur après le libellé, en `--fg-3` (D-512). |
| `items[].menu` | `{ label, items }` | aucun | Menu de l'onglet : chevron, clic droit, Maj+F10, touche Menu (D-512). |

## Exclus
- Pas d'icône dans un onglet ; un compteur passe par `meta` (D-512).
- Pas de réordonnancement par glisser dans cette version.
- Pas d'onglets dans le contenu sans titre de section au-dessus (`placement="content"`, D-512).
- Pas de `className` ni de `style`.

## États
| État | Rendu |
|---|---|
| Par défaut | Texte `--fg-2`, sans fond. |
| Survol | Fond `--hover`, texte `--fg`. |
| Actif | Fond `--selected`, texte `--fg` en `--fw-semibold` (D-038, D-780). Fond fixe au survol (D-039). |
| Focus clavier | Anneau de focus `--accent`. |
| Modifiée (`isDirty`) | Point de 6 px en `--fg-2` à la place du × ; au survol et au focus, le × revient. Même point dans la liste des vues (D-349). |

## Comportement
| Règle | Niveau de réglage | Test (story) |
|---|---|---|
| Un clic active la vue ; chaque page retient sa dernière vue (D-021) | verrouillé | `Selection` |
| Mod+1 à 9 activent la vue de même rang (D-021) | verrouillé | `Raccourcis` |
| Fermer la vue active active la vue de gauche ; une vue fixe n'a jamais de × (D-021) | verrouillé | `Fermeture` |
| Clic du milieu sur une vue fermable : la ferme, sans lancer le défilement automatique du navigateur (D-612) | verrouillé | `ClicDuMilieu` |
| Vue modifiée : point à la place du ×, × au survol et au focus ; nom « <libellé> (modifié) » ; la fermeture passe par `onClose`, qui peut rendre `false` pour confirmer (D-349) | réglable par l'app (`isDirty`) | `VueModifiee` |
| Trop de vues : la rangée défile, un chevron liste toutes les vues, l'onglet actif reste visible ; sur mobile, le titre de la vue ouvre la liste (D-027) | verrouillé | `Debordement` |
| La vue change tout de suite (D-026) ; le fond de l'onglet glisse en 240 ms, sans mouvement si le système en demande moins (D-780) | verrouillé | `Selection`, `LeFondGlisse` |
| Une seule vue : pas de rangée d'onglets ; le contenu n'a pas le rôle `tabpanel` (D-780) | verrouillé | `UneSeuleVue` |
| Onglets dans le contenu : même fond, compteur, menu par onglet ; pas de raccourcis Mod+1 à 9 (D-512, D-780) | réglable par l'app (`placement`, `meta`, `menu`) | `DansLeContenu` |

## Contenu
- Libellé tronqué au-delà de 200 px, avec le libellé complet dans une info-bulle (`Tooltip`).
- Un libellé de vue ouverte depuis un élément reprend le nom de l'élément.

## Densité
Rayon `--radius-md` de 8 px ; le × a un rayon de 4 px (D-040). Hauteur 28 px dans les deux densités, à l'échelle du texte (D-780). Texte `--fs-md`.

## Clavier
- Tab entre dans la liste sur l'onglet actif, puis en sort.
- Flèches gauche et droite : passent d'un onglet à l'autre et activent la vue tout de suite (activation automatique).
- Origine et Fin : premier et dernier onglet.
- Suppr ou Retour arrière sur une vue fermable : la ferme.

## Accessibilité
- Rôles `tablist`, `tab` et `tabpanel` (React Aria), à partir de deux vues. La liste porte le nom de la page : « Vues de la page Documents ».
- Le × est un bouton nommé « Fermer la vue <libellé> », hors de l'ordre de tabulation (le clavier utilise Suppr).
- Une vue modifiée a pour nom « <libellé> (modifié) » ; le point est décoratif (`aria-hidden`).
- Le chevron est un `IconButton` nommé « Toutes les vues ».

## Taille d'écran
Bureau et tablette : rangée d'onglets. Mobile : pas de rangée ; le titre de la vue courante, avec un chevron, ouvre le menu des vues (D-021, D-027).

## Erreurs
Sans objet.

## Placement
`bar` : dans la barre supérieure d'AppShell, après le nom de la page et un séparateur, une seule liste par écran. `content` : sous un titre de section, ou dans l'en-tête d'une zone de `Workspace`.

## Composition
Contient `IconButton` (chevron), `Tooltip` (libellés tronqués) et un `DropdownMenu` (liste des vues). Utilisé par `AppShell` et `Workspace`.

## Décisions
D-006, D-021, D-026, D-027, D-038, D-039, D-040, D-041, D-337, D-512, D-780

## Questions ouvertes
Aucune.
