# MermaidDiagram
Statut : validé (2026-12-05) — Version : depuis 1.53.0
Validation : docs/validation/components/Composants-absents-v1.html, Q2 (choix de l'utilisateur, 2026-12-05)

## Rôle
Afficher un schéma écrit en Mermaid (flux, séquence, états, Gantt simple) dans un texte, aux couleurs du thème.
Exporté par la sous-entrée `socle-ui/mermaid` ; la bibliothèque `mermaid` est installée par l'app et chargée au premier schéma affiché.
Ne pas l'utiliser pour :
- un schéma qu'on modifie à la souris : `Diagram` ;
- une courbe ou un histogramme de données : `Chart` ;
- un planning qu'on déplace : `Timeline`.

## Anatomie
1. Cadre `--line`, rayon `--radius-md`, fond `--surface`, marge intérieure de 12 px.
2. Schéma centré, réduit à la largeur disponible (obligatoire).
3. Actions en haut à droite, visibles au survol et au focus : « Copier le source », « Agrandir ».
4. Chargement : bloc `Skeleton` de 120 px. Erreur : `Alert` « Schéma illisible » et le source en `Code`.

## Variantes
Aucune.

## Options
| Option | Type | Défaut | Description |
|---|---|---|---|
| `source` | `string` | — (obligatoire) | Texte Mermaid. |
| `aria-label` | `string` | `accTitle` du source, sinon « Schéma » | Nom accessible du schéma. |
| `load` | `() => Promise<typeof import("mermaid")>` | `() => import("mermaid")` | Chargement de la bibliothèque (D-524). |

Aussi exportés par `socle-ui/mermaid` : `mermaidRenderer(language, text)` pour `Markdown renderCode`. `socle-ui/markdown` exporte `registerCodeRenderer(language, render)`.

## Exclus
- Pas de thème Mermaid au choix ni de couleurs par schéma : le thème de Socle s'applique toujours (D-525).
- Pas de clic sur les nœuds ni de liens (`securityLevel` « strict »).
- Pas d'export en image : « Copier le source » suffit pour reprendre le schéma.
- Pas de `className` ni de `style`.

## États
Chargement ; rendu ; erreur de syntaxe.

## Comportement
| Règle | Niveau de réglage | Test (story) |
|---|---|---|
| Bibliothèque chargée au premier schéma, une seule fois ; schémas rendus un par un (D-524, D-525) | réglable par l'app (`load`) | `ParDefaut` |
| Couleurs et police tirées des jetons du thème (`--surface`, `--field`, `--fg`, `--fg-3`, `--line-strong`, `--hover`, `--accent`) ; nouveau rendu au changement de thème (D-525) | verrouillé | `ParDefaut` |
| Nom accessible : `aria-label`, sinon `accTitle`, sinon « Schéma » | réglable par l'app (`aria-label`) | `ParDefaut` |
| Erreur de syntaxe : Alert et source ; pas d'« Agrandir » (D-526) | verrouillé | `ErreurDeSyntaxe` |
| « Copier le source » copie le texte, puis « Source copié » 2 s (D-526) | verrouillé | `CopierLeSource` |
| « Agrandir » ouvre une Modal xl agrandissable ; Échap la ferme (D-526) | verrouillé | `Agrandir` |
| L'import de `socle-ui/mermaid` branche les blocs « mermaid » de Markdown ; `renderCode` passe avant (D-524) | réglable par l'app (`renderCode`) | `DansMarkdown` |

## Contenu
Titre du schéma par `accTitle` dans le source. Libellés internes : `diagramLabel`, `diagramLoading`, `diagramError`, `copySource`, `sourceCopied`, `copyFailed`, `enlargeDiagram`.

## Densité
Texte du schéma en 12 px.

## Clavier
Tab atteint « Copier le source » puis « Agrandir » ; les actions apparaissent au focus.

## Accessibilité
Schéma en `img` nommé ; chargement en `status` nommé « Chargement du schéma… » ; erreur lue par l'Alert.

## Taille d'écran
Le schéma se réduit à la largeur ; au-delà, défilement horizontal dans le cadre. Actions toujours visibles sans survol.

## Erreurs
Syntaxe : message de Mermaid dans l'Alert, source affiché dessous. Chargement impossible (bibliothèque absente) : même Alert avec le message d'import.

## Placement
Dans un texte Markdown, une fiche ou un panneau de détail ; pas dans une cellule de tableau.

## Décisions
D-524, D-525, D-526
