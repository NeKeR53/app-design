# PlanTracker
Statut : validé (2026-12-09, par délégation de l'utilisateur) — Version : depuis 2.1.0
Validation : demande d'Alexandre, 2026-12-09, choix délégués — docs/validation/components/PlanTracker-v1.html (D-610)

## Rôle
Suivi du plan de l'agent pendant qu'il travaille, juste au-dessus de la saisie : une ligne avec l'étape en cours et son rang (« 2/5 · Clarifier la demande »), qui change à chaque avancement. Au survol, tout le plan (D-610).
Ne pas l'utiliser pour :
- un parcours guidé de l'utilisateur (installation, assistant) : prendre `ProgressIndicator` ;
- les tâches qui durent en arrière-plan : prendre `BackgroundTasks` ;
- l'état « au travail » sous le relevé : prendre `WorkStatus` ;
- le plan complet dans un panneau : prendre `List` (icône d'état à gauche, sans trait).

## Anatomie
1. **Ligne** (toujours visible), hauteur 32 px, bordure 1 px `--line`, rayon `--radius-md`, celui du champ de saisie (D-726), fond `--surface`, marges 12 px ; un seul bouton :
   1. icône d'état de l'étape en cours, 16 px : en cours `CircleDot` en `--fg` ; à faire `Circle` en `--fg-3` ;
   2. rang « 2/5 », `--fs-sm`, `--fg-2`, chiffres tabulaires ;
   3. texte de l'étape en `--fg`, coupé sur une ligne ;
   4. chevron vers le haut, 14 px, `--fg-3`, à droite ; retourné quand le plan est déplié.
2. **Plan déplié** (au survol ou à l'appui) : posé sur la ligne, il grandit vers le haut, par-dessus ce qui est au-dessus (le relevé) ; bordure 1 px `--line` sans trait en bas, coins hauts arrondis, sans ombre : la bordure le détache du relevé. La ligne garde sa place et perd ses coins hauts : les deux forment un seul cadre. Hauteur bornée à 40 % de la hauteur de la page de chat (360 px au plus) ; il défile au-delà. Monté seulement ouvert.
   Une ligne par étape, 28 px au moins : icône d'état (faite `CircleCheck` en `--fg-3`), rang en `--fs-sm` `--fg-3`, texte entier (renvoyé à la ligne). Étape en cours en `--fg`, `--fw-medium` ; faite en `--fg-3` ; à faire en `--fg-2`.

## Variantes
Aucune.

## Options
| Option | Type | Défaut | Description |
|---|---|---|---|
| `steps` | `{ id?, label, status }[]` | — (obligatoire) | Étapes, dans l'ordre. `status` : `pending`, `in_progress`, `done`. Vide ou toutes faites : rien n'est rendu. |
| `label` | `string` | « Étapes du plan » (i18n) | Nom de la liste dépliée. |

`currentPlanStep(steps)` est exporté : rang (base 0) de l'étape en cours, `-1` s'il n'y en a pas.

## Exclus
- Pas d'action sur une étape (cocher, relancer) : le plan est celui de l'agent.
- Pas d'état « terminé » visible : le plan fini disparaît ; l'app garde le plan complet ailleurs (panneau de la conversation).
- Pas d'animation à l'ouverture ni au changement d'étape (D-026).
- Pas de `className` ni de `style`.

## États
| État | Rendu |
|---|---|
| Repos | La ligne seule. |
| Survol (souris) | Plan déplié ; la ligne ne bouge pas. |
| Focus | Anneau de focus dans la ligne ; le plan reste replié. |
| Déplié au clavier ou au toucher | Plan déplié jusqu'à Échap, un nouvel appui ou le focus qui sort. |
| Sans étape en cours | La première étape à faire est l'étape en cours. |
| Plan terminé ou vide | Rien. |

## Comportement
| Règle | Niveau de réglage | Test (story) |
|---|---|---|
| Replié, une ligne de 32 px : icône, rang « n/total », étape en cours ; le plan n'est pas monté | verrouillé | `Replie` |
| La souris sur le suivi déplie le plan vers le haut, sans déplacer la ligne ; la souris partie, il se replie | verrouillé | `Survol` |
| Tab atteint la ligne sans la déplier ; Entrée ou Espace déplie ; Échap replie et laisse le focus sur la ligne ; le focus qui sort replie | verrouillé | `Clavier` |
| Sur écran tactile, un appui déplie, un second replie | verrouillé | `Tactile` |
| Un changement d'étape met la ligne à jour et s'annonce (`aria-live="polite"`), sans prendre le focus | verrouillé | `Avancement` |
| Sans étape `in_progress`, l'étape en cours est la première `pending` | verrouillé | `SansEtapeEnCours` |
| Plan terminé ou vide : rien n'est rendu | verrouillé | `Termine` |
| Une étape longue est coupée sur la ligne, entière dans le plan déplié | verrouillé | `EtapeLongue` |

## Contenu
- Étapes : un verbe à l'infinitif et son objet, courtes (« Corriger formatDate »). Pas de point final.

## Densité
Ligne de 32 px et lignes d'étape de 28 px dans les deux densités ; textes en `--fs-*`.

## Clavier
Tab atteint la ligne. Entrée ou Espace déplie et replie. Échap replie. Le plan déplié ne prend pas le focus : il se lit, il ne se manipule pas.

## Accessibilité
- La ligne est un bouton nommé « Étape 2 sur 5 : Clarifier la demande », avec `aria-expanded` et, déplié, `aria-controls` vers le plan.
- Le plan est une `ol` nommée par `label` ; l'étape en cours porte `aria-current="step"` ; chaque icône d'état est nommée (« Faite », « En cours », « À faire »).
- Le changement d'étape s'annonce par une zone `aria-live="polite"` cachée ; l'affichage initial ne s'annonce pas.

## Taille d'écran
Prend la largeur de son conteneur (la colonne du pied de `ChatPage`).

## Erreurs
Aucune : le composant montre le plan reçu. Une étape en échec reste « en cours » ; l'agent en parle dans le relevé.

## Placement
Zone `plan` de `ChatPage`, entre les alertes et la question de l'agent. Dans un panneau sans `ChatPage`, juste au-dessus de la question et de la saisie, avec de la place au-dessus pour le plan déplié.

## Composition
Contient un `Button` de React Aria et une liste. Ne contient pas d'autre composant de Socle.

## Décisions
D-026, D-569, D-610, D-726

## Questions ouvertes
Aucune.
