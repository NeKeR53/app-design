# ChatOptions
Statut : validé (2026-12-22) — Version : dossier à gauche, modèle à droite depuis 8.0.0
Validation : validé par l'utilisateur le 2026-12-22 (maquette) — dépôt Alfred, output/socle-nouveau/ (`6-conversation.png`) ; docs/validation/components/Chat-v1.html (Q2 A, sans le résumé Git dans Socle) ; docs/validation/components/ChatModelChoice-v1.html (D-450, par délégation de l'utilisateur, 2026-12-01)

## Rôle
Rangée de réglages sous `ChatComposer` : à gauche où l'agent travaille (dossier, branche), à droite comment (modèle, réflexion, permission) (D-746).
Ne pas l'utiliser pour :
- une barre d'outils au-dessus d'un contenu : prendre `ActionBar` ;
- des actions sur un message : prendre les actions de `ChatMessage`.

## Anatomie
1. **Emplacement gauche** (`start`, facultatif) : texte en `--fg-2`, coupé si la place manque.
2. **Espace** qui pousse les contrôles à droite.
3. **Contrôles** (`children`) : des `ChatOptionButton`, seuls ou en déclencheur d'un `DropdownMenu` ou d'un `Popover`, 2 px d'écart.

`ChatOptionButton` : texte `--fs-sm`, hauteur 28 px, marges de 8 px, rayon 6 px, sans bord ni fond ; icône facultative en `--fg-2` ; valeur secondaire en `--fg-3` (« Modèle avancé Moyen »).

## Variantes
Une seule.

## Options
`ChatOptions` :
| Option | Type | Défaut | Description |
|---|---|---|---|
| `start` | `ReactNode` | aucun | Où l'agent travaille : des `ChatOptionButton` (dossier, branche). Jamais de résumé Git. |
| `children` | `ReactNode` | aucun | Contrôles, alignés à droite. |
| `label` | `string` | aucun | Nom du groupe (« Réglages de la conversation »). |

`ChatOptionButton` :
| Option | Type | Défaut | Description |
|---|---|---|---|
| `label` | `string` | — (obligatoire) | Texte du bouton (« Autonomie complète »). |
| `value` | `string` | aucune | Valeur secondaire (« Moyen »). |
| `icon` | `ReactNode` | aucune | Icône de l'app, 16 px. |
| `onPress` | `() => void` | — | Action ; inutile dans un `DropdownMenu` ou un `Popover`. |
| `isDisabled` | `boolean` | `false` | Opacité 40 %, aucun survol. |
| `aria-label` | `string` | le texte | Nom plus précis ; il commence par le texte visible. |

## Exclus
- Pas de chevron ▾ (Q2 option B écartée).
- Pas de contenu imposé : la rangée n'apporte aucun contrôle.
- Pas de `className` ni de `style`.

## États
| État | Rendu |
|---|---|
| Repos | Fond transparent, texte `--fg`. |
| Survol | Fond `--hover`. |
| Pressé | Fond `--selected`. |
| Menu ou volet ouvert (`aria-expanded`) | Fond `--hover`, pas `--selected`. |
| Focus clavier | Anneau `--focus` 2 px. |
| Désactivé | Opacité 40 %. |

## Assemblage : choix du modèle (D-450)
L'app construit le choix du modèle d'un agent avec deux `ChatOptionButton` (trois pour un nouvel agent, D-557), chacun déclencheur d'un `DropdownMenu` à choix coché, ouvert au-dessus (`placement="top end"`). Pas de `Popover`, de `Select`, de `RadioButtonGroup` ni de `Slider` pour ce choix (D-380 remplacée).
0. **Pastille du harnais** (nouvel agent seulement, D-557, remplace sur ce point « le fournisseur se déduit du modèle » de D-450) : texte = le nom du harnais (le fournisseur), placée avant la pastille du modèle. Nom accessible « Codex : harnais de l'agent ». Menu : une section « Harnais » à choix coché, un élément par harnais. Changer de harnais prend son modèle par défaut ; l'effort revient à « Par défaut ». Avec elle, le menu du modèle ne montre que la section du harnais choisi. Conversation commencée : pas de pastille du harnais, le point 1 s'applique.
1. **Pastille du modèle** : texte = le nom du modèle ; pour le modèle par défaut d'un fournisseur, le nom du fournisseur. Nom accessible « Opus 5.5 : modèle de l'agent ».
   - Menu : une `DropdownMenu.Section` `selectionMode="single"` par fournisseur, titrée par lui : « Par défaut », puis un élément par modèle affiché. Le fournisseur se déduit du modèle.
   - Fournisseur fixé (conversation commencée) : sa section seule, puis une section « Autres fournisseurs », un élément inactif par fournisseur, raison en `disabledReason` (« Nouvelle conversation pour changer de fournisseur. »).
   - Liste des modèles en erreur : le modèle choisi reste coché ; un élément inactif dit l'erreur en `disabledReason`.
   - En pied, après un `DropdownMenu.Separator`, hors section de choix : « Choisir les modèles affichés… » (`onAction` de l'app).
2. **Pastille d'effort** (absente quand le modèle n'a qu'un niveau) : texte = la valeur (« Élevé ») ; au défaut, « Effort par défaut ». Nom accessible « Élevé : effort ». Menu : section « Effort », « Par défaut » puis les niveaux du modèle, du plus léger au plus poussé.
3. Changer de modèle garde l'effort s'il existe pour le nouveau modèle, sinon revient à « Par défaut ».
4. Pas de chevron (Exclus). Dans une page de réglages, le même choix passe par une ligne `selects` de `SettingsPage` (D-452), décrite par des données, pas par ces composants posés à la main.

Stories : `Simulations › Choix du modèle (D-450)`, dont `NouvelAgentHarnais` (D-557).

## Comportement
| Règle | Niveau de réglage | Test (story) |
|---|---|---|
| 5 px sous le cadre de `ChatComposer`, une seule ligne, contrôles alignés à droite, `start` à gauche (D-371) | verrouillé | `ChatComposer` › `Options` |
| Boutons sans bord ni fond ; `--hover` au survol et quand le menu est ouvert ; valeur en `--fg-3` (Q2 A) | verrouillé | `ChatComposer` › `Options` |
| `ChatOptionButton` ouvre un `DropdownMenu` (`aria-expanded`) | verrouillé | `ChatComposer` › `Options` |

## Contenu
- Texte d'un bouton : la valeur choisie, pas le nom du réglage (« Modèle avancé », pas « Modèle : avancé »).
- `start` : le nom du dossier, celui de la branche.

## Densité
28 px dans les deux densités.

## Clavier
Chaque bouton est un arrêt de Tab. Entrée ou Espace l'active ou ouvre son menu.

## Accessibilité
- `role="group"`, nommé par `label` s'il est donné.
- Nom d'un bouton : texte puis valeur (« Modèle avancé Moyen »).

## Taille d'écran
Une seule ligne : `start` se coupe d'abord, les contrôles gardent leur largeur (240 px au plus chacun, texte coupé au-delà).

## Erreurs
Sans objet.

## Placement
Juste sous `ChatComposer`, dans la même colonne, sans écart ajouté par l'app.

## Composition
`Button` de React Aria ; compatible avec `DropdownMenu`, `Popover` et `UsageRing`.

## Décisions
D-001, D-101, D-371, D-450, D-557, D-746.

## Questions ouvertes
Aucune.
