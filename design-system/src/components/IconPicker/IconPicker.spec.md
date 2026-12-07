# IconPicker
Statut : validé (2026-12-07) — Version : depuis 1.71.0
Validation : demande d'Alexandre depuis OneApp (apparence d'un produit), 7 décembre 2026 (D-567).

## Rôle
`IconPicker` choisit une icône dans une grille de vignettes ; `HuePicker` choisit une teinte d'identité (`--hue-*`). Ils servent à l'apparence d'un objet : l'icône et la couleur d'un produit, l'icône d'une commande ou d'un environnement.
Ne pas les utiliser pour :
- une couleur libre ou une série de graphique : prendre `ColorPicker` ;
- 2 à 7 choix avec libellé : prendre `SegmentedControl` ou `RadioButtonGroup` ;
- une longue liste : prendre `Select` ou `ComboBox`.

## Anatomie
1. Libellé : `--fs-sm`, `--fw-medium`, au-dessus de la grille (8 px). Jamais de mention « facultatif » : un choix a toujours une valeur. `hideLabel` le cache à l'écran.
2. Grille : vignettes en ligne, retour à la ligne, écart de 4 px.
3. Vignette : 32 px (`sm` : 28 px), `--radius-md`, bord 1 px transparent ; icône `--fg-2` centrée.
4. Pastille (`HuePicker`) : rond de 18 px (`sm` : 16 px) de la teinte.
5. Info-bulle : le nom de la vignette, après 500 ms de survol ou tout de suite au focus clavier.

## États
| État | Rendu |
|---|---|
| Repos | Bord transparent, icône `--fg-2`. |
| Survol | Fond `--hover`, icône `--fg`. |
| Choisie | Bord `--accent`, fond `--selected`, icône `--accent`. |
| Focus clavier | Anneau de focus du socle. |
| Désactivée | Opacité 40 %. |
| Couleurs forcées | Bord `Highlight` sur la vignette choisie ; pastilles en `CanvasText`, le nom reste lu. |

## Options — IconPicker
| Option | Type | Défaut | Description |
|---|---|---|---|
| `label` | `string` | — (obligatoire) | Libellé et nom du groupe. |
| `hideLabel` | `boolean` | `false` | Cache le libellé à l'écran ; il reste le nom accessible. |
| `options` | `{ value; label; icon; isDisabled? }[]` | — (obligatoire) | Icônes proposées ; `label` est le nom lu et l'info-bulle. |
| `value` / `defaultValue` | `string \| null` | — | Valeur choisie (contrôlé ou non). `null` : aucune. |
| `onChange` | `(value: string) => void` | — | Appelé dès qu'une vignette est choisie. |
| `size` | `"md" \| "sm"` | `"md"` | 32 px, ou 28 px en zone dense. |
| `isDisabled` | `boolean` | `false` | Désactive tout le groupe. |

## Options — HuePicker
Mêmes options, sauf `options`, remplacée par `hues` (`Hue[]`, défaut : les 8 teintes de `HUES`). `value` et `onChange` portent une `Hue`.

## Clavier et accessibilité
- Rôle `radiogroup` nommé par le libellé ; chaque vignette est un `radio` nommé.
- Un seul arrêt de Tab : la vignette choisie, sinon la première.
- ← → ↑ ↓ déplacent le focus et choisissent ; Début et Fin vont aux bouts.

## Exemple
```tsx
<IconPicker label="Icône du produit" hideLabel options={icons} value={icon} onChange={setIcon} />
<HuePicker label="Couleur du produit" value={color} onChange={setColor} />
```
