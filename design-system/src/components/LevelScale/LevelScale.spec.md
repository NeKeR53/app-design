# LevelScale
Statut : validé (2026-12-23) — Version : depuis 9.1.0
Validation : docs/validation/components/ChoiceTiles-v1.html, choix de l'utilisateur (Alexandre), maquette des Réglages essayée et validée le 2026-12-23 (D-831).

## Rôle
Une échelle de niveaux nommés, du plus bas au plus haut, en barres qui montent : combien, avant de lire le mot.

Ne pas l'utiliser pour :
- une valeur continue (volume, seuil) : prendre `Slider` ;
- des choix qui ne vont pas du moins au plus : prendre `SegmentedControl` ;
- une avancée qu'on ne règle pas : prendre `ProgressBar`.

## Anatomie
1. Barres (3 à 7) : 26 px de large, de 10 à 32 px de haut. Celles jusqu'au niveau choisi sont en accent, les autres en `--track`.
2. Texte du niveau choisi, à droite : « Réflexion élevée ».

## Options
| Option | Type | Défaut | Description |
|---|---|---|---|
| `label` | `string` | — (obligatoire) | Ce qu'on dose : « Réflexion ». |
| `levels` | `{ value, label, isDisabled? }[]` | — (obligatoire) | Du plus bas au plus haut, 3 à 7. |
| `value` | `string \| null` | — (obligatoire) | Niveau choisi. `null` : aucune barre pleine, aucun texte. |
| `onChange` | `(value: string) => void` | — (obligatoire) | Appelée à chaque choix, flèches comprises. |
| `formatValue` | `(level) => string` | le libellé, puis le niveau en minuscules | Texte à côté des barres, quand l'accord le demande. |
| `isDisabled` | `boolean` | `false` | Toute l'échelle désactivée. |

Exclus : `className`, `style` ; une valeur entre deux niveaux ; un nombre sur les barres.

## États
| État | Rendu |
|---|---|
| Repos | Barres choisies en accent, autres en `--track`. |
| Survol | La barre visée en `--line-strong` ; son nom en info-bulle. |
| Focus clavier | Anneau `--focus` autour de la barre. |
| Désactivé | 40 %. |

## Comportement
- Un clic sur une barre choisit son niveau, tout de suite (D-007). Toute la hauteur de la ligne se clique.
- La couleur change en `--dur-fast`, sans mouvement si l'utilisateur les réduit.

## Contenu
Niveaux : un ou deux mots, accordés avec le libellé (« Élevée » pour « Réflexion »).

## Densité
Hauteur `--row-h`, 32 px au moins.

## Clavier
Un arrêt de Tab ; les flèches changent de niveau et l'appliquent.

## Accessibilité
`radiogroup` nommé par `label` ; chaque barre est un `radio` nommé par son niveau. Le texte à droite est décoratif : il répète le choix.

## Taille d'écran
Le texte passe sous les barres si la place manque.

## Erreurs
Aucune : il n'y a pas de valeur invalide.

## Niveau de réglage
Niveaux et textes : par page. Dessin : verrouillé.

## Placement
Ligne `level` de `SettingsPage`, ou `scale` d'une ligne `selects`, après le menu du modèle.

## Composition
`RadioGroup` de React Aria.

## Décisions
D-007, D-831

## Questions ouvertes
Aucune.
