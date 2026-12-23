# CopyCommand
Statut : validé (2026-12-23) — Version : depuis 9.4.0
Validation : docs/validation/components/Objets-v1.html, choix de l'utilisateur (Alexandre), maquette des Réglages essayée et validée le 2026-12-23 (D-847).

## Rôle
Une commande à taper dans un terminal : un clic la copie.

Ne pas l'utiliser pour :
- un code qu'on lit : prendre `Code` ;
- un bloc de plusieurs lignes : prendre `Code block`, ou `Markdown`.

## Anatomie
1. Bouton à la hauteur d'un champ, fond `--soft`, bord `--line-strong`, commande en `--font-mono`.
2. Icône de copie au bout ; une coche pendant 1,6 s après la copie.

## Options
| Option | Type | Défaut | Description |
|---|---|---|---|
| `command` | `string` | — (obligatoire) | La commande entière, telle qu'on la colle. |

Exclus : `className`, `style` ; un libellé ; lancer la commande.

## États
Repos, survol, focus, copiée (coche).

## Comportement
- Un clic copie la commande entière, même coupée à l'écran.
- La largeur ne change pas après la copie.
- Copie impossible : notification « Copie impossible ».

## Contenu
Une seule ligne ; trop longue, coupée avec « … ».

## Densité
Hauteur `--row-h`.

## Clavier
Un arrêt de Tab ; Entrée ou Espace copie.

## Accessibilité
Bouton « Copier <commande> » ; « Copié » est annoncé.

## Taille d'écran
Jamais plus large que son conteneur.

## Erreurs
Une copie refusée se dit dans une notification.

## Niveau de réglage
Commande : par page. Dessin : verrouillé.

## Placement
Sous ce qui manque, avant le bouton « C'est fait ».

## Composition
Rien.

## Décisions
D-847

## Questions ouvertes
Aucune.
