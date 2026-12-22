# ActivityVisual
Statut : validé (2026-12-22) — Version : depuis 8.0.0
Validation : validé par l'utilisateur le 2026-12-22 (maquette) — dépôt Alfred, output/socle-nouveau/ (`6-conversation.png`)

## Rôle
Ce qu'une action de l'agent a donné, dessiné sous sa ligne, dans la conversation (D-743).
Ne pas l'utiliser pour :
- un fichier entier : l'ouvrir ailleurs (`onObjectPress` d'`AgentActivity`) ;
- un résultat à garder : le mettre dans la réponse, ou dans une vignette de fichier.

## Anatomie
Le contenu seul : le cadre vient d'`AgentActivity`. 240 px de haut au plus, puis il défile.

## Variantes
| `type` | Rendu |
|---|---|
| `results` | Où, puis la ligne trouvée ; `mark` surligné. |
| `lines` | Texte lu ou sortie d'une commande ; numéros de ligne avec `from`. |
| `changes` | Texte écrit : lignes ajoutées en vert, retirées en rouge, avec `+` et `−`. |
| `checks` | Un carré par essai, les échecs d'abord ; `message` dit ce qui a échoué. |
| `pages` | Pages du Web : un titre, trois lignes de texte. |

## Options
| Option | Type | Défaut | Description |
|---|---|---|---|
| `type` | voir Variantes | — (obligatoire) | Sorte de visuel. |
| `items` | `ActivityFinding[]` (`title`, `text?`) | — | `results`, `pages`. |
| `mark` | `string` | aucun | `results` : texte surligné dans chaque ligne. |
| `text` | `string` | — | `lines`. |
| `from` | `number` | aucun | `lines` : numéro de la première ligne. |
| `lines` | `ActivityChange[]` (`kind`, `text`) | — | `changes`. |
| `passed`, `failed` | `number` | — | `checks`. Au-delà de 240, un carré vaut plusieurs essais. |
| `message` | `string` | aucun | `checks` : la cause d'un échec. |
| `label` | `string` | « Sortie », « Texte écrit » (i18n) | Nom de la zone qui défile. |

## Exclus
- Aucune animation.
- Pas d'état d'un dépôt Git : `changes` montre ce que l'action a écrit, rien d'autre.
- Pas de `className` ni de `style`.

## États
Un seul.

## Comportement
| Règle | Niveau de réglage | Test (story) |
|---|---|---|
| Un visuel par sorte d'action ; fixe | réglable par l'app (`type`) | `AgentActivity` › `VisuelsSurPlace` |

## Contenu
Les données telles quelles, sans phrase d'introduction.

## Densité
Texte `--fs-sm`, lignes de 20 px.

## Clavier
Une zone qui défile s'atteint au Tab.

## Accessibilité
`checks` : une image nommée « 64 essais réussis, 2 en échec ». `changes` : `+` et `−` disent l'état, pas la couleur seule.

## Taille d'écran
Les textes longs se coupent ou défilent dans leur zone.

## Erreurs
Sans objet : l'échec est dit sur la ligne de l'action.

## Placement
`visual` d'une action (`AgentActivity`, `ActivityGroup`).

## Composition
Aucun autre composant.

## Décisions
D-743

## Questions ouvertes
Aucune.
