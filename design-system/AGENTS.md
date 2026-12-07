# socle-ui : consignes pour les agents

Ce dépôt est le design system partagé par OneApp et Alfred. Les règles de design, les specs et les décisions sont dans `docs/` (`principles.md`, `layout-rules.md`, `decisions.md`) et `ai/`. Ce fichier ajoute les règles de performance. Elles valent pour chaque composant, pattern et gabarit, nouveau ou modifié.

## Vérifier

- `npm run check` : specs et stories, Biome, garde-fous de performance (`scripts/check-perf.js`), lint, types, tests des stories.
- `node scripts/check-perf.js` seul : quelques secondes.
- Le garde-fou de performance compte les écarts par fichier dans `scripts/perf-baseline.json`. Un compte peut baisser, jamais monter. Après une correction qui baisse un compte, lancer `PERF_BASELINE=write node scripts/check-perf.js`. Ne jamais réécrire le relevé pour faire passer une hausse : corriger le code.

## Performance

Les apps tournent dans WebView2 sous Windows, souvent sur des postes modestes. Chaque rendu inutile, chaque mise en page forcée et chaque écouteur se paie à chaque navigation.

1. **Aucune mesure pendant le rendu (D-570).** Ne jamais lire `getBoundingClientRect`, `offsetWidth`, `scrollHeight` ni `ref.current` dans le corps d'un composant. Lire dans un `ResizeObserver`, un effet ou au début d'un geste, et garder le résultat dans un état. Contrôlé par la règle `react-hooks/refs` (cliquet).
2. **Un écouteur partagé, pas un par instance (D-569, D-571).** Un composant rendu dans une liste ne pose pas son propre écouteur sur `document` ou `window`. Utiliser un module partagé : un seul écouteur par type, et une table des instances. Exemples : `lib/rowActivity.tsx`, `components/Tooltip/OverflowTooltip.tsx`. Contrôlé par cliquet : les écouteurs sur `document` et `window` ne peuvent pas augmenter.
3. **Ne pas monter ce qui est caché (D-569, D-571).** Une info-bulle, un menu, un panneau replié ou des actions de ligne visibles seulement au survol ne sont montés que lorsqu'ils sont visibles. Réserver leur place quand elle compte, pour que rien ne bouge. Utiliser `RowActions` pour les actions de ligne.
4. **Pas de `:has()` (D-569).** Ni en CSS, ni en `has-[…]` Tailwind, surtout sur une ligne de liste ou de tableau : le navigateur le recalcule à chaque changement du DOM. Faire remonter l'état par un attribut `data-*` posé par le composant (`data-menu-open`, `data-hovered`). Contrôlé par cliquet.
5. **`React.memo` et `displayName` sur chaque composant exporté (D-568, D-572).**
   - Un composant non générique : `export const X: MemoExoticComponent<(props: XProps) => ReactNode> = memo(XView); X.displayName = "X";`.
   - Un composant générique (`Table`) : `memo(XView) as unknown as <T>(props: XProps<T>) => ReactNode`.
   - Un sous-composant (`Sidebar.Item`) : `Object.assign(X, { displayName: "Parent.X" })`.
   - Le `displayName` est obligatoire et bloquant.
   - `React.memo` est sous cliquet : tout nouveau composant exporté est mémoïsé.
6. **Le contenu d'une ligne ne se redessine pas quand la sélection change (D-572).** Dans une collection React Aria (`Tree`, `GridList`, `Table`), le contenu d'une ligne est un composant mémoïsé. Ses props sont simples (le nœud, des booléens, les fonctions de l'app), et il ne reçoit pas d'objet recréé à chaque rendu. Avec `items`, donner `dependencies` à React Aria.
7. **Les zones lourdes hors écran ne coûtent rien (D-573).** Une section de page, de panneau, de réglages ou de formulaire, ou un groupe de liste, porte `offscreenSection` (`lib/offscreen.ts`). Ne pas l'appliquer à une ligne de tableau, à une liste virtualisée, ni à `contain: layout` sur une zone qui peut contenir un élément `position: fixed`.
8. **Compatible avec React Compiler (D-574).** Les apps compilent leur code avec React Compiler. Le code de socle-ui respecte les règles de React :
   - pas de lecture ni d'écriture de ref pendant le rendu ;
   - pas de `setState` synchrone dans un effet ;
   - pas de mutation des props, de l'état ou d'une valeur déjà rendue ;
   - pas de `useMemo` ni de `useCallback` ajoutés seulement pour la forme.
   Contrôlé par `eslint-plugin-react-hooks` (règles du compilateur), sous cliquet.
9. **Mesurer avant d'affirmer.** Un gain de performance se prouve par une story qui compte les rendus ou les appels (`Table/SansRenduInutile`, `TreeView/SelectionSansRenduInutile`), ou par une mesure dans l'app. Il se note dans la décision.
