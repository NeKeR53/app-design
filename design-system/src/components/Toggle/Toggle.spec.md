# Toggle
Statut : validé (2026-11-23, par délégation de l'utilisateur) — Version : depuis 0.1.0
Validation : docs/validation/components/FormChoices-v1.html ; forme carrée depuis 9.0.0 : docs/validation/components/SettingsPage-v10.html (choix de l'utilisateur, 2026-12-23, D-828)

## Rôle
Interrupteur marche/arrêt pour un réglage qui s'applique tout de suite (D-007, D-137).
Ne pas l'utiliser pour :
- une valeur envoyée avec un formulaire : prendre `Checkbox` (D-137) ;
- un choix entre plus de deux états : prendre `RadioButtonGroup` ou `Select` ;
- afficher ou cacher une zone de l'écran : prendre un `IconButton` en bascule.

## Anatomie
1. **Interrupteur** (obligatoire) : 32 × 19 px, carré à coins arrondis (`--radius-md`) ; carré de 11 px qui glisse (D-828).
2. **Libellé** : visible à droite (8 px d'écart, `--fs-md`, `--fg`) dans un formulaire ; masqué dans une ligne (`PropertyRow`), où il sert de nom accessible (D-136).
3. **Description** (facultative, libellé visible) sous le libellé, `--fs-sm`, `--fg-3`.

## Variantes
Aucune.

## Options
| Option | Type | Défaut | Description |
|---|---|---|---|
| `children` | `string` | — (obligatoire) | Libellé ; nom accessible. |
| `hideLabel` | `boolean` | `false` | Masque le libellé (`PropertyRow`) (D-136). |
| `description` | `string` | aucune | Ligne sous le libellé visible. |
| `icon` | `ReactNode` | aucune | Icône avant le libellé visible, 16 px, en `--fg-2` (9.2.0, D-840). |
| `isSelected` / `defaultSelected` / `onChange` | `boolean` | `false` | État. |
| `isDisabled` | `boolean` | `false` | Désactivé. |
| `isReadOnly` | `boolean` | `false` | Lecture seule (D-342). |

## Exclus
- Pas de texte « Oui/Non » ni d'icône dans l'interrupteur.
- Pas de taille propre au formulaire (D-136).
- Pas d'état d'erreur ni de vérification : un réglage immédiat qui échoue revient à l'ancienne valeur, avec une notification (D-007).
- Pas de `className` ni de `style`.

## États
| État | Rendu |
|---|---|
| Éteint | Fond `--surface`, contour de 1,5 px et carré en `--fg-3` : la forme se voit sans la couleur (D-828). |
| Allumé | Fond `--accent` ; carré en `--accent-fg`, à droite. |
| Focus | Anneau `--accent` de 2 px autour de l'interrupteur. |
| Désactivé | Opacité 40 %. |
| Lecture seule | Comme D-131 : piste en `--surface-side` bordée de `--line`, en `--fg-2` si activé (au lieu de l'accent) ; cadenas de 14 px en `--fg-3` après le libellé (ou à côté de l'interrupteur si le libellé est masqué) ; focusable ; un clic ne change rien (D-342). |

## Comportement
| Règle | Niveau de réglage | Test (story) |
|---|---|---|
| Clic sur l'interrupteur ou son libellé visible, ou Espace : bascule ; le carré glisse en `--dur-base`, sans animation si l'utilisateur les réduit (D-014) | verrouillé | `Bascule` |
| L'effet s'applique tout de suite ; l'app appelle son action dans `onChange` (D-007, D-137) | verrouillé | `Bascule` |
| Dans `PropertyRow`, même composant, libellé masqué, nom repris de la ligne (D-136) | verrouillé | `Drawer/ActionImmediate` |
| Lecture seule : piste grise, cadenas, focusable, un clic ne change rien (D-342) | verrouillé | `LectureSeule` |

## Contenu
Libellé long : retour à la ligne, l'interrupteur reste en face de la première ligne.

## Densité
32 × 19 px dans les deux densités ; zone cliquable de `--target-min` au moins.

## Clavier
Tab : un arrêt. Espace : bascule.

## Accessibilité
React Aria `Switch` : `input role="switch"` caché, `aria-checked`, nom = libellé (même masqué) ; la description est liée par `aria-describedby`, elle n'entre pas dans le nom. Contraste : le contour éteint `--fg-3` et la position du carré disent l'état sans la couleur.

## Taille d'écran
Identique.

## Erreurs
Voir Exclus.

## Placement
Réglage de `SettingsPage`, à gauche de son nom (D-827) ; `PropertyRow` (D-059) ; formulaire, seulement pour un effet immédiat (D-137).

## Composition
Aucun composant contenu.

## Décisions
D-007, D-014, D-059, D-135, D-136, D-137 ; D-342, D-827, D-828

## Questions ouvertes
Aucune.
