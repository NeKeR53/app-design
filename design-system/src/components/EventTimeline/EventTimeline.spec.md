# EventTimeline
Statut : validé (2026-12-07) — Version : depuis 1.70.0
Validation : demande d'Alexandre depuis OneApp (onglet Historique du produit), 7 décembre 2026 (D-566).

## Rôle
`EventTimeline` montre ce qui s'est passé sur une période : une ligne par source (tickets, pipelines, demandes de fusion, déploiements), un point par événement, placé à sa date. On voit d'un coup d'œil quand les choses arrivent ensemble ; on choisit un point pour lire son détail.
Ne pas l'utiliser pour :
- une évolution chiffrée : prendre `Chart` (`type="line"`) ;
- une liste d'événements à lire un par un : prendre `List` ou `Table` ;
- l'activité d'un agent : prendre `AgentActivity`.

## Anatomie
1. Axe : la date de début à gauche, la date de fin à droite, `--fs-xs`, `--fg-3`, au-dessus des lignes, aligné sur les pistes.
2. Ligne : nom de la source (100 px, `--fs-sm`, `--fg-2`, tronqué), puis sa piste. 42 px de haut au moins.
3. Piste : trait de 1 px `--line`, borné par deux taquets de 7 px.
4. Point : 10 px plein du ton, cerné de 2 px `--surface` et d'un trait de 1 px du ton ; zone de clic de 28 px. Au survol et une fois choisi, il grossit (× 1,45).
5. État de la source : `Spinner` et barre `--accent` qui court sur la piste pendant le chargement ; icône d'alerte `--danger` si la source n'a pas répondu.

## Variantes
| Ton | Point | Quand |
|---|---|---|
| `success` | `--success` | Réussi, livré, fusionné. |
| `warning` | `--warning` | À vérifier, instable. |
| `danger` | `--danger` | En échec. |
| `neutral` (défaut) | `--fg-3` | Sans verdict (ticket créé, spécification modifiée). |

## Options
| Option | Type | Défaut | Description |
|---|---|---|---|
| `label` | `string` | — (obligatoire) | Nom de la frise : « Historique du 23 nov. au 7 déc. ». |
| `start`, `end` | `Date \| number \| string` | — (obligatoire) | Période. Les événements hors période ne sont pas tracés. |
| `lanes` | `EventTimelineLane[]` | — (obligatoire) | `id`, `label`, `state` (`loading`, `error`), `events` : `id`, `at`, `title`, `tone`. |
| `selectedId` | `string` | aucun | Événement choisi : son point reste grossi. |
| `onSelect` | `(id) => void` | aucune | Clic, Entrée, Espace ou flèches sur un point. |
| `formatDate` | `(date) => string` | « 23 nov. » | Dates de l'axe. |
| `formatDateTime` | `(date) => string` | « 23 nov. 2026 à 14:05 » | Date d'un événement, dans son nom et son info-bulle. |

## Exclus
- Pas de zoom ni de déplacement dans la période : la période se choisit avec `DateRangePicker`, au-dessus.
- Pas de détail dans la frise : l'app le montre sous la frise (`Card`), pour l'événement choisi.
- Pas de couleur libre, pas de `className` ni de `style`.

## États
| État | Rendu |
|---|---|
| Repos | Points aux dates. |
| Survol | Le point grossit ; info-bulle native : titre et date. |
| Choisi | Le point reste grossi (`aria-pressed`). |
| Focus clavier | Anneau commun sur la zone de 28 px (D-425). |
| Chargement d'une source | `Spinner` après son nom, barre qui court sur sa piste (fixe si le mouvement est réduit). La frise est `aria-busy`. |
| Source sans réponse | Icône d'alerte `--danger` après son nom, nommée « <source> indisponible ». |

## Comportement
| Règle | Niveau de réglage | Test (story) |
|---|---|---|
| Position du point proportionnelle à la date, gardée entre 2 % et 98 % de la piste | verrouillé | `ParDefaut` |
| Un seul arrêt de Tab : le point choisi, sinon le plus récent | verrouillé | `Clavier` |
| ← → : point précédent ou suivant de la ligne ; ↑ ↓ : point le plus proche dans le temps sur la ligne voisine ; Début, Fin : premier, dernier point de la ligne. Le point atteint est choisi | verrouillé | `Clavier` |
| Chargement et erreur par source | réglable (`state`) | `Chargement` |

## Contenu
Le titre d'un événement dit ce qui s'est passé et son verdict : « Pipeline #42 réussi », « Déploiement 2.4.1 en échec ». Noms de ligne d'un ou deux mots.

## Densité
Identique.

## Clavier
Tab entre dans la frise sur le point choisi (ou le plus récent). Flèches, Début, Fin : voir Comportement. Entrée et Espace choisissent le point.

## Accessibilité
- La frise est un groupe nommé ; chaque ligne est un groupe nommé par sa source.
- Chaque point est un bouton bascule (`aria-pressed`) nommé « <titre>, <date> ». Le verdict est dans le titre : jamais la couleur seule.
- Couleurs forcées : piste en `CanvasText`, points en `CanvasText`, point choisi en `Highlight`.

## Taille d'écran
La piste garde 560 px au moins ; en dessous, la frise défile horizontalement.

## Erreurs
Par source : `state="error"`. Le message d'erreur va dans une `Alert` au-dessus de la frise, posée par l'app.

## Niveau de réglage
L'app choisit les lignes, leurs événements, tons et titres, et la période. Le dessin est fixe.

## Placement
Dans le contenu d'une page ou d'un onglet, sous la barre d'outils qui porte le `DateRangePicker`. Le détail du point choisi suit, dans une `Card`.

## Composition
`Spinner`, icônes Socle.

## Décisions
D-425, D-566.

## Questions ouvertes
Aucune.
