# WorkSummary
Statut : validé (2026-12-22) — Version : ligne de travail depuis 8.0.0
Validation : validé par l'utilisateur le 2026-12-22 (maquette) — dépôt Alfred, output/socle-nouveau/ (`6-conversation.png`)

## Rôle
Travail d'un tour fini, avec les messages écrits entre les actions, sur une ligne (D-741). La réponse de l'agent reste visible, dehors.
Ne pas l'utiliser pour :
- le travail en cours : prendre `ActivityGroup` ou `WorkStatus` ;
- un bloc repliable sans agent : prendre `Accordion`.

## Anatomie
1. La ligne d'`ActivityGroup` finie : une icône et un nombre par sorte, les échecs, la durée.
2. Contenu (à l'ouverture) : `ActivityGroup` et messages, à droite d'un trait `--track`.

## Variantes
Aucune.

## Options
| Option | Type | Défaut | Description |
|---|---|---|---|
| `durationMs` | `number` | — (obligatoire) | Durée du travail. |
| `items` | `{ kind?, status? }[]` | — (obligatoire) | Actions du tour, comptées par sorte. Remplace `toolCount`. |
| `children` | `ReactNode` | aucun | Travail replié. Sans lui, la ligne ne s'ouvre pas. |
| `defaultExpanded` | `boolean` | `false` | Ouvert au premier affichage. |

## Exclus
- La réponse finale n'y entre pas.
- Pas de phrase visible (« A travaillé pendant… ») : elle est le nom lu.
- Pas de `className` ni de `style`.

## États
Ceux de la ligne d'`ActivityGroup`.

## Comportement
| Règle | Niveau de réglage | Test (story) |
|---|---|---|
| Fermé par défaut ; clic, Entrée ou Espace l'ouvrent | verrouillé | `Replie` |
| Sans contenu, pas de bouton | verrouillé | `SansContenu` |

## Contenu
Sans texte propre.

## Densité
28 px dans les deux densités.

## Clavier
Tab atteint la ligne ; Entrée ou Espace l'ouvre.

## Accessibilité
Bouton avec `aria-expanded`, nommé « A travaillé pendant 42 s · 4 outils appelés ».

## Taille d'écran
Identique.

## Erreurs
Les échecs sont comptés en rouge sur la ligne.

## Placement
Dans `ChatTranscript`, au-dessus de la réponse finale.

## Composition
La ligne interne d'`ActivityGroup`.

## Décisions
D-741. Remplacées : D-320, D-376.

## Questions ouvertes
Aucune.
