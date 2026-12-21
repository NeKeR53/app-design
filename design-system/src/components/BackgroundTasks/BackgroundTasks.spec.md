# BackgroundTasks
Statut : validé (2026-11-25, par délégation de l'utilisateur ; sans icône le 2026-12-21, D-719) — Version : depuis 1.19.0
Validation : docs/validation/components/BackgroundTasks-v1.html ; docs/validation/components/BackgroundTasks-v2.html (D-472) ; docs/validation/components/BackgroundTasks-v3.html (D-473) ; docs/validation/components/BackgroundTasks-v4.html (D-719)

## Rôle
Tâches qui durent, lancées par un agent ou par l'app : une commande en arrière-plan (un serveur), un sous-agent, un script long. On voit ce qui tourne, depuis quand, et on l'arrête ; puis combien de tâches sont finies, et combien ont échoué (D-401).
Ne pas l'utiliser pour :
- les outils appelés pendant une réponse, dans le relevé : prendre `AgentActivity` ;
- l'état du travail en cours sous le relevé : prendre `WorkStatus` ;
- l'avancement d'une tâche dont la durée est connue : prendre `ProgressBar`.

## Anatomie
1. **Ligne de tâche** (une par tâche en cours), hauteur `--row-h` :
   1. pas d'icône : la liste dit déjà que ce sont des tâches de fond (D-719) ;
   2. libellé en `--fg`, coupé sur une ligne, texte complet en info-bulle ;
   3. durée écoulée en `--fs-sm`, `--fg-3`, chiffres tabulaires, mise à jour chaque seconde (« 1 min 5 s », format de `WorkStatus`) ;
   4. étape en cours (facultative), sous le libellé, en `--fs-sm`, `--fg-3`, coupée sur une ligne ;
   5. chevron de dépli (avec `detail`) : libellé, étape et chevron forment un seul bouton ;
   6. avec `onOpen` : libellé et étape forment un seul bouton, sans chevron, qui ouvre la tâche ;
   7. bouton d'arrêt : `IconButton` carré plein, toujours visible (pas au survol), nommé « Arrêter {libellé} ».
2. **Ligne de résumé** (facultative, dès qu'une tâche est finie) : « 82 terminées » en `--fs-sm`, `--fg-3` à gauche ; « 3 en échec » en `--danger`, `--fw-medium`, à droite.
   Avec `history`, cette ligne est un bouton : il déplie la liste des tâches finies (libellé, « En échec » en `--danger` ou « Arrêtée », durée figée).
3. **Déroulé** (facultatif) : `detail`, sous la ligne, aligné sur le libellé, créé au dépli.
4. **Vide** : « Aucune tâche en cours », en `--fg-3`.

## Variantes
Aucune.

## Options
| Option | Type | Défaut | Description |
|---|---|---|---|
| `tasks` | `{ id, title, kind?, startedAt, onStop?, step?, detail?, onOpen? }[]` | — (obligatoire) | Tâches en cours. `kind` reste accepté, sans effet visible (D-719). `startedAt` : horodatage en ms ou date. Sans `onStop`, pas de bouton : l'app ne sait pas arrêter cette tâche. Une promesse rendue par `onStop` garde le bouton en attente. |
| `finished` | `number` | longueur de `history`, sinon 0 | Tâches finies, échecs compris. |
| `failed` | `number` | échecs de `history`, sinon 0 | Tâches finies en échec. |
| `history` | `{ id, title, kind?, startedAt, endedAt, status?, detail?, onOpen? }[]` | aucun | Tâches finies, la plus récente d'abord ; `status` : `done` (défaut), `error`, `stopped`. Donne aussi `finished` et `failed` s'ils manquent (D-472). |
| `label` | `string` | « Tâches en arrière-plan » | Nom accessible de la liste. |

## Exclus
- Pas de journal complet ni de terminal dans la ligne : l'app les montre dans un `Modal`, par `onOpen`.
- Pas de sélection ni de tri.
- Pas d'icône de type sur la ligne (D-719).
- Pas de `className` ni de `style`.

## États
- Tâche en cours ; arrêt demandé (bouton en roue, `isPending`, D-107) ; la tâche quitte la liste quand l'app la retire.
- Aucune tâche en cours, des tâches finies : le résumé seul.
- Rien : la phrase vide.

## Comportement
| Règle | Niveau de réglage | Test (story) |
|---|---|---|
| La durée de chaque tâche avance chaque seconde, sans être annoncée (`timer`) | verrouillé | `EnCours` |
| Le bouton d'arrêt est toujours visible ; il appelle `onStop` et attend sa promesse | verrouillé | `Arret` |
| Résumé : terminées à gauche, échecs en `--danger` à droite ; absent tant que rien n'est fini | verrouillé | `Resume` |
| Sans tâche ni tâche finie : « Aucune tâche en cours » | verrouillé | `Vide` |
| Avec `detail`, la ligne se déplie ; le contenu n'est créé qu'au dépli | verrouillé | `Deroule` |
| Avec `onOpen`, un clic sur la ligne ouvre la tâche (le plus souvent un `Modal`) ; `detail` est alors ignoré | verrouillé | `Ouverture` |
| Avec `history`, le résumé se déplie sur les tâches finies | verrouillé | `Historique` |

## Contenu
- Libellé : la commande ou la description donnée par l'agent, telle quelle.
- Pas de point final.

## Densité
Ligne de `--row-h` (34 px en web, 28 px en desktop).

## Clavier
Tab atteint, dans l'ordre des lignes, le bouton de la ligne (avec `detail` ou `onOpen`) puis le bouton d'arrêt, enfin le résumé (avec `history`). Entrée ou Espace déplie et replie. Une ligne sans déroulé ne prend pas le focus.

## Accessibilité
- Liste `ul` nommée par `label`.
- Durée dans `role="timer"` : non annoncée chaque seconde.
- Ouverture : `aria-haspopup="dialog"`. Dépli : `aria-expanded` ; le déroulé est un groupe nommé par le libellé. L'étape n'est pas annoncée à chaque changement.
- Bouton nommé « Arrêter {libellé} ».

## Taille d'écran
Identique ; le libellé se coupe d'abord.

## Erreurs
Un arrêt qui échoue : la promesse rejetée remet le bouton ; l'app affiche la notification.

## Placement
Dans le contenu d'une section de `Drawer` (« Tâches en arrière-plan » du panneau d'une conversation), avec le nombre de tâches en cours en résumé de section.

## Composition
`IconButton`, `Tooltip` (libellé coupé).

## Décisions
D-107, D-401, D-472, D-473

## Questions ouvertes
Aucune.
