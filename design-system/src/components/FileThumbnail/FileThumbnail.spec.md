# FileThumbnail
Statut : validé (2026-12-22) — Version : depuis 8.0.0
Validation : validé par l'utilisateur le 2026-12-22 (maquette), D-782

## Rôle
Un fichier produit par un agent ou par l'app, en vignette. Le même objet à deux endroits : dans le fil d'une conversation, à droite du texte qui l'annonce, et dans le suivi (`ActivityPanel`).
Ne pas l'utiliser pour :
- une pièce jointe avant l'envoi : prendre `AttachmentChip` ;
- une image à agrandir sur place : prendre `ImageThumbnail` ;
- une liste de fichiers à parcourir ou à trier : prendre `Table` ou `List`.

## Anatomie
1. **Cadre** : fond `--bubble`, trait `--line`, rayon `--radius-md`. 92 px de haut (`md`), 78 px (`sm`).
2. **Dessin** : la sorte de fichier, en traits pâles de l'accent, avec un détail plein. Une image (`src`) se montre elle-même, recadrée par le haut.
3. **Nom** : `--fs-md`, `--fw-medium`, 6 px dessous, sur une ligne.

`FileThumbnailGrid` : liste nommée, colonnes d'au moins 114 px, 12 px entre deux, 16 px entre deux rangées. Deux colonnes dans un panneau de 280 à 400 px.

## Variantes
| `size` | Usage |
|---|---|
| `md` (défaut) | Dans une grille : prend toute sa colonne. |
| `sm` | Dans le fil : 150 px de large. |

## Options
`FileThumbnail` :
| Option | Type | Défaut | Description |
|---|---|---|---|
| `name` | `string` | — (obligatoire) | Nom, extension comprise. |
| `kind` | `"document" \| "pdf" \| "sheet" \| "slides" \| "image" \| "page" \| "code" \| "media" \| "other"` | tiré de l'extension | Choisit le dessin. |
| `src` | `string` | aucune | Image montrée à la place du dessin. |
| `onPress` | `() => void` | aucun | Ouvre le fichier. Sans lui, pas de bouton. |
| `isSelected` | `boolean` | `false` | Le fichier est ouvert à droite. |
| `size` | `"md" \| "sm"` | `"md"` | Taille. |

`FileThumbnailGrid` : `label` (obligatoire), `items` (`FileThumbnailItem[]` : les options ci-dessus sans `size`, plus `id`), du plus récent au plus ancien.

## Exclus
- Pas de taille ni de date sous le nom : pas de ligne « libellé : valeur ».
- Pas d'action sur la vignette : elles sont là où le fichier s'ouvre.
- Pas de `className` ni de `style`.

## États
| État | Rendu |
|---|---|
| Survol | Trait `--accent`. |
| Ouvert (`isSelected`) | Trait `--accent`, `aria-current`. |
| Focus clavier | Anneau commun. |
| Image illisible | Le dessin de sa sorte. |

## Comportement
| Règle | Niveau de réglage | Test (story) |
|---|---|---|
| Le dessin suit l'extension ; une image se montre | réglable (`kind`, `src`) | `Sortes` |
| Un clic, Entrée ou Espace ouvre ; le nom coupé est en info-bulle | verrouillé | `ADroiteDuTexte` |
| Une image illisible laisse la place au dessin | verrouillé | `Etats` |
| Dans une grille, un fichier nouveau se pose, les autres glissent ; rien si le système demande moins d'animations | verrouillé | `Arrivee` |

## Contenu
Le nom du fichier, tel quel.

## Densité
Cadre de même taille dans les deux densités ; le nom suit `--fs-md`.

## Clavier
Un arrêt de Tab par vignette. Entrée ou Espace ouvre.

## Accessibilité
Bouton nommé par le nom du fichier. Le dessin et l'image sont décoratifs. La grille est une liste nommée.

## Taille d'écran
Identique. Sous 240 px, la grille passe sur une colonne.

## Erreurs
Un fichier qui ne s'ouvre pas : l'app le dit là où elle l'ouvre.

## Placement
Dans le fil : la vignette `sm` à droite du texte, alignée en haut, 20 px d'écart. Dans la zone droite : `ActivityPanel`.

## Composition
`OverflowTooltip` (nom coupé).

## Décisions
D-782, D-787

## Questions ouvertes
Aucune.
