# AgentActivity
Statut : validé (2026-12-22) — Version : ligne de travail depuis 8.0.0
Validation : validé par l'utilisateur le 2026-12-22 (maquette) — dépôt Alfred, output/socle-nouveau/ (`6-conversation.png`) ; délégation et échange : docs/validation/components/AgentOrchestration-v1.html (D-444, D-446, D-449)

## Rôle
`ActivityGroup` : le travail de l'agent sur **une seule ligne**, pour 3 actions comme pour 70 (D-741). `AgentActivity` : une action seule, ou un travail confié à un autre agent (`kind="delegate"`, D-444). `ActivityGroup exchange` : un échange direct entre deux agents (D-446).
Ne pas l'utiliser pour :
- un agent qui réfléchit ou qui attend, sans action : prendre `WorkStatus` ;
- le travail d'un tour fini, avec les messages écrits entre les actions : prendre `WorkSummary` ;
- un journal complet : prendre `LogViewer` ou `Terminal` ;
- un message entre agents : prendre `AgentMessage` ; un compte rendu : prendre `AgentReport`.

## Anatomie
1. **Ligne de travail** (28 px, `--fs-sm`, `--fg-2`) :
   - en cours : `WorkSquares` au mouvement de l'action, l'action en `--fg`, le temps écoulé en `--fg-3` ;
   - fini : une icône de 15 px par sorte d'action, dans l'ordre du premier appel ; son nombre à partir de deux ; « 1 échec » en `--danger` ; la durée en `--fg-3` ;
   - chevron de 13 px, au survol, au focus et ouverte.
2. **Liste** (à l'ouverture) : un trait de 2 px `--track` à gauche, une ligne de 26 px par action (icône, verbe et objet, durée). 212 px au plus, 360 px avec un détail ouvert ; elle défile.
3. **Détail** d'une action, sous sa ligne : cadre `--line`, fond `--soft`, rayon 7 px. Dedans : le lien vers l'objet, le `visual` (ou `detail` en texte), les faits, les pièces, « Ouvrir l'agent ».
4. **Échange** : « Échange **A** ⇄ **B** · 2 messages », les `AgentMessage` dessous, « Arrêter l'échange » au bout (D-446).

## Variantes
| `kind` | Icône | Mouvement |
|---|---|---|
| `command` | Invite | `rise` |
| `edit` | Crayon | `fill` |
| `search` | Loupe | `sweep` |
| `read` | Page | `lines` |
| `list` | Dossier | `lines` |
| `web` | Globe | `sweep` |
| `image` | Image | `diagonal` |
| `move` | Dossier et flèche | `lines` |
| `think` | Cerveau | `turn` |
| `delegate` | Robot | `columns` |
| `other` (défaut) | Clé | `rise` |

## Options
`AgentActivity`
| Option | Type | Défaut | Description |
|---|---|---|---|
| `kind` | `ActivityKind` | `"other"` | Sorte d'action. |
| `verb` | `string` | — (obligatoire) | « Lit », « Modifie », « Lance ». |
| `object` | `string` | aucun | Fichier, motif, commande, nom de l'agent. |
| `status` | `"running" \| "done" \| "error" \| "stopped"` | `"done"` | État. |
| `durationMs` | `number` | aucun | Durée, au bout de la ligne, à partir d'une seconde. |
| `visualIcon` | `ReactNode` | aucun | À la place de l'icône : l'`Avatar` de l'agent à qui le travail est confié. |
| `visual` | `ReactNode` | aucun | Ce que l'action a donné : un `ActivityVisual`, ou un contenu de l'app (D-743). |
| `detail` | `string` | aucun | Sortie en texte, sans `visual`. |
| `attachments` | `ReactNode` | aucun | Pièces produites, sous le visuel. |
| `onObjectPress` | `() => void` | aucun | Ouvre l'objet ailleurs : un lien, en tête du détail. |
| `facts` | `ActivityFact[]` (`label`, `value`) | aucun | Délégation : « Mission », « Cible », « Modèle » (D-444). |
| `onOpenAgent` | `() => void` | aucun | Délégation : « Ouvrir l'agent » (D-444). |

`ActivityGroup`
| Option | Type | Défaut | Description |
|---|---|---|---|
| `items` | `ActivityItem[]` | `[]` | Actions (`id` + options d'`AgentActivity`). Vide : rien n'est rendu. |
| `isRunning` | `boolean` | une action tourne | L'agent travaille encore à cette suite : entre deux actions, les carrés réfléchissent et la dernière action reste. |
| `startedAt` | `number \| Date` | aucun | Début : sert au temps écoulé. |
| `durationMs` | `number` | aucun | Durée, une fois fini. |
| `defaultExpanded` | `boolean` | `false` | Liste ouverte au premier affichage. |
| `exchange` | `ActivityExchange` (`agents`, `count?`, `onStop?`) | aucun | Échange entre deux agents (D-446). |
| `children` | `ReactNode` | aucun | Avec `exchange` : les `AgentMessage`. |

## Exclus
- Jamais une ligne par action dans le relevé, ni un seuil au-delà duquel elles se groupent (retire `groupAbove`).
- Jamais de détail dans un panneau ou un onglet : il s'ouvre sous sa ligne.
- Pas de case colorée, pas d'animation autre que les neuf carrés.
- Pas de `className` ni de `style`.

## États
| État | Rendu |
|---|---|
| En cours | Neuf carrés, action, temps. |
| Entre deux actions (`isRunning`) | Les carrés réfléchissent, la dernière action reste. |
| Fini | Icônes, nombres, durée. |
| Échec | « 1 échec » en rouge sur la ligne ; « Échec » sur l'action. |
| Arrêté | « Arrêté » en `--fg-3` sur l'action ; compté dans le nom de la ligne. |
| Survol | Fond `--hover`, chevron. |

## Comportement
| Règle | Niveau de réglage | Test (story) |
|---|---|---|
| Une ligne de 28 px, quel que soit le nombre d'actions (D-741) | verrouillé | `EnCours` |
| L'action montrée change au plus toutes les 600 ms | verrouillé | `SansClignoter` |
| Fini : une icône par sorte, un nombre à partir de deux, la durée | verrouillé | `Fini` |
| La fin du travail n'ouvre ni ne ferme la liste | verrouillé | `FinDuTravail` |
| Les échecs se comptent en rouge sur la ligne | verrouillé | `Echecs` |
| Le détail s'ouvre sous son action, un seul à la fois, sans animation (D-743) | verrouillé | `VisuelsSurPlace` |
| Un clic sur la ligne n'ouvre jamais l'objet : le lien est dans le détail | verrouillé | `TexteLienEtPieces` |
| La liste défile dans 212 px ; le relevé ne grandit pas de toutes les lignes | verrouillé | `BeaucoupDOutilsDansUnReleve` |
| Une action seule sans détail n'est pas un bouton | verrouillé | `Lignes` |
| Délégation : nom en gras, faits et « Ouvrir l'agent » au dépli (D-444) | réglable par l'app (`facts`, `onOpenAgent`) | `Delegation` |
| Échange : en-tête à deux noms, messages en retrait, arrêt hors du bouton (D-446) | réglable par l'app (`exchange`) | `Echange` |

## Contenu
- Verbe au présent, à la troisième personne : « Lit », « Cherche », « Modifie », « Lance ».
- Objet : un nom court. Pas un chemin entier.

## Densité
Identique dans les deux densités.

## Clavier
Tab atteint la ligne, puis, ouverte, chaque action qui a un détail. Entrée ou Espace ouvre et ferme.

## Accessibilité
- Ligne : bouton avec `aria-expanded`, nommé « 70 outils · 1 en cours » ou « 6 outils exécutés · 1 en échec · 42 s ».
- Liste nommée comme la ligne ; détail : une `region` « Détail de Lit dates.ts ».
- L'état de chaque action est un texte, caché sauf « Échec » et « Arrêté ».
- L'action en cours n'est pas annoncée à chaque changement.

## Taille d'écran
L'action se coupe d'une ellipse ; le temps reste.

## Erreurs
« Échec » en rouge sur l'action, sa cause dans le détail.

## Placement
Dans `ChatTranscript`, entre le message et la réponse, ou dans `WorkSummary`.

## Composition
`WorkSquares`, `ActivityVisual`, `Link`, `Button`, `IconButton`.

## Décisions
D-437, D-444, D-446, D-449, D-740, D-741, D-743. Remplacées : D-376 (seuil), D-384 (objet en lien sur la ligne), D-390, D-391, D-394, D-471.

## Questions ouvertes
Aucune.
