# ProfilePanel
Statut : validé (2026-12-22) — Version : depuis 4.4.0 ; condensé depuis 6.0.0 ; réglable sur place depuis 8.0.0
Stabilité : expérimental (D-708)
Validation : validé par l'utilisateur le 2026-12-22 (maquette), D-785.

## Rôle
La fiche d'un interlocuteur : un agent, une personne, un robot. Elle dit qui il est et comment il travaille, et elle se règle là où elle se lit. Elle s'ouvre à la demande, par le bouton de réglage à côté du nom dans la barre du haut (`pageSettings` d'AppShell, D-765).
Ne pas l'utiliser pour :
- ce qui tourne, ce qui arrive, ce qui est produit : prendre `ActivityPanel`, affiché d'office ;
- les propriétés d'un élément (ticket, fichier, client) : prendre `Drawer` ;
- une page entière : prendre `DetailPage`.

## Anatomie
20 px entre deux blocs, aucun titre obligatoire.
1. **Identité** : icône de 44 px sans fond, au trait de `color` ou de `hue`, ou avatar de l'app (D-880), nom en `--fs-xl`, état à l'accent.
2. **Mission** : texte, modifiable sur place.
3. **Couleur** : le nuancier de `ColorPicker`, sans libellé visible.
4. **Heures** `ProfilePanel.Hours` : une échelle de 24 heures de 6 px, un repère carré de 12 px par heure ; dessous, « 8:00 Relever les mails », l'heure à l'accent.
5. **Étiquettes** `ProfilePanel.Tags` : 27 px, icône et nom ; un clic ouvre le menu ; « + » en ajoute.
6. **Règles** `ProfilePanel.Rules` : une par ligne, le long d'un trait pâle de 2 px ; « + » en ajoute.
7. **Section** `ProfilePanel.Section` : contenu propre à l'app, sous un titre discret.
8. **Jauge** (`gauge`) : barre de 6 px, valeur en mots, action facultative.

## Variantes
Aucune. Sans fonction de réglage, chaque bloc se lit seulement.

## Options
| Option | Type | Défaut | Description |
|---|---|---|---|
| `name`, `icon` | `string`, `ReactNode` | — (obligatoires) | Identité. Sans teinte ni couleur, le trait est à l'encre du texte, comme `Sidebar.Mark` (D-785, D-880). |
| `logo` | `boolean` | `false` | L'icône est un logo ou un avatar : il garde ses couleurs, et son dessin a la taille d'un trait (D-880). |
| `status` | `string` | aucun | État en mots. |
| `description`, `onDescriptionChange` | `string`, `(text) => void \| Promise` | aucun | Mission ; avec la fonction, elle se modifie sur place. |
| `color`, `onColorChange`, `colors` | `string`, `(hex) => void`, `ColorOption[]` | aucun ; nuancier de `ColorPicker` | Couleur de l'identité. |
| `hue`, `onHueChange` | `Hue`, `(hue) => void` | aucune | À la place de `color` : une teinte d'identité (D-466), la même que dans la bande. `HuePicker` remplace le nuancier. |
| `gauge` | `ProfileGauge` | aucune | `label`, `value` (0 à 100), `valueText`, `action`. |
| `Hours` : `label`, `items`, `onTimeChange` | `string`, `ProfileHour[]`, `(id, "08:15") => void` | — ; sans fonction, lecture | `id`, `title`, `time` (« 08:00 »), `meta`, `error`, `isFixed`, `onOpen`. |
| `Tags` : `label`, `items`, `addMenu`, `addLabel` | `string`, `ProfileTag[]`, `ReactNode`, `string` | — ; pas de « + » | `id`, `label`, `icon`, `menu` (`DropdownMenu.Item`). |
| `Rules` : `label`, `rules`, `onChange` | `string`, `string[]`, `(rules) => void \| Promise` | — ; sans fonction, lecture | La liste entière est rendue à chaque changement. |
| `Section` : `title` | `string` | — (obligatoire) | Titre. |

## Exclus
- Pas de ligne « sujet … valeur », pas de texte d'aide.
- Pas de tâches, d'automatisations à lancer ni de fichiers : ils sont dans le suivi.
- Pas de chiffres d'activité : ils vont sur une page.
- Pas d'onglets, pas de bouton « Enregistrer » : chaque réglage part tout de suite.
- Pas de `className` ni de `style`.

## États
- Lecture ; réglage en cours (celui d'`InlineEdit`) ; enregistrement refusé : la saisie reste ouverte, avec le message.
- Heure : au repos, en glissement (l'heure écrite suit), fixe (`isFixed`), en échec (`error`).

## Comportement
| Règle | Niveau de réglage | Test (story) |
|---|---|---|
| Régions, jauge et action nommées | verrouillé | `ParDefaut` |
| Mission et couleur se règlent sur place | réglable par l'app (fonctions) | `MissionEtCouleur`, `Teinte` |
| Une heure se glisse au quart d'heure ; elle est donnée au relâché ; les lignes gardent leur place pendant le geste | verrouillé | `Heures` |
| Une étiquette ouvre son menu ; « + » en ajoute | réglable par l'app (`menu`, `addMenu`) | `Etiquettes` |
| Une règle vidée est retirée ; une règle abandonnée ne laisse rien | verrouillé | `Regles` |
| Sans fonction, aucun contrôle | verrouillé | `LectureSeule` |
| Rien ne déborde à 280 px | verrouillé | `Etroit` |

## Contenu
Titres et étiquettes courts. État en mots. Règles : une phrase chacune.

## Densité
Textes et boutons suivent la densité ; étiquettes et échelle gardent leurs cotes.

## Clavier
- Tab suit l'ordre des blocs.
- Repère d'heure : flèches, 15 minutes ; Page haut et Page bas, une heure ; Début et Fin.
- Mission et règles : Entrée ou F2 ouvre, Mod+Entrée enregistre, Échap annule.
- Étiquette : Entrée ou Espace ouvre le menu.

## Accessibilité
- Région nommée par le nom (titre de niveau 2) ; section nommée par son titre (niveau 3).
- Repère : `slider` nommé « Heure de {titre} », valeur lue en heure.
- Étiquettes et règles : listes nommées par `label`.
- Jauge : `meter`, valeur lue en mots. Couleurs forcées : `Highlight`.

## Taille d'écran
De 280 px à la pleine largeur, sans défilement horizontal.

## Erreurs
`error` d'une heure ; une promesse rejetée par `onDescriptionChange` ou `Rules.onChange`.

## Placement
Zone `right` d'un `Workspace`, en onglet à côté du suivi, ouverte par le bouton de réglage à côté du nom. Story `Patterns/Workspace` : `SuiviDUneConversation`.

## Composition
`Button`, `ColorPicker`, `DropdownMenu`, `HuePicker`, `IconButton`, `InlineEdit`.

## Décisions
D-005, D-337, D-568, D-648, D-703, D-706, D-708, D-785

## Questions ouvertes
Aucune.
