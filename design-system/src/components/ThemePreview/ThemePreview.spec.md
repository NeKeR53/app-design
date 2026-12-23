# ThemePreview
Statut : validé (2026-12-23) — Version : depuis 9.1.0
Validation : docs/validation/components/ChoiceTiles-v1.html, choix de l'utilisateur (Alexandre), maquette des Réglages essayée et validée le 2026-12-23 (D-830).

## Rôle
La miniature d'une fenêtre, dans les couleurs d'un thème : on voit un thème avant de le choisir.

Ne pas l'utiliser pour :
- régler un thème et vérifier ses contrastes : prendre `ThemeEditor` ;
- montrer une vraie page : prendre une image.

## Anatomie
Dessin fixe, au rapport 1,62, coins `--radius-md` : un menu à quatre traits dont un en accent, un titre, un bloc, deux lignes, un bouton en accent.

## Options
| Option | Type | Défaut | Description |
|---|---|---|---|
| `scheme` | `"light" \| "dark" \| "auto"` | — (obligatoire) | Clair, sombre, ou les deux coupés en biais (comme l'ordinateur). |
| `theme` | `SocleTheme` | le rendu de l'app, sans thème | Thème montré. |
| `accent` | `string` (hexadécimal) | celui du thème | Accent choisi ; il passe avant celui du thème, comme dans l'app. |
| `size` | `"sm" \| "md"` | `md` | `sm` : moins de traits, pour une vignette de moins de 120 px. |
| `label` | `string` | aucun | Nom de l'image si elle est seule. Dans une tuile, rien : la tuile a son nom. |

Exclus : `className`, `style` ; un texte dans le dessin ; une animation.

## États
Aucun : c'est un dessin. Le survol et le choix sont ceux de la tuile qui le contient.

## Comportement
- Les couleurs viennent du thème montré, pas de celui de la page. Le menu est teinté si l'app est en couleur `tinted`.
- La largeur suit la place donnée.

## Contenu
Rien à écrire.

## Densité
La même en web et en desktop.

## Clavier
Aucun arrêt.

## Accessibilité
Sans `label`, cachée aux lecteurs d'écran. Avec `label`, `role="img"`.

## Taille d'écran
Sans effet.

## Erreurs
Une couleur illisible dans `accent` est ignorée : le dessin garde l'accent du thème.

## Niveau de réglage
Thème, clair ou sombre, accent et taille : par page. Dessin : verrouillé.

## Placement
Le `visual` d'une tuile de `ChoiceTiles` (`picture`).

## Composition
Rien. Les couleurs sont calculées par `provider/themePreview`, partagé avec `ThemeEditor`.

## Décisions
D-830

## Questions ouvertes
Aucune.
