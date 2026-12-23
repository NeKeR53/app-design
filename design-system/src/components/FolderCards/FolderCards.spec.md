# FolderCards
Statut : validé (2026-12-23) — Version : depuis 9.4.0
Validation : docs/validation/components/Objets-v1.html, choix de l'utilisateur (Alexandre), maquette des Réglages essayée et validée le 2026-12-23 (D-848).

## Rôle
Des dossiers qu'on ouvre, dessinés : celui qui est ouvert, et ce que chacun contient.

Ne pas l'utiliser pour :
- des fichiers à parcourir : prendre `TreeView` ou `ListPage` ;
- des éléments sans contenu à montrer : prendre `TileGrid`.

## Anatomie
1. Dossier de 132 px de haut, avec son onglet, de sa teinte (neutre en couleur `neutral`). Cinq tuiles de 24 px au plus dedans.
2. Nom semi-gras, modifiable sur place, puis où il est, en `--fg-2`.
3. Ouvert : coche et « Ouvert », en accent ; puis les boutons.

## Options
| Option | Type | Défaut | Description |
|---|---|---|---|
| `label` | `string` | — (obligatoire) | Nom de la liste ; il ne s'écrit pas. |
| `folders` | `FolderCard[]` | — (obligatoire) | Le dossier ouvert d'abord. |
| `FolderCard.label / detail` | `string` | —, aucun | « Maison », « Documents ». |
| `FolderCard.hue` | `Hue` | neutre | Teinte du dossier. |
| `FolderCard.contents` | `Thing[]` | aucun | Ce qu'il contient. |
| `FolderCard.isCurrent` | `boolean` | `false` | C'est celui qui est ouvert. |
| `FolderCard.onOpen` | `() => void` | — (obligatoire) | Clic sur le dossier. |
| `FolderCard.onRename` | `(name: string) => void \| Promise` | aucune | Le nom se change sur place. |
| `FolderCard.isRenaming / onRenamingChange` | `boolean`, `(isRenaming) => void` | aucun | Ouvrir la saisie du nom d'un dossier qu'on vient de créer. |
| `FolderCard.actions` | `ReactNode` | aucune | `Button` et `IconButton`, toujours visibles. |

Exclus : `className`, `style` ; un menu « … » ; des actions au survol ; déplacer un élément d'un dossier à l'autre.

## États
Repos, survol (fond plus soutenu), focus, ouvert (anneau d'accent autour de la forme entière, onglet compris), nom en saisie.

## Comportement
- Un nom vide est refusé (`InlineEdit`).

## Contenu
Nom coupé avec « … » au repos sans `onRename` ; au-delà de cinq éléments, les cinq premiers.

## Densité
La même en web et en desktop.

## Clavier
Dossier, nom, puis ses boutons.

## Accessibilité
Liste nommée par `label` ; dossier : bouton « Ouvrir Maison », ou « Maison, Ouvert » ; contenu : une image nommée « Contient Devis et Agenda ».

## Taille d'écran
240 px par dossier au moins ; sinon l'un sous l'autre.

## Erreurs
Un nom refusé garde la saisie ouverte.

## Niveau de réglage
Dossiers et boutons : par page. Dessin : verrouillé.

## Placement
Contenu (`content`) d'une rubrique.

## Composition
`InlineEdit`, `Button`, `IconButton`.

## Décisions
D-848, D-863

## Questions ouvertes
Aucune.
