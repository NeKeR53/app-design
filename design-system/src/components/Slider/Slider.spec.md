# Slider
Statut : validé (2026-11-23) — Version : depuis 1.0.0
Validation : docs/validation/components/Nouveaux-P4-v1.html (SL1, option A)
Poignée carrée et valeur sur une ligne : depuis 9.2.0 — docs/validation/components/Voix-clavier-v1.html, choix de l'utilisateur (Alexandre), 2026-12-23 (D-835).

## Rôle
`Slider` règle une valeur approximative dans une étendue : un seuil d'alerte, un volume, une opacité, une fourchette de prix.
Ne pas l'utiliser pour :
- une valeur exacte (quantité, montant, durée précise) : prendre `NumberField` ;
- un choix parmi quelques options, ou une échelle de niveaux nommés (Faible, Moyen, Élevé) : prendre `LevelScale` (D-831), `RadioButtonGroup` ou `Select` (D-454). `formatValue` en mots décrit une valeur continue (« Fort »), jamais des crans nommés ;
- montrer un avancement : prendre `ProgressBar`.

## Anatomie
1. **Ligne du haut** : libellé à gauche (`--fs-sm`, `--fw-medium`, comme `Field`), valeur à droite (`--fs-sm`, `--fg-2`, chiffres tabulaires), formatée par `formatOptions`, ou en mots par `formatValue`.
2. **Piste** : 5 px de haut, `--track`, rayon plein ; zone cliquable de 20 px de haut (D-835).
3. **Partie remplie** : `--primary` (`--fg` par défaut), du début à la poignée, ou entre les deux poignées.
4. **Poignée** : carrée, 15 × 20 px, rayon 5 px, `--primary`, détachée de la piste par 3 px de `--surface` (D-835).
5. **Aide** (facultative) : sous la piste, `--fs-sm`, `--fg-3`.

## Variantes
| Valeur | Rendu |
|---|---|
| Un nombre | Une poignée. |
| `[début, fin]` | Deux poignées ; la partie remplie va de l'une à l'autre ; la valeur affichée est « 20–80 € ». |

## Options
| Option | Type | Défaut | Description |
|---|---|---|---|
| `label` | `string` | — (obligatoire) | Libellé et nom accessible. |
| `hideLabel` | `boolean` | `false` | Libellé masqué à l'écran ; la valeur reste affichée. |
| `description` | `string` | aucune | Aide sous la piste. |
| `value` / `defaultValue` | `number \| [number, number]` | `minValue` | Valeur ; un tableau donne deux poignées. |
| `onChange` | `(value) => void` | aucun | À chaque déplacement : pour l'aperçu. |
| `onChangeEnd` | `(value) => void` | aucun | Au relâché et à chaque touche : pour enregistrer. |
| `minValue` / `maxValue` | `number` | `0` / `100` | Étendue. |
| `step` | `number` | `1` | Pas des flèches ; Page haut / bas : dix pas. |
| `formatOptions` | `Intl.NumberFormatOptions` | aucun | Format affiché et lu : pourcentage, devise, unité. |
| `formatValue` | `(value) => string` | aucun | Texte affiché et lu (`aria-valuetext`) à la place du nombre : une échelle courte en mots (« Faible », « Moyen »…). Prime sur `formatOptions` (D-380). |
| `showSteps` | `boolean` | `false` | Un cran sur la piste par pas (20 au plus), pour une échelle discrète (D-380). |
| `layout` | `"stacked" \| "inline"` | `stacked` | `inline` : la valeur au bout de la piste, en `--fs-md` semi-gras ; `width` est la largeur de la piste (D-835). |
| `start` / `end` | `ReactNode` | aucun | Aux deux bouts de la piste (`inline`) : « Lente » et « Rapide », un petit et un grand « A ». Décoratifs. |
| `hideValue` | `boolean` | `false` | La valeur ne s'écrit pas (`inline`) quand les deux bouts suffisent ; elle reste lue. |
| `isDisabled` | `boolean` | `false` | Désactivé. |
| `width` | `FieldWidth` | `"md"` | Largeur (D-133). |
| `name` | `string` | aucun | Nom dans le formulaire envoyé. |

## Exclus
- Jamais pour une valeur exacte : `NumberField` (D-366).
- Pas de champ de saisie à côté de la piste, pas de graduations ni de bulle au-dessus de la poignée.
- Pas de curseur vertical.
- Pas de « (facultatif) » : un curseur a toujours une valeur.
- Pas de `className` ni de `style`.

## États
| État | Rendu |
|---|---|
| Repos | Piste `--track`, remplie et poignée `--primary`. |
| Focus clavier | Anneau `--focus` de 2 px autour de la poignée (D-337). |
| Désactivé | 40 % ; la poignée ne bouge pas. |

## Comportement
| Règle | Niveau de réglage | Test (story) |
|---|---|---|
| Libellé au-dessus, valeur formatée à droite ; piste de 5 px `--track` ; remplie `--primary` ; poignée de 15 × 20 px (D-366, D-835) | verrouillé | `Anatomie` |
| Flèches : un pas ; Page haut / bas : dix pas ; Origine / Fin : minimum / maximum ; anneau de focus (D-366) | verrouillé | `Clavier` |
| `onChange` suit le geste ; `onChangeEnd` arrive au relâché, et à chaque touche (D-366) | verrouillé | `EnregistrementAuRelache` |
| Deux poignées nommées « Minimum » et « Maximum » ; elles ne se croisent pas | réglable (valeur `[a, b]`) | `Plage` |
| Désactivé : 40 %, aucun déplacement | réglable (`isDisabled`) | `Desactive` |

## Contenu
- Libellé : ce qu'on règle (« Seuil d'alerte », « Opacité »).
- Valeur : toujours formatée (« 60 % », « 20–80 € ») ; pas de valeur brute de 0 à 1.
- Enregistrement : dans `onChangeEnd`, jamais dans `onChange` (une requête par geste, pas une par pixel).

## Densité
Hauteurs fixes (piste 5 px, poignée et zone 20 px) ; écart de 4 px entre les lignes, comme `Field`.

## Clavier
- Tab : chaque poignée.
- ← ↓ / → ↑ : un pas. Page bas / Page haut : dix pas. Origine / Fin : minimum / maximum (ou la borne de l'autre poignée).

## Accessibilité
- Chaque poignée est un `slider` (champ `range` caché) nommé par le libellé ; en plage, « Minimum » et « Maximum » sont ajoutés (i18n `sliderMinimum`, `sliderMaximum`).
- `aria-valuetext` reprend la valeur formatée.
- L'aide est la description de chaque poignée.
- La valeur affichée (`output`) n'est pas annoncée en direct : le lecteur d'écran lit déjà la poignée.

## Taille d'écran
Largeur `md` (240 px) par défaut ; toute la largeur sur mobile (D-133). Glisser au doigt marche sur la poignée et sur la piste.

## Erreurs
Aucune : la valeur reste dans l'étendue.

## Placement
Formulaire de réglages, panneau de filtres, ligne de réglage. Libellé au-dessus (D-022).

## Composition
`Slider`, `Label`, `SliderOutput`, `SliderTrack`, `SliderFill`, `SliderThumb` de React Aria ; `fieldRoot` de `Field`.

## Décisions
D-022, D-133, D-337, D-356, D-366, D-835.

## Questions ouvertes
Aucune.
