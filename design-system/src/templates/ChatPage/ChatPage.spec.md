# ChatPage
Statut : validé (2026-12-22) — Version : tout posé sur la saisie depuis 8.0.0
Validation : validé par l'utilisateur le 2026-12-22 (maquette) — dépôt Alfred, output/socle-nouveau/ (`6-conversation.png`) ; par délégation de l'utilisateur, 2026-11-24 — docs/validation/components/ChatPage-v1.html (Q1 A, Q2 A, Q3 A, Q4 A)

## Rôle
Gabarit d'une page de chat avec un agent, dans la zone `main` d'AppShell ou dans une fenêtre à part : barre d'outils, relevé (`ChatTranscript`), puis un pied aligné sur la colonne de 720 px du relevé (alertes, plan, messages en attente, question, saisie, options). Il porte la zone de dépôt de fichiers de toute la page (D-382).
Ne pas l'utiliser pour :
- un chat dans un panneau étroit ou une modale : poser `ChatTranscript` et `ChatComposer` dans le conteneur ;
- un fil de commentaires : `List`.

## Anatomie
1. **Barre d'outils** (facultative, fixe, trait dessous) : la même que `Page` (D-217) ; contenu libre à gauche (titre de la conversation, harnais), actions en zone `toolbar` à droite.
2. **Relevé** (obligatoire) : l'enfant, un `ChatTranscript`. Il prend la hauteur restante et défile seul.
3. **Pied** (fixe) : colonne de 720 px au plus, centrée, marges de 28 px sur les côtés et 8 px en bas, aligné sur la colonne du relevé. Quand le relevé défile avec une barre classique (Windows), le pied se centre sur la largeur du relevé sans sa barre, comme sa colonne (D-647). Les alertes, puis 8 px plus bas la saisie et ce qui est posé dessus (`ChatDock`, D-742) :
   1. `alerts` (facultatif) : `Alert` liés à la saisie (sauvegarde en échec, limite atteinte) ;
   2. `plan` (facultatif) : `PlanTracker` ; ouvert, il grandit vers le haut, par-dessus le relevé, sans rien déplacer (D-610) ;
   3. `queue` (facultatif) : `MessageQueue` (D-744) ;
   4. `question` (facultatif) : `ChoicePrompt` ; hauteur bornée à 40 % de la hauteur de la page de chat (360 px au plus), défile au-delà ; rien n'est rendu si la zone est vide ;
   5. `composer` (facultatif) : `ChatComposer` ;
   6. `options` (facultatif) : `ChatOptions`, juste sous la saisie.
4. **Cadre de dépôt** (quand des fichiers survolent la page) : sous la barre d'outils, à 12 px des bords, tirets 1 px `--accent`, rayon `--radius-md`, fond `--accent` à 6 % sur `--surface`, texte centré `--fs-md` `--accent` « Déposez les fichiers pour les joindre ». Ne capte pas la souris.

## Variantes
Aucune.

## Options
| Option | Type | Défaut | Description |
|---|---|---|---|
| `children` | `ReactNode` | — (obligatoire) | Le relevé : un `ChatTranscript`. |
| `toolbar` | `ReactNode` | aucun | Contenu libre de la barre, à gauche, sur une ligne (comme `Page`). |
| `actions` | `Action[]` | aucune | Actions de la barre, zone `toolbar`. La barre apparaît dès que `toolbar` ou `actions` est donné. |
| `actionsLabel` | `string` | aucun | Sujet des actions, pour leur nom accessible. |
| `onActionError`, `onActionDone` | `(action, error?) => void` | aucun | Comme `Page`. |
| `alerts` | `ReactNode` | aucun | `Alert` liés à la saisie, au-dessus de la question. |
| `plan` | `ReactNode` | aucun | Suivi du plan de l'agent (`PlanTracker`), posé sur la saisie (D-610, D-742). |
| `queue` | `ReactNode` | aucun | Messages en attente (`MessageQueue`), sous le plan (D-744). |
| `question` | `ReactNode` | aucun | Question ou autorisation de l'agent (`ChoicePrompt`). Bornée en hauteur. |
| `composer` | `ReactNode` | aucun | La saisie (`ChatComposer`). Absente : conversation en lecture seule. |
| `options` | `ReactNode` | aucun | La rangée d'options (`ChatOptions`). |
| `onDropFiles` | `(files: File[]) => void` | aucun | Fichiers déposés n'importe où sur la page. Sans lui, pas de dépôt DOM. |
| `isDraggingFiles` | `boolean` | `false` | Survol de fichiers vu par l'app (glisser-déposer du système, Tauri) : affiche le cadre de dépôt. |
| `dropLabel` | `string` | « Déposez les fichiers pour les joindre » (i18n) | Texte du cadre de dépôt. |
| `title` | `ReactNode` | aucun | Titre de la conversation (`InlineEdit`), en tête de la barre, 420 px au plus (D-582). |
| `layout` | `"page" \| "container"` | `"page"` | `container` : dans une colonne ou un cadre ; barre compacte (6 × 12 px, trait dessous), pied pleine largeur, 12 px de marge (D-582). |
| `aside` | `ReactNode` | aucun | Colonne de droite de `--detail-w`, trait à gauche, défilement propre (D-582). |
| `asideLabel` | `string` | aucun | Nom accessible de `aside`. |
| `rootRef` | `Ref<HTMLDivElement>` | aucun | La page, pour l'app (zone de dépôt, mesure). |

## Exclus
- Pas d'états de page (`loading`, `error`) : chargement et échec vont dans l'emplacement vide du relevé (`ChatTranscript`, option `empty`).
- Pas de panneau latéral : le suivi des conversations va dans le panneau de détail d'AppShell, ou à côté du gabarit dans une fenêtre à part.
- Pas de ligne de contexte dans le gabarit : elle défile avec les messages, c'est l'option `context` de `ChatTranscript` (D-382).
- Pas de `className` ni de `style`.

## États
| État | Rendu |
|---|---|
| Repos | Barre, relevé, pied. |
| Fichiers survolés (DOM, avec `onDropFiles`) | Cadre de dépôt au-dessus du relevé et du pied. |
| Fichiers survolés (app, `isDraggingFiles`) | Même cadre ; le dépôt est traité par l'app. |
| Question longue | La zone de question défile ; le relevé et la saisie restent visibles. |
| Sans `composer` | Le pied ne garde que les alertes et la question. |

## Comportement
| Règle | Niveau de réglage | Test (story) |
|---|---|---|
| Le pied est aligné sur la colonne de 720 px du relevé, dans les deux densités | verrouillé | `Alignement` |
| Le pied reste aligné sur la colonne quand le relevé défile avec une barre classique (D-647) | verrouillé | `AlignementAvecDefilement` |
| Plan, messages en attente, question et saisie forment un seul tenant (D-742) | verrouillé | `ToutSurLaSaisie` |
| Alt + flèches, depuis toute la page, passent d'un message de l'utilisateur à l'autre ; la saisie garde le focus (D-747) | réglable par l'app (`marks` de `ChatTranscript`) | `RemonterAMesMessages` |
| Le plan se pose sur la saisie ; déplié, il passe par-dessus le relevé sans déplacer la question ni la saisie, aussi dans un cadre (D-610) | verrouillé | `AvecPlan`, `AvecPlanDansUnConteneur` |
| La question est bornée à 40 % de la hauteur de la page de chat (360 px au plus) et défile ; vide, elle ne prend pas de place | verrouillé | `QuestionLongue` |
| Des fichiers DOM qui survolent la page montrent le cadre ; il disparaît en sortant de la page | réglable par l'app (`onDropFiles`) | `DeposerDesFichiers` |
| Un dépôt sur la page appelle `onDropFiles` ; un dépôt déjà pris par `ChatComposer` n'est pas compté deux fois | réglable par l'app (`onDropFiles`) | `DeposerDesFichiers` |
| `isDraggingFiles` affiche le cadre sans dépôt DOM | réglable par l'app (`isDraggingFiles`) | `SurvolVenuDuSysteme` |

## Contenu
- `dropLabel` : une phrase courte, sans point final.
- `alerts` : une alerte à la fois de préférence ; la plus grave d'abord.

## Densité
Colonne de 720 px et marges de 28 px dans les deux densités ; textes en `--fs-*`.

## Clavier
Ordre de tabulation : barre d'outils, relevé, alertes, plan, messages en attente, question, saisie, options. Le dépôt est un geste de souris : au clavier, « Joindre des fichiers… » du menu « + » de `ChatComposer`.

## Accessibilité
- Barre d'outils : `role="toolbar"` nommé par `actionsLabel` s'il est donné (comme `Page`).
- Le relevé est la `region` nommée de `ChatTranscript`.
- Le cadre de dépôt est un texte visible, sans rôle ; il ne prend jamais le focus.

## Taille d'écran
Sous 776 px de large, la colonne du pied prend toute la largeur, comme le relevé.

## Erreurs
Échec d'une sauvegarde ou d'un envoi lié à la saisie : `Alert` dans `alerts`. Erreur d'un tour : message de l'app dans le relevé.

## Placement
Zone `main` d'AppShell, ou fenêtre à part (avec le suivi des conversations à côté, construit par l'app).

## Composition
Contient la barre d'outils de `Page` (`ActionBar`). Reçoit `ChatTranscript`, `Alert`, `PlanTracker`, `MessageQueue`, `ChoicePrompt`, `ChatComposer`, `ChatOptions`. Ne contient pas d'autre gabarit.

## Décisions
D-111, D-217, D-371, D-375, D-377, D-382, D-582, D-610, D-742, D-747

## Questions ouvertes
Aucune.
