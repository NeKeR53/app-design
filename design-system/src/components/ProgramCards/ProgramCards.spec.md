# ProgramCards
Statut : validé (2026-12-23) — Version : depuis 9.4.0
Validation : docs/validation/components/Objets-v1.html, choix de l'utilisateur (Alexandre), maquette des Réglages essayée et validée le 2026-12-23 (D-847).

## Rôle
Deux à quatre grands programmes côte à côte, chacun avec ce qu'il propose. Pas encore prêt, il montre la seule chose à faire.

Ne pas l'utiliser pour :
- une liste de petits programmes : prendre `ProgramList` ;
- ouvrir un élément : prendre `TileGrid`.

## Anatomie
1. Carte à trait `--line`, marge de 16 px.
2. Tuile de 36 px, nom, version à droite.
3. Prêt : `content`, puis `footer` en bas, aligné d'une carte à l'autre.
4. Sinon : une phrase, et ce qu'il faut faire.

## Options
| Option | Type | Défaut | Description |
|---|---|---|---|
| `label` | `string` | — (obligatoire) | Nom du groupe ; il ne s'écrit pas. |
| `programs` | `ProgramCard[]` | — (obligatoire) | De gauche à droite, dans un ordre fixe. |
| `ProgramCard.icon / hue` | `ReactNode`, `Hue` | —, neutre | Son logo ou son icône, dans la tuile. |
| `ProgramCard.state` | `"checking" \| "ready" \| "missing" \| "setup" \| "unreachable"` | — (obligatoire) | Où il en est. |
| `ProgramCard.version` | `string` | aucune | Écrite s'il est prêt. |
| `ProgramCard.content` | `ReactNode` | aucun | `CheckTiles` `sm` : ce qu'il propose. |
| `ProgramCard.footer` | `ReactNode` | aucun | `Toggle` : un réglage de plus. |
| `ProgramCard.command` | `string` | aucune | À taper dans un terminal (`setup`). |
| `ProgramCard.onOpenSite` | `() => void` | aucune | Où on le prend (`missing`). |
| `ProgramCard.onCheck` | `() => void \| Promise` | aucune | « C'est fait » (`setup`), « Réessayer » (`unreachable`). |

Exclus : `className`, `style` ; une carte cliquable ; une étiquette d'état.

## États
Vérification (trois puces en attente), prêt, absent, à préparer, ne répond pas.

## Comportement
- L'ordre des cartes ne change pas avec leur état.

## Contenu
Nom : 1 à 3 mots, coupé avec « … ».

## Densité
La même en web et en desktop.

## Clavier
Un arrêt de Tab par contrôle.

## Accessibilité
Liste nommée par `label` ; chaque bouton nomme son programme.

## Taille d'écran
230 px par carte au moins ; sinon l'une sous l'autre.

## Erreurs
« Ne répond pas » et « Réessayer » dans la carte.

## Niveau de réglage
Programmes, contenu : par page. Dessin : verrouillé.

## Placement
Contenu (`content`) de la première section d'une rubrique.

## Composition
`CheckTiles`, `Toggle`, `CopyCommand`, `Button`.

## Décisions
D-847

## Questions ouvertes
Aucune.
