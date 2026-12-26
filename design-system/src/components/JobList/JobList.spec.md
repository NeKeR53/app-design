# JobList
Statut : validé (2026-12-23) — Version : depuis 9.3.0
Validation : docs/validation/components/Temps-v1.html, choix de l'utilisateur (Alexandre), maquette des Réglages essayée et validée le 2026-12-23 (D-842).

## Rôle
Des travaux et l'heure où ils partent seuls : ce qui tourne, depuis quand, ce qui part ensuite, ce qui a échoué. On lance, on arrête, on met en pause sur place.

Ne pas l'utiliser pour :
- les tâches de fond d'une conversation : prendre `BackgroundTasks` ou `ActivityPanel` ;
- un planning par jour ou par mois : prendre `ScheduleGrid` ;
- ce qui s'est passé : prendre `EventTimeline`.

## Anatomie
1. Journée de 24 heures (si un travail a des heures) : une ligne de 2 px, l'icône de chaque passage, un trait d'accent à l'heure qu'il est, une graduation toutes les 6 heures. Deux passages trop proches : le second monte d'un étage.
2. Une ligne de 46 px par travail : icône de qui le fait (22 px), nom, puis, selon l'état, la raison d'un échec et son bouton, ou la barre d'avancement ; à droite l'heure ou la durée ; deux places de bouton, alignées d'une ligne à l'autre.

## Options
| Option | Type | Défaut | Description |
|---|---|---|---|
| `label` | `string` | — (obligatoire) | Nom de la liste ; il ne s'écrit pas. |
| `jobs` | `Job[]` | — (obligatoire) | Dans l'ordre à montrer : en cours, en échec, puis par heure. |
| `now` | `number` (0 à 24) | l'heure qu'il est | Heure de la journée, pour un essai. |
| `Job.label` | `string` | — (obligatoire) | « Annoncer la journée ». |
| `Job.icon` | `ReactNode` | — (obligatoire) | Qui fait le travail. |
| `Job.isAgent` | `boolean` | `false` | La tâche est celle d'un agent : son icône sans tuile ; un logo a la taille d'un trait (D-880). |
| `Job.hue` | `Hue` | neutre | Teinte de l'icône, en couleur `tinted`. |
| `Job.at` | `number[]` | aucune | Heures du jour, de 0 à 24 : `7.5` pour 7:30. |
| `Job.when` | `string` | aucun | Quand il part : « 7:30 », « toutes les 2 min », « Arrêté ». |
| `Job.run` | `{ startedAt, progress? }` | aucun | Il travaille. `progress`, de 0 à 100 ; sans lui, la barre va et vient. |
| `Job.isPaused` | `boolean` | `false` | En pause : ligne à 50 %. |
| `Job.error` | `{ text, action? }` | aucune | Pourquoi il a échoué, et le bouton qui le répare. |
| `Job.isOnce` | `boolean` | `false` | Demandé une fois : le bouton dit « Recommencer ». |
| `Job.onRun / onStop` | `() => void \| Promise` | aucune | Lancer, arrêter. Une promesse garde le bouton en attente. |
| `Job.onPauseChange` | `(isPaused: boolean) => void` | aucune | Mettre en pause, reprendre. |
| `Job.onRemove` | `() => void` | aucune | Enlever un travail fini. |

Exclus : `className`, `style` ; un menu « … » ; des actions au survol ; déplacer un passage sur la journée.

## États
En cours, prévu, en pause, en échec, s'arrête. Un passage fini pâlit (50 %), un passage en pause aussi (35 %).

## Comportement
- Survoler un passage éclaire sa ligne, et l'inverse. Un clic sur un passage montre sa ligne.
- La durée a une seule unité (« 6 min ») : la ligne ne tremble pas à chaque seconde.
- L'horloge est partagée (D-784) : la durée se redessine seule ; la journée, une fois par minute.
- Pas de limite ni de confirmation : un arrêt est immédiat.

## Contenu
Nom : un verbe à l'infinitif et son objet. Échec : une phrase courte, sans code.

## Densité
Lignes de 46 px en web et en desktop.

## Clavier
Chaque bouton est un arrêt de Tab. La journée n'en a pas : la liste dit la même chose.

## Accessibilité
Liste nommée par `label`. Chaque bouton nomme son travail : « Arrêter Relever les mails ». La journée est cachée aux lecteurs d'écran.

## Taille d'écran
Sous 560 px : barre de 64 px, échec sous le nom, les passages montent plus tôt d'un étage.

## Erreurs
L'échec d'un travail est sur sa ligne. Une action refusée par le service : l'app remet la valeur et le dit dans un message.

## Niveau de réglage
Travaux et ordre : par page. Dessin : verrouillé.

## Placement
Contenu (`content`) d'une rubrique de réglages, ou d'une page.

## Composition
`ProgressBar`, `IconButton`, `Button`.

## Décisions
D-719, D-784, D-842

## Questions ouvertes
Aucune.
