# CheckTiles
Statut : validé (2026-12-23) — Version : depuis 9.3.0
Validation : docs/validation/components/Temps-v1.html, choix de l'utilisateur (Alexandre), maquette des Réglages essayée et validée le 2026-12-23 (D-845).

## Rôle
Plusieurs choix à la fois, en tuiles : ce qui est pris se voit d'un coup d'œil.

Ne pas l'utiliser pour :
- un seul choix : prendre `ChoiceTiles` ou `SegmentedControl` ;
- des choix à expliquer par une phrase : prendre `CheckboxGroup` ;
- plus de 30 choix : prendre `ListPage` ou un `Select` multiple.

## Anatomie
1. `md` : tuiles de 46 px en colonnes de 168 px au moins : icône en tuile de 26 px, nom, coche en accent.
2. `sm` : mots courts qui se suivent, la coche avant le mot ; sans coche, le mot se centre dans la même largeur.

## Options
| Option | Type | Défaut | Description |
|---|---|---|---|
| `label` | `string` | — (obligatoire) | Ce qu'on coche ; nom du groupe. |
| `hideLabel` | `boolean` | `false` | Ne l'écrit pas. |
| `options` | `CheckTile[]` | — (obligatoire) | `id`, `label`, `icon?`, `hue?`, `isDisabled?`. |
| `value` | `string[]` | — (obligatoire) | Choix cochés. |
| `onChange` | `(value: string[]) => void` | — (obligatoire) | Tous les choix cochés. |
| `CheckTile.isAgent` | `boolean` | `false` | Un agent : son icône sans tuile, à 26 px (D-880). |
| `size` | `"sm" \| "md"` | `md` | Tuiles, ou mots. |
| `isDisabled` | `boolean` | `false` | Tout le groupe. |

Exclus : `className`, `style` ; une description par tuile ; « tout cocher ».

## États
Cochée : fond `--soft`, texte plein, coche. Non cochée : fond transparent, texte `--fg-2`, icône à 40 %. Survol, focus, désactivée.

## Comportement
- La coche garde sa place : cocher ne déplace rien.

## Contenu
Nom : 1 à 3 mots, coupé avec « … ».

## Densité
`sm` suit `--btn-h-sm`.

## Clavier
Un arrêt de Tab par tuile ; Espace coche.

## Accessibilité
`group` nommé par `label` ; chaque tuile est une case à cocher.

## Taille d'écran
Deux colonnes, puis une.

## Erreurs
Aucune.

## Niveau de réglage
Choix : par page. Dessin : verrouillé.

## Placement
Ligne `checks` de `SettingsPage`.

## Composition
`CheckboxGroup` de React Aria.

## Décisions
D-845

## Questions ouvertes
Aucune.
