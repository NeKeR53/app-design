# PlanTracker
Statut : validé (2026-12-22) — Version : posé sur la saisie depuis 8.0.0
Validation : validé par l'utilisateur le 2026-12-22 (maquette) — dépôt Alfred, output/socle-nouveau/ (`6-conversation.png`)

## Rôle
Plan de l'agent, posé sur la saisie : l'étape en cours sur une ligne ; tout le plan au survol (D-610, D-742).
Ne pas l'utiliser pour :
- un parcours guidé de l'utilisateur : prendre `ProgressIndicator` ;
- des tâches d'arrière-plan : prendre `BackgroundTasks`.

## Anatomie
1. **Ligne** (38 px, fond `--soft`) : carré d'état de 14 px, étape en cours en `--fw-medium`, un petit carré par étape (16 × 6 px, ils se serrent au-delà de 128 px), temps de l'étape. Un trait relie l'étape à la précédente et à la suivante.
2. **Plan ouvert** : le même cadre, plus haut ; une ligne de 36 px par étape. 40 % de la hauteur de la page au plus, 360 px au plus ; il défile.

## Variantes
Aucune.

## Options
| Option | Type | Défaut | Description |
|---|---|---|---|
| `steps` | `{ id?, label, status, durationMs? }[]` | — (obligatoire) | Étapes. `status` : `pending`, `in_progress`, `done`. Vide ou toutes faites : rien n'est rendu. |
| `label` | `string` | « Étapes du plan » (i18n) | Nom de la liste. |
| `isPaused` | `boolean` | `false` | L'agent est arrêté : l'étape ne tourne plus. |
| `onResume` | `() => void` | aucun | « Reprendre », sur la ligne d'un plan arrêté. |

`currentPlanStep(steps)` : rang (base 0) de l'étape en cours, `-1` s'il n'y en a pas.

## Exclus
- Pas de rang écrit (« 2/5 ») : les petits carrés le montrent, le nom lu le dit.
- Pas d'action sur une étape : le plan est celui de l'agent.
- Pas de `className` ni de `style`.

## États
| État | Rendu |
|---|---|
| À faire | Carré vide, `--track`. |
| En cours | Un trait d'accent tourne autour du carré. |
| Faite | Carré plein `--accent`, coche. |
| Arrêté | Le trait s'arrête ; « Reprendre » à droite. |
| Fini ou vide | Le plan part. |

## Comportement
| Règle | Niveau de réglage | Test (story) |
|---|---|---|
| Replié : une ligne de 38 px, l'étape en cours, un petit carré par étape | verrouillé | `Replie` |
| Le survol (70 ms) ouvre vers le haut ; la ligne et le relevé ne bougent pas ; la sortie (180 ms) ferme | verrouillé | `Survol` |
| Entrée ou Espace ouvre ; Échap ferme et garde le focus ; le focus qui sort ferme | verrouillé | `Clavier` |
| Au toucher, un appui ouvre, un second ferme | verrouillé | `Tactile` |
| Une étape finie se coche, puis la suivante monte après 420 ms ; annoncée sans prendre le focus | verrouillé | `Avancement` |
| Sans étape en cours, la première à faire | verrouillé | `SansEtapeEnCours` |
| Arrêté : « Reprendre » n'ouvre pas le plan | réglable par l'app (`isPaused`, `onResume`) | `Arrete` |
| Fini ou vide : rien n'est rendu | verrouillé | `Termine` |
| Une étape longue se coupe ; entière dans son info-bulle | verrouillé | `EtapeLongue` |

## Contenu
Étapes : un verbe à l'infinitif et son objet, courtes. Pas de point final.

## Densité
Identique dans les deux densités.

## Clavier
Tab atteint la ligne, puis « Reprendre ». Le plan ouvert se lit, il ne prend pas le focus.

## Accessibilité
- La ligne est un bouton nommé « Étape 2 sur 5 : Clarifier la demande », avec `aria-expanded`.
- Plan replié : la liste est cachée au lecteur d'écran. Ouvert : `ol` nommée, `aria-current="step"`, chaque carré nommé (« Faite », « En cours », « Arrêté », « À faire »).
- Mouvement réduit : tout change sans transition.

## Taille d'écran
La largeur de la saisie. Dans un conteneur de moins de 480 px : les petits carrés se serrent, le temps se lit dans le plan ouvert.

## Erreurs
Une étape en échec reste « en cours » ; l'agent en parle dans le relevé.

## Placement
`plan` de `ChatPage` ou de `ChatDock`, au-dessus des messages en attente.

## Composition
`Button` (« Reprendre »).

## Décisions
D-610, D-742. Remplacée : D-726 pour ce composant.

## Questions ouvertes
Aucune.
