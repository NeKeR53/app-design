# ThemeEditor
Statut : proposé (2026-12-14) — Version : depuis 2.12.0
Validation : à faire par Alexandre — stories `Patterns/ThemeEditor`, D-635

## Rôle
Composer un thème d'utilisateur à partir d'un thème prêt (`SOCLE_THEMES`, D-633), avec un aperçu en direct. Se place dans une page de réglages (« Apparence ») ou une modale ; dans un `Modal` `xl`, avec `bodyPadding="standard"` (D-638), pour garder la marge de `lg`. L'app garde le thème, l'enregistre (`serializeTheme`) et l'applique (`SocleProvider theme`).
Ne pas l'utiliser pour :
- changer seulement le mode clair / sombre ou la densité : un `SegmentedControl` relié à `useSocle()` suffit ;
- la marque d'une organisation : un thème d'organisation vit dans son propre package (D-337).

## Anatomie
Deux colonnes au-delà de 1024 px (réglages à gauche, 360 px au plus ; aperçu à droite, collé en haut), une seule en dessous.
1. **Partir du thème** (`Select`) : remplace tout le thème par un thème prêt.
2. **Nom du thème** (`TextInput`) : `label` ; `name` en est tiré (minuscules, sans accent, tirets). Un thème prêt inchangé montre son nom dans la langue des libellés (`themeDisplayName`, D-640), comme « Partir du thème » et les nuanciers ; son `label` enregistré ne change pas.
3. **Aperçu** (`SegmentedControl` Clair / Sombre) : mode montré, et mode dont les couleurs sont éditées.
4. **Couleurs** (`Fieldset`) : accent, fond principal, fond secondaire, fond et texte du menu (`ColorPicker` avec code hexadécimal ; nuancier tiré des thèmes prêts).
5. **Forme et texte** : police (Système, Segoe UI Variable, Inter, chasse fixe), graisse des titres (Moyenne, Demi-grasse, Grasse).
6. **Détails** : onglet actif, entrée active du menu, en-tête de tableau, bouton secondaire, anneau de focus.
7. **Aperçu du thème** : menu, titre, texte secondaire, onglets, tableau, lien, boutons et anneau de focus, dessinés avec les variables du thème.
8. **État** (`Alert`) : « enregistrable » en succès, ou la liste des contrastes insuffisants en alerte.

## Options
| Option | Type | Défaut | Description |
|---|---|---|---|
| `value` | `SocleTheme` | — (obligatoire) | Thème édité. |
| `onChange` | `(theme: SocleTheme) => void` | — (obligatoire) | Nouveau thème à chaque changement. |
| `previewMode` | `"light" \| "dark"` | aucun | Mode d'aperçu contrôlé. |
| `defaultPreviewMode` | `"light" \| "dark"` | `"light"` | Mode d'aperçu de départ, sans `previewMode`. |
| `onPreviewModeChange` | `(mode) => void` | aucun | Changement de mode d'aperçu. |
| `themes` | `SocleTheme[]` | `SOCLE_THEMES` | Thèmes de départ proposés. |

Fonctions liées : `isThemeSavable(theme)`, `themeEditorIssues(theme, messages?)`, `themePreviewVariables(theme, mode)`, `THEME_FONT_STACKS`.

## États
| État | Rendu |
|---|---|
| Enregistrable | `Alert` succès : « Les contrastes sont suffisants : le thème peut être enregistré. » |
| Contraste insuffisant | `Alert` alerte : nombre de problèmes et une ligne par problème (accent : `accentIssues` ; paires du thème : `themeContrastIssues`). |
| Accent refusé | L'accent reste dans l'aperçu en clair, pour que l'utilisateur voie le problème ; le thème n'est pas enregistrable. |

## Comportement
| Règle | Niveau de réglage | Test (story) |
|---|---|---|
| Les variables du thème ne sont posées que sur l'aperçu, jamais sur `<html>`. | Fixe | `PartirDUnTheme` |
| Un thème prêt choisi remplace tout le thème. | Fixe | `PartirDUnTheme` |
| L'aperçu montre le mode choisi, quel que soit le mode de l'app ; une valeur absente prend la valeur neutre du mode. | Fixe | `PartirDUnTheme` |
| Un accent accepté (`accentVariables`) est décliné en clair et en sombre (`accent`, `accent-fg`, `accent-text`, `info`). | Fixe | `AccentRefuse` |
| Un accent refusé est expliqué en clair (`accentIssues`) ; le thème n'est pas enregistrable. | Fixe | `AccentRefuse` |
| Le thème produit se relit à l'identique par `parseTheme`. | Fixe | `FormeEtDetails` |
| Les libellés suivent la langue (`messages`, D-089, D-636). | Fixe | `EnAnglais` |

## Accessibilité
- Groupe nommé « Éditeur de thème » ; chaque réglage est un contrôle du socle, avec son libellé.
- L'aperçu est une image nommée (« Aperçu du thème ») : aucun arrêt de Tab, aucun contrôle factice lu.
- L'état est une `Alert` annoncée poliment à chaque changement.

## Exclus
- Pas de réglage des coins : les rayons sont ceux du socle, les mêmes dans toutes les apps (D-040, D-654).
- Pas d'édition de chaque token : seulement les rôles qui font un thème lisible. Un thème complet s'importe en JSON (`parseTheme`).
- Pas d'import ni d'export dans le composant : l'app place ses boutons et lit ou écrit le fichier.
- Pas de police chargée par le socle : Inter doit être chargée par l'app pour s'afficher.
- Pas de `className` ni de `style`.

## Questions ouvertes
- Faut-il proposer les couleurs d'état (succès, alerte, danger) et des graphiques ? Pour l'instant, elles gardent les valeurs neutres.
