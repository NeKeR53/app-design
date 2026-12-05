# CommandPalette
Statut : validé (2026-12-05) — Version : depuis 1.53.0
Validation : docs/validation/components/Composants-absents-v1.html, Q1 (choix de l'utilisateur, 2026-12-05)

## Rôle
Aller vite à une action ou à un objet en tapant quelques lettres, de n'importe où dans l'app (Mod+K).
Ne pas l'utiliser pour :
- chercher dans une liste ou un tableau : `SearchInput` de la page ;
- choisir une valeur de champ : `ComboBox`.

## Anatomie
1. Fond `--scrim` ; fenêtre de 640 px, à 15 % du haut, sans en-tête.
2. Champ de recherche en tête, loupe à gauche, indicateur d'attente à droite pendant une recherche (obligatoire).
3. Groupes titrés (si plusieurs) ; « Récents » en tête quand le champ est vide (si `historyKey`).
4. Élément : icône (facultative), libellé avec les termes en gras, précision en `--fg-3`, raccourci à droite.
5. « Aucun résultat pour « … » » quand rien ne correspond.

## Variantes
Aucune.

## Options
| Option | Type | Défaut | Description |
|---|---|---|---|
| `isOpen`, `onOpenChange` | | — (obligatoire) | Ouverture pilotée par l'app ; l'app pose Mod+K. |
| `groups` | `CommandGroup[]` | — (obligatoire) | `id`, `title`, `items` (filtrés par la palette) ou `search(query)` (recherche de l'app), `minQuery` (2). |
| `label` | `string` | « Palette de commandes » | Nom accessible. |
| `placeholder` | `string` | « Rechercher une commande ou un objet… » | Exemple dans le champ. |
| `historyKey` | `string` | aucune | Mémoire des 5 derniers choix, montrés en tête quand le champ est vide. |

## Exclus
- Pas de sous-niveaux (une commande qui ouvre une autre liste) : la commande ouvre son propre écran.
- Pas de raccourci écouté par la palette : l'app pose Mod+K et les raccourcis affichés.
- Pas de `className` ni de `style`.

## États
Vide (récents et toutes les commandes) ; filtrée ; recherche en cours (par groupe) ; recherche en échec (par groupe) ; aucun résultat.

## Comportement
| Règle | Niveau de réglage | Test (story) |
|---|---|---|
| Le focus va au champ ; filtre sur le libellé, la précision et les mots-clés, sans casse ni accents, mot par mot (D-522) | verrouillé | `ParDefaut` |
| Recherche de l'app 200 ms après la frappe, à partir de `minQuery` caractères ; seule la dernière réponse compte (D-522) | réglable par l'app (`search`, `minQuery`) | `ParDefaut` |
| ↑ ↓ parcourent, Entrée choisit et ferme ; Échap et clic hors ferment ; le focus revient au déclencheur | verrouillé | `ParDefaut` |
| Derniers choix en tête, champ vide (D-522) | réglable par l'app (`historyKey`) | `ParDefaut` |
| Rien ne correspond : « Aucun résultat pour « … » » | verrouillé | `AucunResultat` |

## Contenu
Libellés : verbe et objet (« Nouveau projet ») pour une action, nom pour un objet. Libellés internes : `commandPalette`, `commandPlaceholder`, `recentCommands`, `searching`, `searchFailed`, `noResultsFor`.

## Densité
Éléments de `--row-h` ; champ de 44 px.

## Clavier
Champ : la frappe filtre ; ↑ ↓ (focus virtuel dans la liste), Entrée choisit, Échap ferme.

## Accessibilité
Dialogue nommé ; champ `searchbox` relié à la liste (`aria-activedescendant`) ; groupes en `group` nommés par leur titre ; raccourcis lus avec l'élément.

## Taille d'écran
Pleine largeur moins 16 px sur mobile.

## Erreurs
Recherche de l'app en échec : « Recherche impossible » dans le titre du groupe ; les autres groupes restent.

## Placement
Une seule palette par app, posée à la racine (près d'`AppShell`).

## Décisions
D-522
