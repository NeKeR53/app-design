# WorkSquares
Statut : validé (2026-12-22) — Version : depuis 8.0.0
Validation : validé par l'utilisateur le 2026-12-22 (maquette) — dépôt Alfred, output/socle-nouveau/ (`6-conversation.png`)

## Rôle
Neuf petits carrés qui bougent : un agent travaille. Le mouvement dit ce qu'il fait (D-740).
Ne pas l'utiliser pour :
- un chargement : prendre `Spinner` ou un squelette ;
- un avancement connu : prendre `ProgressBar` ;
- l'état d'un agent dans une liste : un agent au travail s'y montre une seule fois.

## Anatomie
1. Grille de 3 × 3 carrés de 4 px, coins de 1 px, dans une case de 15 px, en `--accent` ; au repos à 18 %.
2. Texte caché (si `label`), dans une région `status`.

## Variantes
| `move` | Mouvement | Travail |
|---|---|---|
| `turn` (défaut) | Le tour du carré | Réfléchir |
| `sweep` | Un balayage de gauche à droite | Chercher |
| `lines` | Ligne après ligne | Lire, ranger |
| `fill` | Les carrés se remplissent un par un | Écrire |
| `rise` | Du bas vers le haut | Lancer |
| `diagonal` | Une diagonale | Regarder une image |
| `columns` | Une colonne sur deux | Confier à un agent |

## Options
| Option | Type | Défaut | Description |
|---|---|---|---|
| `move` | `WorkMove` | `"turn"` | Mouvement. |
| `isPaused` | `boolean` | `false` | Travail suspendu : les carrés s'arrêtent où ils sont. |
| `label` | `string` | aucun | Ce qui se passe, lu par le lecteur d'écran. À donner seulement si aucun texte voisin ne le dit. |

## Exclus
- Pas de taille ni de couleur au choix.
- Un seul à l'écran par travail : jamais un par action.
- Pas de `className` ni de `style`.

## États
| État | Rendu |
|---|---|
| Au travail | Mouvement continu. |
| Suspendu | Immobile. |
| Mouvement réduit | Immobile, carrés à 55 %. |
| Couleurs forcées | Carrés en `CanvasText`. |

## Comportement
| Règle | Niveau de réglage | Test (story) |
|---|---|---|
| Un mouvement par sorte de travail ; dessin caché au lecteur d'écran | réglable par l'app (`move`) | `Mouvements` |
| Suspendu, rien ne bouge | réglable par l'app (`isPaused`) | `Suspendu` |
| Avec `label`, un `status` le dit | réglable par l'app (`label`) | `AvecNom` |

## Contenu
`label` : un groupe nominal (« Recherche en cours »).

## Densité
Identique dans les deux densités.

## Clavier
Rien à atteindre.

## Accessibilité
Décoratif sans `label`. Avec `label`, `role="status"`.

## Taille d'écran
Identique.

## Erreurs
Sans objet.

## Placement
En tête de la ligne de travail en cours (`ActivityGroup`, `WorkStatus`) et dans « Revenir en bas » de `ChatTranscript`.

## Composition
Aucun autre composant.

## Décisions
D-740

## Questions ouvertes
Aucune.
