# AgentReport
Statut : validé (2026-12-01) — Version : depuis 1.33.0
Validation : docs/validation/components/AgentOrchestration-v1.html (Q1 A, Q2 A, Q3 A, D-447)

## Rôle
Montre le compte rendu d'un agent à qui du travail a été confié : une ligne repliée avec le statut, le détail au dépli (D-447). `AgentReportBatch` réunit les comptes rendus remis ensemble.
Ne pas l'utiliser pour :
- le suivi d'un agent qui travaille encore : prendre `BackgroundTasks` ;
- un message en cours de travail : prendre `AgentMessage` ;
- le bilan d'un tour de l'agent de la conversation : prendre `WorkSummary`.

## Anatomie
1. Ligne (obligatoire) : 28 px au moins, `--fs-sm` en `--fg-2`, robot de 15 px (pas d'accent, D-001). « Retour de **nom** · statut · durée · outils » ; le statut en graisse 500 et dans son ton ; l'heure de fin (`time`) au bout, en `--fg-3` (D-709).
2. Panneau (déplié) : cadre `--line`, sans fond, rayon `--radius-md`, marges 10 × 12 px, aligné sur le texte (23 px) (D-449), espaces de 8 px, dans cet ordre :
   - Bilan (`summary`) : `--fs-md`, interligne 1,5, riche.
   - Questions (`questions`) : « Questions à résoudre » en graisse 500, liste numérotée ; à qui la question s'adresse au-dessus, en `--fg-2`.
   - Commits et pull requests : une ligne chacun, icône de 14 px en `--fg-2` ; sha court (7) en chasse fixe puis le message ; titre de la PR en `Link` si `onPress`.
   - Pièces produites (`artifacts`) : rangée qui passe à la ligne.
   - Modifications (`changes`) : `DiffStat` ou `DiffView` de l'app.
   - Actions : « Ouvrir l'agent », « Reprendre » (`Button` `sm`), puis la note de reprise en `--fs-sm` `--fg-2`.
3. Lot (`AgentReportBatch`) : liste sans cadre ni titre visible, une ligne par agent.

## Variantes
| Statut (`status`) | Libellé | Ton |
|---|---|---|
| `success` | Réussi | `--success` |
| `partial` | Partiel | `--warning` |
| `failed` | Échec | `--danger` |
| `stopped` | Arrêté | `--fg-3` |

## Options
`AgentReport`
| Option | Type | Défaut | Description |
|---|---|---|---|
| `agent` | `string` | — (obligatoire) | Nom de l'agent. |
| `status` | `AgentReportStatus` | — (obligatoire) | Issue du travail. |
| `durationMs` | `number` | aucune | Durée : « 1 min 5 s ». |
| `toolCount` | `number` | aucun | Outils appelés : « 4 outils ». |
| `summary` | `ReactNode` | aucun | Bilan ou raison d'un échec. |
| `questions` | `AgentReportQuestion[]` (`id`, `text`, `audience?`) | aucune | Questions restées ouvertes. |
| `commits` | `AgentReportCommit[]` (`sha`, `message`) | aucun | Commits annoncés. |
| `pullRequests` | `AgentReportPullRequest[]` (`id`, `title`, `onPress?`) | aucune | Pull requests annoncées. |
| `artifacts` | `ReactNode` | aucune | Pièces produites (`AttachmentChip`). |
| `changes` | `ReactNode` | aucune | Modifications (`DiffStat`, `DiffView`). |
| `onOpenAgent` | `() => void` | aucun | « Ouvrir l'agent ». |
| `onResume` | `() => void` | aucun | « Reprendre » : l'agent repart là où il s'est arrêté. |
| `resumeNote` | `string` | aucune | Ce que fait la reprise, à côté du bouton. |
| `time` | `string` | aucune | Heure de fin, déjà écrite par l'app (D-709). |
| `dateTime` | `string` | aucune | Date lisible par la machine (`<time dateTime>`). |
| `defaultExpanded` | `boolean` | `false` | Déplié au premier affichage. |

`AgentReportBatch`
| Option | Type | Défaut | Description |
|---|---|---|---|
| `children` | `ReactNode` | — (obligatoire) | Les `AgentReport`. |
| `label` | `string` | « Comptes rendus de N agents » | Nom de la liste. |

## Exclus
- Socle ne décide pas quand « Reprendre » est permis : l'app passe `onResume` seulement si la reprise a un sens (agent arrêté, en échec, partiel).
- Socle ne dessine ni les pièces ni les modifications : l'app les rend dans `artifacts` et `changes`.
- Pas de cadre autour d'un lot.
- Pas de `className` ni de `style`.

## États
| État | Rendu |
|---|---|
| Replié | Ligne seule, statut coloré et écrit. |
| Déplié | Panneau sous la ligne. |
| Sans contenu ni action | Ligne non repliable. |
| Survol de la ligne | Texte `--fg`. |

## Comportement
| Règle | Niveau de réglage | Test (story) |
|---|---|---|
| Quatre statuts, en mot et en ton ; durée et outils sur la ligne | verrouillé | `Statuts` |
| Heure de fin au bout de la ligne (D-709) | réglable par l'app (`time`) | `AvecHeure` |
| Lot : une ligne par agent, liste nommée, sans cadre | verrouillé | `Statuts` |
| Clic, Entrée ou Espace déplient : bilan, questions, commits et PR, pièces, modifications, actions | réglable par l'app (options du panneau) | `Deplie` |
| « Reprendre » porte sa note dans son nom | réglable par l'app (`onResume`, `resumeNote`) | `Deplie` |
| Sans contenu ni action, la ligne n'est pas repliable | verrouillé | `LigneSeule` |

## Contenu
- Bilan : ce qui est fait, puis ce qui reste ; en échec, la raison.
- Note de reprise : une phrase sur ce qui se passera (« Il repart là où il s'est arrêté et rend compte à l'agent principal. »).

## Densité
Ligne de 28 px au moins dans les deux densités ; texte `--fs-sm`.

## Clavier
Tab atteint la ligne ; Entrée ou Espace déplient ou replient ; Tab parcourt ensuite les liens de PR et les actions.

## Accessibilité
- Ligne : bouton avec `aria-expanded` et `aria-controls`.
- Le statut est un mot, pas une couleur seule (1.4.1).
- Commits et PR : liste nommée « Commits et pull requests » ; « Commit » et « Pull request » lus avant chaque ligne ; icônes décoratives.
- Pièces : groupe nommé « Pièces produites » ; questions : région nommée « Questions à résoudre ».
- « Reprendre » : nom « Reprendre : <note> », qui commence par le libellé visible (2.5.3) ; la note visible est cachée aux lecteurs d'écran.

## Taille d'écran
Identique ; la ligne et les messages de commit se coupent avec une ellipse.

## Erreurs
`status="failed"` : « Échec » en `--danger` ; la raison dans `summary`.

## Placement
Dans `ChatTranscript`, là où l'agent reçoit les comptes rendus. Plusieurs comptes rendus remis ensemble : `AgentReportBatch`.

## Composition
`AgentRow` interne, `Button` de Socle, `Link`, icônes internes `Bot`, `GitCommit`, `GitPullRequest`, `ChevronDown`.

## Décisions
D-001, D-447, D-449, D-709

## Questions ouvertes
Aucune.
