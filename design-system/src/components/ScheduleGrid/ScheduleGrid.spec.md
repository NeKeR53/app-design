# ScheduleGrid
Statut : validé (2026-12-07) — Version : depuis 1.82.0
Validation : demande d'Alexandre, « zéro CSS et zéro style en ligne » dans OneApp (2026-12-07) ; rendu repris du planning de OneApp, déjà en usage

## Rôle
Frise de planning : une colonne de libellés, puis une colonne par jour. L'app pose ses en-têtes de période et de jours, ses lignes (libellé et piste), ses barres de travail, ses jalons et ses repères ; la grille les place et les dessine.
Ne pas l'utiliser pour : un tableau de données (`Table`), un agenda heure par heure, une liste d'événements (`EventTimeline`).

## Anatomie
1. **Case du coin** (`Corner`) : en haut à gauche, sur les deux lignes d'en-tête ; un choix de regroupement par exemple.
2. **En-têtes** : `Period` (un mois, sur `span` jours, filet fort au 1er) puis un `Day` par jour (`scale` : `days`, `months`, `year` ; aujourd'hui en `--danger`).
3. **Ligne des jalons** (`Milestones`) : libellé, puis les `Milestone` (losange, nom coupé à la place jusqu'au suivant, alerte).
4. **Bandes** (`Band`) : titre d'un groupe sur toute la largeur, fond `--surface-side`.
5. **Lignes** : `Label` (bouton facultatif, sélection) puis `Track` (cases `Slot` du jour : travaillé, non travaillé, absence, hors présence ; puis les `Bar`).
6. **Repères** (`Marker`) : aujourd'hui (trait `--danger`) et jalons (tirets de la couleur du jalon) sur toutes les lignes.

## Options
| Option | Type | Défaut | Description |
|---|---|---|---|
| `days` | `number` | — (obligatoire) | Jours montrés : autant de colonnes de même largeur. |
| `labelWidth` | `number` | `200` | Colonne des libellés, en px. |
| `pannable` / `isPanning` | `boolean` | `false` | Curseur main : la grille se fait glisser pour changer de période ; main fermée pendant le glisser. |
| `rootRef`, `onKeyDown`, `aria-label`, `data-*` | | | Passés à la grille (`section`). |
| `Track` `variant` / `isDropTarget` | `"default" \| "pool"` / `boolean` | `default` | `pool` : ligne « à planifier », filet fort dessous. Cible d'un glisser : fond `--row-selected`. |
| `Slot` `column`, `status`, `edge` | `number`, `working \| non-working \| absence \| outside-presence`, `none \| week \| month` | | Case d'un jour et son filet de gauche. |
| `Bar` `column`, `span`, `offset`, `duration` | `number` | | Jours couverts et place de la barre dans ces jours (fractions comprises). |
| `Bar` `tone`, `isLate`, `isDragging`, `dense` | `remaining \| history \| pool`, `boolean` | `remaining` | Prévu (plein `--primary`), passé (`--hover`), à planifier (tirets) ; en retard : cadre et coin `--warning` ; estompée pendant son glisser ; fine sans texte. |
| `Milestone` `day`, `status`, `isSelected`, `maxWidth`, `compact` | | | Jour du jalon, `on-track \| late \| neutral`, choisi (souligné), place en px, losange seul. |
| `Marker` `day`, `kind`, `status`, `isSelected` | | | Repère au milieu d'un jour : `today` ou `milestone`. |
| `Label` `onPress`, `isSelected` | | | Toute la case est un bouton (clic, Entrée, Espace) ; sélection en `--row-selected`. |

`Bar` et `Milestone` sont des boutons natifs : l'app y met son libellé, son glisser, ses touches et son menu.

## Exclus
- Pas de glisser des barres dans Socle : l'app le fait, la grille marque la barre (`isDragging`) et la ligne cible (`isDropTarget`).
- Pas d'heures dans un jour, pas de dépendances entre barres.
- Pas de `className` ni de `style`.

## Comportement
| Règle | Niveau de réglage | Test (story) |
|---|---|---|
| Colonnes des jours de même largeur, colonne des libellés fixe (D-591) | verrouillé | `Planning` |
| Barre placée au jour près, fractions comprises (D-591) | verrouillé | `Planning` |
| Jalon et repère au milieu de leur jour (D-591) | verrouillé | `Planning` |
| Le libellé bouton répond au clic, à Entrée et à Espace | verrouillé | `Planning` |
| Les repères passent derrière les barres (prévue, passée, à planifier, choisie) et restent visibles sur les cases, les bandes et la ligne des jalons | verrouillé | `ReperesDerriere` |

## Accessibilité
`section` nommée ; barres et jalons sont des boutons natifs nommés par l'app ; aujourd'hui porte `aria-current="date"` ; repères `aria-hidden`.

## Contraste élevé
Barres prévues en `Highlight`, passées et à planifier en tirets `ButtonText`, retard en double cadre `Mark`, absences en tirets.

## Contient
Rien d'autre : l'app y pose `Button`, `DropdownMenu`, `EmptyState`.
