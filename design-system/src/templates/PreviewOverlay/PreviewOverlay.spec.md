# PreviewOverlay (calque d'aperçu)

Statut : validé (2026-12-19) — Version : depuis 3.13.0
Validation : docs/validation/components/FloatingPill-v1.html, Q5 (par délégation de l'utilisateur, 2026-12-19) ; feuilles : docs/validation/components/PreviewOverlay-v1-feuilles.html (2026-12-21) ; présentation : docs/validation/components/PreviewOverlay-v2-presentation.html (2026-12-22)

## Rôle

Montrer un contenu préparé avant d'agir (un courriel, un texte, un ticket), en plein écran, par-dessus tout ce que fait l'utilisateur, dans une fenêtre transparente sans bordure (D-687). Le système floute ce qui est derrière ; une feuille centrée montre le contenu ; la pastille d'action se pose en bas.
Ne pas l'utiliser pour :

- un aperçu dans la fenêtre de l'app : `Modal` ;
- un document à lire avec sa navigation : `DocumentViewer`, `ArtifactPreview`.

## Anatomie

1. Calque (obligatoire) : toute la fenêtre, **fond transparent** ; marges 32 px en haut, 16 px sur les côtés et en bas.
2. Feuille (obligatoire), centrée dans la place au-dessus de la pastille : 720 px au plus (`--overlay-sheet-w`), fond `--surface-raised`, bord `--line`, rayon `--radius-lg`, ombre `--shadow-lg`. Elle **suit le mode de l'app**.
   - Champs (`fields`, facultatifs) : une ligne chacun, libellé de 64 px en `--fg-2`, trait `--line` dessous.
   - Image (`image`, facultative) : la feuille passe à 1 200 px au plus (`--overlay-sheet-wide-w`) ; l'image prend sa largeur, sans marge, jamais agrandie au-delà de sa taille ; plus haute que l'écran, elle défile (D-712).
   - Corps (obligatoire sans image) : marges 12 × 16 px, interligne 1,5 ; il défile si la feuille dépasse l'écran.
   - Sources (`sources`, facultatives) : pied `--surface-side`, `--fs-sm` en `--fg-2` : « Repris de la mémoire : a · b ».
3. Pastille (`pill`, facultative) : en bas au centre, 16 px du bord, à la largeur de la feuille de texte : ses boutons restent sur une ligne (D-715) ; un `FloatingPill` à l'état `ask`.

## Variantes

- **Une feuille et sa pastille d'action** (défaut) : l'anatomie ci-dessus.
- **Des feuilles à lire** (`sheets`, D-718), sans bouton ni pastille : l'app garde sa propre pastille, dans une fenêtre posée par-dessus. Chaque feuille a le même cadre : petite ligne (`caption`), titre, image facultative, contenu, sources ; rayon 16 px.
  - `stack` (défaut) : 60 % de la largeur, 70 % de la hauteur au plus ; la précédente et la suivante dépassent derrière, réduites, leur texte caché.
  - `row` : côte à côte, même haut et même hauteur. 2 au plus (44 % chacune), 3 dès 1 920 px (30 %). En trop : la suivante dépasse derrière la dernière.
  - Le texte suit l'écran : 13 px au moins, 16 px sur 1 440 × 900, 24 px sur 2 560 × 1 440 ; ses composants (`Text`, `Markdown`) aussi.
  - `present` (D-720) : une suite à parcourir. Un élément en grand, aussi grand que la place le permet : une image seule se montre nue, entière, rayon 14 px ; un contenu à lire garde la feuille. En haut, la bande des vignettes (64 × 40 px, numéro dessous ; 13 au plus, elle glisse avec celle de devant ; celle de devant cernée de blanc). Sous la bande, l'étiquette au style de la pastille : « 4 / 10 », le nom, la petite ligne. Pastille en haut : la bande passe en bas.
  - 118 px restent libres au bord de la pastille (`clearEdge`).

## Options

| Option      | Type                               | Défaut                       | Description                                                             |
| ----------- | ---------------------------------- | ---------------------------- | ----------------------------------------------------------------------- |
| `label`     | `string`                           | — (obligatoire)              | Nom du contenu : nom accessible de la feuille.                          |
| `fields`    | `{ label, value }[]`               | aucun                        | Champs d'en-tête : « À », « Objet ».                                    |
| `image`     | `{ src?, alt, status?, onRetry? }` | aucune                       | Image à juger : une maquette, une capture. Sans `src` : chargement.     |
| `children`  | `ReactNode`                        | — (obligatoire sans `image`) | Corps : `Text`, `Mark`, `Markdown` ; sous l'image, séparé par un trait. |
| `sources`   | `{ label?, items: string[] }`      | aucune                       | Pied ; `label` par défaut « Sources » (i18n).                           |
| `pill`      | `ReactNode`                        | aucune                       | La pastille d'action (`FloatingPill`).                                  |
| `onDismiss` | `() => void`                       | aucune                       | Échap, quand le focus est dans le calque.                               |

Avec `sheets`, à la place des options ci-dessus :

| Option        | Type                                                                 | Défaut          | Description                                                                                          |
| ------------- | -------------------------------------------------------------------- | --------------- | ---------------------------------------------------------------------------------------------------- |
| `sheets`      | `{ id, title, caption?, image?, thumbnail?, children?, sources? }[]` | — (obligatoire) | Un contenu par feuille. `thumbnail` : vignette de la bande en présentation, plus légère que l'image. |
| `frontId`     | `string`                                                             | la première     | La feuille de devant ; en `row` avec trop de feuilles, la première montrée.                          |
| `arrangement` | `"stack" \| "row" \| "present"`                                      | `"stack"`       | À parcourir, à voir ensemble, ou une suite en grand.                                                 |
| `clearEdge`   | `"top" \| "bottom"`                                                  | `"bottom"`      | Le bord où l'app garde sa pastille.                                                                  |
| `onBrowse`    | `(id) => void`                                                       | aucune          | La feuille à mettre devant : flèches, clic derrière.                                                 |
| `onDismiss`   | `() => void`                                                         | aucune          | Échap, clic sur le fond.                                                                             |

## Exclus

- Pas de bouton dans une feuille de `sheets` : l'action se dit ou s'écrit (D-718).
- Pas de fond ni de flou CSS : le flou vient de l'effet natif de la fenêtre (macOS : vibrancy ; Windows : Acrylic), réglé par l'app.
- Pas de barre de titre, pas de bouton de fermeture dans la feuille : les actions sont dans la pastille, Échap ferme.
- Pas de `className`.

## États

| État                   | Rendu                                                                                   |
| ---------------------- | --------------------------------------------------------------------------------------- |
| Contenu long           | La feuille tient dans l'écran, son corps défile ; la pastille reste visible.            |
| Sans champs ni sources | Le corps seul.                                                                          |
| Image en lecture       | Squelette 16:10 à la largeur de la feuille ; la pastille et ses actions sont déjà là.   |
| Image en échec         | « Image indisponible » et « Réessayer » dans la feuille ; la pastille reste utilisable. |
| Mouvements réduits     | La feuille apparaît sans montée.                                                        |

## Comportement

| Règle                                                                                                                     | Niveau de réglage  | Test (story)                           |
| ------------------------------------------------------------------------------------------------------------------------- | ------------------ | -------------------------------------- |
| Fond transparent ; feuille nommée, décrite par ses sources ; pastille sous la feuille ; Échap : `onDismiss`               | verrouillé         | `Courriel`                             |
| Sans champs ni sources : ni liste, ni description                                                                         | réglable par l'app | `TexteSeul`                            |
| Contenu long : le corps défile, la pastille reste dans la fenêtre                                                         | verrouillé         | `ContenuLong`                          |
| Image : feuille large, image entière en largeur, pastille dans la fenêtre                                                 | verrouillé         | `Maquette`                             |
| Image en lecture ou en échec : actions présentes, « Réessayer »                                                           | verrouillé         | `MaquetteEnLecture`, `MaquetteEnEchec` |
| Feuilles : aucun bouton, fond transparent, Échap sans clic avant                                                          | verrouillé         | `UneFeuille`                           |
| `row` : même haut, même largeur, sans recouvrement                                                                        | verrouillé         | `DeuxFeuilles`                         |
| `row` : 2 ou 3 selon l'écran ; en trop, la flèche fait venir la suivante                                                  | verrouillé         | `TroisFeuilles`                        |
| `stack` : flèches et clic derrière changent celle de devant ; un clic derrière ne ferme pas                               | verrouillé         | `Pile`                                 |
| `present` : « 4 / 10 », bande des numéros, aucun bouton ; flèches, Début, Fin, numéro puis Entrée ; pas de boucle ; Échap | verrouillé         | `Presentation`                         |
| `present` : longue suite, 13 vignettes autour de celle de devant ; contenu à lire dans la feuille                         | verrouillé         | `PresentationLongue`                   |

## Contenu

Le contenu tel qu'il partira. Les passages repris d'une source sont dans `Mark` ; leurs sources sont listées dans le pied.

## Densité

Identique en web et en desktop.

## Clavier

Avec `sheets` : le calque prend le focus à l'ouverture ; gauche et droite parcourent, haut, bas et Page défilent la feuille de devant, Échap ferme. En présentation aussi : Début et Fin vont aux bornes ; un numéro tapé puis Entrée (dans les 2 s) va à cet élément ; pas de boucle.
Échap appelle `onDismiss`. Tab va de la feuille (son corps s'il défile) aux actions de la pastille.

## Accessibilité

Feuille : `article` nommé par `label` (ou `title`), décrit par les sources. Avec `sheets`, chaque feuille dit son rang ; celles de derrière sont cachées aux lecteurs d'écran, leur texte aussi. En présentation, la bande est cachée aux lecteurs d'écran ; l'étiquette (« 4 / 10 », le nom) est annoncée à chaque changement ; une image seule est une `figure` nommée. L'image porte son texte de remplacement (`alt`). Champs : liste de définitions (`dl`).

## Taille d'écran

Toute la fenêtre ; feuille réduite à la largeur moins 32 px sous 592 px (1 232 px avec une image).

## Erreurs

Une image illisible se dit dans la feuille ; les autres pannes, dans la pastille.

## Placement

Fenêtre plein écran sur l'écran actif, transparente, sans bordure, toujours au premier plan ; effet natif de flou. Côté app (Tauri) : `transparent: true`, `decorations: false`, `alwaysOnTop: true`, effet de fenêtre `windowEffects` (macOS : `hudWindow` ou `underWindowBackground` ; Windows : `acrylic`).

## Composition

`FloatingPill` en bas ; `Text`, `Mark`, `Markdown` dans le corps.

## Décisions

D-720, D-718, D-712, D-687, D-686, D-683

## Questions ouvertes

Aucune.
