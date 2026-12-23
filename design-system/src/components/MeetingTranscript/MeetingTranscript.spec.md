# MeetingTranscript et MeetingTime
Statut : validé (2026-12-23) — Version : depuis 9.6.0
Validation : docs/validation/components/Reunion-v1.html ; maquette de la réunion en direct essayée et validée par l'utilisateur (Alexandre) le 2026-12-23, choix 1A, 2A, 3A, 4A (D-859)

## Rôle
Une réunion à lire pendant qu'elle se dit, puis après : qui parle, ce qui est dit, et le compte rendu.

Ne pas l'utiliser pour :
- une conversation avec un assistant : `Thread` ;
- un journal technique : `LogViewer` ;
- dire que le son s'enregistre, hors de la page : `Companion` avec `recording`.

## Anatomie
1. En-tête (`card`) : l'onde du son, la durée, le titre, « Afficher en grand », « Arrêter ». Finie : une icône à la place de l'onde, puis la bascule « Compte rendu / Transcription », ou le bouton « Compte rendu ».
2. Ruban : qui a parlé quand. Une couleur par personne (`hueOf(name)`), hachuré tant que la voix n'a pas de nom. 160 traits au plus : une longue réunion se lit par tranches, chacune à la couleur de la voix qui y parle le plus.
3. Deux pistes, si le micro ne donne plus de son : la vôtre et celle des autres.
4. Alerte, en cas de panne.
5. Phrases : visage, nom, heure, texte. Une voix qui continue ne répète ni visage, ni nom, ni heure.
6. L'onde discrète sous la dernière phrase : on écoute toujours.
7. Compte rendu : le texte, les décisions, les actions avec leur personne et leur date.
8. Fiche de nom, sur place : un extrait à écouter, les noms connus, un champ, « Garder sa voix ».

## Variantes
- `card` : dans une conversation ou une page. Les phrases prennent 300 px de haut, puis défilent.
- `sheet` : en grand, dans une feuille `fill` de `PreviewOverlay`. Ni en-tête, ni bouton, ni fiche de nom : la feuille porte le titre et la durée. Le ruban reste en haut, les phrases défilent.

## Options
| Option | Type | Défaut | Description |
|---|---|---|---|
| `title` | `string` | — (obligatoire) | Nom de la réunion. |
| `phase` | `"opening" \| "live" \| "separating" \| "ready"` | — (obligatoire) | Voir États. |
| `passages` | `MeetingPassage[]` | — (obligatoire) | Les phrases, dans l'ordre où elles commencent. |
| `speakers` | `MeetingSpeaker[]` | — (obligatoire) | Les voix ; `isNamed` à faux pour « Locuteur 2 ». |
| `variant` | `"card" \| "sheet"` | `card` | |
| `meter` | `SoundMeter` | aucun | Le son en direct : l'onde et la durée. |
| `durationMs` | `number` | fin de la dernière phrase | Durée, une fois finie. |
| `mic` | `"muted"` | aucun | Montre les deux pistes, avec `micText` et `otherText`. |
| `alert` | `string` | aucune | Une panne, en une ou deux phrases courtes. |
| `onStop`, `onExpand`, `onSummary` | `() => void` | aucune | Les boutons ; absents sans leur fonction. |
| `summary` | `MeetingSummary \| "writing"` | aucun | Le compte rendu, ou sa rédaction en cours. |
| `view`, `onViewChange` | `"summary" \| "transcript"` | le compte rendu dès qu'il existe ; dans une feuille, la transcription | Vue pilotée par l'app. |
| `onName` | `(speakerId, name, keepVoice) => void` | aucune | Nommer une voix. Sans elle, le nom se lit seulement. |
| `knownNames` | `string[]` | aucun | Noms proposés d'un clic. |
| `sample`, `onSample` | `MeetingSample`, `(speakerId, play, passageId) => void` | aucun | L'extrait d'une voix. `passageId` : la phrase d'où la fiche s'est ouverte. L'app joue le son. |

`MeetingTime` : `meter`, `label`. La durée en direct (« En direct · 12:23 »), pour la petite ligne d'une feuille.

Exclus : `className`, `style` ; corriger une phrase ; un bouton dans la feuille.

## Ce que l'app garantit
- Une phrase garde son `id`, même quand sa voix est reconnue ou nommée.
- Une phrase qui ne change pas garde le même objet : ajouter une phrase ne rend que celle-là.
- `meter` est le même objet pendant tout l'enregistrement. Il pousse les niveaux 10 fois par seconde au plus.

## États
| État | Rendu |
|---|---|
| `opening` | « J'ouvre le micro ». |
| `live` sans phrase | « J'écoute », et la durée. |
| `live` | La vue suit la dernière phrase. |
| Voix pas encore reconnue | Un rond qui tourne, une place vide pour le nom. |
| `isMissing` | « Pas transcrit », hachuré. |
| `separating` | « Je reconnais les voix ». Les phrases restent. |
| `ready` | À lire, depuis le début. |
| `summary="writing"` | Des lignes d'attente, « Rédaction du compte rendu ». |

## Comportement
| Règle | Test (story) |
|---|---|
| La vue colle à la fin ; molette, clavier ou ascenseur l'emportent toujours, même pendant un glissement | `SuiviDuDirect` |
| Plus haut : rien ne bouge quand une phrase arrive ou qu'un nom change ; « 3 nouvelles phrases » ou « Revenir au direct » | `SuiviDuDirect` |
| 2 h, 2 500 phrases : moins de 60 montées ; une phrase de plus ne rend qu'elle ; le son qui avance n'en rend aucune | `DeuxHeures` |
| Nommer : écouter, un nom connu ou un nouveau ; « Garder sa voix » décochée | `Nommer` |
| Les deux pistes et l'alerte ne poussent pas une phrase hors de l'écran | `MicroSansSon`, `TranscriptionEnPanne` |

« Garder sa voix » est toujours décochée au départ : une voix est une donnée biométrique.

## Clavier
Tab va aux boutons, aux phrases, puis à chaque voix à nommer. Entrée ouvre la fiche, le focus va au premier choix. Échap ferme la fiche, même pendant la saisie, et rend le focus au nom. Dans les phrases : flèches, Page, Début, Fin.

## Accessibilité
Les phrases sont une liste nommée ; chaque phrase dit son rang. Le ruban et l'onde sont décoratifs : les noms et les heures disent la même chose. « Locuteur 2 : nommer » est le nom du bouton. Les phrases qui arrivent ne sont pas lues à voix haute : la réunion parle déjà.

## Mouvements réduits
Ni glissement, ni rond qui tourne, ni couleur qui passe : l'état final.

## Densité
La même en web et en desktop. Dans une feuille, le texte suit la taille de la feuille.

## Taille d'écran
Sous 460 px de large, l'onde de l'en-tête part. Le titre se coupe avant les boutons ; un texte passe à la ligne.

## Erreurs
`alert`, en haut des phrases. Le son qui s'enregistre toujours se dit aussi.

## Contenu
Une panne dit d'abord ce qui manque, puis ce qui marche encore.

## Niveau de réglage
Tout vient de l'app ; rien ne se règle ici.

## Placement
Dans la conversation, à la largeur du fil ; en grand, dans une feuille de `PreviewOverlay`.

## Composition
`SoundWave`, `Avatar`, `VoicePreview`, `SegmentedControl`, `Alert`, `Popover`.

## Décisions
D-859, D-858, D-860

## Questions ouvertes
Aucune.
