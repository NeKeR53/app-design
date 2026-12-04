# DragHandle
Statut : validé (2026-12-04, par délégation de l'utilisateur) — Version : depuis 1.48.0
Validation : docs/validation/components/DragHandle-v1.html

## Rôle
Poignée qui déplace un élément dans une vue que l'app dessine : une carte d'un tableau en colonnes, une ligne d'une liste ordonnée par l'app. On la glisse à la souris ou au doigt, ou on la saisit au clavier. Socle ne déplace rien : l'app suit le pointeur, choisit la place et enregistre ; la poignée porte l'apparence, le clavier et les annonces (D-492).
Ne pas l'utiliser pour :
- réordonner les sections d'un panneau : `Drawer` `reorderable` a sa poignée (D-399) ;
- réordonner des messages en file : `MessageQueue` a sa poignée (D-373) ;
- déplacer des nœuds d'un arbre : `TreeView` `onMove` (D-267) ;
- une barre de planning (Gantt), un jalon, un bandeau glissable : élément propre à la visualisation de l'app, hors du design system (D-492).

## Anatomie
1. **Bouton-icône** (obligatoire) : 22 px, rayon 4 px, comme les actions d'une ligne (D-040, D-053) ; grille de points `GripVertical` de 14 px en `--fg-3` ; curseur « saisir ».
2. **Consigne** (cachée) : « Espace pour saisir, flèches pour déplacer, Entrée pour déposer, Échap pour annuler », lue avec la poignée.
3. **Annonce** (cachée) : zone `role="status"` qui dit chaque étape.

## Variantes
Aucune.

## Options
| Option | Type | Défaut | Description |
|---|---|---|---|
| `label` | `string` | — (obligatoire) | Nom accessible, avec l'élément : « Déplacer PROJ-12 ». |
| `onPointerDown` | `(event) => void` | aucune | Début d'un glisser à la souris ou au doigt : l'app suit le pointeur (déplacement minimal, aperçu, cible) et dépose. |
| `isLifted` | `boolean` | `false` | L'app déplace l'élément à la souris : la poignée paraît saisie. |
| `onLift` | `() => string \| void` | aucune | Espace ou Entrée : l'élément est saisi. Texte renvoyé : annoncé à la place de « Saisi. ». |
| `onMove` | `(direction: "up" \| "down" \| "left" \| "right") => string \| void` | aucune | Flèche, élément saisi : l'app déplace l'élément ou sa cible. Texte renvoyé : annoncé (« Colonne En cours », « Position 2 sur 5 »). |
| `onDrop` | `() => string \| void` | aucune | Espace ou Entrée, élément saisi : l'app dépose. Texte renvoyé : annoncé, sinon « Déposé. ». |
| `onCancel` | `() => string \| void` | aucune | Échap, ou le focus quitte la poignée, élément saisi : l'app remet l'élément. Texte renvoyé : annoncé, sinon « Déplacement annulé. ». |
| `isDisabled` | `boolean` | `false` | Inactive (enregistrement en cours) : opacité 40 %, ni glisser ni clavier. |

## Exclus
- Pas de logique de dépôt dans Socle : ni zones de dépôt, ni aperçu flottant, ni calcul de place. Pour une liste ou un arbre de Socle, leurs options de déplacement s'en chargent.
- Pas de poignée qui n'apparaît qu'au survol : elle reste visible, l'élément qui la porte se déplace (pour les sections du détail, D-399).
- Pas d'autre icône ni d'autre taille.
- Pas de `className` ni de `style`.

## États
| État | Rendu |
|---|---|
| Repos | Grille en `--fg-3`, sans fond ; curseur « saisir ». |
| Survol | Fond `--hover`, grille en `--fg`. |
| Focus clavier | Anneau commun (`--focus`, D-425). |
| Saisie (clavier ou `isLifted`) | Fond `--selected`, grille en `--fg`, curseur « saisi » ; `aria-pressed="true"`. |
| Désactivée | Opacité 40 %. |

## Comportement
| Règle | Niveau de réglage | Test (story) |
|---|---|---|
| Espace ou Entrée saisit ; les flèches appellent `onMove` ; Espace ou Entrée dépose (`onDrop`) ; Échap annule (`onCancel`) ; avant la saisie, les flèches ne font rien ; chaque étape est annoncée (D-492) | verrouillé | `AuClavier` |
| Le focus qui quitte la poignée pendant la saisie l'annule (D-492) | verrouillé | `SortieAnnule` |
| À la souris ou au doigt : `onPointerDown` donne la main à l'app ; `isLifted` montre la saisie ; `touch-action: none` : le doigt ne fait pas défiler la page (D-492) | réglable par app | `ALaSouris` |
| Désactivée : ni focus, ni glisser | réglable | `Desactivee` |

## Contenu
- `label` : « Déplacer » suivi de l'élément (« Déplacer PROJ-12 »).
- Annonces de l'app : la place atteinte, courte (« Colonne En cours », « Position 2 sur 5 »).

## Densité
22 px dans les deux densités, comme les actions d'une ligne ; zone de clic du bouton seule.

## Clavier
Tab : un arrêt. Espace ou Entrée : saisir, puis déposer. Flèches : déplacer, une fois saisie. Échap : annuler.

## Accessibilité
- Bouton natif nommé par `label`, décrit par la consigne (`aria-describedby`), `aria-pressed` pendant la saisie, `data-drag-handle` pour que l'app reconnaisse un glisser parti de la poignée.
- Annonces dans une zone `role="status"` : « Saisi. Flèches pour déplacer, Entrée pour déposer, Échap pour annuler. », puis le texte de l'app, « Déposé. » ou « Déplacement annulé. ».
- Si l'élément change de conteneur dans le DOM au dépôt, l'app rend le focus à sa poignée.

## Taille d'écran
Identique ; au doigt, le glisser passe par `onPointerDown`.

## Erreurs
Refus de l'app au dépôt : elle remet l'élément et le dit par une notification ; la poignée annonce le texte renvoyé par `onDrop`.

## Placement
Dans l'élément qui se déplace, en tête ou au bout de sa ligne d'en-tête, toujours au même endroit dans une vue.

## Composition
Bouton natif et icône interne `GripVertical` (D-028).

## Décisions
D-040, D-053, D-425, D-492

## Questions ouvertes
Aucune.
