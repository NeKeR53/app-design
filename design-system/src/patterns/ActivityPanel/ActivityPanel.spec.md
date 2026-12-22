# ActivityPanel
Statut : validé (2026-12-22) — Version : depuis 8.0.0
Validation : validé par l'utilisateur le 2026-12-22 (maquette), D-783.

## Rôle
Le suivi, à droite d'une conversation : ce qui tourne, ce qui arrive, ce qui a été produit. Il se lit de haut en bas, de maintenant à plus tard. Il sert un agent, ou un assistant qui suit plusieurs agents.
Ne pas l'utiliser pour :
- régler l'agent (mission, couleur, heures, règles) : prendre `ProfilePanel` ;
- l'historique d'un objet : prendre `EventTimeline` ;
- les étapes d'une réponse : prendre `PlanTracker` ou `AgentActivity`, dans la conversation.

## Anatomie
1. **Message** (facultatif) : `notice`, écrit par l'app (panne, chargement).
2. **Liste unique**, une ligne de 40 px par élément :
   1. les tâches en cours, celles de `BackgroundTasks` : repère qui tourne, libellé, étape, durée, bouton d'arrêt ;
   2. les automatisations à venir, de la plus proche à la plus lointaine : repère vide, libellé, heure à l'accent, bouton « Lancer maintenant ».
   Un trait vertical pâle relie les repères. Avec des icônes, elles prennent leur place, sans trait.
3. **« Tout voir »** (facultatif) : seulement s'il reste des automatisations non montrées.
4. **Résumé** des tâches finies (facultatif), comme dans `BackgroundTasks`.
5. **Fichiers produits** : `FileThumbnailGrid`, le plus récent d'abord.
6. **Vide** : « Rien pour l'instant ».

Aucun titre : la forme de chaque ligne dit ce qu'elle est.

## Variantes
Aucune.

## Options
| Option | Type | Défaut | Description |
|---|---|---|---|
| `tasks` | `BackgroundTask[]` | aucune | Tâches en cours. |
| `history`, `finished`, `failed` | comme `BackgroundTasks` | aucun | Tâches finies : une ligne de résumé. |
| `upcoming` | `UpcomingRun[]` | aucune | `id`, `title`, `at`, `meta`, `icon`, `error`, `onRun`, `onOpen`. L'ordre donné ne compte pas. |
| `maxUpcoming` | `number` | toutes | Nombre d'automatisations montrées. Un assistant qui suit plusieurs agents en montre trois. |
| `onSeeAllUpcoming` | `() => void` | aucun | « Tout voir », vers la page des automatisations. |
| `files` | `FileThumbnailItem[]` | aucun | Fichiers produits. |
| `notice` | `ReactNode` | aucun | Message de l'app ; il remplace la phrase vide. |

## Exclus
- Pas de titre de section, pas de compteur, pas de texte d'aide.
- Pas de réglage : un agent se règle dans `ProfilePanel`.
- Pas de seconde ligne par élément.
- Pas de `className` ni de `style`.

## États
- En cours, à venir, en échec (`error`, en `--danger`, après le libellé) ; sans heure (`meta`, neutre).
- Arrêt ou lancement demandé : le bouton attend la promesse.
- Vide ; panne ou chargement (`notice`).

## Comportement
| Règle | Niveau de réglage | Test (story) |
|---|---|---|
| Les tâches, puis les automatisations triées ; sans heure, à la fin | verrouillé | `UnAgent` |
| Heure seule aujourd'hui, « demain 8:00 », jour court dans la semaine, puis la date ; mise à jour à minuit | verrouillé | `UnAgent`, `PlusieursAgents` |
| `maxUpcoming` ne cache jamais une automatisation en échec | verrouillé | `PlusieursAgents` |
| Un clic sur un fichier l'ouvre ; l'app l'affiche dans la zone droite | réglable par l'app (`onPress`) | `UnAgent` |
| Une ligne qui part laisse les autres glisser ; un fichier nouveau se pose (D-787) | verrouillé | `UnFichierArrive` |

## Contenu
- Libellé : ce que l'agent fait, en quelques mots. Pas de point final.
- `error` : la raison, en quelques mots.

## Densité
Lignes de 40 px dans les deux densités ; le texte suit la densité.

## Clavier
Tab suit l'ordre des lignes : le libellé s'il s'ouvre, puis le bouton de la ligne ; ensuite « Tout voir », le résumé, les fichiers.

## Accessibilité
- Deux listes nommées : « En cours et à venir », « Fichiers produits ».
- Durée dans `role="timer"`, non annoncée. Heure dans `<time>`.
- Boutons nommés « Arrêter {libellé} », « Lancer maintenant : {libellé} ». Un échec est dans le nom du bouton de la ligne.
- Repères et icônes décoratifs.

## Taille d'écran
De 280 px à la pleine largeur. L'étape se coupe d'abord, puis le libellé.

## Erreurs
`error` par automatisation ; `notice` pour une lecture en panne.

## Placement
Zone `right` d'un `Workspace`, à côté d'une conversation ; premier onglet, les documents ouverts viennent après. Sous un en-tête de zone, la marge haute passe de 16 à 4 px.

## Composition
Lignes de `BackgroundTasks`, `FileThumbnailGrid`, `IconButton`, `Button`, `Tooltip` (libellé coupé).

## Décisions
D-107, D-572, D-648, D-782, D-783, D-784, D-787

## Questions ouvertes
Aucune.
