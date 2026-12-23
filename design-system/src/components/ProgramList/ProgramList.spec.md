# ProgramList
Statut : validé (2026-12-23) — Version : depuis 9.4.0
Validation : docs/validation/components/Objets-v1.html, choix de l'utilisateur (Alexandre), maquette des Réglages essayée et validée le 2026-12-23 (D-847).

## Rôle
Les programmes de l'ordinateur dont un élément a besoin : trouvé, trop ancien, introuvable. Ce qui manque se répare sous sa ligne.

Ne pas l'utiliser pour :
- deux à quatre grands programmes, chacun avec ses réglages : prendre `ProgramCards` ;
- des travaux qui tournent : prendre `JobList`.

## Anatomie
1. Icône de terminal, nom en `--font-mono` semi-gras, puis la version, ou ce qui ne va pas en `--danger`.
2. Sous un programme à réparer, aligné sur son nom : `CopyCommand`, « C'est fait », et « Choisir le programme » s'il est introuvable.

## Options
| Option | Type | Défaut | Description |
|---|---|---|---|
| `label` | `string` | — (obligatoire) | Nom de la liste ; il ne s'écrit pas. |
| `programs` | `Program[]` | — (obligatoire) | Ceux à réparer d'abord. |
| `Program.label` | `string` | — (obligatoire) | Le nom qu'on tape : « ffmpeg ». |
| `Program.state` | `"checking" \| "ready" \| "outdated" \| "missing"` | — (obligatoire) | Où il en est. |
| `Program.version` | `string` | aucune | Version trouvée. |
| `Program.needed` | `string` | aucune | Version qu'il faut (`outdated`). |
| `Program.command` | `string` | aucune | Ce qui l'installe ou le met à jour. |
| `Program.onCheck` | `() => void \| Promise` | aucune | « C'est fait » : le chercher de nouveau. |
| `Program.onChoose` | `() => void` | aucune | Le montrer soi-même (`missing`). |
| `Program.onReset` | `() => void` | aucune | Il a été choisi à la main : revenir à celui de l'ordinateur. |

Exclus : `className`, `style` ; installer à la place de l'utilisateur ; le chemin du programme.

## États
Recherche (squelette à la place de la version), trouvé, choisi à la main, trop ancien, introuvable, vérification en cours.

## Comportement
- « C'est fait » attend la fin de la vérification.
- Une vérification lente ne retient pas les autres lignes.

## Contenu
Version courte : « 3.6 ».

## Densité
Ligne de 28 px ; boutons à `--row-h`.

## Clavier
Un arrêt de Tab par bouton.

## Accessibilité
Liste nommée par `label` ; chaque bouton nomme son programme : « C'est fait, ffmpeg ».

## Taille d'écran
Les boutons passent à la ligne.

## Erreurs
Ce qui manque est sur sa ligne ; un échec de vérification laisse la ligne à réparer.

## Niveau de réglage
Programmes : par page. Dessin : verrouillé.

## Placement
Contenu (`content`) d'une section de la page d'un élément.

## Composition
`CopyCommand`, `Button`, `IconButton`, `Skeleton`.

## Décisions
D-847

## Questions ouvertes
Aucune.
