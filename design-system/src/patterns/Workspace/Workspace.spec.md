# Workspace
Statut : validé (2026-12-09) — Version : depuis 1.86.0 ; écart du centre sans cadre depuis 1.88.0 (D-601)
Validation : docs/validation/components/Workspace-v1.html, page « Zones du socle » (quatre styles, choix d'Alexandre : « Plat à filets », 2026-12-09), D-598

## Rôle
Composer une page en **zones** : un centre, une zone à droite, une zone en bas. Chaque zone a un en-tête facultatif (onglets ou titre à gauche, actions à droite) et un contenu libre. L'app, ou son IA, choisit ce qu'elle met où : la conversation au centre et l'aperçu d'un document à droite, des terminaux en bas, une liste au centre et le détail de l'élément choisi à droite.
Se place dans le contenu d'AppShell, à pleine hauteur. Ses boutons d'affichage vont dans la barre du haut d'AppShell.
Ne pas l'utiliser pour :
- une page de lecture ou de formulaire à une seule colonne : `Page` ;
- des blocs côte à côte dans une page qui défile : `PageGrid` ;
- une fenêtre posée par-dessus : `Modal`.

Le panneau de détail d'AppShell (`detail`) et `PageGrid columns="main-side"` restent pris en charge ; une nouvelle page prend `Workspace` : le détail devient un `Drawer` posé dans la zone droite, l'assistant d'un Atelier une zone (D-598).

## Anatomie
Style « plat à filets » (D-598) : une seule surface `--surface`, aucune zone n'est encadrée ni arrondie. Exception : sous le bandeau d'AppShell sans cadre (`contentFrame="none"`), les zones droite et bas sont des blocs encadrés sur leurs quatre côtés (bord `--line`, coins du bandeau), à 12 px du centre ; l'écart de 12 px sert de poignée (D-603).
1. **Centre** (toujours là) : prend la place restante ; garde au moins 360 px à côté de la zone droite et 160 px au-dessus de la zone bas.
2. **Zone droite** (facultative) : pleine hauteur, à droite du centre et de la zone bas. 420 px au départ, 280 px au moins.
3. **Zone bas** (facultative) : sous le centre seulement. 240 px au départ, 120 px au moins.
4. **Filet** entre deux zones : 1 px `--line`. Redimensionnable, il est la poignée : prise de 7 px, `--accent` au survol et pendant le glisser.
5. **En-tête de zone** (facultatif, 36 px, filet dessous) : à gauche les onglets (`Tabs placement="content"`, onglet actif souligné) et le bouton + ; ou le titre de la zone en gras. À droite, les actions de la zone. Les en-têtes ont tous la même hauteur : leurs filets s'alignent.
6. **Contenu** : libre, il défile dans la zone.
7. **Boutons d'affichage** : dans la barre du haut d'AppShell, tout à droite, après les actions de l'app ; zone bas, puis zone droite. Un carré coupé en deux, à la verticale pour la droite, à l'horizontale pour le bas ; la moitié de la zone est pleine quand elle est affichée, pâle sinon.

## Variantes
Aucune. Les autres styles (cartes, en-tête gris, encart) ont été écartés (D-598).

## Options
`Workspace` :
| Option | Type | Défaut | Description |
|---|---|---|---|
| `id` | `string` | — (obligatoire) | Clé de mémoire de la page : ouverture et taille de chaque zone. |
| `children` | `Workspace.Zone` | — (obligatoire) | Une zone par emplacement, dans n'importe quel ordre. Une zone absente (module inactif) n'est simplement pas rendue. |

`Workspace.Zone` :
| Option | Type | Défaut | Description |
|---|---|---|---|
| `placement` | `"center" \| "right" \| "bottom"` | — (obligatoire) | Emplacement. |
| `label` | `string` | — (obligatoire) | Nom de la zone : repère accessible, « Afficher {label} », « Redimensionner {label} ». |
| `header` | `boolean` | `true` | `false` : pas d'en-tête, le contenu occupe toute la zone. |
| `title` | `string` | `label` | Titre de l'en-tête sans onglets. |
| `tabs`, `selectedTab`, `onTabChange` | `TabItem[]`, `string`, `(id) => void` | aucun | Onglets de la zone. L'app rend le contenu de l'onglet choisi. |
| `onTabClose` | `(id) => void` | aucun | Fermeture d'un onglet `closable`. |
| `onTabAdd` | `() => void` | aucun | Bouton + « Nouvel onglet » après les onglets. |
| `actions` | `ReactNode` | aucune | Actions de la zone, pour son contenu : `IconButton`, `ActionBar zone="section"`. Les actions de toute la page vont dans la barre du haut. |
| `display` | `"toggle" \| "fixed"` | `"toggle"` | Droite et bas. `fixed` : toujours affichée, sans bouton. |
| `isOpen`, `onOpenChange` | `boolean`, `(open) => void` | mémorisé | Ouverture pilotée par l'app. |
| `defaultOpen` | `boolean` | `true` | Ouverture la première fois ; ensuite, le choix de l'utilisateur. |
| `resizable` | `boolean` | `true` | `false` : simple filet. |
| `defaultSize`, `minSize` | `number` (px) | 420 / 280 à droite, 240 / 120 en bas | Taille de départ et minimale. La taille réglée est mémorisée. |

`useWorkspace()` : dans une zone, `{ open, close, toggle, isOpen }` pour `"right"` ou `"bottom"`. Un élément d'une zone en ouvre une autre : une pièce jointe de la conversation ouvre l'aperçu ; l'app choisit aussi l'onglet (`selectedTab`). Hors d'un `Workspace`, `null`.

## États
| État | Rendu |
|---|---|
| Zone masquée | Ni zone ni filet ; son bouton n'est pas sélectionné. |
| Glisser | Filet `--accent` ; la taille suit le pointeur, bornée par le minimum et la place du centre. |
| Workspace étroit (moins de 720 px) | La zone droite passe au-dessus du centre, contre le bord droit, ombre `--shadow-lg`, 48 px du centre restent visibles ; × dans son en-tête, Échap la ferme. La zone bas reste en place. |

## Comportement
- Ouverture et taille sont mémorisées par `id` de Workspace et par emplacement (`useStoredState`).
- La taille affichée est bornée par la place : la mémoire garde la taille voulue, qui revient quand la fenêtre s'élargit.
- Hors d'AppShell, pas de bouton d'affichage : l'app pilote `isOpen`, ou la zone est `fixed`.
- Les zones ne sont pas montées quand elles sont masquées (AGENTS.md, règle 3).

- Dans le contenu d'`AppShell` sous son bandeau, sans cadre (`contentFrame="none"`, D-599) : 12 px séparent le contenu du centre de la zone droite affichée (hors zone flottante) et de la zone du bas affichée (D-601) ; ces zones sont encadrées sur leurs quatre côtés (D-603). Les cartes ne touchent jamais une zone. La zone du bas touche la sidebar et le bas de la fenêtre, sur toute la largeur du centre, avec un filet en haut (D-606) ; le centre et la zone droite gardent les marges `--pad`. Dans la zone du bas, `Terminal` et `LogViewer` se posent en `appearance="flat"` (D-605).
- Sous `AppShell contentLayout="joined"` (D-608) : style plat à filets d'origine ; les zones touchent les bords droit et bas, le centre touche le menu de gauche. Avec `contentFrame="none"`, le centre pose une marge `--pad` autour de ses blocs. Story `Patterns/AppShell` : `SansCadreAvecZones`.

## Accessibilité
- Chaque zone est une `section` nommée par `label` ; F6 et Maj+F6 passent d'une zone à l'autre (D-350).
- Filet redimensionnable : rôle `separator`, `aria-orientation`, `aria-valuenow`, `aria-valuemin`, `aria-valuemax` ; flèche vers le centre pour agrandir, l'autre pour réduire (16 px), Début et Fin pour les bornes.
- Boutons d'affichage : bascules (`aria-pressed`), nom « Afficher {label} ».
- Onglets : ceux de `Tabs`, reliés au contenu de la zone (`tabpanel`).

## Exclus
- Pas de zone à gauche : la sidebar d'AppShell y est.
- Pas de zone détachée ni de zones déplacées par l'utilisateur d'un emplacement à l'autre.
- Pas de cadre, de fond gris ni de coins arrondis autour d'une zone (D-598).

## Questions ouvertes
Aucune.
