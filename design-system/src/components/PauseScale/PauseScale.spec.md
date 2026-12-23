# PauseScale
Statut : validé (2026-12-23) — Version : depuis 9.2.0
Validation : docs/validation/components/Voix-clavier-v1.html, choix de l'utilisateur (Alexandre), maquette des Réglages essayée et validée le 2026-12-23 (D-837).

## Rôle
Le silence qu'on attend avant d'agir, en secondes. Une ligne par silence, toutes sur la même échelle : ce qu'on dit, le silence qu'on tire, ce qui part.

Ne pas l'utiliser pour :
- une valeur continue ou un volume : prendre `Slider` ;
- des niveaux nommés : prendre `LevelScale` ;
- un seul choix de durées longues (15 s, 1 min) : prendre `SegmentedControl`.

## Anatomie
1. Nom de la ligne, avec son icône.
2. Onde de ce qu'on dit (`SoundWave`).
3. Piste, de 0 à la dernière seconde ; un petit trait sous chaque valeur permise ; une poignée de 15 × 20 px.
4. Valeur choisie (« 1,5 s »).
5. Icône de ce qui part (`endIcon`), estompée si rien ne part tout seul.
6. Sous les lignes, une seule graduation : 0, 1 s, 2 s… puis « au clic ».

## Options
| Option | Type | Défaut | Description |
|---|---|---|---|
| `label` | `string` | — (obligatoire) | Ce que règle l'échelle. Nom du groupe ; il ne s'écrit pas. |
| `rows` | `PauseRow[]` | — (obligatoire) | `id`, `label`, `icon?`, `value`, `stops`, `onChange`, `isDisabled?`. Un silence est un nombre de secondes, ou `null` : un clic décide. |
| `max` | `number` | la plus longue valeur, arrondie | Dernière seconde de l'échelle. |
| `manualLabel` | `string` | aucun | Nom du cran `null` : « au clic ». Obligatoire si une ligne l'a. |
| `endIcon` | `ReactNode` | aucune | Ce qui part après le silence. |

Exclus : `className`, `style` ; une échelle par ligne ; une valeur hors de `stops`.

## États
Repos ; focus clavier (anneau `--focus` autour de la piste) ; ligne désactivée (40 %) ; ligne « au clic » (icône d'envoi à 30 %).

## Comportement
- La poignée va à la valeur permise la plus proche. `onChange` n'est appelée que si la valeur change.
- La même seconde est à la même place sur toutes les lignes : deux silences se comparent.
- `null` est le dernier cran, après la dernière seconde.

## Contenu
Nom de ligne : un mot. Quatre lignes au plus.

## Densité
Lignes de 56 px en web et en desktop.

## Clavier
Un arrêt de Tab par ligne ; flèches : la valeur permise suivante ou précédente ; Origine et Fin : la première, la dernière.

## Accessibilité
`group` nommé par `label` ; chaque piste est un `slider` nommé par sa ligne ; `aria-valuetext` dit la valeur. L'onde, la graduation et l'icône sont décoratives.

## Taille d'écran
Sous 560 px : ni onde, ni icône d'envoi ; la dernière seconde de la graduation laisse sa place à « au clic ».

## Erreurs
Aucune : il n'y a pas de valeur invalide.

## Niveau de réglage
Lignes et valeurs permises : par page. Échelle et dessin : verrouillés.

## Placement
Contenu (`content`) d'une section de `SettingsPage`, sous un titre qui commence la phrase : « Votre phrase part après ».

## Composition
Champ `range` natif (classe `socle-range`), `SoundWave`.

## Décisions
D-835, D-837

## Questions ouvertes
Aucune.
