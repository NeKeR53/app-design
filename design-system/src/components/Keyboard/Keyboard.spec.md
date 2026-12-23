# Keyboard
Statut : validé (2026-12-23) — Version : depuis 9.2.0
Validation : docs/validation/components/Voix-clavier-v1.html, choix de l'utilisateur (Alexandre), maquette des Réglages essayée et validée le 2026-12-23 (D-838).

## Rôle
Un clavier dessiné : on voit les touches déjà prises, et celles d'un raccourci. `KeyCaps` écrit les touches d'un raccourci, une par une.

Ne pas l'utiliser pour :
- écrire du texte sur un écran tactile : c'est un dessin, il ne se tape pas ;
- changer un raccourci : prendre la ligne `shortcut` de `SettingsPage`.

## Anatomie
1. Fond `--surface-side`, six rangées, des touches de 36 px (26 px pour la première).
2. Touche prise : fond `--track`, texte semi-gras.
3. Touche montrée : fond d'accent, enfoncée d'un pixel.

## Options
| Option | Type | Défaut | Description |
|---|---|---|---|
| `used` | `string[]` | `[]` | Raccourcis qui servent déjà : « Mod+Shift+D ». |
| `active` | `string \| null` | aucun | Raccourci montré. |
| `layout` | `"azerty" \| "qwerty" \| "qwertz"` | selon la langue de l'app | Français : azerty ; allemand : qwertz ; autres : qwerty. |
| `KeyCaps.shortcut` | `string` | — (obligatoire) | Raccourci écrit touche par touche ; « Mod » est ⌘ sur macOS, Ctrl ailleurs. |
| `KeyCaps.tone` | `"default" \| "quiet"` | `default` | `quiet` : un raccourci qu'on lit sans pouvoir le changer. |

Exclus : `className`, `style` ; un pavé numérique ; des touches qui se cliquent.

## États
Touche libre, prise, montrée.

## Comportement
- macOS ou Windows : les touches du bas changent (⌘ et ⌥, ou Ctrl et Alt).
- Dans `SettingsPage`, la ligne survolée, au focus ou en saisie allume ses touches.

## Contenu
Noms des touches traduits (`keyShift`, `keyEnter`, `keySpace`…).

## Densité
La même en web et en desktop.

## Clavier
Aucun arrêt.

## Accessibilité
Caché aux lecteurs d'écran : la liste des raccourcis dit la même chose.

## Taille d'écran
À partir de 640 px. En dessous, `SettingsPage` ne le montre pas.

## Erreurs
Aucune.

## Niveau de réglage
Raccourcis et place des lettres : par page. Dessin : verrouillé.

## Placement
Ligne `keyboard`, seule dans la première section d'une rubrique de raccourcis.

## Composition
Rien.

## Décisions
D-463, D-700, D-838

## Questions ouvertes
Aucune.
