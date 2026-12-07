# SortableList
Statut : validé (2026-12-07) — Version : depuis 1.78.0
Validation : demande d'Alexandre, « zéro ligne de CSS custom » dans Alfred (2026-12-07), choix délégués

## Rôle
Des lignes au contenu libre (titre, champs, menu) que l'utilisateur range lui-même : les pages d'un module, les onglets d'une page.
Ne pas l'utiliser pour : une liste qu'on sélectionne ou qu'on ouvre (`List` avec `onMove`), un tableau (`Table`), les sections d'un panneau (`Drawer`).

## Options
| Option | Type | Défaut | Description |
|---|---|---|---|
| `items` | `{ id }[]` | — (obligatoire) | Éléments, dans l'ordre de l'app. |
| `label` | `string` | — (obligatoire) | Nom accessible de la liste. |
| `itemLabel` | `(item) => string` | — (obligatoire) | L'élément dans une phrase ; la poignée s'appelle « Déplacer … ». |
| `renderItem` | `(item, { handle, index }) => ReactNode` | — (obligatoire) | Contenu de la ligne ; `handle` se pose au début. |
| `onReorder` | `(ids, movedId) => void \| Promise` | aucun | Nouvel ordre ; une promesse rejetée remet l'ordre d'avant. Sans lui, pas de poignée. |
| `divided` | `boolean` | `true` | Trait `--line` entre deux lignes. |
| `isDisabled` | `boolean` | `false` | Poignées inactives. |
| `nested` | `boolean` | `false` | Retrait de 24 px. |

## Exclus
Pas de sélection, pas de glisser d'une liste à l'autre, pas d'indicateur de dépôt : la ligne prend sa place pendant le glisser.

## Comportement
| Règle | Niveau de réglage | Test (story) |
|---|---|---|
| Poignée `DragHandle` au début de chaque ligne quand `onReorder` est donné et qu'il y a deux lignes ou plus (D-585) | verrouillé | `Ranger` |
| Au glisser, la ligne suit le pointeur (aperçu) et l'ordre change en direct ; la ligne d'origine à 40 % | verrouillé | `Ranger` |
| Au clavier : Espace saisit, flèches déplacent, Entrée dépose ; la position est annoncée | verrouillé | `Ranger` |

## Accessibilité
`ul` nommée, une `li` par élément, poignée nommée « Déplacer … », annonce polie de la position.

## Décisions
D-492, D-585
