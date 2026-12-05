# ErrorBoundary
Statut : validé (2026-12-05) — Version : depuis 1.50.0
Validation : docs/validation/components/Statuts-barre-actions-v1.html (choix de l'utilisateur, 2026-12-05)

## Rôle
Garder la page debout quand un de ses blocs plante au rendu : le bloc est remplacé par une alerte « Réessayer », le reste de la page continue.
Ne pas l'utiliser pour :
- une erreur de chargement de données : état `error` de `Page`, `PageSection`, `Table` ou `List` (D-215, D-216) ;
- une action qui échoue : `onError` d'`ActionBar` et notification (D-116).

## Anatomie
1. `Alert` de ton `danger` (obligatoire) : titre « Cette vue ne peut pas être affichée. », phrase « Réessayez pour afficher de nouveau son contenu. ».
2. Bouton « Réessayer » de l'alerte (obligatoire).
3. « Détails techniques » repliés (si l'erreur a été vue) : type de l'erreur et chaîne des composants, jamais le message ni les propriétés.

## Variantes
Aucune.

## Options
| Option | Type | Défaut | Description |
|---|---|---|---|
| `children` | `ReactNode` | — (obligatoire) | Le bloc protégé. |
| `resetKey` | `string` | aucune | Une nouvelle valeur réaffiche le bloc (autre élément choisi, autre page). |
| `onError` | `(error, details) => void` | aucun | Rapport de l'app ; `details` est sans donnée métier. |

## Exclus
- Pas de message de l'erreur à l'écran : il peut contenir des données.
- Pas de rapport envoyé par le socle : l'app décide (`onError`).
- Pas de `className` ni de `style`.

## États
Normal (le bloc) ; en erreur (l'alerte).

## Comportement
| Règle | Niveau de réglage | Test (story) |
|---|---|---|
| Un bloc qui plante devient une alerte ; le reste reste ; « Réessayer » le redessine ; détails sans message (D-501) | verrouillé | `BlocEnErreur` |
| Une nouvelle `resetKey` réaffiche le bloc (D-501) | réglable par l'app (`resetKey`) | `RemiseAZero` |

## Contenu
Libellés internes : dictionnaire `messages` (`viewUnavailable`, `viewUnavailableHint`, `technicalDetails`, `retry`).

## Densité
Celle d'`Alert`.

## Clavier
« Réessayer » et « Détails techniques » sont dans l'ordre de tabulation.

## Accessibilité
Celle d'`Alert` (sans annonce : l'alerte remplace un contenu qui n'a pas pu s'afficher).

## Taille d'écran
Identique.

## Erreurs
C'est son rôle.

## Placement
Autour d'un bloc de page (`PageSection`, panneau, graphique), pas autour de toute l'app : la navigation doit rester utilisable.

## Composition
`Alert`.

## Décisions
D-501

## Questions ouvertes
Aucune.
