# AgentActivity
Statut : validé (2026-11-23) — Version : depuis la version qui suit 1.0.0
Validation : docs/validation/components/Chat-v1.html (Q7 A, Q11 A) ; docs/validation/components/AgentActivity-v2.html (Q1 A, Q2 A, Q3 A, D-384) ; docs/validation/components/AgentOrchestration-v1.html (D-444, D-446, D-449) ; docs/validation/components/AgentActivity-v4.html (D-471)

## Rôle
`AgentActivity` montre un outil appelé par l'agent sur une ligne, ou un travail confié à un autre agent (`kind="delegate"`, D-444) ; `ActivityGroup` montre une suite d'outils et la groupe derrière un résumé au-delà de 3, ou du seuil choisi par l'app (D-376, D-390), ou un échange direct entre deux agents (`exchange`, D-446).
Ne pas l'utiliser pour :
- l'étape en cours avec son temps écoulé : prendre `WorkStatus` ;
- le travail d'un tour terminé : le mettre dans `WorkSummary` ;
- un journal de commandes complet : prendre `LogViewer` ou `Terminal` ;
- un message entre agents : prendre `AgentMessage` ; le compte rendu d'un agent : prendre `AgentReport`.

## Anatomie
1. Ligne (obligatoire) : 28 px de haut au moins, `--fs-sm` en `--fg-2`, espaces de 8 px.
   - Icône de 15 px selon le type, aussi pendant l'exécution : pas de roue, `WorkStatus` montre déjà le travail en cours (D-391).
   - Verbe puis objet en `--font-mono`, coupés avec une ellipse (texte entier en `title`). Avec `onObjectPress`, l'objet est un `Link` (D-167) en chasse fixe (D-384).
   - « Échec » en `--danger`, si l'outil a échoué ; « Arrêté » en `--fg-3`, si l'outil a été interrompu (D-384).
2. Chevron (si `detail` ou `attachments`) : la ligne devient un bouton qui ouvre la sortie. Si l'objet est un lien, le chevron est un bouton à part de 24 px, juste après le texte (D-384).
3. Sortie (si ouverte) : zone de texte en lecture seule, `--surface-side`, rayon `--radius-md`, marges 12 px, police à chasse fixe, de 2 à 12 lignes, 320 px au plus.
   - Pièces (si `attachments`) : sous le texte, espacées de 8 px, en rangée qui passe à la ligne ; groupe nommé « Pièces de … » (D-384).
4. Délégation (`kind="delegate"`, D-444) : robot de 15 px en `--fg-2` (pas d'accent, D-001), « Confié à » puis le nom de l'agent en graisse 600 et `--fg` (pas de chasse fixe). Dépliée : un panneau à cadre `--line`, sans fond, rayon `--radius-md`, marges 10 × 12 px, aligné sur le texte (23 px) (D-449) ; dedans, la sortie éventuelle en texte, les faits (`facts`) en deux colonnes (libellé `--fg-2`, valeur `--fg`), puis « Ouvrir l'agent » (`Button` `sm`). Sans faits, sortie, pièces ni action, la ligne n'est pas repliable.
5. Échange (`ActivityGroup exchange`, D-446) : robot, « Échange **A** ⇄ **B** · 2 messages », chevron ; au bout de la ligne, « Arrêter l'échange » (`IconButton`, carré plein, D-437). Déplié par défaut : les `AgentMessage` des enfants, sans cadre, en retrait de 23 px.
6. Résumé du groupe (plus de 3 outils) : « 5 outils exécutés · 1 en cours · 1 en échec », chevron ; liste de 280 px au plus, qui défile ; la liste contient tout ce qu'elle porte, textes cachés compris : le relevé autour ne réserve que ses 280 px (D-441).

## Variantes
| Type (`kind`) | Icône |
|---|---|
| `command` | Invite dans un cadre |
| `edit` | Crayon |
| `search` | Loupe |
| `read` | Livre ouvert |
| `list` | Dossier (D-394) |
| `think` | Cerveau |
| `delegate` | Robot ; nom de l'agent en gras, faits et « Ouvrir l'agent » au dépli (D-444) |
| `other` (défaut) | Clé |

## Options
`AgentActivity`
| Option | Type | Défaut | Description |
|---|---|---|---|
| `kind` | `ActivityKind` | `"other"` | Type d'outil. |
| `verb` | `string` | — (obligatoire) | « Exécuté », « Modifié », « Lu ». |
| `object` | `string` | aucun | Commande, chemin, motif, en chasse fixe. |
| `status` | `"running" \| "done" \| "error" \| "stopped"` | `"done"` | État de l'outil ; `stopped` : interrompu (D-384). |
| `detail` | `string` | aucun | Sortie de l'outil, montrée à l'ouverture. |
| `onObjectPress` | `() => void` | aucun | Ouvre l'objet (fichier lu ou modifié) ; l'objet devient un lien. Sans `object`, sans effet (D-384). |
| `attachments` | `ReactNode` | aucun | Pièces produites par l'outil (vignettes d'image, `AttachmentChip`), sous le texte de la sortie ; rend la ligne ouvrable (D-384). |
| `facts` | `ActivityFact[]` (`label`, `value: ReactNode`) | aucun | Délégation : faits montrés au dépli (« Mission », « Cible », « Modèle ») ; la valeur peut être riche. Sans effet sur un autre type (D-444). |
| `onOpenAgent` | `() => void` | aucun | Délégation : « Ouvrir l'agent » au dépli (D-444). |

`ActivityGroup`
| Option | Type | Défaut | Description |
|---|---|---|---|
| `items` | `ActivityItem[]` | `[]` | Outils (`id` + options d'`AgentActivity`). Obligatoire sans `exchange`. |
| `exchange` | `ActivityExchange` (`agents: [A, B]`, `count?`, `onStop?`) | aucun | Échange direct entre deux agents : en-tête « Échange A ⇄ B · N messages » ; `count` par défaut : le nombre d'enfants ; `onStop` ajoute « Arrêter l'échange » (D-446). |
| `children` | `ReactNode` | aucun | Avec `exchange` : les `AgentMessage` de l'échange. |
| `defaultExpanded` | `boolean` | déplié si un outil tourne | Ouverture au premier affichage. Avec `false`, le groupe reste replié pendant le travail ; le résumé suit le compte. |
| `groupAbove` | `number` | `3` | Nombre d'outils au-delà duquel ils se groupent derrière le résumé. Avec `1`, deux outils qui se suivent forment une seule ligne repliable (D-390) ; avec `0`, même un outil seul : sa commande ne se voit qu'une fois la ligne dépliée (D-391). |

## Exclus
- Pas d'adresse (`href`) sur l'objet : l'app ouvre le fichier dans `onObjectPress` (D-384).
- Socle ne dessine pas les pièces : l'app fournit leur rendu dans `attachments` (D-384).
- Pas de pièces visibles sortie fermée (D-384).
- Pas de `className` ni de `style`.

## États
| État | Rendu |
|---|---|
| En cours | Icône du type, sans roue ; « En cours » lu par le lecteur d'écran ; le résumé du groupe dit « n en cours » (D-391). |
| Terminé | Icône du type ; « Terminé » lu par le lecteur d'écran. |
| Échec | « Échec » visible en `--danger`. |
| Arrêté | Icône du type ; « Arrêté » visible en `--fg-3` (D-384). |
| Groupe avec arrêtés | « · n arrêté(s) » dans le résumé ; replié, les outils arrêtés ne restent pas visibles (D-384). |
| Groupe replié avec échec | Résumé en `--danger`, « · n en échec » ; aucun outil visible, même en échec (D-471). |
| Délégation en cours | Robot, sans roue ; « En cours » lu (D-391, D-444). |
| Délégation en échec ou arrêtée | « · Échec » en `--danger` ou « · Arrêté » en `--fg-3` après le nom (D-444). |
| Échange replié | En-tête seul ; « Arrêter l'échange » reste au bout (D-446). |
| Survol d'une ligne ouvrable | Texte `--fg`. |
| Survol de l'objet en lien | Soulignement de 2 px (D-167). |
| Survol du chevron à part | Fond `--hover`, chevron `--fg`. |

## Comportement
| Règle | Niveau de réglage | Test (story) |
|---|---|---|
| Icône par type, objet en chasse fixe, pas de roue pendant l'exécution (D-391), « Échec » en `--danger` | verrouillé | `Lignes` |
| Avec `detail`, clic, Entrée ou Espace ouvrent la sortie, de 2 à 12 lignes | réglable par l'app (`detail`) | `Detail` |
| Jusqu'à 3 outils, une ligne chacun, sans résumé | réglable par l'app (`groupAbove`) | `PeuDOutils` |
| Au-delà de 3, résumé repliable au clavier | réglable par l'app (`groupAbove`) | `Groupe` |
| Ligne repliée : une icône par type d'outil appelé, dans l'ordre du premier appel, 6 au plus, décoratives, avant le résumé (D-394) | verrouillé | `IconesDesOutils` |
| Résumé « n outils · r en cours » pendant le travail, « n outils exécutés » ensuite ; à jour à chaque outil (D-390) | verrouillé | `GroupeEnCours`, `UneLigneRepliee` |
| Déplié tant qu'un outil tourne, replié à la fin (sauf choix de l'utilisateur) | verrouillé | `GroupeEnCours` |
| Groupe replié, aucun outil ne se voit, même en échec ; le résumé en `--danger` compte les échecs (D-471) | verrouillé | `ErreurRepliee` |
| Avec `onObjectPress`, l'objet est un lien ; la sortie s'ouvre par un chevron à part | réglable par l'app (`onObjectPress`) | `ObjetCliquable` |
| Les pièces viennent sous le texte de la sortie ; une pièce seule rend la ligne ouvrable | réglable par l'app (`attachments`) | `Pieces` |
| « Arrêté » en `--fg-3`, compté dans le résumé, pas gardé visible groupe replié | verrouillé | `Arrete` |
| Délégation : robot neutre, nom en gras, repliée ; dépliée : faits, « Ouvrir l'agent » ; Entrée ou Espace replient (D-444) | réglable par l'app (`facts`, `onOpenAgent`) | `Delegation` |
| Échange : en-tête à deux noms et compte, déplié par défaut, messages en retrait, « Arrêter l'échange » hors du bouton (D-446) | réglable par l'app (`exchange`) | `Echange` |
| Panneau d'un agent : cadre `--line` sans fond ; les boutons secondaires y gardent leur fond (D-449) | verrouillé | `Orchestration` |

## Contenu
- Verbe au participe passé (« Exécuté », « Modifié », « Lu », « Recherché ») ; « Réflexion » pour `think`.
- Objet : la commande ou le chemin tels quels ; pour une délégation, le nom de l'agent (« Confié à **Agent API** »).
- Faits d'une délégation : libellés courts au nom commun (« Mission », « Cible », « Modèle »).

## Densité
Ligne de 28 px au moins dans les deux densités ; texte `--fs-sm`.

## Clavier
Tab atteint le résumé, chaque ligne ouvrable, puis, dans un échange, « Arrêter l'échange » ; Entrée ou Espace ouvre ou ferme ; la sortie est atteinte au Tab et défile aux flèches. Si l'objet est un lien, Tab atteint le lien puis le chevron ; Entrée sur le lien ouvre l'objet (D-384).

## Accessibilité
- Résumé et lignes ouvrables : boutons avec `aria-expanded` et `aria-controls`.
- La liste du groupe est nommée par le résumé.
- Le chevron à part s'appelle « Sortie de <verbe objet> » ; les pièces sont un groupe nommé « Pièces de <verbe objet> » (D-384).
- L'état de chaque outil est un texte (caché sauf « Échec » et « Arrêté »), pas une couleur seule (1.4.1).
- Les icônes sont décoratives ; l'état « En cours » est un texte lu.
- Échange : « ⇄ » est caché et lu « et » ; la liste des messages est nommée par l'en-tête ; « Arrêter l'échange entre A et B » est le nom du bouton d'arrêt (D-446).

## Taille d'écran
Identique ; l'objet se coupe avec une ellipse.

## Erreurs
Un outil en échec : « Échec » en rouge sur sa ligne ; groupe replié, compté dans le résumé en rouge (D-471) ; sa sortie dans `detail`.

## Placement
Dans `ChatTranscript`, entre les messages, ou dans `WorkSummary`. Une délégation se place à l'endroit où l'agent confie le travail ; un échange, là où il commence.

## Composition
`Button` de React Aria, `Button` et `IconButton` de Socle, `Link`, icônes internes `SquareTerminal`, `Pencil`, `Search`, `BookOpen`, `Folder`, `Brain`, `Bot`, `Square`, `Wrench`, `ChevronDown`.

## Décisions
D-360, D-376, D-384, D-391, D-437, D-444, D-446, D-449, D-471

## Questions ouvertes
Aucune.
