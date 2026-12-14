# AgentMessage
Statut : validé (2026-12-01) — Version : depuis 1.33.0
Validation : docs/validation/components/AgentOrchestration-v1.html (Q1 A, Q2 A, Q3 A, Q4 A, D-445)

## Rôle
Montre, dans le relevé d'une conversation, un message échangé entre deux agents : qui écrit, à qui, de quelle nature ; le texte se lit au dépli (D-445).
Ne pas l'utiliser pour :
- un message de l'utilisateur ou la réponse de l'agent de la conversation : prendre `ChatMessage` ;
- une question de l'agent à l'utilisateur dans le pied : prendre `ChoicePrompt` ;
- le compte rendu final d'un agent : prendre `AgentReport`.

## Anatomie
1. Ligne (obligatoire) : 28 px au moins, `--fs-sm` en `--fg-2`, robot de 15 px en `--fg-2` (pas d'accent, D-001).
   - « **émetteur** → destinataire · nature » ; le nom mis en avant (`emphasis`) en graisse 600 et `--fg`.
   - Nature `decision` (« Décision attendue ») en `--warning`, graisse 500.
   - Heure (`time`) au bout du texte, en `--fg-3`, chiffres de largeur égale.
   - Chevron de 12 px après l'heure.
2. Panneau (déplié) : cadre `--line`, sans fond, rayon `--radius-md`, marges 10 × 12 px, aligné sur le texte (23 px) (D-449).
   - Texte du message, `--fs-md`, interligne 1,5 ; peut être riche.
   - État de remise (`delivery`) : note `--fs-sm` en `--fg-2`.
   - Accusé (`receipt`) : note précédée d'une coche de 14 px.
   - Champ « Répondre » (question ou décision qui attend une réponse) : champ d'une ligne qui grandit (40 % de la hauteur au plus), bord `--line-strong`, fond `--field`, puis `Button` `sm` « Répondre ».

## Variantes
| Nature (`nature`) | Libellé | Rendu |
|---|---|---|
| `info` (défaut) | Information | `--fg-2` |
| `task` | Consigne | `--fg-2` ; une tâche confiée à un sous-agent (D-629) |
| `question` | Question | `--fg-2` ; champ « Répondre » s'il attend une réponse |
| `answer` | Réponse | `--fg-2` |
| `decision` | Décision attendue | `--warning` ; champ « Répondre » s'il attend une réponse |

## Options
| Option | Type | Défaut | Description |
|---|---|---|---|
| `from` | `string` | — (obligatoire) | Agent qui écrit. |
| `to` | `string` | — (obligatoire) | Agent ou conversation qui reçoit. |
| `nature` | `AgentMessageNature` | `"info"` | Nature du message. |
| `text` | `ReactNode` | — (obligatoire) | Texte, au dépli. |
| `time` | `string` | aucune | Heure, déjà écrite par l'app. |
| `dateTime` | `string` | aucune | Date lisible par la machine (`<time dateTime>`). |
| `emphasis` | `"from" \| "to"` | `"from"` | Nom en gras : l'autre agent que la conversation affichée. |
| `delivery` | `string` | aucun | État de remise (« Remis au tour suivant »). |
| `receipt` | `string` | aucun | Accusé ou réponse reçue (« Accusé de réception à 16:35 »). |
| `awaitingReply` | `boolean` | `false` | Le message attend une réponse de l'utilisateur. |
| `onReply` | `(text: string) => void` | aucun | Reçoit la réponse ; avec `awaitingReply` et une nature `question` ou `decision`, montre le champ. |
| `isReplyDisabled` | `boolean` | `false` | Réponse impossible pour l'instant. |
| `defaultExpanded` | `boolean` | déplié si une réponse est attendue | Ouverture au premier affichage. |
| `onOpenFrom`, `onOpenTo` | `() => void` | aucun | Ouvre l'émetteur ou le destinataire : son nom devient un bouton sur la ligne repliée, « Ouvrir *nom* », souligné au survol. Le bouton qui déplie ne porte plus que le robot, nommé comme la ligne ; un clic ailleurs sur la ligne déplie aussi (D-629). |

## Exclus
- Socle n'écrit pas l'heure : l'app la passe déjà formatée.
- Pas de suivi de la réponse : l'app passe `awaitingReply` à `false` et met la réponse dans `receipt`.
- Pas d'accent sur le robot ni sur la ligne (D-001).
- Pas de `className` ni de `style`.

## États
| État | Rendu |
|---|---|
| Replié | Ligne seule. |
| Déplié | Panneau sous la ligne. |
| Attend une réponse | Déplié à l'arrivée, champ « Répondre » ; « Répondre » inactif tant que le champ est vide. |
| Réponse inactive | Champ en lecture seule, « Répondre » à 40 %. |
| Survol de la ligne | Texte `--fg`. |

## Comportement
| Règle | Niveau de réglage | Test (story) |
|---|---|---|
| Quatre natures ; décision en `--warning` ; flèche lue « à » | verrouillé | `Natures` |
| Consigne ; noms ouvrables depuis la ligne repliée sans déplier, reste de la ligne et robot déplient (D-629) | verrouillé | `AgentActivity` `ConsigneEtNomsCliquables` |
| Clic, Entrée ou Espace déplient : texte, remise, accusé | verrouillé | `Deplie` |
| Une question ou une décision qui attend une réponse est dépliée à l'arrivée, avec le champ | réglable par l'app (`awaitingReply`, `onReply`) | `DecisionAttendue` |
| Dans le champ : Entrée envoie `onReply(texte)`, Maj+Entrée va à la ligne, Échap replie le message et rend le focus à la ligne | verrouillé | `DecisionAttendue` |
| Le nom en gras est celui de l'autre agent | réglable par l'app (`emphasis`) | `NomEnAvant` |

## Contenu
- Noms des agents tels que l'app les affiche ailleurs (barre latérale, `BackgroundTasks`).
- `delivery` et `receipt` : une phrase courte, sans point final.

## Densité
Ligne de 28 px au moins dans les deux densités ; texte `--fs-sm`.

## Clavier
Tab atteint la ligne ; Entrée ou Espace déplient ou replient. Déplié avec un champ : Tab atteint le champ puis « Répondre ». Entrée envoie ; Échap replie et rend le focus à la ligne.

## Accessibilité
- Ligne : bouton avec `aria-expanded` et `aria-controls`, nommé « émetteur à destinataire · nature · heure ».
- « → » est caché ; « à » est lu à sa place.
- L'heure est un `<time>` si `dateTime` est fourni.
- Champ : nommé « Votre réponse à <émetteur> ».
- La nature est un mot, pas une couleur seule (1.4.1).

## Taille d'écran
Identique ; la ligne se coupe avec une ellipse (texte entier en `title`).

## Erreurs
Sans objet : un message non remis se dit dans `delivery`, écrit par l'app.

## Placement
Dans `ChatTranscript`, à sa place dans le fil, ou dans un échange (`ActivityGroup exchange`, D-446).

## Composition
`AgentRow` interne (ligne d'agent), `Button` de React Aria et de Socle, icônes internes `Bot`, `Check`, `ChevronDown`.

## Décisions
D-001, D-391, D-445, D-446, D-449

## Questions ouvertes
Aucune.
