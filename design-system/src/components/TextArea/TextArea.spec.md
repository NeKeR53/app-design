# TextArea
Statut : validé (2026-11-23) — Version : depuis 0.2.0
Validation : docs/validation/components/FormFields-v1.html

## Rôle
Champ de saisie d'un texte libre sur plusieurs lignes : une note, une description, un commentaire.
Ne pas l'utiliser pour :
- une seule ligne : prendre `TextInput` ;
- un texte mis en forme (titres, listes, liens) : prendre `MarkdownEditor` ;
- un code à usage unique reçu par SMS ou e-mail : prendre `CodeField`. Un script ou un code source se saisit ici, avec `isCode` (D-481).

## Anatomie
Celle de `Field` (Field.spec.md), plus :
- dans le cadre, le texte, avec 10 px de marge à gauche et à droite et 6 px en haut et en bas ;
- **compteur** (si `maxLength`) : « 12 / 500 », en `--fs-xs`, `--fg-3`, calé à droite sur la ligne de l'aide ; au-delà de la limite, « 4 caractères en trop » en `--danger` (D-343).

## Variantes
Aucune.

## Options
Les options communes de `Field`, plus :
| Option | Type | Défaut | Description |
|---|---|---|---|
| `value` / `defaultValue` | `string` | `""` | Valeur contrôlée ou initiale. |
| `onChange` | `(value: string) => void` | aucune | À chaque frappe. |
| `placeholder` | `string` | aucun | Exemple de valeur. |
| `maxLength` | `number` | aucune | Longueur maximale, dépassable ; affiche le compteur ; au-delà, valeur refusée (D-343). |
| `minRows` | `number` | `3` | Hauteur de départ, en lignes (D-133). |
| `maxRows` | `number` | `10` | Hauteur maximale, en lignes ; au-delà, le texte défile (D-133). |
| `autoFocus` | `boolean` | `false` | Focus à l'ouverture (premier champ d'une modale) (D-478). |
| `id` | `string` | généré | Identifiant du champ saisi, pour y renvoyer depuis ailleurs (D-478). |
| `inputRef` | `Ref<HTMLTextAreaElement>` | aucune | Élément saisi : l'app lui donne le focus (D-478). |
| `onKeyDown` | `(event) => void` | aucune | Touche pressée dans le champ : Ctrl+Entrée qui envoie, Échap qui annule (D-478). Entrée seule garde le retour à la ligne. |
| `onFocus` | `() => void` | aucune | Le champ prend le focus (D-478). |
| `isCode` | `boolean` | `false` | Code ou script (PowerShell, YAML, requête) : chasse fixe (`--font-mono`), sans correction orthographique, autocorrection ni majuscule automatique (D-481). |
| `mentions` | `{ items: MentionItem[]; isLoading?: boolean }` | aucune | Mentions « @Nom » dans le texte : `@` propose ces éléments (D-488). Règles : celles de `TextInput` (« Mentions ») ; Maj+Entrée passe toujours à la ligne, Entrée aussi quand la liste est fermée. |

## Exclus
- Pas de poignée de redimensionnement (D-133).
- Pas de mise en forme, pas d'envoi à Entrée (zone de message de discussion : autre composant).
- Avec `isCode` : pas de coloration syntaxique, pas de numéros de ligne, pas d'indentation à Tab (Tab sort du champ) (D-481).
- Les exclusions de `Field`.

## États
Ceux de `Field`. Compteur : « n caractères en trop » en `--danger` au-delà de la limite ; à la limite, il reste en `--fg-3` (D-343).

## Comportement
| Règle | Niveau de réglage | Test (story) |
|---|---|---|
| Commence à `minRows` lignes, grandit avec le texte jusqu'à `maxRows`, puis défile (D-133) | réglable par page (`minRows`, `maxRows`) | `Hauteur` |
| Compteur mis à jour à chaque frappe | verrouillé | `Compteur` |
| Limite dépassable : pas de `maxlength` natif, un collage n'est pas coupé ; au-delà, compteur en `--danger`, lu par une zone `aria-live="polite"` 1 s après la dernière frappe ; erreur « Saisissez n caractères au plus. » en quittant le champ ou à l'envoi, envoi refusé (D-343) | verrouillé | `LimiteDepassable` |
| Vérification : celle de `Field` (D-132) | verrouillé | `Verification` |
| `inputRef`, `id`, `onKeyDown`, `onFocus` portent sur l'élément saisi ; la hauteur ajustée ne change pas ; sans eux, rien ne change (D-478) | réglable par l'app | `FocusEtClavier` |
| `isCode` : chasse fixe `--font-mono`, `spellcheck="false"`, `autocorrect="off"`, `autocapitalize="off"` ; le texte saisi reste tel quel ; anatomie, hauteur ajustée, passage à la ligne et Tab inchangés ; sans elle, rien ne change (D-481) | réglable | `Code` |
| `mentions` : comme `TextInput` ; pendant le chargement, Entrée attend ; liste fermée, Entrée et Maj+Entrée passent à la ligne, Ctrl+Entrée arrive à `onKeyDown` ; sans `mentions`, rien ne change (D-488) | réglable par l'app | `Mentions` |

## Contenu
Les lignes trop longues passent à la ligne. Les règles de libellé, d'aide et d'erreur sont celles de `Field`.

## Densité
Celle de `Field` ; la hauteur d'une ligne suit `--fs-md` et `--lh`.

## Clavier
Entrée ajoute une ligne. Tab sort du champ.

## Accessibilité
React Aria `TextField` avec `TextArea` : rôle `textbox` multiligne. Avec `mentions` : le rôle reste `textbox` (un `combobox` ne peut pas être multiligne), avec `aria-haspopup="listbox"`, `aria-autocomplete="list"`, `aria-expanded`, `aria-controls` et `aria-activedescendant`, comme `MentionInput` (D-488). Le compteur est relié au champ par `aria-describedby` ; une zone `aria-live="polite"` lit « n caractères restants » ou « n caractères en trop » après une pause d'1 s.

## Taille d'écran
Celle de `Field`.

## Erreurs
Celles de `Field`.

## Placement
Celui de `Field`.

## Composition
`Field` et un `textarea`.

## Décisions
D-022, D-130, D-131, D-132, D-133 ; D-478, D-481, D-486, D-488

## Questions ouvertes
Aucune.
