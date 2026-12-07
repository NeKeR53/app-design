# Avatar
Statut : validé (2026-11-23) — Version : depuis la version qui suit 0.1.0
Validation : docs/validation/components/Display-v1.html (par délégation de l'utilisateur, 2026-11-23)

## Rôle
Représenter une personne (ou un compte) par son image ou ses initiales, à côté de son nom.
Ne pas l'utiliser pour :
- une icône d'élément ou une vignette de fichier : visuel `icon` ou `thumbnail` de List (D-069) ;
- un logo d'app ou de marque.

## Anatomie
1. Cercle (obligatoire), 24, 32 ou 40 px.
2. Image (facultative), qui remplit le cercle.
3. Initiales (à défaut d'image), `--fw-semibold`, `--fg`, sur fond neutre `--field` (D-163).

## Variantes
Une seule, à fond neutre. Dans la sidebar, le fond passe à `--selected` pour rester visible sur `--surface-side` (D-169).

## Options
| Option | Type | Défaut | Description |
|---|---|---|---|
| `name` | `string` | — (obligatoire) | Nom accessible et source des initiales. |
| `src` | `string` | aucune | Adresse de l'image. |
| `size` | `"sm" \| "md" \| "lg"` | `"md"` | 24, 32 ou 40 px. |
| `onPress` | `() => void` | aucune | Action au clic (D-552) : l'avatar devient un bouton rond, sans fond au survol ni à la pression. |
| `label` | `string` | `name` | Avec `onPress` : nom de l'action, nom accessible et info-bulle (« Responsable : Camille Martin, changer »). |

## Exclus
- Pas de fond teinté calculé à partir du nom (D-163), sauf quand l'app est en `color="tinted"` : teinte stable tirée du nom (D-468).
- Pas de pastille de présence, pas de groupe d'avatars empilés.
- Pas d'IconButton autour d'un avatar : son fond carré au survol et à la pression déborde du cercle (D-552). Utiliser `onPress`.

## États
Avec image ; sans image (initiales) ; image en erreur (initiales).

## Comportement
| Règle | Niveau de réglage | Test (story) |
|---|---|---|
| Initiales : premier et dernier mot qui commencent par une lettre ; « ? » sinon (D-163) | verrouillé | `Initiales` |
| Trois tailles : 24, 32, 40 px | verrouillé | `Tailles` |
| Image en erreur : les initiales la remplacent | verrouillé | `Image` |
| Avec `onPress` : bouton rond, aucun fond au survol ni à la pression, focus clavier rond (D-552) | verrouillé | `AuClic` |

## Contenu
Nom très long : seules deux lettres s'affichent. Nom sans lettre : « ? ».

## Densité
Identique dans les deux densités : la taille est choisie par l'usage (`sm` dans une ligne d'une ligne, `md` dans un élément sur deux lignes).

## Clavier
Non focusable. Avec `onPress` : focusable, Entrée et Espace lancent l'action ; le focus est un trait de 1 px sur le cercle (D-550).

## Accessibilité
`role="img"`, `aria-label` = `name`. Quand le nom est écrit juste à côté (compte de la sidebar), l'avatar est masqué aux lecteurs d'écran par le composant qui l'utilise. Initiales `--fg` sur `--field` : AA.

## Taille d'écran
Sans changement.

## Erreurs
Image qui ne charge pas : initiales, sans message.

## Placement
Visuel `avatar` de List (32 px), compte de la Sidebar (24 px), ligne du panneau de détail (24 px), en-tête d'une fiche de personne (40 px).

## Composition
Ne contient rien d'autre. Se place à gauche d'un nom.

## Décisions
D-069, D-163, D-169, D-552

## Questions ouvertes
Aucune.
