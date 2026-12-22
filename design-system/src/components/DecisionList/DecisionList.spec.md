# DecisionList
Statut : validé (2026-12-22) — Version : depuis 8.0.0
Validation : validé par l'utilisateur le 2026-12-22 (maquette) (D-813).

## Rôle
Montre ce qui attend une réponse, et la prend sur place : un devis à relancer, une demande à accepter.
Ne pas l'utiliser pour :
- une collection à parcourir : prendre `ListPage` ;
- une question d'un agent dans une conversation : prendre `ChoicePrompt` ;
- une proposition sur une ligne d'une liste : prendre `rowNotice` de `Table`.

## Anatomie
Cadre `--line`, rayon `--radius-lg`. Une ligne de 40 px au moins par élément :
1. icône de 16 px dans la couleur du ton ;
2. titre en semi-gras, objet en `--fg-2` ;
3. valeur en semi-gras ;
4. une ou deux actions à texte ; la réponse attendue est le bouton principal.

## Variantes
Aucune.

## Options
| Option | Type | Défaut | Description |
|---|---|---|---|
| `label` | `string` | — (obligatoire) | Nom de la liste : « Devis en attente ». |
| `items` | `DecisionListItem[]` | — (obligatoire) | Les éléments : `id`, `title`, `detail`, `tone`, `icon`, `value`, `actions`, `done`. |
| `items[].actions` | `TextAction[]` | — (obligatoire) | `label`, `primary`, `onPress`. Une promesse montre l'attente sur le bouton. |
| `items[].done` | `string` | aucun | Réponse donnée : « Accepté ». |
| `type`, `currency`, `decimals`, `durationUnit` | `ValueFormat` | `type: "number"` | Écriture des valeurs, comme `FormattedValue`. |

## Exclus
- Pas de « … », pas d'action à icône seule.
- Pas plus de deux actions par ligne.
- Pas de sélection.

## États
| État | Rendu |
|---|---|
| Action en cours | Le bouton montre son attente. |
| Réponse donnée (`done`) | Coche verte ; la réponse remplace l'objet et les boutons ; la ligne reste à sa place. |
| Aucun élément | Rien. L'app retire la section. |

## Comportement
| Règle | Niveau de réglage | Test (story) |
|---|---|---|
| La réponse se donne sur place et la ligne reste | verrouillé | `ParDefaut` |
| Une promesse montre l'attente | verrouillé | `Attendre` |
| Place étroite : les boutons passent à la ligne | verrouillé | `Etroite` |

## Contenu
Verbes courts (« Relancer », « Accepter »). Cinq lignes au plus ; le reste a sa liste.

## Densité
Identique.

## Clavier
Tab va d'un bouton à l'autre.

## Accessibilité
Liste nommée par `label`. Chaque bouton dit son verbe et son sujet (« Accepter Claire Fournier »). La réponse est annoncée.

## Taille d'écran
Les boutons passent sous le titre quand la place manque.

## Erreurs
Aucune. La section qui contient le composant montre l'attente et l'échec.

## Niveau de réglage
L'app donne les données et les textes. Le dessin est fixe.

## Placement
Dans une `PageSection`, en bas d'une vue d'ensemble.

## Composition
`Button`, `FormattedValue`, icônes d'état.

## Décisions
D-813

## Questions ouvertes
Aucune.
