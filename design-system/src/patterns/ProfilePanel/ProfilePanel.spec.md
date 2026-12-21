# ProfilePanel
Statut : validé (2026-12-21) — Version : depuis 4.4.0
Validation : docs/validation/components/ProfilePanel-v1.html (demande d'Alexandre, par délégation de l'utilisateur), D-703.

## Rôle
Panneau de droite d'un interlocuteur : un agent, une personne, un robot. Il montre d'abord qui il est, dans un en-tête plein de la couleur d'accent, puis ce qu'il fait, ce qu'il peut faire et ce qu'il a fait, en vues.
Ne pas l'utiliser pour :
- les propriétés ou les réglages d'un élément (ticket, fichier, client) : prendre `Drawer` ;
- une page entière : prendre `DetailPage`.

## Anatomie
1. **En-tête** : fond `--accent`, tout le texte en `--accent-fg`, sur toute la largeur.
   1. tuile de 44 px aux couleurs inversées, avec l'icône ; la même icône en grand (144 px, opacité 12 %), sous l'action, coupée par le bord droit ;
   2. action facultative à droite, aux couleurs inversées ;
   3. nom en `--fs-2xl`, ligne `caption` en `--fs-sm`, `description` en `--fs-md` ;
   4. jauge facultative : nom, valeur en mots, action au trait, barre de 6 px.
2. **Vues** : `Tabs` `placement="content"`, deux à quatre.
3. **Section** `ProfilePanel.Section` : titre en `--accent-text`, semi-gras ; à droite, une précision `meta` ou une action. Pas de trait entre les sections : 24 px d'air.
4. **Contenu d'une section** :
   - `ProfilePanel.Items` : icône dans une tuile teintée de 28 px, titre, état en mots dessous, puis description, erreur, action, détails ;
   - `ProfilePanel.Stats` : chiffres en `--fs-2xl`, `--accent-text`, sur deux colonnes, dans un bloc teinté ;
   - `ProfilePanel.Chips` : noms courts sur fond teinté ;
   - ou un composant existant (`TreeView`, `List`, `BackgroundTasks`).

## Variantes
Aucune.

## Options
| Option | Type | Défaut | Description |
|---|---|---|---|
| `name`, `icon` | `string`, `ReactNode` | — (obligatoires) | Identité. |
| `caption`, `description` | `string` | aucune | Ligne sous le nom ; phrase de mission. |
| `action` | `ProfileAction` | aucune | Une action sur le profil : `label`, `onPress`, `disabledReason`. |
| `gauge` | `ProfileGauge` | aucune | `label`, `value` (0 à 100), `valueText`, `action`. |
| `views` | `ProfileView[]` | — (obligatoire) | `id`, `label`, `content`. Seule la vue affichée est montée. |
| `Section` : `title`, `meta`, `action` | `string`, `string`, `ProfileAction` | `title` obligatoire | En-tête de section. |
| `Items` : `items` | `ProfileItem[]` | — (obligatoire) | `id`, `icon`, `title`, `meta`, `description`, `error`, `action`, `details`, `isHighlighted`. |
| `Stats` : `items` | `ProfileStat[]` | — (obligatoire) | `id`, `value` (texte, ou `FormattedValue`), `label`. |
| `Chips` : `label`, `items` | `string`, `string[]` | — (obligatoires) | Nom de la liste, puis les noms, sans doublon. |

## Exclus
- Pas de point ni de pastille de couleur d'état : l'état se dit en mots. Seul le texte d'un échec prend `--danger`.
- Pas de suite « libellé : valeur » : c'est le rôle de `Drawer`.
- Pas de dégradé, pas de couleur libre, ni `className` ni `style`.

## États
- Ligne : ordinaire ; `isHighlighted` (demande l'utilisateur) sur fond teinté, action `primary` ; dépliée.
- Action inactive : raison en info-bulle.
- Chargement, vide et panne d'une section : l'app les écrit dans la section.

## Comportement
| Règle | Niveau de réglage | Test (story) |
|---|---|---|
| En-tête plein de l'accent ; actions et jauge nommées | verrouillé | `ParDefaut` |
| Une seule vue montée ; choix mémorisé d'un profil à l'autre | verrouillé | `ParDefaut` |
| Ligne à détails dépliée sur place ; échec lisible repliée | verrouillé | `LigneDepliable` |
| Action inactive : garde le focus, dit sa raison | réglable par l'app (`disabledReason`) | `ActionInactive` |

## Contenu
Titres courts. État en mots (« Échec · 8 h 00 »). Un texte long passe à la ligne, il n'est pas coupé.

## Densité
Textes et boutons suivent la densité. Marges de l'en-tête et des vues identiques.

## Clavier
Tab : action de l'en-tête, action de la jauge, vues (flèches), puis le contenu. Entrée ou Espace déplie une ligne.

## Accessibilité
- En-tête : région nommée par le nom (titre de niveau 2). Section : région nommée par son titre (niveau 3).
- Texte sur l'accent : `--accent-fg` plein, jamais atténué, pour garder le contraste de la paire.
- Jauge : `meter`, valeur lue en mots. Action d'une ligne : « Voir : Une question attend ».
- Couleurs forcées : traits autour des blocs teintés, barre en `Highlight`.

## Taille d'écran
De 240 px à la pleine largeur, sans défilement horizontal.

## Erreurs
`error` d'une ligne, en mots. La panne d'une section est écrite par l'app.

## Placement
Slot `detail` d'AppShell, ou zone `right` d'un `Workspace`.

## Composition
`Tabs`, `Button`, `Tooltip`.

## Décisions
D-005, D-337, D-512, D-568, D-648, D-703

## Questions ouvertes
Aucune.
