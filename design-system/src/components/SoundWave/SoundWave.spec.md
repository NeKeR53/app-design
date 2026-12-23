# SoundWave
Statut : validé (2026-12-23) — Version : depuis 9.2.0
Validation : docs/validation/components/Voix-clavier-v1.html, choix de l'utilisateur (Alexandre), maquette des Réglages essayée et validée le 2026-12-23 (D-836).

## Rôle
L'onde d'un son en barres : on voit qu'une voix est là, ou ce que le micro entend.

Ne pas l'utiliser pour :
- écouter une voix : prendre `VoicePreview` ;
- des valeurs à lire : prendre `Chart` ;
- dire que l'assistant écoute, hors de sa page : prendre `FloatingPill`.

## Anatomie
1. Barres verticales, centrées, qui prennent toute la largeur. Un seul tracé SVG, quel que soit leur nombre.

## Options
| Option | Type | Défaut | Description |
|---|---|---|---|
| `levels` | `number[]` (0 à 1) | une forme dessinée | Niveaux, du plus ancien au plus récent ; les derniers à droite, un silence à gauche. |
| `meter` | `SoundMeter` | aucun | Le son en direct, à la place de `levels` : l'onde se redessine seule, 10 fois par seconde au plus, sans rendu React (D-858). Garder le même objet. |
| `seed` | `string` | aucun | Choisit la forme dessinée : la même pour une même voix. |
| `bars` | `number` | `64` | Nombre de barres. |
| `tone` | `"accent" \| "muted"` | `accent` | En accent : le son est là. En `--line-strong` : au repos. |
| `size` | `"sm" \| "md"` | `md` | 28 ou 44 px de haut. |
| `label` | `string` | aucun | Nom, si l'onde est seule à dire quelque chose. |

Exclus : `className`, `style` ; une animation propre : elle ne bouge que si `levels` ou `meter` change.

## États
Au repos (`muted`), présente (`accent`). Un silence garde une petite barre.

## Comportement
- L'app envoie de nouveaux `levels`, 10 à 15 fois par seconde au plus. Un son qui dure passe par `meter`.
- Ouvrir une page n'ouvre jamais le micro : sans écoute en cours, donner la forme dessinée ou des niveaux vides.

## Contenu
Rien à écrire.

## Densité
La même en web et en desktop.

## Clavier
Aucun arrêt.

## Accessibilité
Décorative sans `label` ; avec lui, `role="img"`.

## Taille d'écran
Les barres s'affinent avec la largeur.

## Erreurs
Aucune.

## Niveau de réglage
Niveaux, nombre de barres et ton : par page.

## Placement
À côté d'un interrupteur de micro (`aside` d'une ligne `switch`), dans `VoicePreview` et `PauseScale`.

## Composition
Rien.

## Décisions
D-858, D-836

## Questions ouvertes
Aucune.
