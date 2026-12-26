# SettingsPage
Statut : validé (2026-11-23) — Version : depuis la version qui suit 0.2.0
Validation : docs/validation/components/SettingsPage-v1.html — par délégation de l'utilisateur, 2026-11-23.
Types `choice` et `selects`, `isLoading` de section : depuis 1.34.0 — docs/validation/components/SettingsPage-v2.html, par délégation de l'utilisateur, 2026-12-01 (D-451 à D-453).
`statusColumn` de section : depuis 1.36.0 — docs/validation/components/SettingsPage-v3.html, par délégation de l'utilisateur, 2026-12-02 (D-456).
`advanced` de section : depuis 2.16.0 — docs/validation/components/SettingsPage-v5.html, choix de l'utilisateur (Alexandre), 2026-12-14 (D-643).
`content` de rubrique (rubrique pleine) : depuis 2.17.0 — docs/validation/components/SettingsPage-v6.html, demande de l'utilisateur (Alexandre : « tout doit être dans le panneau Réglages »), 2026-12-14 (D-644).
`joined` de section, liste accolée dans une rubrique pleine : depuis 3.9.0 (D-668, D-669) ; retirés en 3.10.0 : rien ne touche les bords des Réglages, la rubrique pleine a la marge des autres — docs/validation/components/Reglages-marges-v1.html, demande de l'utilisateur (Alexandre), 2026-12-17 (D-671).
Îlots (colonne centrée, en-tête à tuile, groupes arrondis), `hue`, `intro`, `status`, `progress` de rubrique, `icon` et `hue` d'un `item`, ligne `step`, `count` de rubrique : depuis 3.11.0 — docs/validation/components/SettingsPage-v7.html, choix de l'utilisateur (Alexandre, direction « Îlots »), détails par délégation, 2026-12-17 (D-673 à D-680).
Rubrique large (`wide`) et champ texte à sa largeur dans une ligne : depuis 3.12.0 — par délégation de l'utilisateur (Alexandre : « tu peux tout corriger »), 2026-12-18 (D-681, D-682).
Pleine fenêtre (menu, barre du haut, onglets, boutons, interrupteur de rubrique, page d'un élément, recherche des réglages), lignes sans îlots, interrupteur à gauche : depuis 9.0.0 — docs/validation/components/SettingsPage-v10.html, choix de l'utilisateur (Alexandre), 2026-12-23 (D-825 à D-828). `intro`, `status` et `hue` de rubrique, `joined` de section : retirés en 9.0.0.
Formes de `choice` (`display`), lignes `level` et `place`, `scale` de `selects`, icône, précision et valeur imposée d'une partie, `layout` de section : depuis 9.1.0 — docs/validation/components/ChoiceTiles-v1.html, choix de l'utilisateur (Alexandre), même maquette, 2026-12-23 (D-829 à D-834).
Lignes `slider` et `keyboard`, raccourci en touches ou fixe, `icon` et `aside` d'un `switch`, `labelPlacement` d'un `choice`, `columns` et `width` de section : depuis 9.2.0 — docs/validation/components/Voix-clavier-v1.html, choix de l'utilisateur (Alexandre), même maquette, 2026-12-23 (D-835 à D-840).
Ligne `checks`, `hideLabel` de `selects` : depuis 9.3.0 — docs/validation/components/Temps-v1.html, choix de l'utilisateur (Alexandre), même maquette, 2026-12-23 (D-842 à D-845).
Ligne `item` réparée sur place, `filterLabel` : depuis 9.4.0 — docs/validation/components/Objets-v1.html, choix de l'utilisateur (Alexandre), même maquette, 2026-12-23 (D-846 à D-850).
`onOpen` et `isLoading` d'une partie de menu : depuis 9.5.0 — docs/validation/components/Reglages-ajustements-v1.html, demande de la session Alfred (lot A2), 2026-12-23 (D-852).
Sections et lignes qui arrivent sans remonter les autres, valeur et précision en entier : depuis 9.5.1 — défauts vus par la session Alfred, 2026-12-23 (D-856, D-857).

## Rôle
Gabarit des réglages d'une app (D-015) : il prend toute la fenêtre (D-825). À gauche, un menu par rubriques avec la recherche ; en haut, le nom de la rubrique, ses onglets et ses boutons ; dessous, des réglages qui s'appliquent tout de suite (D-007). L'app décrit ses réglages par des données ; le gabarit dessine les contrôles (D-200). Il se pose dans un `Modal` `window`, ou dans la zone `main` d'une fenêtre à part.

Ne pas l'utiliser pour :
- un formulaire qu'on envoie, avec « Annuler » et « Enregistrer » : prendre `FormPage` (D-022) ;
- les propriétés de l'élément courant : prendre `Drawer` et `PropertyRow` ;
- une longue liste qu'on cherche, trie et filtre : prendre `ListPage`, et `Table` ou `List` ; si cette liste fait partie des réglages, la poser dans une rubrique pleine (`content` de la rubrique, D-644) ;
- un choix ponctuel dans une modale : prendre `Modal` avec des champs.

## Anatomie
1. Menu (`nav`, obligatoire), à gauche, 252 px, `--surface-side`, séparé par un trait (D-825) :
   1. flèche de retour (`IconButton`, avec `onBack`) et recherche (« Rechercher », raccourci affiché) sur une ligne, à la hauteur de la barre du haut ; sur macOS, sous les boutons de la fenêtre ;
   2. groupes, avec un titre facultatif, sans trait entre eux ;
   3. rubriques : icône de 16 px, libellé, et au bout ce qui attend l'utilisateur (`count`) ou l'avancée d'un parcours (`progress`), en couleur d'accent ; `aria-current="page"` sur la rubrique ouverte, dont le fond glisse d'une ligne à l'autre (D-762) ;
   4. lien externe en pied (facultatif), avec la flèche externe.
2. Barre du haut (obligatoire), `--bar-h`, un trait dessous. Elle déplace la fenêtre et porte ses boutons sous Windows, comme `AppShell` (D-020, D-370). De gauche à droite (D-825) :
   1. icône de la rubrique en accent, puis son nom (`h1`) : le seul endroit où il est écrit ;
   2. onglets de la rubrique (`Tabs`), à partir de deux ;
   3. au bout : boutons de la rubrique (`ActionBar` zone `bar`), puis l'interrupteur de la rubrique et son état écrit ;
   4. page d'un élément (`page`) : flèche de retour, tuile et nom de l'élément, ses boutons, à la place de ceux de la rubrique.
3. Contenu (obligatoire), sur `--surface`, défile seul, dans une colonne centrée (`--settings-column` ; `--settings-column-wide` pour une rubrique `wide`, D-681). Une rubrique pleine (D-644) donne toute la hauteur au contenu de l'app. Sinon :
   1. sections à 40 px l'une de l'autre : titre facultatif (`h2`) et actions de section sur sa ligne (`ActionBar` zone `section`), puis les réglages, puis la note facultative (`description`) ; ni fond, ni cadre (D-827) ;
   2. `switch` : l'interrupteur, puis son nom et sa phrase à sa droite ;
   3. `select`, `text`, `choice`, `level`, `selects`, `slider`, `action` : le nom, sa phrase, puis le contrôle dessous ;
   4. `item`, `info`, `shortcut`, `step` : une ligne de liste, le texte à gauche, la valeur ou les actions au bout, un trait entre deux lignes ;
   5. `place` : une ligne de liste en colonnes, icône, travail, place, puis son modèle ou ce qu'il reste à faire (D-833) ;
   6. repli « Avancé » (facultatif, `Accordion`), en bas, qui contient les sections `advanced` (D-643).

## Le modèle de données (D-200)
```ts
<SettingsPage groups={SettingsGroup[]} selectedId? onSelectionChange? onBack? searchFallback? footerLink? />
```
### `SettingsGroup`
| Champ | Type | Défaut | Description |
|---|---|---|---|
| `id` | `string` | — (obligatoire) | Identifiant stable. |
| `title` | `string` | aucun | Titre du groupe, en `--fs-sm` `--fg-3`. |
| `categories` | `SettingsCategory[]` | — (obligatoire) | Les rubriques du groupe. |

### `SettingsCategory` (une rubrique)
| Champ | Type | Défaut | Description |
|---|---|---|---|
| `id` | `string` | — (obligatoire) | Identifiant stable, unique dans le gabarit. |
| `label` | `string` | — (obligatoire) | Nom dans le menu et dans la barre du haut. |
| `icon` | `ReactNode` | — (obligatoire) | Icône de l'app, 16 px (D-011). |
| `keywords` | `string[]` | aucun | Mots de plus pour trouver la rubrique (D-826). |
| `searchEntries` | `SettingsSearchEntry[]` | aucune | Réglages que la recherche trouve en plus de ceux de `sections` : ceux d'une rubrique pas encore chargée, d'un contenu libre, ou de la page d'un élément (D-826). |
| `tabs` | `{ id, label }[]` | aucun | Onglets de la rubrique, dans la barre du haut, à partir de deux. Une section choisit le sien par `tab` (D-825). |
| `activeTab` / `onTabChange` | `string` / `(id) => void` | le premier onglet, à chaque ouverture | Onglet ouvert, si l'app le pilote. `onTabChange` est aussi appelée quand la recherche ouvre un réglage. |
| `actions` | `Action[]` | aucune | Boutons de la rubrique, dans la barre du haut : trois au plus, l'action principale au bout (`ActionBar` zone `bar`, D-825). |
| `mainSwitch` | `{ label, value, onChange, onText?, offText?, isDisabled? }` | aucun | Interrupteur de toute la rubrique, au bout de la barre, avec son état écrit (« Activé », « Coupé » ; `onText` et `offText` pour l'accord). Coupée, la rubrique est estompée mais reste réglable (D-825). |
| `page` | `{ id, title, icon?, hue?, backLabel, onBack, actions? }` | aucune | Page d'un élément de la rubrique (un module) : son nom et ses boutons prennent la place de ceux de la rubrique, sans onglets ; `sections` et `content` sont alors les siens (D-825). |
| `progress` | `{ done: number; total: number }` | aucune | Avancée d'un parcours, « 2/5 » dans le menu, à la place de `count` (D-677, D-825). |
| `count` | `number` | aucun | Ce qui attend l'utilisateur dans la rubrique, en accent (« 99+ » au-delà de 99, D-766). Jamais un total. Zéro ne s'affiche pas. |
| `wide` | `boolean` | `false` | Rubrique large (D-681) : la colonne prend `--settings-column-wide`. Pour un `Table` de plusieurs colonnes, une grille. |
| `sections` | `SettingsSection[]` | — (obligatoire) | Les sections du contenu. |
| `content` | `ReactNode` | aucun | Rubrique pleine (D-644) : un contenu qui prend toute la hauteur, à la place des sections. `ListPage`, ou `Workspace` avec la liste au centre et un `Drawer` à droite. Il n'écrit pas de titre et défile seul (D-824). |
| `isLoading` | `boolean` | `false` | Squelettes à la place des sections (D-209). |
| `hasError` | `boolean` | `false` | Message d'erreur à la place des sections (D-209). |
| `onRetry` | `() => void` | aucun | Bouton « Réessayer » du message d'erreur. |

### `SettingsSearchEntry` (un réglage à trouver, D-826)
| Champ | Type | Défaut | Description |
|---|---|---|---|
| `id` | `string` | — (obligatoire) | `id` du réglage ou de la section à entourer. |
| `label` | `string` | — (obligatoire) | Ce qui s'affiche sous la rubrique. |
| `keywords` | `string[]` | aucun | Mots de plus. |
| `tab` | `string` | aucun | Onglet à ouvrir. |
| `onSelect` | `() => void` | aucune | Ce que l'app fait en plus : ouvrir la page d'un module, déplier une ligne. |

### `SettingsSection`
| Champ | Type | Défaut | Description |
|---|---|---|---|
| `id` | `string` | — (obligatoire) | Identifiant stable. |
| `title` | `string` | aucun | Titre de la section (`h2`). Celui qui reprend le nom de la rubrique ne s'écrit pas (D-810). |
| `tab` | `string` | tous les onglets | Onglet de la rubrique qui montre la section (D-825). |
| `hint` | `string` | aucune | Une explication, dans l'info-bulle d'un « ? » après le titre ; il faut un `title` (D-810). Une section qui porte le nom de sa rubrique n'affiche pas son titre : son « ? » suit celui de la rubrique. |
| `description` | `string` | aucune | Un fait qui change, en note sous les lignes : un compte, une panne. Pas une explication (D-810). |
| `actions` | `Action[]` | aucune | Actions de la section, `ActionBar` zone `section` (D-113, D-206). |
| `settings` | `Setting[]` | `[]` | Les lignes. |
| `layout` | `"stack" \| "row"` | `stack` | `row` : les réglages à champ se suivent sur une rangée, s'ils tiennent (deux menus courts). |
| `columns` | `2 \| 3` | une | Lignes de liste en colonnes, sans trait : une suite courte qu'on lit, comme des raccourcis fixes (D-840). Une seule en étroit. |
| `width` | `"full" \| "half"` | `full` | `half` : deux sections qui se suivent sont côte à côte ; l'une sous l'autre en étroit (D-840). |
| `emptyMessage` | `string` | aucun | Phrase affichée quand `settings` est vide (D-206). |
| `content` | `ReactNode` | aucun | Contenu libre, sous les lignes : un composant de Socle (`Table`, `List`). Un contenu qui dessine lui-même un réglage pose `data-setting="<id>"` sur sa ligne pour que la recherche l'entoure (D-826). |
| `isLoading` | `boolean` | `false` | Squelettes à la place des lignes et du contenu ; titre, description et actions restent (D-453). |
| `statusColumn` | `boolean` | `false` | L'étiquette d'état des lignes `item` passe à droite, avant leurs actions, dans une colonne alignée d'une ligne à l'autre (D-456). Les autres lignes gardent leur forme. |
| `advanced` | `boolean` | `false` | Section avancée : rangée sous le repli « Avancé », en bas de la rubrique, replié par défaut (D-643). |

### `Setting` (une ligne)
Champs communs : `id` (obligatoire), `label` (obligatoire, nom accessible du contrôle), `description` (facultative), `isDisabled` (facultatif ; sans effet pour `item` et `info`).

| `type` | Champs propres | Contrôle | Application |
|---|---|---|---|
| `switch` | `value: boolean`, `onChange(value)`, `icon?`, `aside?: ReactNode` | `Toggle`, son nom et sa phrase à sa droite (D-827) ; `aside`, au bout de la ligne, est ce qu'il met en marche : l'onde du micro, sa langue (D-840) | Immédiate (D-204). |
| `select` | `value: string \| null`, `options: SelectOption[] \| SelectSection[]`, `onChange(id)`, `width?` (défaut `md`) | `Select` à libellé masqué | Immédiate (D-204). |
| `text` | `value: string`, `onChange(value)`, `inputType?: "text" \| "email" \| "url"`, `isRequired?`, `validate?`, `placeholder?`, `width?` (défaut `md`) | `TextInput` à libellé masqué | Entrée ou sortie du champ ; Échap rétablit (D-204). |
| `action` | `action: Action` | `Button` secondaire ; sans phrase, un bouton qui porte le nom de la ligne ne le répète pas, et plusieurs se suivent sur une rangée (D-827) | Confirmée si `danger` ou `confirm` (D-205). |
| `item` | `code?: string`, `tags?: { label: string; tone?: StatusTone }[]`, `actions?: Action[]`, `icon?: ReactNode`, `hue?: Hue`, `detail?: string`, `usedBy?: Thing[]`, `status?: { text, tone? }`, `toggle?: { value, onChange }`, `error?: string`, `below?: ReactNode` | `ActionBar` zone `row` ; `Toggle` (`toggle`) | Voir D-206. Étiquettes sous la description ; avec `statusColumn` de la section, la première seule, dans la colonne d'état (D-456). `icon` : tuile `--tile-md` à gauche, teintée par `hue` (D-676). `isAgent` : l'icône d'un agent sans tuile, à la même taille ; un logo a la taille d'un trait (D-880). L'action `primary` est un bouton à texte secondaire, visible, avant les icônes (D-679). `detail` suit le nom, en plus pâle ; `usedBy` : tuiles de 20 px de ce qui s'en sert ; `status` : un fait court avant les boutons, avec une coche ou une alerte ; `toggle` : avant le nom, la ligne pâlit à l'arrêt ; `error` et `below` : sous la ligne, alignés sur le nom (D-846). |
| `step` | `state: "done" \| "current" \| "todo" \| "optional"`, `action?: Action` | Faite : `IconButton` chevron ; en cours : `Button` principal sous le texte ; à faire, facultative : `Button` secondaire à droite (D-677) | L'action mène à l'étape ; confirmée si `danger` ou `confirm` (D-205). |
| `info` | `value: string`, `isCode?: boolean` | Texte `--fg-2`, ou `Code` | Lecture seule. |
| `choice` | `value: string \| null`, `options: SettingChoiceOption[]`, `onChange(id)`, `display?` (défaut `list`), `columns?`, `create?`, `hideLabel?`, `labelPlacement?: "top" \| "start"`, `icon?` | Selon `display`, voir plus bas (D-451, D-829) | Immédiate, à chaque choix, flèches comprises (D-204). |
| `slider` | `value: number`, `onChange(value)`, `onPreview?(value)`, `minValue?`, `maxValue?`, `step?`, `formatValue?`, `start?`, `end?`, `hideValue?`, `hideLabel?` | `Slider` `inline` (D-835) | Au relâché, et à chaque touche ; `onPreview` pendant le geste (D-204). |
| `keyboard` | `layout?` | `Keyboard` : les raccourcis de la rubrique, et celui de la ligne survolée ou en saisie (D-838) | Aucune. Absent en étroit. |
| `checks` | `value: string[]`, `options: CheckTile[]`, `onChange(value)` | `CheckTiles` (D-845) | À chaque tuile. |
| `level` | `value: string \| null`, `levels: { value, label }[]`, `onChange(value)`, `formatValue?` | `LevelScale` (D-831) | Immédiate (D-204). |
| `place` | `icon`, `value: string`, `places: { id, label, icon }[]` (1 à 3), `onChange?(id)`, `detail?: SettingPlaceDetail`, `below?: ReactNode` | `SegmentedControl` ; une seule place s'écrit, sans choix (D-833) | Immédiate (D-204). |
| `selects` | `selects: SettingSelectPart[]` (1 ou 2), `hideLabel?` (le menu est alors un bouton parmi ceux qui l'entourent), `scale?: SettingLevels` | Une pastille à cadre par partie, chacune ouvre un `DropdownMenu` à choix coché (D-452) ; `scale` ajoute une `LevelScale` sur la même rangée (D-831) | Immédiate, par partie (D-204). |
| `shortcut` | `value: string \| null` (« Mod+Shift+D »), `icon?`, `defaultValue?: string \| null`, `onChange?(value \| null)`, `usedBy?: (shortcut) => string \| null`, `isGlobal?: boolean`, `onRecordingChange?: (isRecording) => void` (D-700) | Une touche dessinée par touche (`KeyCaps`, D-838), en saisie après un clic (D-463) ; sans `onChange`, un raccourci fixe : on le lit, il ne se change pas ; `IconButton` « Rétablir » si la valeur n'est pas celle par défaut | Immédiate, aux touches pressées (D-204). |

`SettingSelectPart` : `id`, `label` (nom du réglage, dans le nom accessible « <valeur> : <label> »), `value: string | null`, `options` (`{ id, label, icon?, meta?, isDisabled?, disabledReason? }[]`, ou sections `{ title?, options }[]`), `onChange(id)`, `placeholder?` (défaut « Choisir… »), `footerAction?: { label, onPress }` (élément en pied du menu, après un trait). Une partie sans option ni `onOpen` disparaît. `onOpen?()` : appelé à chaque ouverture du menu, pour lire une liste à ce moment-là, jamais avant ; `options` contient déjà la valeur choisie, le reste s'ajoute à son arrivée, et le menu a toujours son filtre. `isLoading?` : « Chargement… » après les options connues, qui se choisissent déjà (D-852). `icon` d'une option est aussi dans la pastille ; `meta` d'une option est au bout de sa ligne (« 1,5 Go »), `meta` de la partie suit la valeur (« comme partout »). `lockedReason` : valeur imposée (D-834), un cadenas à la place du menu, et qui l'a choisie en info-bulle (« Choisi par Courrier »).

`display` d'un `choice` (D-829) :

| `display` | Rendu | Choix | Champs d'une option |
|---|---|---|---|
| `list` (défaut) | `RadioButtonGroup`, sous le texte, pleine largeur (D-451) | 2 à 5 | `id`, `label`, `description?`, `isDisabled?` |
| `segments` | `SegmentedControl` | 2 à 7 mots courts | `id`, `label`, `icon?`, `isDisabled?` |
| `tiles` | `ChoiceTiles` `card` | 2 à 8 | plus `visual` (`ChoiceDrawing`), `icon?`, `action?` |
| `pictures` | `ChoiceTiles` `picture` | 2 à 24 | plus `visual` (`ThemePreview`), `icon?`, `action?` |

`labelPlacement: "start"` : le nom avant les choix, sur la même ligne, quand le choix finit la phrase (« Elle s'arrête si personne ne parle [30 s] », D-840).

`columns` et `create` : tuiles et images seulement. `hideLabel` : le nom ne s'écrit pas quand les choix se comprennent seuls (« Clair », « Sombre ») ; il reste le nom accessible et celui de la recherche.

`SettingPlaceDetail` (D-833), ce qui suit la place : `{ type: "menu", menu: SettingSelectPart }` (avec quel modèle), `{ type: "action", action: Action }` (« Télécharger, 1,8 Go », « Ajouter une clé »), ou `{ type: "progress", value, max?, text }` (« 0,8 / 1,5 Go »).

`onChange` peut rendre une promesse : si elle rejette, la valeur précédente revient et un toast `danger` s'affiche (D-204).

Quel type pour quelle valeur : le tableau « Quel contrôle pour quelle valeur » de `layout-rules.md` (D-454). Un oui / non : `switch`. Quelques choix dont la différence se dessine : `choice` en `tiles` ou `pictures`. 2 à 7 mots courts : `choice` en `segments`. 2 à 5 choix avec une phrase chacun : `choice`. Plus de 5, ou des valeurs courtes connues : `select`. Une valeur faite de deux parties (modèle et effort) : `selects`. Une échelle de niveaux nommés : `level`, ou `scale` d'un `selects`. Un travail qui se fait ici ou en ligne : `place`. Un raccourci clavier : `shortcut`.

## Options
| Option | Type | Défaut | Description |
|---|---|---|---|
| `groups` | `SettingsGroup[]` | — (obligatoire) | Les groupes de rubriques. |
| `selectedId` | `string` | dernière rubrique ouverte, sinon la première | Rubrique courante, si l'app la pilote. |
| `onSelectionChange` | `(id: string) => void` | aucun | Appelée au choix d'une rubrique. |
| `onBack` | `() => void` | aucune | Quitte les Réglages : flèche en haut du menu, et Échap (D-825). |
| `backLabel` | `string` | « Revenir » | Nom de la flèche. |
| `searchFallback` | `{ label, icon?, onPress(text) }` | aucun | Bouton d'une recherche sans résultat ; il reçoit le texte tapé (« Demander à l'assistant », D-826). |
| `footerLink` | `{ label: string; href: string }` | aucun | Lien externe en pied de menu (nouvel onglet). |

Exclus : `className`, `style` ; un titre propre ; un bouton « Enregistrer » ; une phrase d'introduction ou un état sous le nom de la rubrique (un état se dit dans le contenu, par un encart, D-253).

## Variantes
Aucune : toutes les apps ont le même rendu. Le conteneur seul change : `Modal` `window` ou zone `main` (D-825). La tuile d'un élément suit la couleur de l'app : pleine de sa teinte en `tinted`, neutre en `neutral` (D-676).

## États
- Rubrique : par défaut ; survol `--hover` ; courante `--selected` ; focus anneau accent (D-201).
- Rubrique coupée (`mainSwitch` éteint) : ses blocs à 45 % d'opacité, pleins au survol et au focus ; tout reste réglable (D-825).
- Réglage trouvé (D-826) : amené au centre, entouré en accent pendant 1,9 s ; sans mouvement si l'utilisateur les réduit.
- Ligne : par défaut ; contrôle désactivé (`isDisabled`, opacité 40 %) ; erreur de saisie sous le champ (`text`, D-132) ; action en attente (bouton en chargement, D-116).
- `choice` : choix survolé (bord `--fg-3`), coché (accent, D-135), option désactivée ; ligne désactivée : tout le groupe à 40 %.
- `selects` : pastille survolée et menu ouvert `--hover` ; désactivée à 40 % ; option inactive avec sa raison, atteignable aux flèches (D-340).
- Valeur imposée (D-834) : fond `--soft`, sans bord, cadenas ; atteignable au clavier, sans menu.
- `place` : sans place choisie possible, le mot seul en `--fg-2` ; en téléchargement, une barre et son texte ; `below` ouvert sous la ligne.
- `shortcut` : au repos (« Ctrl » « Maj » « D », ou « Choisir… » en tirets) ; en saisie, bord accent, « Appuyez sur les touches… », puis les touches enfoncées une à une, et sous le libellé « Échap annule, Retour arrière retire le raccourci. » ; refusé, la raison en `--danger` à la place (D-463).
- Section en chargement (`isLoading`) : squelettes de lignes après 200 ms (D-165), `aria-busy` ; titre et actions restent (D-453).
- Rubrique en chargement : squelettes après 200 ms (D-165, D-209).
- Rubrique en erreur : message centré « Impossible de charger ces réglages », « Réessayer » (D-209).
- Section vide : `emptyMessage` en `--fg-3` (D-206).
- Repli « Avancé » : replié (chevron à droite, sections absentes) ou déplié (chevron vers le bas, sections dessous) ; voir `Accordion` (D-643).
- Recherche sans résultat : « Aucun réglage », et le bouton de `searchFallback` (D-826).
- `step` (D-677) : faite (coche `--success`, libellé `--fg-2`, sans description, chevron) ; en cours (anneau accent à point, libellé `--fs-lg` semi-gras, bouton principal sous le texte) ; à faire (cercle `--fg-3`, bouton secondaire) ; facultative (cercle en tirets, bouton secondaire) ; action en attente (bouton en chargement, D-116).

## Comportement
- Ouverture : la rubrique `selectedId`, sinon la dernière ouverte (mémorisée, D-007), sinon la première.
- Clic sur une rubrique : son contenu s'affiche, remonté en haut (D-207), au premier onglet. Ses blocs se posent l'un après l'autre (D-816).
- Recherche (D-826) : elle filtre à chaque lettre, sur l'appareil. Chaque mot tapé commence un mot du réglage, ou s'y trouve à partir de quatre lettres ; accents et majuscules ne comptent pas. Le menu montre les rubriques trouvées, et sous chacune six réglages au plus. Une rubrique trouvée par son nom passe d'abord.
- Clic sur un réglage trouvé : ouvre sa rubrique, son onglet et le repli « Avancé » s'il y est, l'amène au centre et l'entoure. Une rubrique qui charge encore est attendue 5 s. Le texte cherché reste.
- Page d'un élément (`page`) : la flèche, ou un clic sur la rubrique dans le menu, revient à la rubrique. Échap quitte les Réglages.
- Échap ou la flèche appellent `onBack` ; un menu ou une fenêtre ouverts par-dessus se ferment d'abord.
- `selects` : le menu s'ouvre sous la pastille (`bottom end`), sans se retourner ; une longue liste défile dans la place disponible, et l'action de pied reste visible en bas, sous un trait (1.34.1).
- `item` à réparer (D-846) : `error` dit pourquoi, `below` porte `KeyForm` ou un bouton. L'app met ces lignes en premier. Une clé qui manque à l'ouverture prend `autoFocus={false}`. La recherche trouve « Google · Personnel ». Stories `Comptes`, `ComptesARefaire`, `Skills`.
- `filterLabel` d'une section (D-846) : au-delà de 12 lignes, un champ les filtre sur place, sans accents ni majuscules. Story `BeaucoupDeComptes`.
- `place` (D-833) : les colonnes s'alignent d'une ligne à l'autre. Changer de place s'applique tout de suite. S'il manque une clé, l'app ouvre `KeyForm` dans `below` ; y renoncer remet la place d'avant. L'app calcule `detail` ; le gabarit ne déduit rien. Story `Travaux`.
- `onOpen` d'une partie de menu (D-852) : une liste qui vient du réseau se lit quand l'utilisateur ouvre le menu. Le modèle actuel est déjà là et se choisit ; la liste arrive dans le même menu, sans perdre le focus ni la saisie du filtre. Une liste muette : `isLoading` repasse à faux, les options connues et l'action de pied restent. Story `ListeLueALOuverture`.
- Une section ou une ligne qui arrive, qui part ou qui se met en paire ne touche pas les autres : leur saisie, leur focus et leur menu ouvert restent (D-856). La même section garde donc le même `id`.
- Dans une pastille de `selects`, la valeur et sa précision (`meta`) ont chacune leur largeur. Une valeur se coupe seulement au-delà de 384 px, ou si la rangée est plus étroite (D-857).
- `switch`, `select`, `choice`, `level`, chaque partie de `selects` : appliqués tout de suite ; `text` : à Entrée ou à la sortie du champ, si la valeur a changé et passe la vérification ; Échap rétablit (D-204). Pas de toast de réussite.
- `shortcut` : un clic ouvre la saisie ; la première combinaison valable est enregistrée. Il faut Mod ou Ctrl, ou une touche de fonction : une lettre seule gênerait la frappe. Avec `isGlobal` (raccourci pris par le système hors de l'app, D-700), Alt suffit aussi ; `onRecordingChange` dit alors à l'app de suspendre ses raccourcis globaux pendant la saisie. Un raccourci déjà pris (`usedBy`) est refusé en nommant l'action ; la saisie continue. Pendant la saisie, aucune touche n'atteint l'app ni la modale. Sortir du bouton annule. L'app garde le raccourci et le déclenche, avec `matchesShortcut` (D-463).
- Échec d'enregistrement : valeur précédente rétablie, toast `danger` « Le réglage n'a pas été enregistré. » avec le message de l'erreur (D-204).
- `statusColumn` : les lignes `item` de la section partagent trois colonnes (texte, état, actions) ; l'état s'aligne à gauche dans sa colonne, les actions à droite. Une ligne sans étiquette garde sa cellule vide. Plus d'une étiquette : seule la première s'affiche, avec un avertissement en développement (D-454, D-456).
- Sections `advanced` (D-643) : rangées, dans leur ordre, sous un repli « Avancé » (`Accordion`) placé après les autres sections. Replié par défaut ; ouvert ou fermé, l'état est mémorisé par rubrique (`id` de l'Accordion : `settings-advanced:<rubrique>`). Les sections repliées ne sont créées qu'à l'ouverture. Une rubrique sans section `advanced` n'a pas de repli. Story `SectionsAvancees`, `SansSectionAvancee`.
- Lignes (D-827) : les réglages de même sorte qui se suivent forment un bloc ; seuls les blocs de liste ont des traits. Un nom déjà écrit par la rubrique ou la section n'est pas répété sur sa ligne.
- Même colonne partout (D-702) : rubrique à sections ou pleine, courte ou longue, la colonne a la même largeur et le même centre ; la place de la barre de défilement est réservée. Seule une rubrique `wide` s'élargit. L'app garde `SettingsPage` monté d'une rubrique à l'autre : la navigation garde alors sa position de défilement. Story `MemeColonne`.
- Parcours (`step`, `progress`, D-677) : l'app calcule l'état de chaque étape et la progression ; le gabarit ne déduit rien. Une étape dont l'app ne connaît pas l'état ne s'affiche pas.
- Rubrique pleine (`content`, D-644, D-824) : la même colonne et la même barre que les autres rubriques ; le contenu occupe le reste de la hauteur et défile seul. Les sections de la rubrique sont ignorées. La recherche de la navigation la trouve par son libellé et ses mots-clés. Une `ListPage` y prend la marge des autres rubriques (`--settings-pad`, 16 px en étroit) et n'écrit pas son titre ; ses actions vont au bout de sa barre d'outils ; rien ne touche les bords (D-671). Un `Workspace` y laisse voir le fond de la rubrique. Story `RubriquePleine`.
- Un `Table` ou une `List` dans le contenu d'une section garde la marge de la rubrique, aligné sur le titre de la section ; `joined` est sans effet (D-671). Stories `TableauDansUneSection`, `TableauDansUneSectionEtroite`.
- Mouvements : arrivée des blocs, fond du menu qui glisse, réglage entouré ; aucun si l'utilisateur les réduit (D-014).

## Contenu
- Libellés de ligne et descriptions : retour à la ligne, jamais coupés ; description 72 caractères par ligne au plus.
- Libellé de ligne : 4 mots au plus. Description : une phrase (D-454). Un choix de `choice` : un libellé court, une phrase.
- `item` : une étiquette d'état, la plus grave ; une version va dans `code` (D-454). Une liste de lignes `item` comparables (des services, des comptes) prend `statusColumn` : les états se lisent en colonne (D-456).
- Pastille de `selects` : la valeur seule (« Élevé »), jamais le nom du réglage ; coupée avec « … » à 240 px.
- Libellé de rubrique trop long : coupé avec « … » dans la navigation, en entier dans le titre.
- Titre de section absent : les lignes suivent directement.
- `advanced` : l'essentiel reste visible (ce qu'on règle d'habitude, l'état) ; le détail, les cas rares et les réglages techniques vont sous « Avancé ». Jamais une rubrique entièrement avancée (D-643).
- Beaucoup de rubriques : la navigation défile ; le lien de pied reste en bas.

## Densité
| | Web | Desktop |
|---|---|---|
| Menu (`--settings-nav-w`) | 252 px | 252 px |
| Marge du contenu (`--settings-pad`) | 44 px | 44 px |
| Colonne du contenu (`--settings-column`, marges comprises) | 920 px | 920 px |
| Colonne d'une rubrique `wide` (`--settings-column-wide`) | 1120 px | 1120 px |
| Tuile d'une ligne (`--tile-md`) | 32 px | 30 px |
| Marge verticale d'une ligne de liste (`--setting-py`) | 12 px | 10 px |

Rubriques du menu : 32 px, réglages trouvés : 28 px ; 44 px en étroit. Hauteur des contrôles : `--row-h`.

## Clavier
- Tab : flèche de retour, recherche, rubriques dans l'ordre, lien de pied, barre du haut (onglets, boutons, interrupteur), puis les contrôles du contenu, le repli « Avancé » en dernier.
- Repli « Avancé » : Entrée ou Espace l'ouvre ou le ferme (`Accordion`).
- Mod+F : focus dans la recherche (D-083). Entrée : ouvre la première rubrique trouvée par son nom, sinon le premier réglage trouvé. Flèches haut et bas : parcourent les entrées du menu. Échap : vide la recherche, puis quitte (D-826).
- Entrée ou Espace sur une rubrique : l'ouvre.
- `text` : Entrée applique, Échap rétablit la valeur enregistrée (un second Échap quitte les Réglages).
- `choice` : Tab entre sur le choix coché ; flèches haut et bas changent le choix et l'appliquent ; Tab sort.
- `choice` en segments, tuiles ou images, `level`, `place` : un arrêt de Tab ; les flèches changent le choix et l'appliquent.
- `selects` : un arrêt de Tab par pastille ; Entrée, Espace ou flèche bas ouvrent le menu ; flèches, Entrée, Échap dans le menu (DropdownMenu).
- `shortcut` : Entrée ou Espace ouvre la saisie ; Échap annule ; Retour arrière ou Suppr retire ; Tab annule et passe au contrôle suivant (le clavier n'est jamais piégé).
- À l'ouverture dans un `Modal` : focus dans la recherche (premier champ, D-125).

## Accessibilité
- `nav` nommée « Rubriques des réglages » ; rubrique courante `aria-current="page"`.
- Contenu : région nommée par le nom de la rubrique (ou de l'élément), panneau de l'onglet ouvert ; `h1` dans la barre, `h2` pour les sections. Une section au titre non écrit garde son nom (`aria-label`).
- `count` se lit « 2 à voir », `progress` « 3 étapes sur 6 faites ». Recherche : `role="search"` ; « Aucun réglage » est un `role="status"`.
- Interrupteur de rubrique : `switch` nommé par `label` ; le mot à côté est décoratif.
- Chaque contrôle porte le libellé de sa ligne comme nom accessible ; la description lui est liée (`aria-describedby`).
- `choice` : `radiogroup` nommé par le libellé de la ligne ; la phrase de chaque choix en est la description.
- `selects` : groupe nommé par le libellé de la ligne ; chaque pastille « <valeur> : <label> » (« Modèle avancé : Modèle »), `aria-haspopup` ; options `menuitemradio`, cochée `aria-checked`.
- Valeur imposée : bouton `aria-disabled`, nommé « <valeur> : <label>, <raison> ».
- `place` : `radiogroup` nommé par le travail ; barre de progression nommée par le travail, avec son texte.
- `shortcut` : bouton « <raccourci> : Changer le raccourci : <label> » ; l'aide et le refus sont annoncés (`role="status"`).
- Section en chargement : `aria-busy`.
- `step` : l'état est lu avant le libellé (« Fait : », « À faire maintenant : », « À faire : », « Facultatif : »), texte masqué ; le chevron d'une étape faite porte le libellé de son action.
- Actions d'un `item` : groupe « Actions sur {libellé} » (ActionBar).
- Rubrique en chargement : `aria-busy` ; erreur : `role="alert"`.
- Cibles : `--row-h` au moins.

## Taille d'écran (D-208)
Requête de conteneur sur le gabarit. Sous 640 px de large : menu seul, avec un chevron à droite de chaque rubrique ; choisir une rubrique montre son contenu, avec la flèche « Retour aux rubriques » avant son nom. Les onglets et les boutons ont leur ligne, sous la barre ; l'interrupteur reste dans la barre. Marge de 16 px. Les champs et la saisie d'un raccourci prennent toute la largeur. Avec `statusColumn`, l'état revient sous la description. Une ligne `place` met la place, puis son détail, sous le nom.

## Erreurs
- Saisie invalide (`text`) : message sous le champ, bord rouge (D-132) ; la valeur n'est pas envoyée.
- Échec d'enregistrement ou d'action : toast `danger` (D-154, D-159) ; la valeur précédente revient.
- Échec du chargement d'une rubrique : message centré avec « Réessayer » (D-209).

## Niveau de réglage
| Élément | Niveau |
|---|---|
| Rendu, tailles, marges, comportement | Verrouillé |
| Rubriques, onglets, sections, réglages, boutons, lien de pied | Par page (données) |
| Libellés internes (dont « Avancé », `settingsAdvanced`) | Par app (`SocleProvider` `messages`, D-089) |

## Placement
- Dans un `Modal` `window`, titré « Réglages », avec `onBack` qui le ferme (D-825). L'app garde sa place derrière : on revient où l'on était.
- Ou seul dans une fenêtre à part.
- Jamais dans le panneau de détail, ni dans une modale plus petite, ni sous la barre d'un `AppShell` (deux barres du haut).

## Composition
Contient : `Tabs`, `IconButton` (retour, chevron d'une étape faite), `Toggle`, `Select`, `TextInput`, `Button`, `ActionBar`, `Code`, `Badge`, `Skeleton`, `EmptyState` (message d'erreur), `RadioButtonGroup`, `SegmentedControl` et `ChoiceTiles` (`choice`), `LevelScale` (`level`, `scale`), `Slider` (`slider`), `Keyboard` et `KeyCaps` (`keyboard`, `shortcut`), `KeyForm` (`below` d'un `place`), `ProgressBar`, `DropdownMenu` (`selects`), `Accordion` (repli « Avancé », D-643).
Rubrique pleine (D-644) : `ListPage`, ou `Workspace` (liste au centre, `Drawer` à droite).
Ne se combine pas avec : `FormPage` (pas de pied d'envoi) ; `Drawer` hors d'un `Workspace` de rubrique pleine.

## Questions ouvertes
Aucune.
