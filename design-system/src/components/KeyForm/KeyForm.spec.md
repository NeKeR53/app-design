# KeyForm
Statut : validé (2026-12-23) — Version : depuis 9.1.0
Validation : docs/validation/components/ChoiceTiles-v1.html, choix de l'utilisateur (Alexandre), maquette des Réglages essayée et validée le 2026-12-23 (D-832).

## Rôle
Donner la clé d'un service là où elle manque : un champ, un bouton qui l'essaie et la garde. On ne quitte pas sa page.

Ne pas l'utiliser pour :
- un identifiant et un mot de passe, ou plusieurs champs : prendre `Modal` avec des champs, ou `FormPage` ;
- montrer une clé déjà gardée : une clé gardée ne se relit pas.

## Anatomie
Sur une rangée :
1. Service (facultatif) : `Select`, quand la clé peut aller à plusieurs services.
2. Champ masqué, avec l'œil qui montre la saisie (obligatoire).
3. Bouton principal : essayer et garder (obligatoire).
4. Bouton secondaire : renoncer (facultatif).

Dessous, en cas d'échec : une icône et le message, en `--danger`.

## Options
| Option | Type | Défaut | Description |
|---|---|---|---|
| `label` | `string` | — (obligatoire) | Nom du champ et du formulaire, lu seulement. |
| `placeholder` | `string` | aucun | Texte dans le champ vide : « Sa clé ». |
| `service` | `{ label, value, options: { id, label }[], onChange }` | aucun | À qui est la clé. |
| `submitLabel` | `string` | — (obligatoire) | « Essayer et garder ». |
| `onSubmit` | `(key: string) => unknown` | — (obligatoire) | Essaie et garde la clé, sans les espaces autour. Une promesse montre l'attente ; un rejet montre son message. |
| `cancelLabel` | `string` | aucun | « Rester ici », « Plus tard ». Il faut aussi `onCancel`. |
| `onCancel` | `() => void` | aucune | Renonce. Aussi appelée par Échap. |
| `autoFocus` | `boolean` | `true` | `false` pour une clé qui manque déjà quand la page s'ouvre, ou plusieurs à la suite (D-846). |
| `errorText` | `string` | « L'action a échoué. Réessayez. » | Texte d'un échec sans message. |

Exclus : `className`, `style` ; une clé donnée par l'app au départ ; un texte qui explique où trouver la clé.

## États
| État | Rendu |
|---|---|
| Ouvert | Champ vide, avec le focus. |
| En attente | Bouton en chargement (D-116) ; service et champ désactivés. « Renoncer » reste actif. |
| Refusé | Message sous la rangée ; la clé reste dans le champ. |
| Réussi | Le champ se vide ; l'app retire le formulaire. |

## Comportement
- Le champ prend le focus à l'ouverture : on vient de le demander.
- Entrée essaie. Un champ vide ne s'envoie pas et reprend le focus.
- Échap renonce, sans fermer la page autour. Sans `onCancel`, Échap va à la page.
- La clé reste dans la mémoire du champ seulement. Elle n'est ni gardée ni écrite par le composant.

## Contenu
Le message d'un échec dit ce qui ne va pas : « Clé refusée par le service ». Il vient de l'app.

## Densité
Hauteur des contrôles : `--row-h`.

## Clavier
Tab : service, champ, œil, bouton principal, bouton secondaire.

## Accessibilité
`form` nommé par `label` ; champ nommé par `label` ; message en `role="alert"`.

## Taille d'écran
Les boutons passent sous le champ si la place manque.

## Erreurs
Rejet de `onSubmit` : message sous la rangée. Jamais un échec muet : sans message, `errorText`, sinon le texte par défaut.

## Niveau de réglage
Textes et services : par page. Ordre et comportement : verrouillés.

## Placement
Sous la ligne qui a besoin de la clé : `below` d'une ligne `place` de `SettingsPage`, ou sous un compte à réparer. Un seul ouvert à la fois.

## Composition
`Select`, `TextInput`, `Button`.

## Décisions
D-116, D-832

## Questions ouvertes
Aucune.
