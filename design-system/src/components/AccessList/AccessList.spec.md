# AccessList
Statut : validé (2026-12-23) — Version : depuis 9.4.0
Validation : docs/validation/components/Objets-v1.html, choix de l'utilisateur (Alexandre), maquette des Réglages essayée et validée le 2026-12-23 (D-850).

## Rôle
Qui touche à quoi : un élément, un trait, ses accès. On retire un accès d'un clic. `AccessChips` montre les accès d'un seul élément.

Ne pas l'utiliser pour :
- accorder un accès : l'app le demande au moment où il sert ;
- des étiquettes : prendre `TagGroup`.

## Anatomie
1. Élément : tuile de 32 px (un agent, `isAgent` : son icône sans tuile, D-880), nom, trait jusqu'à ses accès.
2. Accès : puce à `--row-h`, icône de sa sorte, nom, jusqu'où il va (souligné s'il se change), croix.
3. Sur la page d'un élément (`AccessChips`) : les puces seules, puis un bouton.

## Options
| Option | Type | Défaut | Description |
|---|---|---|---|
| `label` | `string` | — (obligatoire) | Nom de la liste ; il ne s'écrit pas. `AccessChips` : à qui sont les accès. |
| `owners` | `AccessOwner[]` | — (obligatoire) | `id`, `label`, `icon`, `hue?`, `accesses`. |
| `Access.icon` | `ReactNode` | — (obligatoire) | Dossier, clé, module, micro. |
| `Access.mode` | `{ label, onPress? }` | aucun | « lit », « lit et écrit » ; un clic passe à l'autre. |
| `Access.status` | `{ tone: "success" } \| { tone: "danger", text }` | aucun | Une coche, ou ce qui ne va pas : « À refaire ». |
| `Access.onPress` | `() => void` | aucune | Ouvre ce qu'il nomme ; la puce entière est alors un bouton, sans `mode` ni croix. |
| `Access.onRemove` | `() => void` | aucune | Le retirer. |
| `AccessChips.children` | `ReactNode` | aucun | Un `Button` après les puces : « Changer ». |

Exclus : `className`, `style` ; une question avant de retirer.

## États
Repos, survol, focus ; lecture seule sans action.

## Comportement
- Retirer est immédiat ; l'app montre une notification avec « Annuler ».
- Un accès retiré au clavier donne le focus à la croix du suivant.

## Contenu
Nom coupé avec « … » dans une puce plus large que sa place.

## Densité
Hauteur `--row-h`.

## Clavier
Un arrêt de Tab par bouton.

## Accessibilité
Chaque croix dit tout : « Retirer Factures à Devis ». Un mode se lit « Factures, lit ».

## Taille d'écran
Sous 560 px, l'élément est au-dessus de ses accès, sans trait.

## Erreurs
Un retrait refusé : l'app remet l'accès et le dit.

## Niveau de réglage
Accès : par page. Dessin : verrouillé.

## Placement
Contenu (`content`) d'une rubrique ou de la page d'un élément.

## Composition
`IconButton`, `Button`.

## Décisions
D-850

## Questions ouvertes
Aucune.
