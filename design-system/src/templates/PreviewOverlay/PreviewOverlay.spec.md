# PreviewOverlay (calque d'aperçu)
Statut : validé (2026-12-19) — Version : depuis 3.13.0
Validation : docs/validation/components/FloatingPill-v1.html, Q5 (par délégation de l'utilisateur, 2026-12-19)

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
Aucune.

## Options
| Option | Type | Défaut | Description |
|---|---|---|---|
| `label` | `string` | — (obligatoire) | Nom du contenu : nom accessible de la feuille. |
| `fields` | `{ label, value }[]` | aucun | Champs d'en-tête : « À », « Objet ». |
| `image` | `{ src?, alt, status?, onRetry? }` | aucune | Image à juger : une maquette, une capture. Sans `src` : chargement. |
| `children` | `ReactNode` | — (obligatoire sans `image`) | Corps : `Text`, `Mark`, `Markdown` ; sous l'image, séparé par un trait. |
| `sources` | `{ label?, items: string[] }` | aucune | Pied ; `label` par défaut « Sources » (i18n). |
| `pill` | `ReactNode` | aucune | La pastille d'action (`FloatingPill`). |
| `onDismiss` | `() => void` | aucune | Échap, quand le focus est dans le calque. |

## Exclus
- Pas de fond ni de flou CSS : le flou vient de l'effet natif de la fenêtre (macOS : vibrancy ; Windows : Acrylic), réglé par l'app.
- Pas de barre de titre, pas de bouton de fermeture dans la feuille : les actions sont dans la pastille, Échap ferme.
- Pas de `className`.

## États
| État | Rendu |
|---|---|
| Contenu long | La feuille tient dans l'écran, son corps défile ; la pastille reste visible. |
| Sans champs ni sources | Le corps seul. |
| Image en lecture | Squelette 16:10 à la largeur de la feuille ; la pastille et ses actions sont déjà là. |
| Image en échec | « Image indisponible » et « Réessayer » dans la feuille ; la pastille reste utilisable. |
| Mouvements réduits | La feuille apparaît sans montée. |

## Comportement
| Règle | Niveau de réglage | Test (story) |
|---|---|---|
| Fond transparent ; feuille nommée, décrite par ses sources ; pastille sous la feuille ; Échap : `onDismiss` | verrouillé | `Courriel` |
| Sans champs ni sources : ni liste, ni description | réglable par l'app | `TexteSeul` |
| Contenu long : le corps défile, la pastille reste dans la fenêtre | verrouillé | `ContenuLong` |
| Image : feuille large, image entière en largeur, pastille dans la fenêtre | verrouillé | `Maquette` |
| Image en lecture ou en échec : actions présentes, « Réessayer » | verrouillé | `MaquetteEnLecture`, `MaquetteEnEchec` |

## Contenu
Le contenu tel qu'il partira. Les passages repris d'une source sont dans `Mark` ; leurs sources sont listées dans le pied.

## Densité
Identique en web et en desktop.

## Clavier
Échap appelle `onDismiss`. Tab va de la feuille (son corps s'il défile) aux actions de la pastille.

## Accessibilité
Feuille : `article` nommé par `label`, décrit par les sources. L'image porte son texte de remplacement (`alt`). Champs : liste de définitions (`dl`).

## Taille d'écran
Toute la fenêtre ; feuille réduite à la largeur moins 32 px sous 592 px (1 232 px avec une image).

## Erreurs
Une image illisible se dit dans la feuille ; les autres pannes, dans la pastille.

## Placement
Fenêtre plein écran sur l'écran actif, transparente, sans bordure, toujours au premier plan ; effet natif de flou. Côté app (Tauri) : `transparent: true`, `decorations: false`, `alwaysOnTop: true`, effet de fenêtre `windowEffects` (macOS : `hudWindow` ou `underWindowBackground` ; Windows : `acrylic`).

## Composition
`FloatingPill` en bas ; `Text`, `Mark`, `Markdown` dans le corps.

## Décisions
D-712, D-687, D-686, D-683

## Questions ouvertes
Aucune.
