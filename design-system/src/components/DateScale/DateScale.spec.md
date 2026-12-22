# DateScale
Statut : validé (2026-12-22) — Version : depuis 8.0.0
Validation : validé par l'utilisateur le 2026-12-22 (maquette) (D-811).

## Rôle
Montre où l'on en est entre deux dates : la validité d'un devis, une période d'essai.
Ne pas l'utiliser pour :
- une date seule : prendre `FormattedValue type="date"` ;
- un avancement de travail : prendre `ProgressBar` ou `ProgressSteps`.

## Anatomie
1. Piste de 6 px, `--track`, pleine jusqu'à la date du jour.
2. Curseur carré de 14 px, cerné de 2,5 px de `--surface`. Il ne sort jamais de la piste.
3. Dessous : date de début, phrase au milieu en semi-gras, date de fin.

## Variantes
Aucune.

## Options
| Option | Type | Défaut | Description |
|---|---|---|---|
| `start` / `end` | `Date \| string \| number` | — (obligatoires) | Les deux dates. |
| `value` | `Date \| string \| number` | maintenant | Où l'on en est. |
| `label` | `string` | — (obligatoire) | Ce que dit l'échelle : « Expire demain ». |
| `tone` | `"accent" \| "warning" \| "danger"` | `"accent"` | `warning` quand l'échéance approche, `danger` quand elle est passée. |

## Exclus
- Pas de graduation, pas de date intermédiaire.
- Pas de réglage à la souris : c'est une lecture.

## États
| État | Rendu |
|---|---|
| Avant le début | Curseur au début. |
| Après la fin | Piste pleine, curseur à la fin. |
| Date illisible | Rien. |

## Comportement
| Règle | Niveau de réglage | Test (story) |
|---|---|---|
| Curseur à sa place entre les deux dates | verrouillé | `ParDefaut` |
| Avant et après : le curseur reste dans la piste | verrouillé | `AuxBornes` |

## Contenu
Phrase de deux à quatre mots. Dates courtes dans la langue du socle (« 18 déc. »).

## Densité
Identique.

## Clavier
Rien à atteindre.

## Accessibilité
La piste est cachée. Le lecteur d'écran lit les deux dates (`time`) et la phrase. Le ton ne dit rien seul : la phrase le dit.

## Taille d'écran
La piste suit la largeur du bloc. La phrase passe à la ligne.

## Erreurs
Aucune. La section qui contient le composant montre l'attente et l'échec.

## Niveau de réglage
L'app donne les données et les textes. Le dessin est fixe.

## Placement
Dans un `Drawer` (`section.deadline`) ou une `PageSection`.

## Composition
Aucune.

## Décisions
D-811

## Questions ouvertes
Aucune.
