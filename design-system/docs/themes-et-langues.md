# Thèmes, taille du texte et langues

Depuis socle-ui 2.12.0 (D-632 à D-636). Sans aucune de ces options, le rendu ne change pas.

## Ce que l'app branche

```tsx
import { SocleProvider, useSocle, SOCLE_THEMES, SOCLE_LOCALES, ThemeEditor, parseTheme, serializeTheme } from "socle-ui";

<SocleProvider locale="fr" textScale={1} theme={themeChoisi}>
  <App />
</SocleProvider>;
```

| Réglage | Option de l'app (défaut) | Choix de l'utilisateur (`useSocle()`) | Mémorisé sous |
|---|---|---|---|
| Langue | `locale` (`"fr"`) | `locale`, `setLocale(id \| null)` | `<storageKey>:locale` |
| Taille du texte | `textScale` (`1`, de 0,9 à 1,3, pas de 0,05) | `textScale`, `setTextScale(n \| null)` | `<storageKey>:text-scale` |
| Thème | `theme` (aucun) | l'app garde le thème choisi et le repasse à `theme` | à l'app (`serializeTheme`) |

`null` revient au défaut de l'app. `messages` passe toujours avant la langue, entrée par entrée.

Coût (D-637) : langue et taille du texte n'ajoutent aucun composant à l'app. Le provider ne pose pas d'`I18nProvider` de React Aria : les composants du socle qui formatent (`DatePicker`, `NumberField`, `Slider`, `ColorPicker`, `AttachmentChip`, `FormattedValue`…) suivent la langue d'eux-mêmes. Si l'app utilise React Aria directement (sans le socle) et veut qu'il suive la langue choisie, elle pose son propre `<I18nProvider locale={useSocle().localeTag ?? undefined}>` autour de ce morceau.

Dans une modale `xl`, `ThemeEditor` se pose avec `bodyPadding="standard"` (D-638) : le corps d'une `xl` est sans marge par défaut.

Une page « Apparence » type : un `Select` des `SOCLE_LOCALES`, un `Slider` de `TEXT_SCALE.min` à `TEXT_SCALE.max` (format pourcentage), un `Select` des `SOCLE_THEMES` plus les thèmes de l'utilisateur, et `ThemeEditor` pour en créer un. Les libellés `languageLabel`, `textScaleLabel` et `themeLabel` sont dans les messages. Pour nommer un thème dans la liste, utiliser `themeDisplayName(theme, messages)` : un thème prêt prend son nom dans la langue choisie, un thème de l'utilisateur garde son `label` (D-640).

## Ajouter un thème prêt

Un thème prêt est une donnée : aucun composant à toucher.

1. Créer `src/themes/<nom>.ts` sur le modèle de `src/themes/ardoise.ts` :
   - `name` en minuscules et tirets (posé en `data-socle-theme`), `label` : nom en français ;
   - `light` et `dark` : au moins `surface`, `surface-side`, `surface-raised`, `field`, `hover`, `selected`, `line`, `line-strong`, `fg`, `fg-2`, `fg-3`, `accent`, `accent-fg`, `accent-text`, `info` (hexadécimal à 6 chiffres) ;
   - facultatif : `fonts`, `signature`, `typography`. Pas de rayons : ils sont fixes (D-654).
2. L'inscrire dans la liste `SOCLE_THEMES` de `src/themes/index.ts`, à la place où il doit être proposé.
3. Donner son nom dans chaque langue : clé `<nom>` de `SocleThemePresetNames` (`src/i18n/messages.ts`) et de `themePresetNames` dans chaque fichier de `src/i18n/locales/` (D-640). Le typage refuse une langue sans le nom.
4. Lancer `npx vitest run --project storybook src/foundations/ThemesPrets.stories.tsx src/foundations/Langues.stories.tsx`. Les tests passent sur chaque thème inscrit :
   - `themeContrastIssues` ne rend aucun problème ;
   - chaque texte atteint 4,5:1 sur les fonds où il est posé (`fg`, `fg-2`, `fg-3`, `accent-text`, `accent-fg`) ;
   - le thème s'écrit (`serializeTheme`) et se relit (`parseTheme`) à l'identique.
5. Ajouter une ligne au CHANGELOG (version mineure).

Il apparaît aussi dans `ThemeEditor` (« Partir du thème » et nuanciers) et dans la story `Fondations/Thèmes prêts`.

## Ajouter une langue

Une langue est une donnée : aucun composant à toucher.

1. Copier `src/i18n/locales/en.ts` en `src/i18n/locales/<code>.ts` et traduire chaque valeur. Le français (`src/i18n/messages.ts`) est la référence : mêmes clés, mêmes arguments.
   - `locale` : l'étiquette BCP 47 complète (`"pt-PT"`) ; les dates, les nombres et l'attribut `lang` la suivent ;
   - les pluriels sont écrits dans les fonctions, selon les règles de la langue.
2. L'inscrire dans la liste `LOCALES` de `src/i18n/locales/index.ts` : code, nom de la langue dans la langue elle-même (« Português »), objet des libellés. Le type `SocleLocale` s'en déduit.
3. L'exporter dans `src/index.ts` (`export { portugueseMessages } from "./i18n/locales/pt";`).
4. Lancer `npm run typecheck` (une clé manquante est une erreur de type) puis `npx vitest run --project storybook src/foundations/Langues.stories.tsx`. Les tests passent sur chaque langue inscrite :
   - exactement les clés du français, du même type ;
   - chaque fonction prend le même nombre d'arguments ;
   - aucun « undefined » ni « NaN » de plus que le français pour des arguments d'exemple.
5. Mettre à jour le test `MemesClesPartout` (liste attendue des codes) et ajouter une ligne au CHANGELOG.

## Ajouter un libellé

Un nouveau libellé se déclare dans `SocleMessages` et `frenchMessages` (`src/i18n/messages.ts`), puis dans chaque fichier de `src/i18n/locales/`. `npm run typecheck` signale toute langue où il manque.

## Thèmes de l'utilisateur

- `parseTheme(json, messages?)` lit un thème importé (objet ou texte JSON). Il ignore les clés inconnues et refuse toute valeur qui n'est pas une couleur hexadécimale, `rgb()` ou `hsl()` à valeurs numériques, une longueur simple (`0`, px, rem, em), une pile de noms de polices simples, ou une ombre faite de ces valeurs. Chaque écart est décrit dans `issues`. `theme` est `null` sans objet ou sans nom.
- `serializeTheme(theme)` écrit un JSON lisible, format `socle-theme/1`, que `parseTheme` relit à l'identique.
- `accentIssues(hex, messages?)` dit pourquoi un accent libre est refusé (contrastes AA de `accentVariables`) ; liste vide : accepté.
- `isThemeSavable(theme)` : vrai si aucun contraste n'est sous AA. Un thème qui ne l'est pas peut s'afficher dans l'aperçu, mais l'app ne l'enregistre pas.
