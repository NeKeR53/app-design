# ProfilePanel
Statut : validé (2026-12-21) — Version : depuis 4.4.0 ; condensé depuis 6.0.0
Stabilité : expérimental (D-708)
Validation : docs/validation/components/ProfilePanel-v2.html (demande d'Alexandre, par délégation de l'utilisateur), D-706.

## Rôle
Panneau de droite d'un interlocuteur : un agent, une personne, un robot. Un condensé qui se lit d'un regard : qui il est, sa mission, ce qu'il fait, ses rendez-vous. Le reste tient en lignes, à déplier.
Ne pas l'utiliser pour :
- les propriétés ou les réglages d'un élément (ticket, fichier, client) : prendre `Drawer` ;
- une page entière : prendre `DetailPage`.

## Anatomie
Fond de la surface, 28 px entre deux blocs. L'accent ponctue : l'arc, l'icône, l'état, les heures, l'avancement, l'action attendue. Tout le reste est neutre.
1. **En-tête** : anneau de 56 px (piste `--line`, arc `--accent`) autour de l'icône ; nom en `--fs-xl` ; ligne d'état : `status` en `--accent-text`, puis `caption` en `--fg-2` ; action `subtle` à droite. Dessous, la mission (`description`).
2. **Section** `ProfilePanel.Section` : titre `--fs-md` semi-gras, neutre.
3. **Travaux** `ProfilePanel.Items` : titre, précision, action à droite ; trait d'avancement de 2 px facultatif ; description, erreur, suite au dépli. Ni icône ni cadre.
4. **Rendez-vous** `ProfilePanel.Schedule` : l'heure à l'accent dans une colonne de 44 px ; le nom ; le jour ou l'état au bout de la ligne ; l'erreur dessous.
5. **Le reste** `ProfilePanel.More` : un trait `--line`, puis une ligne de 32 px par sujet : nom, résumé, chevron.
6. `ProfilePanel.Stats` : chiffres sur deux colonnes, dans un sujet déplié.

## Variantes
Aucune.

## Options
| Option | Type | Défaut | Description |
|---|---|---|---|
| `name`, `icon` | `string`, `ReactNode` | — (obligatoires) | Identité. |
| `status`, `caption` | `string` | aucun | État en mots, à l'accent ; suite neutre de la ligne. |
| `description` | `string` | aucune | Mission. |
| `gauge` | `ProfileGauge` | aucune | `label`, `value` (0 à 100), `valueText` : arc de l'anneau. |
| `action` | `ProfileAction` | aucune | `label`, `onPress`, `disabledReason`. |
| `Section` : `title` | `string` | — (obligatoire) | Titre. |
| `Items` : `items` | `ProfileItem[]` | — (obligatoire) | `id`, `title`, `meta`, `description`, `error`, `progress`, `action`, `isPending`, `details`. |
| `Schedule` : `items` | `ProfileScheduleItem[]` | — (obligatoire) | `id`, `time`, `title`, `meta`, `error`, `details`. |
| `More` : `label`, `items` | `string`, `ProfileMoreItem[]` | — (obligatoires) | `id`, `label`, `meta`, `isError`, `content`, `isDefaultOpen`. |
| `Stats` : `items` | `ProfileStat[]` | — (obligatoire) | `id`, `value` (texte, ou `FormattedValue`), `label`. |

## Exclus
- Pas d'aplat d'accent, pas de fond teinté, pas d'icône répétée devant chaque ligne.
- Pas de point ni de pastille d'état : l'état se dit en mots. Seul le texte d'un échec prend `--danger`.
- Pas d'onglets : le condensé se lit d'une traite.
- Pas de dégradé, pas de couleur libre, ni `className` ni `style`.

## États
- Ligne : ordinaire ; `isPending` (attend l'utilisateur), action `primary` ; dépliée.
- Sujet du reste : fermé (contenu non monté), ouvert, en panne (`isError`).
- Chargement, vide et panne d'une section : l'app les écrit dans la section.

## Comportement
| Règle | Niveau de réglage | Test (story) |
|---|---|---|
| Actions et jauge nommées ; aucun débordement à 272 px | verrouillé | `ParDefaut` |
| Ligne à détails dépliée sur place ; échec lisible repliée | verrouillé | `LigneDepliable` |
| Sujet fermé non monté ; dépli mémorisé d'un profil à l'autre | verrouillé | `Reste` |

## Contenu
Titres courts. État en mots. Un texte long passe à la ligne ; seuls le nom et le résumé d'un sujet du reste sont coupés.

## Densité
Textes et boutons suivent la densité.

## Clavier
Tab : action de l'en-tête, puis lignes et actions de haut en bas. Entrée ou Espace déplie.

## Accessibilité
- En-tête : région nommée par le nom (titre de niveau 2). Section : région nommée par son titre (niveau 3). Sujet ouvert : région à son nom.
- Jauge : `meter`, valeur lue en mots. Avancement : décoratif, dit par `meta`. Action d'une ligne : « Voir : Une question attend ».
- Couleurs forcées : arc en `Highlight`.

## Taille d'écran
De 240 px à la pleine largeur, sans défilement horizontal.

## Erreurs
`error` d'une ligne, `isError` d'un sujet. La panne d'une section est écrite par l'app.

## Placement
Slot `detail` d'AppShell, ou zone `right` d'un `Workspace`.

## Composition
`Button`, `Tooltip` (raison d'une action inactive).

## Décisions
D-005, D-337, D-568, D-648, D-703, D-706, D-708

## Questions ouvertes
Aucune.
