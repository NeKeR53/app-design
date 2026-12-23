# Toast
Statut : validé (2026-11-23, par délégation de l'utilisateur) — Version : depuis 0.2.0
Validation : docs/validation/components/Notifications-v1.html

## Rôle
Message éphémère qui confirme le résultat d'une action (« Document archivé ») ou signale un événement, avec une action facultative (« Annuler », D-007). Les toasts naissent d'une file de notifications unique (`createNotifications()`), passée à `SocleProvider` ; le même appel ajoute la notification au centre (`NotificationCenter`, D-156).
Ne pas l'utiliser pour :
- un état durable de la page (hors ligne, lecture seule) : il va dans la barre du haut (D-159) ;
- une erreur de champ : la mettre sous le champ ;
- une erreur de chargement d'une zone : message dans la zone (D-085) ;
- une décision à prendre : prendre `Modal`.

## Anatomie
1. Région (automatique) : en bas à droite, rendue une fois par `SocleProvider` (D-154).
2. Carte (obligatoire), dans l'ordre :
   1. icône du ton (obligatoire, 16 px, couleur du ton, D-151), ou le carré de qui parle (`mark`, D-820) ;
   2. titre (obligatoire), suivi de « 2 fois » pour une alerte ou une erreur répétée (D-821) ;
   3. texte (facultatif), sous le titre ;
   4. action (facultative, une au plus, D-155) ;
   5. croix « Fermer la notification » (toujours présente), entourée de l'anneau du temps restant si le toast part seul (D-820).

## Variantes
Quatre tons (D-152) : `success`, `info` (par défaut), `warning`, `danger`. Seule l'icône change de couleur ; la carte reste neutre (D-151).

## Options
Options de `notify()` (sur la file ou par `useNotify()`) :

| Option | Type | Défaut | Description |
|---|---|---|---|
| `title` | `string` | — (obligatoire) | Titre, court. |
| `description` | `string` | aucun | Texte sous le titre. Les retours à la ligne sont conservés. |
| `tone` | `"success" \| "info" \| "warning" \| "danger"` | `"info"` | Ton (D-152). |
| `action` | `{ label: string; onAction: () => void }` | aucune | Action unique du toast ; la choisir ferme le toast (D-155). Sa ligne du centre la garde (D-822). |
| `secondaryAction` | `{ label: string; onAction: () => void }` | aucune | Seconde action, montrée dans le centre seulement (D-822). |
| `duration` | `number \| null` (ms) | 5 000 ; 8 000 avec action ou pour `warning` ; 12 000 pour `danger` | Durée d'affichage, 5 000 au minimum ; `null` : jusqu'à fermeture, pour ce qui attend une réponse (D-820). |
| `mark` | `ReactNode` | aucun | Carré de qui parle (`Sidebar.Mark`), à la place de l'icône du ton (D-820). |
| `dedupeKey` | `string` | aucune | Même clé et même texte : la notification remplace la précédente (D-821). |
| `toast` | `boolean` | `true` | `false` : ligne du centre seule, sans toast (D-156). |
| `history` | `boolean` | `true` | `false` : toast seul, hors du centre (D-156). |
| `source` | `string` | aucune | Origine, affichée dans le centre. |
| `onOpen` | `() => void` | aucun | Ouvre l'élément lié depuis le centre (D-156). |

`notify()` renvoie l'identifiant ; `notifications.dismiss(id)` ferme le toast. `notifications.markRead(...ids)` marque des lignes de la cloche comme lues et ferme leur toast (D-875).

Options de `createNotifications()` : `maxVisible` est fixé à 3 (D-154) ; `initial` et `onChange` servent la persistance (voir `NotificationCenter`, D-158).

## Exclus
- Pas de deuxième action dans la carte (elle est au centre, D-822), ni de bouton à icône (D-155).
- Pas de contenu riche (liens, listes, images) : texte seul.
- Pas de position réglable : toujours en bas à droite (en bas, pleine largeur, sur mobile).
- Pas de fond coloré (D-151). Pas de barre ni de chiffre pour le temps : l'anneau seul (D-820).
- Pas de `className` ni de `style`. Pas de dépendance à sonner (D-150).

## États
- Entrée, visible, temps arrêté (survol, focus au clavier, fenêtre inactive : l'anneau prend l'accent), sortie.
- Sans durée : pas d'anneau, et l'action est un bouton plein.
- Focus visible sur l'action et sur la croix.

## Comportement
| Règle | Niveau de réglage | Test (story) |
|---|---|---|
| Durée : 5 s, 8 s avec action ou pour une alerte, 12 s pour une erreur ; `duration` par appel, 5 s au minimum (D-820) | réglable par appel | `Duree` |
| L'anneau montre le temps restant et reprend où il s'est arrêté ; sans durée, pas d'anneau (D-820) | verrouillé | `TempsRestant` |
| Le temps de toute la pile s'arrête au survol et au focus au clavier (D-153, D-820) | verrouillé | `Pause` |
| Fenêtre inactive : le temps ne court pas, même pour un toast qui arrive alors (D-820) | verrouillé | `FenetreInactive` |
| Alerte ou erreur identique, sans action : la même carte compte « 2 fois » et reprend son temps (D-821) | verrouillé | `Repetee` |
| Trois toasts visibles au plus ; au-delà, le plus ancien se ferme ; le plus récent est en bas (D-154) | verrouillé | `Pile` |
| Un toast sans durée ne cède sa place qu'à un autre toast sans durée (D-820) | verrouillé | `PileQuestion` |
| L'action exécute `onAction` puis ferme le toast (D-155) | verrouillé | `Action` |
| Échap ferme le toast qui a le focus ; le focus revient là où il était | verrouillé | `Clavier` |
| La croix ferme le toast ; la notification reste dans le centre (D-156) | verrouillé | `Fermeture` |
| Entrée en 240 ms, sortie en 180 ms, glissement des voisins en 240 ms ; la carte qui sort est une copie inerte. Avec moins d'animations, rien ne glisse et l'anneau avance par huitièmes (D-014, D-820) | verrouillé | `Sortie` |

## Contenu
- Titre et texte passent à la ligne, sans troncature ; le texte garde ses retours à la ligne.
- 360 px de large au plus ; la carte grandit en hauteur.
- Langues plus longues : l'action passe sous le texte si la place manque.

## Densité
Texte `--fs-md` (titre) et `--fs-sm` (texte) selon la densité. Marges 10 px × 12 px et écart de 8 px dans les deux densités.

## Clavier
- F6 déplace le focus vers la région des toasts, puis revient (React Aria).
- Tab parcourt l'action puis la croix de chaque toast.
- Échap, sur un toast qui a le focus, le ferme.
- À la fermeture d'un toast qui avait le focus, le focus passe au toast suivant, sinon revient là où il était avant (React Aria).

## Accessibilité
- Région : repère `region`, nommée « Notifications ».
- Chaque toast a le rôle `alertdialog` (non modal), nommé par son titre et décrit par son texte ; son contenu est annoncé dès l'apparition (`role="alert"`, React Aria). Le ton est lu avant le titre (« Succès », « Alerte »…, D-152).
- L'anneau est caché aux lecteurs d'écran : il n'annonce rien chaque seconde.
- La croix et l'action font 24 px au moins ; contrastes AA sur `--surface-raised`.

## Taille d'écran
Sur mobile (≤ 640 px) : pleine largeur moins 8 px de chaque côté, au-dessus de la barre d'onglets (D-154).

## Erreurs
Un toast `danger` reste 12 s (D-820) et propose de préférence « Réessayer » ; sa ligne et son bouton restent au centre (D-822).

## Niveau de réglage
Tout est verrouillé, sauf `duration` par appel.

## Placement
Région unique par fenêtre, rendue par `SocleProvider` quand il reçoit `notifications`. Jamais placée à la main dans une page.

## Composition
Contient les icônes internes de Socle (D-028), `Button` (action) et `IconButton` (croix). Partage la file avec `NotificationCenter`.

## Décisions
D-001, D-007, D-014, D-028, D-040, D-089, D-150, D-151, D-152, D-153, D-154, D-155, D-156, D-159, D-820, D-821, D-822

## Questions ouvertes
Aucune.
