# ComboBox
Statut : validé (2026-11-23) — Version : depuis 0.2.0
Validation : docs/validation/components/ComboBox-v1.html

## Rôle
Champ de formulaire qui propose une liste de choix pendant la saisie. On choisit un élément (choix simple) ou plusieurs (choix multiple, en étiquettes), dans une liste connue ou chargée par une API (D-140). La valeur choisie (un id, ou une liste d'ids) est enregistrée avec le formulaire.
Ne pas l'utiliser pour (D-141) :
- filtrer ou trier le tableau ou la liste d'une page : prendre `SearchInput` ;
- filtrer par une propriété (statut, type, personne) : un bouton de filtre avec un `DropdownMenu` à choix, dans la `toolbar` ;
- choisir une valeur dans une liste fermée et courte (15 options environ), sans taper : prendre `Select` ;
- saisir un texte libre sans liste : prendre `TextInput` ;
- chercher dans toute l'app ou lancer une commande : palette Mod+K (D-006).

## Anatomie
Celle de `Field` (Field.spec.md) : libellé au-dessus, cadre, aide ou erreur en dessous (D-022, D-130). Dans le cadre et autour :

1. **Libellé** (obligatoire, masquable avec `hideLabel`), au-dessus du champ ; « (facultatif) » quand `isRequired` est faux (D-022, D-130).
2. **Champ** (obligatoire), hauteur `--row-h` au repos, rayon de 8 px (D-040), fond `--surface`, bord de 1 px `--line-strong` (D-130, D-073). Il contient, dans l'ordre :
   1. **Étiquettes** (choix multiple ; 0 ou plus) : libellé, puis × ; rayon de 4 px ; elles passent à la ligne et le champ grandit (D-143) ;
   2. **Texte en cours**, avec un texte d'aide facultatif (`placeholder`) quand il n'y a ni texte ni étiquette ;
   3. **Indicateur d'attente** (automatique, source asynchrone) : indicateur rotatif de 14 px (D-081, D-145) ;
   4. **Chevron** (obligatoire), à droite : ouvre et ferme la liste (D-147).
3. **Aide** (facultative), sous le champ, en `--fs-sm`, `--fg-3` ; l'erreur prend sa place (D-130).
4. **Liste** (flottante), sous le champ, au moins aussi large que lui (D-134), au style du `DropdownMenu` : conteneur de 12 px, 8 lignes visibles puis défilement (D-145). Chaque élément tient sur une ligne : icône facultative, libellé, description facultative, coche à droite (D-146, D-047, D-050). Sections titrées facultatives.
5. **Lignes d'information** de la liste (automatiques) : « Ajouter « texte » » (D-142), « Tapez au moins 2 caractères », « Recherche… », « Résultats indisponibles » avec « Réessayer », « Aucun résultat » (D-145).

## Variantes
Aucune variante visuelle : même apparence que `TextInput` (D-130). Deux réglages de fonctionnement, indépendants : choix simple ou multiple (`selectionMode`), source locale ou asynchrone (`items` ou `loadItems`) (D-140).

## Options
Les options communes de `Field` (`label`, `hideLabel`, `description`, `isRequired`, `requiredMessage`, `validate`, `error`, `isDisabled`, `isReadOnly`, `width`, `name`), plus :

| Option | Type | Défaut | Description |
|---|---|---|---|
| `selectionMode` | `"single" \| "multiple"` | `"single"` | Choix simple ou multiple (D-140). |
| `items` | `ComboBoxItem[]` | — | Source locale : la liste se filtre à chaque lettre (D-145). |
| `loadItems` | `(text, signal) => Promise<ComboBoxItem[]>` | — | Source asynchrone : à partir de 2 caractères, après 300 ms ; `signal` abandonne une demande périmée (D-145). Fournir `items` ou `loadItems`, pas les deux. |
| `value` / `defaultValue` | `string \| null` (simple) ; `string[]` (multiple) | `null` ; `[]` | Id(s) choisi(s). |
| `onChange` | `(value) => void` | — | Appelée à chaque choix ou retrait. |
| `selectedItems` | `ComboBoxItem[]` | — | Source asynchrone : éléments déjà choisis, pour afficher leur libellé avant toute recherche. |
| `allowsCustomValue` | `boolean` | `false` | Ligne « Ajouter « texte » » (D-142). |
| `onCreate` | `(text) => ComboBoxItem \| Promise<ComboBoxItem>` | aucune | Avec `allowsCustomValue` : l'app crée l'élément (en local ou par son API) et le renvoie ; il est choisi (D-142). Sans elle, l'élément a pour libellé le texte saisi. |
| `placeholder` | `string` | aucun | Texte d'aide dans le champ vide. |
| `inputValue` | `string` | aucun | Choix simple : texte du champ, piloté par l'app (pré-rempli, lu pour une recherche, gardé tel quel sans choix) (D-482). |
| `onInputChange` | `(text) => void` | aucune | Choix simple : texte changé, à chaque frappe et à chaque choix (libellé de l'élément) (D-482). |
| `autoFocus` | `boolean` | `false` | Focus à l'ouverture (premier champ d'une modale) (D-482). |
| `isLoading` | `boolean` | `false` | Source locale : l'app charge encore `items` (son cache partagé) ; ligne « Recherche… » annoncée, roue dans le champ (D-487). |
| `loadError` | `string` | aucune | Source locale : chargement de `items` en échec ; le message est une ligne de la liste (D-487). |
| `onRetry` | `() => void` | aucune | Avec `loadError` : bouton « Réessayer » de cette ligne (D-487). |
| `createAction` | `{ label: (text) => string; onAction: (text) => void }` | aucune | Dernière ligne « Créer … » : elle ne choisit rien, l'app ouvre son écran de création avec le texte tapé (D-487). |
| `emptyMessage` | `string` | « Aucun résultat » | Message de la liste sans résultat (« Aucun dépôt ne correspond. ») (D-487). |
| `maxVisibleItems` | `number` | aucune limite | Éléments affichés au plus ; au-delà, « n résultats supplémentaires, affinez la recherche » (D-487). |

**Texte piloté par l'app (D-482).** Sans `inputValue`, le champ garde son texte : rien ne change. Avec `inputValue`, le texte affiché est toujours `inputValue` ; l'app le met à jour dans `onInputChange`. Le texte et la valeur restent séparés :
- `value` ne change qu'à un choix (D-147) : taper ne vide pas la valeur ; l'app la vide elle-même si son usage le demande ;
- un choix appelle `onChange(id)`, puis `onInputChange(libellé)` ;
- quitter le champ et Échap (liste fermée) ne rétablissent plus le texte de la valeur choisie : un texte sans choix (une adresse e-mail tapée) reste à l'écran, et l'app le valide tel quel ; Échap, liste fermée, remonte aux parents ;
- Entrée choisit l'élément mis en avant si la liste en montre un ; sinon elle ne fait rien dans le champ (le formulaire peut l'envoyer) ;
- `items` filtre toujours sur le texte tapé, `loadItems` le reçoit toujours (2 caractères, 300 ms) : une recherche lancée par l'app passe par `loadItems` ;
- avec `allowsCustomValue`, « Ajouter « texte » » et `onCreate(text)` restent inchangés ; `inputValue` donne seulement à l'app le texte en cours (nom de création).
En choix multiple, `inputValue` n'existe pas : le texte sert à chercher l'étiquette suivante.
Obligatoire avec `inputValue` : le texte saisi tient lieu de valeur ; le champ n'est vide que sans choix et sans texte (D-487, précise D-482).

**Liste fournie par l'app (D-487).** Quand l'app charge elle-même `items` (cache partagé, plusieurs champs sur la même liste), elle dit où en est le chargement. Ces options valent pour `items`, pas pour `loadItems`, qui a déjà ses lignes d'attente et d'erreur (D-145).
- `isLoading` : ligne « Recherche… » (`status`, roue) après les éléments déjà là ; roue dans le champ ; ni « Aucun résultat » ni « Créer » ni « Ajouter » pendant ce temps.
- `loadError` : ligne d'erreur (`alert`) avec le message de l'app, et « Réessayer » si `onRetry` ; les éléments déjà là restent choisissables.
- `maxVisibleItems` : les n premiers éléments trouvés ; puis « n résultats supplémentaires, affinez la recherche ». Le filtre porte toujours sur toute la liste.
- `emptyMessage` remplace « Aucun résultat ».
- `createAction` : dernière ligne, après les lignes d'état, « Créer … » avec le texte tapé, quand aucun élément n'a exactement ce libellé et que rien ne charge. Entrée ou clic : la liste se ferme, `onAction(text)` ouvre l'écran de l'app ; la valeur ne change pas. Mise en avant d'office seulement s'il n'y a aucun élément (comme « Ajouter », D-142). Avec `allowsCustomValue`, elle n'apparaît pas : « Ajouter » crée déjà.

`validate` reçoit la valeur (id, ou liste d'ids). Un ComboBox obligatoire est vide sans aucun choix ; en choix multiple, aussi avec une liste vide (D-132). Message : « Choisissez une valeur pour « <libellé> ». », ou `requiredMessage` (D-344).

`ComboBoxItem` : `{ id: string; label: string; description?: string; icon?: ReactNode; isDisabled?: boolean; section?: string }`. Les éléments qui partagent `section` sont groupés sous ce titre, dans l'ordre d'apparition.

## Exclus
- Pas d'usage dans la `toolbar`, ni comme filtre de page (D-141).
- Pas de « +n » : toutes les étiquettes restent visibles (D-143).
- Pas d'élément sur deux lignes, ni d'avatar ou de couleur dans un élément (D-146).
- Pas d'appel à l'API sans texte (D-145).
- Pas de `className` ni de `style`.

## États
| État | Rendu |
|---|---|
| Vide | Texte d'aide (s'il existe), chevron. |
| Survol | Bord `--fg-3`. |
| Focus | Anneau `--accent` de 2 px. |
| Liste ouverte | Liste flottante ; un élément mis en avant en `--hover`. |
| Élément choisi | Coche en fin de ligne (D-144). |
| Étiquette en focus | Fond plus foncé et anneau ; Retour arrière la retire (D-147). |
| Attente (asynchrone) | Indicateur dans le champ ; ligne « Recherche… » dans la liste (D-145, D-081). |
| Erreur de chargement | Ligne « Résultats indisponibles » et « Réessayer » (D-145, D-082). |
| Aucun résultat | Ligne « Aucun résultat » en `--fg-3` ; avec `allowsCustomValue`, seulement « Ajouter « texte » ». |
| Erreur de validation | Bord `--danger`, message sous le champ (D-022, D-130). |
| Lecture seule | Cadre de `Field` en lecture seule : fond `--surface-side`, bord `--line`, cadenas à la place du chevron ; étiquettes sans × ; la liste ne s'ouvre pas (D-131). |
| Désactivé | Opacité 40 %. |

## Comportement
| Règle | Niveau de réglage | Test (story) |
|---|---|---|
| La liste s'ouvre à la frappe, au chevron ou avec flèche bas ; pas au simple focus (D-147) | verrouillé | `Ouverture` |
| Source locale : filtre à chaque lettre, « contient », sans casse ni accents ; texte trouvé en gras (D-145, D-087) | verrouillé | `Filtre` |
| Choix simple : un clic ou Entrée choisit, remplace le texte et ferme la liste (D-144) | verrouillé | `ChoixSimple` |
| Choix multiple : un clic ou Entrée ajoute ou retire l'élément ; la liste reste ouverte ; le texte se vide (D-144) | verrouillé | `ChoixMultiple` |
| × d'une étiquette la retire ; Retour arrière dans un texte vide met en avant la dernière étiquette, un second appui la retire (D-147) | verrouillé | `ChoixMultiple` |
| Échap ferme la liste, puis rétablit le texte de la valeur choisie (D-147) | verrouillé | `Clavier` |
| Choix simple : quitter le champ avec un texte non reconnu rétablit le texte de la valeur choisie ; la valeur ne change jamais sans un choix (D-147) | verrouillé | `Sortie` |
| Valeur libre : « Ajouter « texte » » en tête si aucun élément n'a ce libellé ; le premier élément trouvé reste mis en avant (D-142) | verrouillé | `ValeurLibre` |
| Source asynchrone : 2 caractères, 300 ms ; seule la dernière réponse s'affiche ; attente et erreur visibles ; « Réessayer » relance (D-145) | verrouillé | `Asynchrone` |
| La liste se place sous le champ, au-dessus si la place manque ; jamais coupée par un bord | verrouillé | `Ouverture` |
| Choix simple, texte piloté par l'app (`inputValue`, `onInputChange`) : pré-rempli, gardé à la sortie et à Échap sans choix ; un choix donne la valeur et le libellé ; `autoFocus` donne le focus à l'ouverture ; sans ces options, rien ne change (D-482) | réglable par l'app | `TexteSaisi` |
| Obligatoire avec `inputValue` : un texte sans choix remplit le champ ; sans texte ni choix, « Choisissez une valeur pour « <libellé> ». » (D-487, précise D-482) | verrouillé | `TexteLibreObligatoire` |
| Liste fournie par l'app : `isLoading` (« Recherche… » annoncé), `loadError` et `onRetry` (« Réessayer »), `maxVisibleItems` (« n résultats supplémentaires, affinez la recherche »), `emptyMessage`, `createAction` (dernière ligne « Créer … », ne choisit rien) ; sans ces options, rien ne change (D-487) | réglable par l'app | `ListeDeLApp` |
| Dans un `<dialog>` modal : la liste va dans un calque de ce dialog, au-dessus de lui (D-486) | verrouillé | `DansUnDialogNatif` |

## Contenu
- Libellé et description d'un élément : une ligne, coupés avec « … » ; la description se coupe d'abord (D-146).
- Étiquette trop longue : coupée à 200 px, avec une info-bulle (D-143).
- Très grand nombre d'éléments locaux : la liste défile ; au-delà de quelques centaines, préférer `loadItems`.
- Libellés internes (« Ajouter », « Recherche… », « Aucun résultat »…) : dictionnaire `messages` (D-089).

## Densité
Hauteur `--row-h` (34 px en web, 28 px en desktop) pour le champ et les éléments ; étiquettes de `--row-h` moins 10 px ; texte `--fs-md`, étiquettes, aide et description `--fs-sm`.

## Clavier
Tab entre et sort du champ (le chevron n'est pas dans l'ordre de tabulation). Flèche bas ouvre la liste ; flèches haut et bas parcourent les éléments ; Entrée choisit ; Échap ferme puis rétablit. Flèches gauche et droite depuis le début du texte : passent d'une étiquette à l'autre (choix multiple).

## Accessibilité
- Rôle `combobox` sur le texte, `listbox` sur la liste, `option` et `aria-selected` sur les éléments, comme `SearchInput` ; `aria-multiselectable` en choix multiple ; `aria-activedescendant` suit l'élément mis en avant.
- Le libellé nomme le champ ; l'aide et l'erreur le décrivent (`aria-describedby`) ; `aria-invalid` et `aria-required` comme `Field`.
- Le chevron est nommé « Afficher les choix » ; chaque × « Retirer <libellé> » ; les étiquettes forment un groupe nommé « <libellé> choisis ».
- L'attente est annoncée (« Recherche en cours ») ; l'erreur de chargement porte `role="alert"`.
- Cibles : chevron et × de 24 px au moins.

## Taille d'écran
Le champ prend la largeur demandée (`width`), jamais plus que sa colonne. Sur mobile, le champ prend toute la colonne ; la liste est au moins aussi large.

## Erreurs
Erreur de validation : sous le champ, au moment de D-022 (D-130, D-132). Erreur de chargement (asynchrone) : ligne dans la liste avec « Réessayer » ; le choix reste possible après une nouvelle frappe (D-145). Liste chargée par l'app : son message (`loadError`) et « Réessayer » (`onRetry`) (D-487).

## Niveau de réglage
Toutes les règles sont verrouillées, sauf le texte du champ, que l'app peut piloter en choix simple (D-482), et l'état d'une liste qu'elle charge (D-487). Options par usage : `selectionMode`, source, `allowsCustomValue`, `width`, `inputValue`, `isLoading`, `loadError`, `createAction`, `emptyMessage`, `maxVisibleItems`.

## Placement
Celui de `Field` : sections de `FormPage`, formulaire dans une modale, ligne de réglage de `SettingsPage` (libellé masqué). Jamais dans la `toolbar`, la `topbar`, la `sidebar`, ni dans une ligne du panneau de détail (D-141, spec Field).

## Composition
Reprend l'anatomie commune des champs (`Field`, D-130 à D-133), des étiquettes au style de `SearchInput` et une liste au style du `DropdownMenu`. Ne contient pas d'autre champ. Ne se combine pas avec `SearchInput` dans un même usage.

## Décisions
D-006, D-022, D-040, D-047, D-050, D-073, D-074, D-081, D-082, D-087, D-089, D-130, D-131, D-132, D-133, D-134, D-140, D-141, D-142, D-143, D-144, D-145, D-146, D-147 ; D-482, D-486, D-487

## Questions ouvertes
Aucune.
