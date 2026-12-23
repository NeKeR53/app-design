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

## Rôle
Gabarit des réglages d'une app (D-015) : une navigation par rubriques à gauche, le contenu de la rubrique à droite, des lignes de réglage qui s'appliquent tout de suite (D-007). L'app décrit ses réglages par des données ; le gabarit dessine les contrôles (D-200). Il se pose dans un `Modal` `xl` (bureau, tablette) ou dans la zone `main` d'AppShell ; seul le conteneur change.

Ne pas l'utiliser pour :
- un formulaire qu'on envoie, avec « Annuler » et « Enregistrer » : prendre `FormPage` (D-022) ;
- les propriétés de l'élément courant : prendre `Drawer` et `PropertyRow` ;
- une longue liste qu'on cherche, trie et filtre : prendre `ListPage`, et `Table` ou `List` ; si cette liste fait partie des réglages, la poser dans une rubrique pleine (`content` de la rubrique, D-644) ;
- un choix ponctuel dans une modale : prendre `Modal` avec des champs.

## Anatomie
1. Navigation (`nav`, obligatoire), à gauche, `--surface-side`, 264 px en web, 248 px en desktop (D-201, D-702) :
   1. recherche (`SearchInput`, nom « Rechercher dans les réglages ») (D-202) ;
   2. groupes, séparés par un trait ; titre de groupe facultatif ;
   3. rubriques : icône (obligatoire) et libellé, `aria-current="page"` sur la rubrique courante ;
   4. lien externe en pied (facultatif), avec la flèche externe.
2. Contenu (`content`, obligatoire), défile seul. Sur le fond en retrait `--surface-inset`, dans une colonne centrée bornée (`--settings-column`, D-673 ; `--settings-column-wide` pour une rubrique `wide`, D-681). Une rubrique pleine (D-644) garde ce fond et l'en-tête, puis donne le reste de la hauteur au contenu de l'app (D-824). Sinon :
   1. en-tête centré (D-675) : tuile de la rubrique (`--tile-lg`, teintée par `hue` en `tinted`, D-676), titre (`h2`), intro (facultative), état (facultatif, `status`) ou progression (facultative, `progress`, D-677) ;
   2. sections : titre (`h3`, facultatif) et actions de section (facultatives, `ActionBar` zone `section`) au-dessus d'un groupe arrondi (`--surface-group`) qui porte les lignes ; description (facultative) en note sous le groupe (D-673) ;
   3. repli « Avancé » (facultatif, `Accordion`), en bas, qui contient les sections `advanced` (D-643) ;
   4. lignes de réglage dans le groupe : tuile facultative (`item`), libellé et description à gauche, contrôle à droite, dans le groupe borné ; un trait entre deux lignes, depuis le texte (D-674) ; pour `choice`, les choix sous le texte (D-451) ; pour `item` dans une section à `statusColumn`, l'étiquette d'état dans une colonne alignée, entre le texte et les actions (D-456) ; pour `step`, une marque d'état à gauche (D-677) ; ou contenu libre de la section, sous le groupe.

## Le modèle de données (D-200)
```ts
<SettingsPage groups={SettingsGroup[]} selectedId? onSelectionChange? footerLink? />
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
| `label` | `string` | — (obligatoire) | Libellé dans la navigation et titre du contenu. |
| `icon` | `ReactNode` | — (obligatoire) | Icône de l'app, 16 px (D-011). |
| `keywords` | `string[]` | aucun | Mots de plus pour la recherche (D-202). |
| `hue` | `Hue` | aucune | Teinte de la tuile de l'en-tête, en couleur `tinted` (D-675, D-676). Sans elle, tuile neutre. La navigation ne change pas. |
| `intro` | `string` | aucune | Une phrase sous le titre : ce que règle la rubrique (D-675). |
| `status` | `{ label: string; tone?: StatusTone }` | aucun | État de la rubrique sous l'intro, en couleur de son ton avec son icône (D-675) : « “Maison” est ouvert » (`success`), « Sauvegardé sur cet ordinateur seulement » (`warning`). |
| `progress` | `{ done: number; total: number }` | aucune | Parcours d'étapes : anneau et « 3 étapes sur 6 faites » à la place de `status` (D-677). |
| `count` | `number` | aucun | Compteur gris de l'entrée du menu (« 99+ » au-delà de 99), comme `Sidebar` (D-044). Jamais dans l'en-tête de la rubrique (D-680). |
| `wide` | `boolean` | `false` | Rubrique large (D-681) : la colonne des îlots prend `--settings-column-wide` au lieu de `--settings-column`. Pour une section qui porte un `Table` de plusieurs colonnes. L'en-tête reste centré. |
| `sections` | `SettingsSection[]` | — (obligatoire) | Les sections du contenu. |
| `content` | `ReactNode` | aucun | Rubrique pleine (D-644) : un contenu qui prend toute la zone de la rubrique, à la place des sections, sous l'en-tête de la rubrique (D-824). `ListPage`, ou `Workspace` avec la liste au centre et un `Drawer` à droite (la fiche de l'élément choisi). Il n'écrit pas de titre et défile seul. |
| `isLoading` | `boolean` | `false` | Squelettes à la place des sections (D-209). |
| `hasError` | `boolean` | `false` | Message d'erreur à la place des sections (D-209). |
| `onRetry` | `() => void` | aucun | Bouton « Réessayer » du message d'erreur. |

### `SettingsSection`
| Champ | Type | Défaut | Description |
|---|---|---|---|
| `id` | `string` | — (obligatoire) | Identifiant stable. |
| `title` | `string` | aucun | Titre de la section (`h3`). |
| `hint` | `string` | aucune | Une explication, dans l'info-bulle d'un « ? » après le titre ; il faut un `title` (D-810). Une section qui porte le nom de sa rubrique n'affiche pas son titre : son « ? » suit celui de la rubrique. |
| `description` | `string` | aucune | Un fait qui change, en note sous les lignes : un compte, une panne. Pas une explication (D-810). |
| `actions` | `Action[]` | aucune | Actions de la section, `ActionBar` zone `section` (D-113, D-206). |
| `settings` | `Setting[]` | `[]` | Les lignes. |
| `emptyMessage` | `string` | aucun | Phrase affichée quand `settings` est vide (D-206). |
| `content` | `ReactNode` | aucun | Contenu libre, sous les lignes : un composant de Socle (`Table`, `List`). |
| `joined` | `boolean` | `false` | Déprécié, sans effet depuis 3.10.0 (D-671) : un `Table` ou une `List` du contenu garde la marge de la rubrique, aligné sur le titre. Retiré à la prochaine version majeure. |
| `isLoading` | `boolean` | `false` | Squelettes à la place des lignes et du contenu ; titre, description et actions restent (D-453). |
| `statusColumn` | `boolean` | `false` | L'étiquette d'état des lignes `item` passe à droite, avant leurs actions, dans une colonne alignée d'une ligne à l'autre (D-456). Les autres lignes gardent leur forme. |
| `advanced` | `boolean` | `false` | Section avancée : rangée sous le repli « Avancé », en bas de la rubrique, replié par défaut (D-643). |

### `Setting` (une ligne)
Champs communs : `id` (obligatoire), `label` (obligatoire, nom accessible du contrôle), `description` (facultative), `isDisabled` (facultatif ; sans effet pour `item` et `info`).

| `type` | Champs propres | Contrôle | Application |
|---|---|---|---|
| `switch` | `value: boolean`, `onChange(value)` | `Toggle` à libellé masqué (D-136) | Immédiate (D-204). |
| `select` | `value: string \| null`, `options: SelectOption[] \| SelectSection[]`, `onChange(id)`, `width?` (défaut `md`) | `Select` à libellé masqué | Immédiate (D-204). |
| `text` | `value: string`, `onChange(value)`, `inputType?: "text" \| "email" \| "url"`, `isRequired?`, `validate?`, `placeholder?`, `width?` (défaut `md`) | `TextInput` à libellé masqué | Entrée ou sortie du champ ; Échap rétablit (D-204). |
| `action` | `action: Action` | `Button` secondaire | Confirmée si `danger` ou `confirm` (D-205). |
| `item` | `code?: string`, `tags?: { label: string; tone?: StatusTone }[]`, `actions?: Action[]`, `icon?: ReactNode`, `hue?: Hue` | `ActionBar` zone `row` | Voir D-206. Étiquettes sous la description ; avec `statusColumn` de la section, la première seule, dans la colonne d'état (D-456). `icon` : tuile `--tile-md` à gauche, teintée par `hue` (D-676). L'action `primary` est un bouton à texte secondaire, visible, avant les icônes (D-679). |
| `step` | `state: "done" \| "current" \| "todo" \| "optional"`, `action?: Action` | Faite : `IconButton` chevron ; en cours : `Button` principal sous le texte ; à faire, facultative : `Button` secondaire à droite (D-677) | L'action mène à l'étape ; confirmée si `danger` ou `confirm` (D-205). |
| `info` | `value: string`, `isCode?: boolean` | Texte `--fg-2`, ou `Code` | Lecture seule. |
| `choice` | `value: string \| null`, `options: { id, label, description?, isDisabled? }[]` (2 à 5), `onChange(id)` | `RadioButtonGroup` à libellé masqué, sous le texte, pleine largeur (D-451) | Immédiate, à chaque choix, flèches comprises (D-204). |
| `selects` | `selects: SettingSelectPart[]` (1 ou 2) | Une pastille à cadre par partie, chacune ouvre un `DropdownMenu` à choix coché (D-452) | Immédiate, par partie (D-204). |
| `shortcut` | `value: string \| null` (« Mod+Shift+D »), `defaultValue?: string \| null`, `onChange(value \| null)`, `usedBy?: (shortcut) => string \| null`, `isGlobal?: boolean`, `onRecordingChange?: (isRecording) => void` (D-700) | Pastille à cadre, en saisie après un clic (D-463) ; `IconButton` « Rétablir » si la valeur n'est pas celle par défaut | Immédiate, aux touches pressées (D-204). |

`SettingSelectPart` : `id`, `label` (nom du réglage, dans le nom accessible « <valeur> : <label> »), `value: string | null`, `options` (`{ id, label, isDisabled?, disabledReason? }[]`, ou sections `{ title?, options }[]`), `onChange(id)`, `placeholder?` (défaut « Choisir… »), `footerAction?: { label, onPress }` (élément en pied du menu, après un trait). Une partie sans option disparaît.

`onChange` peut rendre une promesse : si elle rejette, la valeur précédente revient et un toast `danger` s'affiche (D-204).

Quel type pour quelle valeur : le tableau « Quel contrôle pour quelle valeur » de `layout-rules.md` (D-454). Un oui / non : `switch`. 2 à 5 choix à comparer, ou avec une phrase chacun : `choice`. Plus de 5, ou des valeurs courtes connues : `select`. Une valeur faite de deux parties (modèle et effort) : `selects`. Une échelle de niveaux nommés : `choice` ou `select`, jamais un curseur. Un raccourci clavier : `shortcut`.

## Options
| Option | Type | Défaut | Description |
|---|---|---|---|
| `groups` | `SettingsGroup[]` | — (obligatoire) | Les groupes de rubriques. |
| `selectedId` | `string` | dernière rubrique ouverte, sinon la première | Rubrique courante, si l'app la pilote. |
| `onSelectionChange` | `(id: string) => void` | aucun | Appelée au choix d'une rubrique. |
| `footerLink` | `{ label: string; href: string }` | aucun | Lien externe en pied de navigation (nouvel onglet). |

Exclus : `className`, `style` ; un titre propre (celui du `Modal` ou de la barre du haut suffit) ; un contrôle segmenté ; un bouton « Enregistrer ».

## Variantes
Aucune variante visuelle : toutes les apps ont les îlots (D-673). Le conteneur seul change : `Modal` `xl` ou zone `main` (D-208). La tuile suit la couleur de l'app : pleine de sa teinte en `tinted`, neutre en `neutral` (D-676).

## États
- Rubrique : par défaut ; survol `--hover` ; courante `--selected` ; focus anneau accent (D-201).
- Ligne : par défaut ; contrôle désactivé (`isDisabled`, opacité 40 %) ; erreur de saisie sous le champ (`text`, D-132) ; action en attente (bouton en chargement, D-116).
- `choice` : choix survolé (bord `--fg-3`), coché (accent, D-135), option désactivée ; ligne désactivée : tout le groupe à 40 %.
- `selects` : pastille survolée et menu ouvert `--hover` ; désactivée à 40 % ; option inactive avec sa raison, atteignable aux flèches (D-340).
- `shortcut` : au repos (« Ctrl+Maj+D », ou « Aucun » en `--fg-3`) ; en saisie, bord accent, « Appuyez sur les touches… », et sous le libellé « Échap annule, Retour arrière retire le raccourci. » ; refusé, la raison en `--danger` à la place (D-463).
- Section en chargement (`isLoading`) : squelettes de lignes après 200 ms (D-165), `aria-busy` ; titre et actions restent (D-453).
- Rubrique en chargement : squelettes après 200 ms (D-165, D-209).
- Rubrique en erreur : message centré « Impossible de charger ces réglages », « Réessayer » (D-209).
- Section vide : `emptyMessage` en `--fg-3` (D-206).
- Repli « Avancé » : replié (chevron à droite, sections absentes) ou déplié (chevron vers le bas, sections dessous) ; voir `Accordion` (D-643).
- Recherche sans résultat : « Aucune rubrique trouvée. » (D-202).
- `step` (D-677) : faite (coche `--success`, libellé `--fg-2`, sans description, chevron) ; en cours (fond `--step-current`, anneau accent à point, libellé `--fs-lg` semi-gras, bouton principal sous le texte) ; à faire (cercle `--fg-3`, bouton secondaire) ; facultative (cercle en tirets, bouton secondaire) ; action en attente (bouton en chargement, D-116).
- État de rubrique (`status`, D-675) : `success` (coche), `warning` et `danger` (cercle d'alerte), `info` (cercle d'info), `neutral` (texte `--fg-2`, sans icône).

## Comportement
- Ouverture : la rubrique `selectedId`, sinon la dernière ouverte (mémorisée, D-007), sinon la première.
- Clic sur une rubrique : son contenu s'affiche, remonté en haut (D-207).
- `selects` : le menu s'ouvre sous la pastille (`bottom end`), sans se retourner ; une longue liste défile dans la place disponible, et l'action de pied reste visible en bas, sous un trait (1.34.1).
- `switch`, `select`, `choice`, chaque partie de `selects` : appliqués tout de suite ; `text` : à Entrée ou à la sortie du champ, si la valeur a changé et passe la vérification ; Échap rétablit (D-204). Pas de toast de réussite.
- `shortcut` : un clic ouvre la saisie ; la première combinaison valable est enregistrée. Il faut Mod ou Ctrl, ou une touche de fonction : une lettre seule gênerait la frappe. Avec `isGlobal` (raccourci pris par le système hors de l'app, D-700), Alt suffit aussi ; `onRecordingChange` dit alors à l'app de suspendre ses raccourcis globaux pendant la saisie. Un raccourci déjà pris (`usedBy`) est refusé en nommant l'action ; la saisie continue. Pendant la saisie, aucune touche n'atteint l'app ni la modale. Sortir du bouton annule. L'app garde le raccourci et le déclenche, avec `matchesShortcut` (D-463).
- Échec d'enregistrement : valeur précédente rétablie, toast `danger` « Le réglage n'a pas été enregistré. » avec le message de l'erreur (D-204).
- Dans un `Modal`, un réglage changé ne bloque pas le clic hors (D-208).
- `statusColumn` : les lignes `item` de la section partagent trois colonnes (texte, état, actions) ; l'état s'aligne à gauche dans sa colonne, les actions à droite. Une ligne sans étiquette garde sa cellule vide. Plus d'une étiquette : seule la première s'affiche, avec un avertissement en développement (D-454, D-456).
- Sections `advanced` (D-643) : rangées, dans leur ordre, sous un repli « Avancé » (`Accordion`) placé après les autres sections. Replié par défaut ; ouvert ou fermé, l'état est mémorisé par rubrique (`id` de l'Accordion : `settings-advanced:<rubrique>`). Les sections repliées ne sont créées qu'à l'ouverture. Une rubrique sans section `advanced` n'a pas de repli. Story `SectionsAvancees`, `SansSectionAvancee`.
- Îlots (D-673) : la colonne du contenu est centrée et bornée ; sur une large fenêtre, le fond en retrait l'entoure. Une section sans ligne n'a pas de groupe : son titre, sa description puis son contenu.
- Même colonne partout (D-702) : rubrique en îlots ou pleine, courte ou longue, la colonne a la même largeur et le même centre ; la place de la barre de défilement est réservée. Seule une rubrique `wide` s'élargit. L'app garde `SettingsPage` monté d'une rubrique à l'autre : la navigation garde alors sa position de défilement. Story `MemeColonne`.
- Parcours (`step`, `progress`, D-677) : l'app calcule l'état de chaque étape et la progression ; le gabarit ne déduit rien. Une étape dont l'app ne connaît pas l'état ne s'affiche pas.
- Rubrique pleine (`content`, D-644, D-824) : le même fond et le même en-tête que les autres rubriques (tuile, titre, état) ; le contenu occupe le reste de la hauteur et défile seul. Les sections de la rubrique sont ignorées. La recherche de la navigation la trouve par son libellé et ses mots-clés. Une `ListPage` y prend la marge des autres rubriques (`--settings-pad`, 16 px en étroit) et n'écrit pas son titre ; ses actions vont au bout de sa barre d'outils ; rien ne touche les bords (D-671). Un `Workspace` y laisse voir le fond de la rubrique. Story `RubriquePleine`.
- Un `Table` ou une `List` dans le contenu d'une section garde la marge de la rubrique, aligné sur le titre de la section ; `joined` est sans effet (D-671). Stories `TableauDansUneSection`, `TableauDansUneSectionEtroite`.
- Aucune animation propre.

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
| Navigation | 264 px | 248 px |
| Marge du contenu | 28 px | 24 px |
| Colonne du contenu (`--settings-column`, marges comprises) | 800 px | 760 px |
| Marge d'un groupe (`--island-px`) | 16 px | 14 px |
| Tuile d'une ligne / de l'en-tête (`--tile-md`, `--tile-lg`) | 32 / 60 px | 30 / 56 px |
| Marge verticale d'une ligne | 12 px | 10 px |
Hauteurs des rubriques et des contrôles : `--row-h`.

## Clavier
- Tab : recherche, rubriques dans l'ordre, lien de pied, puis les contrôles du contenu, le repli « Avancé » en dernier.
- Repli « Avancé » : Entrée ou Espace l'ouvre ou le ferme (`Accordion`).
- Entrée dans la recherche : ouvre la première rubrique trouvée (D-202). Mod+F : focus dans la recherche (D-083).
- Entrée ou Espace sur une rubrique : l'ouvre.
- `text` : Entrée applique, Échap rétablit la valeur enregistrée (un second Échap ferme la modale).
- `choice` : Tab entre sur le choix coché ; flèches haut et bas changent le choix et l'appliquent ; Tab sort.
- `selects` : un arrêt de Tab par pastille ; Entrée, Espace ou flèche bas ouvrent le menu ; flèches, Entrée, Échap dans le menu (DropdownMenu).
- `shortcut` : Entrée ou Espace ouvre la saisie ; Échap annule ; Retour arrière ou Suppr retire ; Tab annule et passe au contrôle suivant (le clavier n'est jamais piégé).
- Dans un `Modal` : focus d'abord dans la recherche (premier champ, D-125).

## Accessibilité
- `nav` nommée « Rubriques des réglages » ; rubrique courante `aria-current="page"`.
- Contenu : région nommée par le libellé de la rubrique ; titres `h2` puis `h3`.
- Chaque contrôle porte le libellé de sa ligne comme nom accessible ; la description lui est liée (`aria-describedby`).
- `choice` : `radiogroup` nommé par le libellé de la ligne ; la phrase de chaque choix en est la description.
- `selects` : groupe nommé par le libellé de la ligne ; chaque pastille « <valeur> : <label> » (« Modèle avancé : Modèle »), `aria-haspopup` ; options `menuitemradio`, cochée `aria-checked`.
- `shortcut` : bouton « <raccourci> : Changer le raccourci : <label> » ; l'aide et le refus sont annoncés (`role="status"`).
- Section en chargement : `aria-busy`.
- En-tête : la tuile est décorative (`aria-hidden`) ; l'état (`status`) est un `role="status"` ; la progression un `role="progressbar"` nommé « 3 étapes sur 6 faites » (D-675, D-677).
- `step` : l'état est lu avant le libellé (« Fait : », « À faire maintenant : », « À faire : », « Facultatif : »), texte masqué ; le chevron d'une étape faite porte le libellé de son action.
- Actions d'un `item` : groupe « Actions sur {libellé} » (ActionBar).
- Rubrique en chargement : `aria-busy` ; erreur : `role="alert"`.
- Cibles : `--row-h` au moins.

## Taille d'écran (D-208)
Requête de conteneur sur le gabarit. Sous 640 px de large : navigation seule, en liste, avec un chevron à droite de chaque rubrique ; choisir une rubrique montre son contenu, avec la flèche « Retour aux rubriques » au-dessus de l'en-tête, à gauche (D-675) ; marge de 16 px. Les contrôles `select`, `text`, `selects` et `shortcut` passent sous le texte de la ligne, sur toute la largeur ; `choice` y est déjà. Avec `statusColumn`, l'étiquette d'état revient sous la description (D-456). Au-dessus de 640 px : les deux colonnes.

## Erreurs
- Saisie invalide (`text`) : message sous le champ, bord rouge (D-132) ; la valeur n'est pas envoyée.
- Échec d'enregistrement ou d'action : toast `danger` (D-154, D-159) ; la valeur précédente revient.
- Échec du chargement d'une rubrique : message centré avec « Réessayer » (D-209).

## Niveau de réglage
| Élément | Niveau |
|---|---|
| Rendu, tailles, marges, comportement | Verrouillé |
| Rubriques, sections, réglages, lien de pied | Par page (données) |
| Libellés internes (dont « Avancé », `settingsAdvanced`) | Par app (`SocleProvider` `messages`, D-089) |

## Placement
- Dans le corps d'un `Modal` `xl`, sans pied (tout s'applique tout de suite), titré « Réglages » (D-015, D-120).
- Ou dans la zone `main` d'AppShell, le nom de la page dans la barre du haut.
- Jamais dans le panneau de détail, ni dans une modale plus petite que `xl` (sauf sur mobile, en plein écran).

## Composition
Contient : `SearchInput`, `IconButton` (chevron d'une étape faite, D-677), `Toggle`, `Select`, `TextInput`, `Button`, `ActionBar`, `Code`, `Badge`, `Skeleton`, `EmptyState` (message d'erreur), `IconButton` (retour), `RadioButtonGroup` (`choice`), `DropdownMenu` (`selects`), `Accordion` (repli « Avancé », D-643).
Rubrique pleine (D-644) : `ListPage`, ou `Workspace` (liste au centre, `Drawer` à droite).
Ne se combine pas avec : `FormPage` (pas de pied d'envoi) ; `Drawer` hors d'un `Workspace` de rubrique pleine.

## Questions ouvertes
Aucune.
