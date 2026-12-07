# NodeDiagram
Statut : validé (2026-12-07) — Version : 1.67.0
Validation : demande d'Alexandre (OneApp, schéma C4 du dossier d'architecture en pleine hauteur), 7 décembre 2026

## Rôle
`NodeDiagram` dessine un schéma de blocs reliés par des flèches : vue C4 (contexte, conteneurs, composants), flux entre systèmes, dépendances. L'app place les blocs et trace les flèches ; le composant les dessine, zoome, et rend les blocs et les flèches cliquables, déplaçables et reliables.

Ne pas l'utiliser pour :
- un diagramme décrit en texte (Mermaid) : prendre `MermaidDiagram` (`socle-ui/mermaid`) ;
- une arborescence : prendre `TreeView` ;
- des valeurs chiffrées : prendre `Chart`.

## Anatomie
1. **Cadre** : bord `--line`, rayon `lg`, fond `--surface`. Il défile quand le schéma est zoomé.
2. **Barre d'outils** (facultative) : en haut à droite du cadre, posée dessus ; bord `--line`, fond `--surface`. `IconButton`, `DropdownMenu` ou `Popover` de l'app.
3. **Cadre du système** (facultatif) : rectangle pointillé `--accent` à 4 % ; titre en gras puis sa nature (« [Système logiciel] ») en `--fg-2`.
4. **Bloc** : rectangle à coins de 6 px, fond `--surface`, bord `--accent` ; type en `--fg-2` (`text-sm`), titre en gras (`text-md`), détail en `--fg-2`. Externe : bord `--fg-3` pointillé. À compléter : bord `--danger`.
5. **Flèche** : trait `--fg`, pointe pleine ; verbe en `text-sm`, détouré du fond pour rester lisible sur un trait.
6. **Pastille de liaison** (avec `onConnect`) : rond `--accent` au bord droit du bloc, visible au survol.
7. **Bouton de zoom** (zoomé) : en haut à gauche, collant, « 120 % · Ajuster ».

## Options
| Option | Type | Défaut | Rôle |
|---|---|---|---|
| `label` | `string` | — (obligatoire) | Nom du schéma (lecteurs d'écran). |
| `nodes` | `DiagramNode[]` | — (obligatoire) | Blocs placés : `id`, `x`, `y`, `title`, `kicker?`, `detail?`, `tone?` (`default`, `external`, `missing`). |
| `edges` | `DiagramEdge[]` | `[]` | Flèches : `source`, `target`, `points` (2 ou plus), `label?`, `title?`, `labelAt?`. |
| `boundary` | `DiagramBoundary` | aucun | Cadre pointillé autour d'une partie des blocs. |
| `nodeSize` | `{ width, height }` | — (obligatoire) | Taille commune des blocs. |
| `width`, `height` | `number` | — (obligatoire) | Taille du dessin, en unités du schéma. |
| `fill` | `boolean` | `false` | Le cadre remplit la hauteur de son parent (`Page fill`) ; le dessin s'y ajuste entier. Sinon, 550 px au plus. |
| `toolbar` | `ReactNode` | aucun | Outils en haut à droite. |
| `empty` | `{ title, description? }` | « Schéma vide » | État vide, dans un cadre pointillé. |
| `onSelectNode`, `onSelectEdge` | `(id) => void` | aucun | Clic ou Entrée sur un bloc, une flèche. |
| `onConnect` | `(source, target) => void` | aucun | Glisser de la pastille d'un bloc vers un autre. |
| `onMove` | `(id, point) => void` | aucun | Bloc glissé, ou Alt+flèche (deux pas de grille) ; posé sur la grille. |
| `grid` | `number` | `10` | Pas de la grille. |

## États
| État | Rendu |
|---|---|
| Survol, focus d'un bloc ou d'une flèche cliquable | Bord ou trait `--accent`, 2 px. |
| Liaison en cours | Trait pointillé `--accent` du bloc au pointeur ; bloc visé bordé `--accent` 2,5 px. |
| Zoomé (Ctrl+molette) | Le dessin garde sa taille, le cadre défile ; bouton « Ajuster » pour revenir. |
| Vide | `EmptyState` compact dans un cadre pointillé. |
| Couleurs forcées | Blocs `Canvas` bordés `CanvasText`, focus `Highlight`. |

## Comportement
- Clic ou Entrée ouvre un bloc ou une flèche. Un glisser ne compte pas comme un clic.
- Glisser un bloc le déplace ; relâché, il se pose sur la grille. Échap annule un glisser ou une liaison.
- Alt+flèches déplace le bloc qui a le focus de deux pas de grille.
- Ctrl+molette zoome autour du pointeur, de 30 % à 300 %.
- Le texte coupé (titre à 34 caractères, détail à 40, verbe à 32) est entier dans l'info-bulle.
- La légende cachée liste les flèches (« A → B : verbe ») pour les lecteurs d'écran.

## Contenu
Verbe d'action sur chaque flèche (« Appelle », « Lit et écrit »). Type du bloc en un ou deux mots.

## Densité
Identique dans les deux densités : la taille vient du dessin.

## Clavier
Tab passe d'un bloc et d'une flèche cliquables aux suivants ; Entrée ou Espace ouvre ; Alt+flèches déplace ; Échap annule un glisser.

## Règles
| Règle | Statut | Story |
|---|---|---|
| Blocs, flèches, cadre et barre d'outils ; clic, Entrée, Alt+flèche (D-562) | verrouillé | `ParDefaut` |
| `fill` : le cadre remplit la hauteur du parent, le dessin s'y ajuste (D-562) | verrouillé | `PleineHauteur` |
| Vide : état vide dans un cadre pointillé ; la barre d'outils reste | verrouillé | `Vide` |
