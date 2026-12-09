# ImageThumbnail
Statut : validé (2026-12-09) — Version : 2.2.0
Validation : docs/validation/components/ImageThumbnail-v1.html (par délégation de l'utilisateur, 2026-11-24) ; vue légère et `ImageViewerScope` : docs/validation/components/ImageThumbnail-v2.html (demande d'Alexandre, 2026-12-09, D-614)

## Rôle
Montrer une image qu'on consulte (envoyée, citée, produite, capturée) en vignette ; un clic l'affiche en grand, seule (D-383, D-614). `ImageGallery` range plusieurs vignettes en groupes. `ImageViewerScope` fait de toutes les images d'une zone (le fil d'une conversation) une seule suite à parcourir avec ← →.
Ne pas l'utiliser pour :
- une pièce jointe avant l'envoi, à retirer : prendre `AttachmentChip` (D-374) ;
- l'aperçu d'un document dans une page : prendre `DocumentViewer` (D-310) ;
- la photo d'une personne : prendre `Avatar`.

## Anatomie
`ImageThumbnail` :
1. **Tuile** (obligatoire) : bord `--line`, rayon `--radius-md`, fond `--surface-side`, jamais plus large que son conteneur. Prête, c'est un bouton « Agrandir <alt> », curseur loupe.
2. **Image** : selon la forme (voir Variantes).
3. **Légende** (facultative) : sous la tuile, 4 px d'écart, `--fs-sm`, `--fg-2`, une ligne coupée par « … », texte complet en info-bulle s'il est coupé.
4. **Chargement** : `Skeleton` plein dans la tuile, nommé « Chargement de <alt> » (après 200 ms, D-165).
5. **Erreur** : icône d'image barrée, « Image indisponible », bouton `sm` « Réessayer ».

**Vue agrandie** (D-614) : calque plein écran, fond `--scrim-media` (noir à 85 %, dans les deux thèmes). Au centre, l'image entière (`contain`), à sa taille naturelle, jamais plus grande que la fenêtre moins 32 px de chaque côté (16 px sur mobile), rayon `--radius-md`, ombre `--shadow-lg`. Rien d'autre : ni en-tête, ni titre visible, ni bouton, ni pied, ni zoom. Image en chargement ou en erreur : une boîte 480 px en 4:3, `--surface-raised`, avec le `Skeleton` ou « Image indisponible » et « Réessayer ».

`ImageViewerScope` (D-614) : aucun rendu propre ; il contient la zone dont les images se parcourent ensemble et porte la seule vue agrandie de cette zone.

`ImageGallery` :
1. **Groupe** : liste `ul` nommée, vignettes en ligne, 8 px d'écart, alignées en haut, passent à la ligne.
2. **Tuile « + N »** (si `visible` cache des images) : en tête du groupe, de la taille d'une tuile, « + N » en `--fs-md`, `--fg-2`.
3. **Plusieurs groupes** (`groups`) : groupe nommé par `label`, 12 px entre les groupes.

## Variantes
| `shape` | Taille | Image | Usage |
|---|---|---|---|
| `wide` (défaut d'`ImageThumbnail`) | 360 px, 4:3 | entière (`contain`) | Image produite ou citée dans un message. |
| `square` (défaut d'`ImageGallery`) | 160 px, carrée | recadrée (`cover`) | Image jointe à un message envoyé, photo. |
| `page` | 160 px, 16:10 | recadrée, haut de l'image | Capture d'une page ou d'un document long. |

## Options
`ImageThumbnail` :
| Option | Type | Défaut | Description |
|---|---|---|---|
| `alt` | `string` | — (obligatoire) | Texte de remplacement, titre de la vue agrandie. |
| `src` | `string` | aucune | Adresse (`blob:`, `data:`, `https:`). Absente : chargement (l'app lit encore le fichier). |
| `shape` | `"wide" \| "square" \| "page"` | `"wide"` | Forme. |
| `caption` | `string` | aucune | Légende sous la vignette. |
| `status` | `"loading" \| "error"` | aucun | État imposé par l'app pendant sa propre lecture. |
| `onRetry` | `() => void` | aucun | « Réessayer » relance la lecture de l'app. Une image dont l'adresse ne s'affiche pas se réessaie toujours, avec ou sans lui. |
| `onDownload` | `() => void` | aucun | Sans effet depuis 2.2.0 : la vue agrandie n'a plus de bouton (D-614). Gardée pour ne rien casser ; à retirer à la prochaine version majeure. |

`ImageGallery` :
| Option | Type | Défaut | Description |
|---|---|---|---|
| `label` | `string` | — (obligatoire) | Nom de la galerie (« Captures de l'agent »). |
| `images` | `ImageGalleryItem[]` | — | Un seul groupe. `images` ou `groups`, pas les deux. |
| `groups` | `{ id, label, images }[]` | — | Plusieurs groupes (une page capturée, un jour). |
| `shape` | `ImageShape` | `"square"` | Forme des vignettes. |
| `visible` | `number` | toutes | Vignettes visibles par groupe, les plus récentes ; les autres derrière « + N ». |
| `onDownload` | `(image) => void` | aucun | Sans effet depuis 2.2.0 (D-614), comme pour `ImageThumbnail`. |
| `onView` | `(image) => void` | aucun | La vue agrandie montre une image sans `src` : l'app la lit, puis passe `src`. |

`ImageViewerScope` :
| Option | Type | Défaut | Description |
|---|---|---|---|
| `children` | `ReactNode` | — | Zone dont les `ImageThumbnail` et `ImageGallery` forment une seule suite, dans l'ordre du document. |

`ImageGalleryItem` : `id` (obligatoire), puis `src`, `alt`, `caption`, `status`, `onRetry` comme `ImageThumbnail`. Les images vont de la plus ancienne à la plus récente.

## Exclus
- Pas de largeur, de rapport ni de recadrage libres : trois formes (D-383).
- Pas de × pour retirer : c'est `AttachmentChip`.
- Pas de parcours en boucle, pas de flèches sur l'image, pas de diaporama.
- Dans la vue agrandie : pas d'en-tête, de titre visible, de bouton, de « n / N » visible, de zoom ni de « Télécharger » (D-614). Pour lire un document en détail, prendre `DocumentViewer`.
- Pas de vidéo ni de PDF en vignette.
- Pas de `className` ni de `style`.

## États
| État | Rendu |
|---|---|
| Chargement | `Skeleton` plein, « Chargement de <alt> ». |
| Prête | Image ; bouton qui agrandit. |
| Survol | Bord `--line-strong`. |
| Focus | Anneau de focus commun (`--focus`). |
| Erreur | « Image indisponible » ; « Réessayer » (si l'image vient de `src`, ou si `onRetry`). |
| Vue agrandie, image sans `src` | `Skeleton`, puis l'image quand l'app passe `src` (`onView`). |
| Vue agrandie, image en erreur | Boîte « Image indisponible » ; « Réessayer » si l'image vient de `src`, ou si `onRetry`. |

## Comportement
| Règle | Niveau de réglage | Test (story) |
|---|---|---|
| Trois formes : 360 px 4:3 entière, 160 px carrée recadrée, 160 px 16:10 haut (D-383) | réglable (`shape`) | `Formes` |
| Un clic ou Entrée ouvre la vue agrandie ; Échap ou un clic hors de l'image la ferme, le focus revient à la vignette (D-614) | verrouillé | `Agrandir`, `ClicHors` |
| Vue agrandie : l'image seule, entière, centrée, dans la fenêtre ; ni en-tête, ni bouton, ni `DocumentViewer` (D-614) | verrouillé | `Agrandir` |
| Image qui ne s'affiche pas : « Image indisponible », « Réessayer » relance l'image (D-383) | verrouillé | `ErreurEtNouvelEssai` |
| `status: "error"` : « Réessayer » appelle `onRetry` ; sans lui, pas de bouton | réglable | `ErreurDeLApp`, `ErreurDansLaVue` |
| Sans `src`, ou `status: "loading"` : chargement | réglable | `Chargement` |
| Légende sur une ligne, coupée, texte complet en info-bulle | verrouillé | `Galerie` |
| `visible` : les plus anciennes derrière « + N » en tête ; il ouvre la plus récente des cachées (D-383) | verrouillé | `Galerie` |
| ← → changent d'image ; arrêt aux bornes, sans boucler (D-383, D-314) | verrouillé | `ParcoursAuxFleches` |
| « n / N » annoncé aux lecteurs d'écran seulement (`aria-live`), s'il y a plusieurs images (D-614) | verrouillé | `ParcoursAuxFleches` |
| Sans `ImageViewerScope` : ← → restent dans le groupe de l'image ouverte ; une vignette seule n'a qu'une image | verrouillé | `SansPerimetre` |
| Dans un `ImageViewerScope` : ← → parcourent toutes ses images dans l'ordre du document, d'une galerie ou d'une vignette à l'autre, images derrière « + N » comprises ; une seule vue (D-614) | verrouillé | `Conversation` |
| Après un changement d'image, le focus reste dans la vue : Échap ferme toujours | verrouillé | `ErreurDansLaVue` |
| Image cachée sans `src` : `onView` la demande à l'app | réglable | `ImageALire` |

## Contenu
- `alt` : le nom du fichier ou ce que montre l'image (« Accueil — exemple.com »).
- Légende : courte, sans répéter le nom du groupe.

## Densité
Mêmes tailles dans les deux densités.

## Clavier
Tab atteint « + N », puis chaque vignette prête, puis « Réessayer » d'une vignette en erreur. Entrée ou Espace ouvre. Dans la vue agrandie : ← et → changent d'image, Échap ferme. Le focus est sur la vue ; Tab n'atteint que « Réessayer » d'une image en erreur.

## Accessibilité
- Vignette prête : bouton « Agrandir <alt> » ; image `alt`.
- Chargement : `status` « Chargement de <alt> ». Erreur : « Image indisponible », bouton « Réessayer <alt> ».
- Galerie : `ul` nommée par le groupe ; plusieurs groupes : `group` nommé par `label`. « + N » : « Voir N autres images de <groupe> ».
- Vue agrandie : modale (`dialog`) nommée par `alt`, focus piégé, reste de l'app masqué ; position « n / N » en texte masqué, `aria-live="polite"`. Libellés dans `messages` (D-089).

## Taille d'écran
La tuile ne dépasse pas son conteneur. La vue agrandie couvre toute la fenêtre ; l'image garde 32 px de marge, 16 px sur mobile.

## Erreurs
Deux sources : l'image dont l'adresse ne s'affiche pas (le composant réessaie) ; la lecture de l'app (`status: "error"`, `onRetry`).

## Placement
`ImageViewerScope` entoure le fil d'une conversation (ou le corps d'une page), une seule fois. Sous un message (images envoyées, images produites), dans le travail d'un agent (captures), dans le corps d'une page de détail. Pas dans une ligne de `Table` ni de `List`.

## Composition
`ModalOverlay`, `Modal` et `Dialog` de React Aria, `Button`, `Skeleton`, `SkeletonGroup`, info-bulle interne (`OverflowTooltip`). Icône interne `ImageOff`. Jeton `--scrim-media`.

## Décisions
D-040, D-089, D-165, D-310, D-314, D-374, D-383, D-614.

## Questions ouvertes
Aucune.
