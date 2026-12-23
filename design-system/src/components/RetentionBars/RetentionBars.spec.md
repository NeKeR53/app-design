# RetentionBars
Statut : validé (2026-12-23) — Version : depuis 9.3.0
Validation : docs/validation/components/Temps-v1.html, choix de l'utilisateur (Alexandre), maquette des Réglages essayée et validée le 2026-12-23 (D-843).

## Rôle
Des barres dans le temps, et une poignée : jusqu'où l'on garde tout, et ce qui reste ensuite.

Ne pas l'utiliser pour :
- une valeur sans rapport avec le temps : prendre `Slider` ;
- lire des chiffres : prendre `Chart` ;
- choisir un jour : prendre `HistoryBars`.

## Anatomie
1. Barres de 150 px au plus, une par période, 3 px d'écart. Gardées en entier : accent ; plus anciennes : `--track`.
2. Trait de 2 px et poignée de 20 × 28 px, en `--fg`.
3. Dessous : ce qui reste des anciennes à gauche, ce qui reste des récentes et la durée à droite.

## Options
| Option | Type | Défaut | Description |
|---|---|---|---|
| `label` | `string` | — (obligatoire) | Ce que règle la poignée ; nom accessible. |
| `values` | `number[]` | — (obligatoire) | De la plus ancienne à la plus récente. |
| `span` | `number` | — (obligatoire) | Durée de toutes les barres, dans l'unité des `stops` : 365 jours. |
| `stops` | `{ value, label }[]` | — (obligatoire) | Durées permises, de la plus courte à la plus longue : 90, « 3 mois ». |
| `value` | `number` | — (obligatoire) | Durée choisie. |
| `onChange` | `(value: number) => void` | — (obligatoire) | Au relâché, et à chaque touche. |
| `oldLabel / recentLabel` | `string` | — (obligatoire) | « L'essentiel, pour toujours » ; « Les textes complets ». |
| `isWorking` | `boolean` | `false` | On range en ce moment : une vague passe sur les barres. |
| `isDisabled` | `boolean` | `false` | Réglage inactif. |

Exclus : `className`, `style` ; un axe, des graduations ; une durée hors de `stops` ; un clic sur une barre.

## États
Repos, glissé, focus clavier (anneau sur la poignée), rangement en cours, rien encore (barres au plus bas), désactivé (40 %).

## Comportement
- Rien n'est changé avant le relâché : garder moins longtemps peut effacer. Si c'est définitif, l'app demande confirmation dans `onChange`.
- Seule la poignée se tire : un clic sur les barres ne change rien.
- Si l'utilisateur réduit les mouvements, pas de vague.

## Contenu
Durées en toutes lettres : « 3 mois ». Une barre par semaine pour un an.

## Densité
La même en web et en desktop.

## Clavier
Un arrêt de Tab. Gauche ou haut : garder plus longtemps ; droite ou bas : moins ; Origine et Fin : la plus courte, la plus longue.

## Accessibilité
`slider` nommé par `label` ; `aria-valuetext` dit la durée. Barres et phrases du dessous sont décoratives.

## Taille d'écran
Écart de 1 px entre les barres.

## Erreurs
Aucune : il n'y a pas de valeur invalide.

## Niveau de réglage
Valeurs et durées permises : par page. Dessin : verrouillé.

## Placement
Contenu (`content`) de la première section d'une rubrique.

## Composition
Rien.

## Décisions
D-204, D-843

## Questions ouvertes
Aucune.
