# LinkChain
Statut : validé (2026-12-23) — Version : depuis 9.2.0
Validation : docs/validation/components/Voix-clavier-v1.html, choix de l'utilisateur (Alexandre), maquette des Réglages essayée et validée le 2026-12-23 (D-839).

## Rôle
Ce qui passe d'un point à un autre : un micro vers une réunion, un ordinateur vers un disque. On voit où ça s'arrête.

Ne pas l'utiliser pour :
- un schéma libre, à plusieurs branches : prendre `NodeDiagram` ;
- les étapes d'un travail : prendre `ProgressIndicator` ;
- une liste d'éléments sans lien : prendre `List`.

## Anatomie
1. Points : une icône dans un carré de 64 px, son nom dessous.
2. Liens : des tirets entre deux points. En accent s'ils marchent, en `--line-strong` sinon.
3. Une étape peut avoir plusieurs entrées, l'une sous l'autre, chacune avec son lien.

## Options
| Option | Type | Défaut | Description |
|---|---|---|---|
| `label` | `string` | — (obligatoire) | Ce que montre la chaîne, en une phrase, états compris. |
| `steps` | `(ChainPoint \| ChainPoint[])[]` | — (obligatoire) | 2 à 4 étapes, de la source à l'arrivée ; un tableau de 2 ou 3 points : plusieurs entrées. |
| `isActive` | `boolean` | `false` | Quelque chose passe en ce moment : les tirets avancent. |
| `ChainPoint.icon` | `ReactNode` | — (obligatoire) | Une icône, ou l'icône de l'app (D-854), 28 px : un `svg` en `currentColor` suit la couleur du point ; une `img` garde ses couleurs, lisibles en clair et en sombre. |
| `ChainPoint.state` | `"on" \| "off" \| "missing" \| "error"` | `on` | Il marche ; il est coupé ; il n'est pas là (tirets) ; il est en panne (rouge). |
| `ChainPoint.onPress` | `() => void` | aucune | Le point est un bouton : « Ajouter un disque ». |
| `ChainPoint.action` | `{ label, icon, onPress }` | aucune | Petit bouton, à droite du nom : « Changer de disque ». |

Exclus : `className`, `style` ; des flèches ; des points à déplacer ; un texte sur un lien.

## États
Point : `on`, `off` (50 %), `missing` (tirets, accent au survol s'il s'ajoute), `error` (bord et icône en `--danger`). Lien : allumé, éteint, en marche.

## Comportement
- Un lien est allumé si ses deux points marchent. Rien ne sort d'un point où rien n'entre.
- `isActive` seulement quand cela passe vraiment : pas un décor. Les tirets avancent par `transform` ; immobiles si l'utilisateur réduit les mouvements.

## Contenu
Nom : 1 à 3 mots, coupé avec « … » à 144 px.

## Densité
La même en web et en desktop.

## Clavier
Un arrêt de Tab par point qui est un bouton, et par `action`.

## Accessibilité
`group` nommé par `label` : la phrase remplace le dessin. Les icônes et les liens sont décoratifs.

## Taille d'écran
Les liens raccourcissent jusqu'à 16 px. Trois étapes tiennent à partir de 380 px. Deux étapes ne dépassent pas 500 px (D-844).

## Erreurs
Un point en panne se dit aussi par une phrase, avec ce qu'on peut faire (`Alert` dessous).

## Niveau de réglage
Points et états : par page. Dessin : verrouillé.

## Placement
Contenu (`content`) de la première section d'une rubrique, avant les interrupteurs qu'elle explique.

## Composition
`IconButton`, bouton de React Aria.

## Décisions
D-839, D-854

## Questions ouvertes
Aucune.
