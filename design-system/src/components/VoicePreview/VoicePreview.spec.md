# VoicePreview
Statut : validé (2026-12-23) — Version : depuis 9.2.0
Validation : docs/validation/components/Voix-clavier-v1.html, choix de l'utilisateur (Alexandre), maquette des Réglages essayée et validée le 2026-12-23 (D-836).

## Rôle
Écouter une voix avant de la choisir : un bouton, la phrase dite, son onde.

Ne pas l'utiliser pour :
- une vidéo ou un long enregistrement : prendre le lecteur de `DocumentViewer` ;
- dire que l'assistant parle : prendre `FloatingPill`.

## Anatomie
1. Bouton de 56 px en accent : écouter, ou arrêter.
2. La phrase dite, à `--fs-lg`.
3. L'onde de la voix (`SoundWave`), qui se remplit d'accent pendant la lecture.

## Options
| Option | Type | Défaut | Description |
|---|---|---|---|
| `text` | `string` | — (obligatoire) | La phrase dite, entre guillemets. |
| `voice` | `string` | aucun | Nom de la voix ; il choisit la forme de l'onde. |
| `isPlaying` | `boolean` | — (obligatoire) | Le son passe. |
| `onPlayingChange` | `(isPlaying: boolean) => void` | — (obligatoire) | Le bouton : lancer, ou arrêter. |
| `durationMs` | `number` | aucune | Durée du son. L'onde se remplit pendant ce temps ; sans elle, elle est pleine tant que le son passe. |
| `isPending` | `boolean` | `false` | Le son se prépare : le bouton montre l'attente. |
| `levels` | `number[]` | une forme dessinée | Vrais niveaux du son. |
| `isDisabled` | `boolean` | `false` | Pas de voix à écouter. |

Exclus : `className`, `style` ; une avance à la main dans l'onde ; le volume.

## États
Au repos, en préparation, en lecture, désactivé (40 %).

## Comportement
- L'app joue le son et remet `isPlaying` à `false` à la fin. Le composant ne lit rien lui-même.
- Choisir une autre voix pendant la lecture : l'app arrête la première.
- L'onde avance par `clip-path`, sans nouveau rendu. Si l'utilisateur réduit les mouvements, elle est pleine tout de suite.

## Contenu
Une phrase courte, que l'assistant dirait vraiment.

## Densité
La même en web et en desktop.

## Clavier
Un arrêt de Tab : le bouton. Entrée ou Espace lance et arrête.

## Accessibilité
Bouton nommé « Écouter : <phrase> », puis « Arrêter la lecture : <phrase> ». L'onde est décorative.

## Taille d'écran
L'onde se resserre ; la phrase passe à la ligne.

## Erreurs
Un son qui ne part pas : l'app remet `isPlaying` à `false` et le dit dans un message.

## Niveau de réglage
Phrase, voix et durée : par page.

## Placement
En haut du réglage de la voix, avant ses choix.

## Composition
`SoundWave`, `Spinner`.

## Décisions
D-836

## Questions ouvertes
Aucune.
