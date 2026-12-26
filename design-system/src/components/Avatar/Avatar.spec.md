# Avatar
Statut : validé (2026-11-23) — Version : depuis la version qui suit 0.1.0 ; `hue` et `icon` : 3.15.0 (D-692), par délégation de l'utilisateur ; `logo` : 7.12.0 (D-722)
Validation : docs/validation/components/Display-v1.html (par délégation de l'utilisateur, 2026-11-23), docs/validation/components/Sidebar-entite-v1.html (D-692), maquette de la personnalisation d'un agent validée par l'utilisateur le 2026-12-22 (D-722)

## Rôle
Représenter une personne (ou un compte) par son image ou ses initiales, à côté de son nom.
Ne pas l'utiliser pour :
- une icône d'élément ou une vignette de fichier : visuel `icon` ou `thumbnail` de List (D-069) ;
- le logo d'une app seule, sans identité (en-tête, écran d'accueil) ; le logo de marque d'un compte ou d'un agent lié à un service, si : `logo` (D-722).

## Anatomie
1. Cercle (obligatoire), 24, 32 ou 40 px.
2. Image (facultative), qui remplit le cercle.
3. Initiales (à défaut d'image), `--fw-semibold`, `--fg`, sur fond neutre `--field` (D-163) ; ou une icône (`icon`), à la place des initiales, pour une identité qui n'est pas une personne nommée, comme un assistant fourni par l'app (D-692) ; ou un logo de marque (`logo`) dans ses couleurs, entier, à la taille de l'icône, sur un disque clair `--avatar-logo-bg` cerné d'un trait `--line`, dans tous les modes (D-722).

## Variantes
Une seule, à fond neutre. Dans la sidebar, le fond passe à `--selected` pour rester visible sur `--surface-side` (D-169).

## Options
| Option | Type | Défaut | Description |
|---|---|---|---|
| `name` | `string` | — (obligatoire) | Nom accessible et source des initiales. |
| `src` | `string` | aucune | Adresse de l'image. |
| `size` | `"sm" \| "md" \| "lg"` | `"md"` | 24, 32 ou 40 px. |
| `onPress` | `() => void` | aucune | Action au clic (D-552) : l'avatar devient un bouton rond, sans fond au survol ni à la pression. |
| `hue` | `Hue` | tirée du nom | Teinte d'identité, visible en `color="tinted"` (D-692). L'app la tire de l'identifiant (`hueOf(id)`) pour qu'elle ne change pas avec le nom. |
| `icon` | `ReactNode` | aucune | Icône à la place des initiales, sans image (D-692) : 14, 16 ou 20 px selon la taille. |
| `isAgent` | `boolean` | `false` | L'identité est un agent : aucun disque ni fond. Le trait de `icon` prend la teinte `hue` si elle est donnée, sinon l'encre ; le dessin du logo ou de l'image prend la même part de la boîte qu'un trait, 85 % de 24, 32 ou 40 px (D-880). |
| `logo` | `string` | aucune | Adresse d'un logo de marque (D-722) : 14, 16 ou 20 px selon la taille, sur un disque clair cerné. `src` passe devant ; en erreur, l'icône, sinon les initiales. |
| `label` | `string` | `name` | Logo de marque : dans ses couleurs, taille d'icône, disque clair cerné ; en erreur, l'icône ou les initiales (D-722) | réglable par app (`logo`) | `Logo` |
| Avec `onPress` : nom de l'action, nom accessible et info-bulle (« Responsable : Camille Martin, changer »). |

## Exclus
- Pas de fond teinté calculé à partir du nom (D-163), sauf quand l'app est en `color="tinted"` : teinte stable tirée du nom (D-468), ou donnée par l'app (`hue`, D-692).
- Pas de pastille de présence, pas de groupe d'avatars empilés.
- Pas d'IconButton autour d'un avatar : son fond carré au survol et à la pression déborde du cercle (D-552). Utiliser `onPress`.

## États
Avec image ; avec logo ; sans image (initiales, ou icône) ; image ou logo en erreur (initiales, ou icône).

## Comportement
| Règle | Niveau de réglage | Test (story) |
|---|---|---|
| Initiales : premier et dernier mot qui commencent par une lettre ; « ? » sinon (D-163) | verrouillé | `Initiales` |
| Trois tailles : 24, 32, 40 px | verrouillé | `Tailles` |
| Image en erreur : les initiales la remplacent | verrouillé | `Image` |
| Icône à la place des initiales ; teinte donnée par l'app avant celle du nom (D-692) | réglable par app (`icon`, `hue`) | `IconeEtTeinte` |
| Avec `isAgent` : ni disque ni fond ; logo entier, à la taille d'un trait, sa marge transparente rattrapée ; marque noire ou blanche lue à son chargement, inversée ou cernée (D-880) | verrouillé | `Agent` |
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
Visuel `avatar` de List (32 px), compte de la Sidebar et section d'entité (24 px, D-692), ligne du panneau de détail (24 px), en-tête d'une fiche de personne (40 px).

## Composition
Ne contient rien d'autre. Se place à gauche d'un nom.

## Décisions
D-069, D-163, D-169, D-552, D-692, D-880

## Questions ouvertes
Aucune.
