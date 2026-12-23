# ChoiceTiles
Statut : validé (2026-12-23) — Version : depuis 9.1.0
Validation : docs/validation/components/ChoiceTiles-v1.html, choix de l'utilisateur (Alexandre), maquette des Réglages essayée et validée le 2026-12-23 (D-829).

## Rôle
Un choix parmi quelques tuiles dessinées : le dessin dit ce qui change, le nom dit le reste. `ChoiceDrawing` donne les dessins courants.

Ne pas l'utiliser pour :
- des mots courts qui se comprennent seuls : prendre `SegmentedControl` ;
- des choix qui demandent une phrase chacun, sans dessin possible : prendre `RadioButtonGroup` ;
- une longue liste de valeurs connues : prendre `Select` ;
- ouvrir une page ou une fiche : prendre `CardLink`.

## Anatomie
1. Libellé (facultatif à l'écran) : `label`, au-dessus.
2. Tuiles, en grille, toutes de la même largeur :
   - `card` : bord de 1 px, coins `--radius-lg`, le dessin, puis le nom et le fait court en bas ;
   - `picture` : le dessin est la tuile, avec son bord ; l'icône et le nom sont dessous.
3. Bouton d'un choix (facultatif, `action`) : à droite de son nom, toujours visible.
4. Dernière tuile (facultative, `create`) : en tirets, avec un « + ».

## Options
| Option | Type | Défaut | Description |
|---|---|---|---|
| `label` | `string` | — (obligatoire) | Ce qu'on choisit. Libellé, et nom accessible. |
| `hideLabel` | `boolean` | `false` | Le libellé ne s'écrit pas ; il reste le nom accessible. |
| `options` | `ChoiceTile[]` | — (obligatoire) | Les choix, 2 au moins. |
| `value` | `string \| null` | — (obligatoire) | Le choix fait. `null` : aucun. |
| `onChange` | `(value: string) => void` | — (obligatoire) | Appelée à chaque choix, flèches comprises. |
| `look` | `"card" \| "picture"` | `card` | Le dessin est dans la tuile, ou il est la tuile. |
| `columns` | `number` | le nombre de tuiles, 4 au plus | Tuiles par rangée au plus, de 2 à 8. Moins si la place manque. |
| `create` | `{ label, onPress }` | aucune | Dernière tuile, pour créer un choix. |
| `isDisabled` | `boolean` | `false` | Tous les choix désactivés. |

### `ChoiceTile`
| Champ | Type | Défaut | Description |
|---|---|---|---|
| `value` | `string` | — (obligatoire) | Identifiant stable. |
| `label` | `string` | — (obligatoire) | Nom du choix. |
| `description` | `string` | aucune | Un fait court : « Votre extrait, 12 s ». Pas une explication. |
| `visual` | `ReactNode` | — (obligatoire) | `ChoiceDrawing`, `ThemePreview`, ou une image. |
| `icon` | `ReactNode` | aucune | Icône avant le nom, 16 px. |
| `isDisabled` | `boolean` | `false` | Ce choix seul désactivé. |
| `action` | `{ label, icon, onPress }` | aucune | Bouton de cet élément. Son nom contient celui du choix : « Modifier Mon atelier ». |

### `ChoiceDrawing`
| `type` | Champs | Ce qu'il montre |
|---|---|---|
| `path` | `icon`, `stops: { icon, isAsked? }[]` | Jusqu'où un élément va seul. Trait plein : il passe. Trait en tirets avec « ? » : il demande avant. |
| `window` | `window: "open" \| "closed" \| "none"`, `mark?` | Un écran : la fenêtre ouverte, fermée (en tirets) ou absente. `mark` reste près de l'heure. |
| `taskbar` | `mark`, `markAt: "clock" \| "apps"` | La barre des tâches de Windows (D-872) : `mark` près de l'heure, ou avec les applications, à gauche de Démarrer. |
| `icons` | `icons: ReactNode[]` | Ce que le choix donne, en une rangée. |
| `icon` | `icon` | Une grande icône, ou l'icône de l'app (D-854) : un `svg` en `currentColor` suit la couleur de la tuile ; une `img` garde ses couleurs, lisibles en clair et en sombre. |

Exclus : `className`, `style` ; une coche sur le choix fait ; un choix multiple ; une animation du dessin.

## États
| État | Rendu |
|---|---|
| Repos | Bord `--line-strong`. |
| Survol | `card` : fond `--soft`. `picture` : bord `--fg-3`. |
| Choisi | `card` : bord de 2 px en accent et fond `--soft`. `picture` : anneau de 2 px en accent, à 2 px du dessin. Nom semi-gras. |
| Focus clavier | Anneau `--focus`. |
| Désactivé | 40 %, sauté par les flèches. |

## Comportement
- Le choix s'applique tout de suite (D-007).
- La grille garde des tuiles égales. Une tuile de moins de 150 px (92 px à partir de 5 par rangée) passe à la rangée suivante.
- Un clic sur `action` ne change pas le choix.

## Contenu
- Nom : 1 à 4 mots. À partir de 5 tuiles par rangée, il est coupé avec « … » ; sinon il passe à la ligne.
- Le dessin montre la différence entre les choix. Un dessin qui ne dit rien de plus que le nom est de trop : prendre `SegmentedControl`.

## Densité
La même en web et en desktop. Écart entre les tuiles : 14 px (`card`), 22 px (`picture`), 16 px à partir de 5 par rangée.

## Clavier
- Un arrêt de Tab pour tous les choix ; les flèches déplacent et choisissent.
- Ensuite, un arrêt pour chaque `action`, et un pour `create`.

## Accessibilité
- `radiogroup` nommé par `label` ; chaque tuile est un `radio` nommé par son libellé ; `description` lui est liée.
- Le dessin est caché aux lecteurs d'écran : le nom suffit.
- Le choix fait se voit par le bord et la graisse, pas par la couleur seule.

## Taille d'écran
Les tuiles passent à la ligne, deux par rangée puis une.

## Erreurs
Aucune : il n'y a pas de valeur invalide. Un enregistrement refusé est rendu par l'écran qui l'utilise (`SettingsPage`, D-204).

## Niveau de réglage
Choix, dessins et nombre par rangée : par page. Tailles, bords et mouvement : verrouillés.

## Placement
Ligne `choice` de `SettingsPage` (`display: "tiles"` ou `"pictures"`), ou étape d'un assistant de création.

## Composition
`RadioGroup` de React Aria, `IconButton`. Contient `ChoiceDrawing` ou `ThemePreview`.

## Décisions
D-007, D-204, D-829, D-854, D-872

## Questions ouvertes
Aucune.
