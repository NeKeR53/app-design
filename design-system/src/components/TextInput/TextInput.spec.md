# TextInput
Statut : validé (2026-11-23) — Version : depuis 0.1.0
Validation : docs/validation/components/FormFields-v1.html, docs/validation/components/Panneaux-formulaires-v1.html (1.52, choix de l'utilisateur, 2026-12-05)

## Rôle
Champ de saisie d'une ligne de texte libre : un nom, une adresse e-mail, une URL, un numéro de téléphone, un mot de passe.
Ne pas l'utiliser pour :
- un texte sur plusieurs lignes : prendre `TextArea` ;
- un choix dans une liste fermée : prendre `Select` (peu d'options) ou `ComboBox` (beaucoup d'options, ou recherche) ;
- filtrer une liste ou un tableau : prendre `SearchInput` ;
- une valeur oui/non : prendre `Checkbox` ou `Toggle`.

## Anatomie
Celle de `Field` (Field.spec.md) : libellé, cadre, aide ou erreur. Dans le cadre : le texte, avec 10 px de marge à gauche et à droite ; en lecture seule, le cadenas à droite (D-131).

## Variantes
Aucune.

## Options
Les options communes de `Field` (`label`, `hideLabel`, `description`, `isRequired`, `validate`, `error`, `isDisabled`, `isReadOnly`, `width`, `name`), plus :
| Option | Type | Défaut | Description |
|---|---|---|---|
| `value` / `defaultValue` | `string` | `""` | Valeur contrôlée ou initiale. |
| `onChange` | `(value: string) => void` | aucune | À chaque frappe. |
| `onBlur` | `() => void` | aucune | En quittant le champ. |
| `type` | `"text" \| "email" \| "url" \| "tel" \| "password"` | `"text"` | Clavier adapté sur mobile ; `email` et `url` vérifient aussi le format (message du navigateur remplacé par le dictionnaire). |
| `placeholder` | `string` | aucun | Exemple de valeur, jamais une consigne. |
| `autoComplete` | `string` | aucun | Aide au remplissage du navigateur. |
| `maxLength` | `number` | aucune | Longueur maximale, dépassable : au-delà, « n caractères en trop » sous le champ et valeur refusée (D-343). |
| `autoFocus` | `boolean` | `false` | Focus à l'ouverture (premier champ d'une modale). |
| `id` | `string` | généré | Identifiant du champ saisi, pour y renvoyer depuis ailleurs (D-478). |
| `inputRef` | `Ref<HTMLInputElement>` | aucune | Élément saisi : l'app lui donne le focus (premier champ en erreur d'un formulaire qu'elle vérifie, retour après une action) (D-478). |
| `onKeyDown` | `(event) => void` | aucune | Touche pressée dans le champ : raccourci du formulaire, comme Échap qui annule ou Ctrl+Entrée qui envoie (D-478). |
| `onFocus` | `() => void` | aucune | Le champ prend le focus : sélectionner le texte, ouvrir une aide (D-478). |
| `mentions` | `{ items: MentionItem[]; isLoading?: boolean }` | aucune | Mentions « @Nom » dans le texte : `@` propose ces éléments (D-488). Voir ci-dessous. |
| `onReveal` | `() => Promise<string \| undefined> \| string \| undefined` | aucune | `password` : valeur enregistrée hors du champ (un secret). L'œil d'un champ vide la demande, la met dans le champ et l'affiche ; `undefined` laisse le champ vide et masqué (D-547). |

**Mentions (D-488).** Avec `mentions`, la valeur reste un texte : une mention s'y écrit « @Nom ». Les éléments viennent de l'app, déjà chargés (`items` : `{ id, label, description?, icon? }`) ; `isLoading` : l'app les charge encore.
- `@` en début de mot (début du texte, après une espace ou `(`, `[`, `{`) ouvre la liste sous le champ ; le texte tapé après lui, jusqu'au curseur, filtre sur le libellé et la description, sans casse ni accents ; 8 suggestions au plus. Une adresse e-mail (`ana@exemple.org`) n'ouvre rien.
- Flèches haut et bas : suggestion précédente ou suivante, en boucle. Entrée ou Tab : insère « @Nom » à la place de « @texte », suivi d'une espace sauf devant une espace ou une ponctuation ; le curseur suit. Un clic fait de même ; le focus reste dans le champ.
- Échap ferme la liste sans rien insérer ; la touche est annulée et ne remonte pas (ni modale ni `<dialog>` ne se ferment). La liste revient au prochain mouvement du curseur ou à la prochaine frappe.
- Liste vide : « Aucun résultat » ; pendant le chargement, « Recherche… » avec roue, `aria-busy`, et Entrée attend.
- Liste fermée, ou touche que la liste laisse : `onKeyDown` la reçoit ; sans `onKeyDown`, elle remonte comme sans mentions.
- Avec `mentions`, le champ insère du texte : sa valeur est toujours pilotée (`value`, sinon son état propre à partir de `defaultValue`).
- Pas de pastille, pas de référence à part du texte, pas de recherche distante : pour une saisie à pastilles et à recherche, `MentionInput`.

## Exclus
- Pas de nombre avec flèches (`NumberField`, à spécifier), pas de date (`DateField`, à spécifier).
- Pas de préfixe ni de suffixe, pas d'icône ; seul `password` a son bouton « Afficher la valeur » (D-519).
- Pas de compteur sous la limite (seul `TextArea` en a un) ; au-delà de `maxLength`, le compteur « n caractères en trop » apparaît (D-343).
- Les exclusions de `Field`.

## États
Ceux de `Field` : par défaut, survol, focus, erreur, lecture seule, désactivé, vide.

## Comportement
| Règle | Niveau de réglage | Test (story) |
|---|---|---|
| Vérification en quittant un champ modifié ou à l'envoi ; jamais pendant la frappe (D-132) | verrouillé | `Verification` |
| À l'envoi, focus sur le premier champ en erreur (D-132) | verrouillé | `Envoi` |
| Erreur de l'app affichée tout de suite (D-132) | verrouillé | `ErreurApp` |
| Lecture seule : le texte se sélectionne, la valeur ne change pas (D-131) | verrouillé | `LectureSeule` |
| Limite dépassable : pas de `maxlength` natif ; au-delà, compteur en `--danger`, lu après 1 s de pause, envoi refusé avec « Saisissez n caractères au plus. » (D-343) | verrouillé | `LimiteDepassable` |
| Champ obligatoire vide : « Renseignez « <libellé> ». », libellé dans sa casse ; `requiredMessage` la remplace (D-344) | verrouillé (texte réglable) | `MessageObligatoire` |
| `inputRef`, `id`, `onKeyDown`, `onFocus` portent sur l'élément saisi ; sans eux, rien ne change (D-478) | réglable par l'app | `FocusEtClavier` |
| `mentions` : @ ouvre les suggestions sous le champ ; ↑↓, Entrée, Tab, clic insèrent « @Nom » ; Échap ferme la liste et la touche est annulée ; dans un `<dialog>` modal, la liste va dans le dialog (D-486) ; sans `mentions`, rien ne change (D-488) | réglable par l'app | `Mentions` |
| `type="password"` : valeur masquée, bouton « Afficher la valeur » au bout (`aria-pressed`) ; ni correcteur ni autocomplétion sauf `autoComplete` donné (D-519) | réglable par l'app (`type`) | `MotDePasse` |
| `onReveal` : l'œil d'un champ vide lit la valeur enregistrée, la met dans le champ et l'affiche ; bouton désactivé pendant la lecture (D-547) | réglable par l'app | `ValeurEnregistree` |

## Contenu
Texte plus long que le cadre : il défile dans le cadre, sans ellipse. Les règles de libellé, d'aide et d'erreur sont celles de `Field`.

## Densité
Celle de `Field`.

## Clavier
Tab entre et sort ; Entrée envoie le formulaire (comportement du navigateur) ; Échap ne vide pas le champ.

## Accessibilité
React Aria `TextField` : rôle `textbox`, libellé, aide, erreur, `aria-required`, `aria-invalid`, `aria-readonly`.
Avec `mentions` : rôle `combobox`, `aria-autocomplete="list"`, `aria-expanded`, `aria-controls` vers le `listbox` « Suggestions : <libellé> », `aria-activedescendant` vers l'option active ; le focus ne quitte jamais le champ ; l'état de la liste (« Recherche… », « Aucun résultat ») est un `status` (D-488).

## Taille d'écran
Celle de `Field`.

## Erreurs
Celles de `Field`.

## Placement
Celui de `Field`.

## Composition
`Field` et un `input`.

## Décisions
D-022, D-130, D-131, D-132, D-133 ; D-343, D-344 ; D-478, D-486, D-488, D-519

## Questions ouvertes
Aucune.
