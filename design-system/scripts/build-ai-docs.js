// Génère le dossier `ai/`, livré avec le package : la documentation que l'IA
// d'une app lit dans node_modules/socle-ui/ai/, à la version installée.
//   ai/AI.md          ← point d'entrée : mise en place, règles, liste des exports
//   ai/specs/<X>.md   ← spec de chaque composant, pattern et gabarit exporté
//   ai/docs/*.md      ← principes, règles de placement, journal des décisions
//   ai/recipes/       ← recettes de pages : <Nom>.md et ses captures <Nom>-clair.png, <Nom>-sombre.png (D-405)
//   ai/shell.json     ← la coquille en données : zones, options, usages du panneau, décisions (D-648)
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const root = new URL("..", import.meta.url).pathname;
const out = join(root, "ai");
const pkg = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));

rmSync(out, { recursive: true, force: true });
mkdirSync(join(out, "specs"), { recursive: true });
mkdirSync(join(out, "docs"), { recursive: true });

// 1. Docs de référence (sans les pages de validation ni les captures).
for (const f of ["principles.md", "layout-rules.md", "decisions.md", "themes-et-langues.md"]) cpSync(join(root, "docs", f), join(out, "docs", f));

// 2. Specs des composants exportés par index.ts.
const index = readFileSync(join(root, "src/index.ts"), "utf8");
const exported = new Set([...index.matchAll(/export \{([^}]+)\} from "\.\/(?:components|patterns|templates)\//g)].flatMap((m) => m[1].split(",").map((s) => s.trim())));
const entries = [];
for (const kind of ["components", "patterns", "templates"]) {
  const dir = join(root, "src", kind);
  if (!existsSync(dir)) continue;
  for (const folder of readdirSync(dir)) {
    if (!existsSync(join(dir, folder)) || !statSync(join(dir, folder)).isDirectory()) continue;
    // La spec du dossier, puis ses specs voisines exportées (AgentActivity/AgentMessage.spec.md, WorkStatus…).
    const names = [folder, ...readdirSync(join(dir, folder)).filter((f) => f.endsWith(".spec.md")).map((f) => f.slice(0, -8)).filter((n) => n !== folder).sort()];
    for (const name of names) {
      const spec = join(dir, folder, `${name}.spec.md`);
      if (!existsSync(spec) || !exported.has(name)) continue;
      const md = readFileSync(spec, "utf8");
      cpSync(spec, join(out, "specs", `${name}.md`));
      const section = (title) => (md.split(new RegExp(`^## ${title}\\s*$`, "m"))[1] ?? "").split(/^## /m)[0].trim();
      entries.push({ name, kind, role: section("Rôle").split("\n")[0], options: section("Options") });
    }
  }
}

// Recettes de pages (D-405) : la fiche et ses deux captures, à plat dans ai/recipes/ (la fiche les cite par leur nom).
const recipesDir = join(root, "src", "recipes");
const recipes = [];
if (existsSync(recipesDir)) {
  mkdirSync(join(out, "recipes"), { recursive: true });
  for (const name of readdirSync(recipesDir)) {
    const md = join(recipesDir, name, `${name}.recipe.md`);
    if (!existsSync(md)) continue;
    const text = readFileSync(md, "utf8");
    cpSync(md, join(out, "recipes", `${name}.md`));
    for (const suffix of ["clair", "sombre"]) {
      const png = join(recipesDir, name, `${name}-${suffix}.png`);
      if (existsSync(png)) cpSync(png, join(out, "recipes", `${name}-${suffix}.png`));
    }
    const title = text.match(/^# Recette : (.+)$/m)?.[1]?.trim() ?? name;
    const when = ((text.split(/^## Quand la prendre\s*$/m)[1] ?? "").split(/^## /m)[0].match(/^- (.+)$/m)?.[1] ?? "").trim();
    recipes.push({ name, title, when });
  }
  recipes.sort((a, b) => a.title.localeCompare(b.title, "fr"));
}
const recipesSection = recipes.length
  ? `## Recettes de pages
Avant d'écrire une page, pars de la recette la plus proche : ses zones, ses composants, ses actions, ses états, son squelette et sa capture de référence, en clair et en sombre (D-405). Compare ta page à la capture.

| Recette | Quand la prendre | Fiche | Captures |
|---|---|---|---|
${recipes.map((r) => `| ${r.title} | ${r.when.replace(/\|/g, "\\|")} | [${r.name}](recipes/${r.name}.md) | [clair](recipes/${r.name}-clair.png), [sombre](recipes/${r.name}-sombre.png) |`).join("\n")}

`
  : "";

// Anciens noms dépréciés : « export const Dialog = Modal; » dans index.ts (D-336).
const deprecated = [...index.matchAll(/^export const ([A-Z]\w*) = ([A-Z]\w*);/gm)].map((m) => [m[1], m[2]]);
const deprecatedSection = deprecated.length
  ? `## Anciens noms (dépréciés, retirés en 2.0.0)
Ces noms marchent encore. Ne pas les utiliser dans du code neuf (D-336).
${deprecated.map(([old, name]) => `- \`${old}\` → \`${name}\``).join("\n")}

`
  : "";

// 4. La coquille en données (D-648) : `ai/shell.json`, pour qu'une app vérifie ses propres règles de placement contre
// la version installée. Tout est lu dans les specs et les docs : rien n'est écrit deux fois.
const specText = (folder, name) => readFileSync(join(root, "src", folder, name, `${name}.spec.md`), "utf8");
const sectionOf = (md, title) => (md.split(new RegExp(`^## ${title}\\s*$`, "m"))[1] ?? "").split(/^## /m)[0];
const appShellSpec = specText("patterns", "AppShell");
const workspaceSpec = specText("patterns", "Workspace");
// Zones d'AppShell : les éléments numérotés de l'anatomie (« 1. `topbar` (obligatoire) : … »).
const appShellZones = [...sectionOf(appShellSpec, "Anatomie").matchAll(/^\d+\. `([a-z-]+)`/gm)].map((m) => m[1]);
// Options : première colonne des tableaux d'options (« `views` », « `activeView` / `onViewChange` »).
const optionNames = (md) =>
  [...md.matchAll(/^\| ([^|]+) \|/gm)].flatMap((m) =>
    // Le fournisseur des actions des gabarits a sa propre ligne (« `TopBarActionsProvider` : `onChange` ») : il compte
    // pour une option, sous son nom.
    m[1].includes("`TopBarActionsProvider`") ? ["TopBarActionsProvider"] : [...m[1].matchAll(/`([A-Za-z][\w.]*)`/g)].map((n) => n[1]),
  );
const appShellOptions = [...new Set(optionNames(sectionOf(appShellSpec, "Options").split(/^### /m)[0]))];
const pageBarOptions = [...new Set(optionNames((sectionOf(appShellSpec, "Options").split(/^### `AppShell\.PageBar`/m)[1] ?? "")))];
const workspacePlacements = [...(workspaceSpec.match(/`placement` \| `([^`]+)`/)?.[1] ?? "").matchAll(/"(\w+)"/g)].map((m) => m[1]);
const layoutRules = readFileSync(join(root, "docs", "layout-rules.md"), "utf8");
// Usages du panneau de droite : le tableau « Usage | Quand le prendre | Contenu » de layout-rules.
const panelTable = (layoutRules.split(/^### Panneau de droite.*$/m)[1] ?? "").split(/^##/m)[0];
const panelUses = [...panelTable.matchAll(/^\| `(\w+)` \|/gm)].map((m) => m[1]);
const decisionsMd = readFileSync(join(root, "docs", "decisions.md"), "utf8");
const decisions = Object.fromEntries([...decisionsMd.matchAll(/^## (D-\d+) — (.+)$/gm)].map((m) => [m[1], m[2].trim()]));
const templates = entries.filter((e) => e.kind === "templates").map((e) => ({ name: e.name, role: e.role }));
const shell = {
  version: pkg.version,
  appShell: { zones: appShellZones, options: appShellOptions, pageBarOptions },
  workspace: { placements: workspacePlacements },
  panelUses,
  templates,
  decisions,
};
for (const [what, list] of [["zones d'AppShell", appShellZones], ["options d'AppShell", appShellOptions], ["zones de Workspace", workspacePlacements], ["usages du panneau", panelUses]])
  if (list.length === 0) throw new Error(`ai/shell.json : aucune entrée pour ${what} (format de la spec ou de layout-rules changé ?)`);
writeFileSync(join(out, "shell.json"), `${JSON.stringify(shell, null, 2)}\n`);

// 3. Point d'entrée.
const kindLabel = { components: "Composant", patterns: "Pattern", templates: "Gabarit" };
const ai = `# ${pkg.name} ${pkg.version} — guide pour l'IA

Ce fichier est livré avec le package. Il décrit la version installée : lis-le avant d'écrire de l'UI dans cette app.

## Règles
- Toute UI utilise uniquement les composants, patterns et tokens de \`${pkg.name}\`, importés depuis \`"${pkg.name}"\`.
- Ne jamais créer un composant qui en remplace un existant, ni copier, ni surcharger son style : pas de \`className\` ni de \`style\` sur un composant de \`${pkg.name}\`, pas de couleur en dur.
- Si la spec ne prévoit pas ce qui est demandé (option, variante, état, comportement) : répondre « Hors design », ne rien implémenter localement, et proposer \`/design propose\`.
- Placer les informations selon [docs/layout-rules.md](docs/layout-rules.md).
- Avant d'écrire une page, partir de la recette la plus proche (section suivante, [recipes/](recipes/)).
- Avant d'utiliser un composant, lire sa spec dans [specs/](specs/) : options, comportements, contenu, accessibilité.

${recipesSection}## Mise en place
1. À la racine de l'app : \`import "${pkg.name}/styles.css";\` puis envelopper l'app dans \`<SocleProvider>\` (accent, couleur \`color\`, densité, plateforme, préfixe de mémorisation, libellés traduits avec \`messages\`, langue avec \`locale\`, taille du texte avec \`textScale\`, thème avec \`theme\`). Thèmes prêts, thèmes de l'utilisateur et langues : [docs/themes-et-langues.md](docs/themes-et-langues.md).
2. Avec Tailwind, dans le CSS principal : \`@import "tailwindcss";\` puis \`@import "${pkg.name}/theme.css";\` (seules les couleurs Socle existent).
3. Garde-fous, selon le linter de l'app :
   - **Biome** (2.6 ou plus récent) : \`"extends": ["${pkg.name}/biome"]\` dans \`biome.json\`. \`biome lint\` (ou \`biome check\`) signale les imports interdits (librairie headless, chemins internes de \`${pkg.name}\`), \`style\` et \`className\` sur un composant Socle, et les couleurs en dur dans le code et le CSS. Limite : la règle reconnaît un composant Socle par son nom ; un import renommé (\`Button as B\`) lui échappe. Une exception justifiée : \`// biome-ignore lint/plugin: <raison>\`.
   - **ESLint** : \`import socle from "${pkg.name}/eslint-config";\` dans \`eslint.config.js\`, et \`npx socle-check-css "src/**/*.css"\` pour le CSS.

## Exports
| Nom | Type | Rôle | Spec |
|---|---|---|---|
| \`SocleProvider\`, \`useSocle\` | Fournisseur | Réglages de l'app et choix de l'utilisateur (D-029) ; libellés \`messages\` (D-089), langue \`locale\` / \`setLocale\` (D-636), taille du texte \`textScale\` / \`setTextScale\` (D-632). | [AppShell](specs/AppShell.md) |
${entries.map((e) => `| \`${e.name}\` | ${kindLabel[e.kind]} | ${e.role.replace(/\|/g, "\\|")} | [${e.name}](specs/${e.name}.md) |`).join("\n")}

${deprecatedSection}## Options par composant
${entries.map((e) => `### ${e.name}\n${e.options || "Voir la spec."}\n`).join("\n")}
## Références
- [Principes](docs/principles.md)
- [Règles de placement](docs/layout-rules.md)
- [Journal des décisions](docs/decisions.md)
- [Recettes de pages](recipes/)
- [La coquille en données](shell.json) : zones d'AppShell et de Workspace, options, usages du panneau de droite, titres des décisions (D-648)
`;
writeFileSync(join(out, "AI.md"), ai);
console.log(`ai/ écrit : AI.md, shell.json, ${entries.length} specs, 4 docs, ${recipes.length} recettes`);
