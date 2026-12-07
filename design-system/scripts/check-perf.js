// Garde-fous de performance (AGENTS.md, « Performance », D-574).
// Règles strictes : chaque composant exporté porte un `displayName` (D-568).
// Cliquets : chaque compte par fichier ne peut que baisser ; le relevé est dans scripts/perf-baseline.json.
// - écarts aux règles de React Compiler (eslint-plugin-react-hooks : lecture de ref pendant le rendu, setState dans
//   un effet, mutation…) ;
// - sélecteurs `:has()` (`has-[…]` de Tailwind compris), recalculés à chaque changement du DOM (D-569) ;
// - écouteurs posés sur `document` ou `window` hors d'un module partagé (D-569, D-571) ;
// - composants exportés hors `React.memo` (D-572).
// `PERF_BASELINE=write node scripts/check-perf.js` réécrit le relevé, seulement pour le baisser.
import { readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";
import { ESLint } from "eslint";
import reactHooks from "eslint-plugin-react-hooks";
import tseslint from "typescript-eslint";

const BASELINE = "scripts/perf-baseline.json";
const files = [];
const walk = (dir) => {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p);
    else if (/\.(tsx?|css)$/.test(name) && !/\.(stories|test)\.tsx?$/.test(name)) files.push(p);
  }
};
walk("src");

const stripComments = (s) => s.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:"'`])\/\/.*$/gm, "$1");
const counts = {};
const add = (rule, file, n) => {
  if (!n) return;
  counts[rule] ??= {};
  counts[rule][relative(".", file)] = n;
};
const errors = [];

for (const file of files) {
  const code = stripComments(readFileSync(file, "utf8"));
  add("has", file, (code.match(/:has\(|has-\[/g) ?? []).length);
  if (!file.endsWith(".css")) {
    // Le module partagé des écouteurs de lignes (D-571) est la seule exception légitime.
    if (!file.endsWith("rowActivity.tsx") && !file.endsWith("truncated.tsx"))
      add("globalListeners", file, (code.match(/\b(document|window)\.addEventListener\(/g) ?? []).length);
  }
  if (!file.endsWith(".tsx") || !/src\/(components|patterns|templates)\//.test(file)) continue;
  const exported = [...code.matchAll(/^export (?:function|const) ([A-Z]\w*)\b(.*)$/gm)];
  let notMemo = 0;
  for (const [, name, rest] of exported) {
    // Seuls les composants : une constante exportée en majuscule qui n'est pas une fonction ou un memo est une donnée.
    const isComponent = /^\s*[(<]/.test(rest) || /^\s*=\s*(\(|function\b)/.test(rest) || /memo\(|forwardRef\(/.test(rest);
    if (!isComponent) continue;
    const named = new RegExp(`\\b${name}\\.displayName\\s*=|Object\\.assign\\(\\s*${name}\\s*,\\s*\\{\\s*displayName`).test(code);
    if (!named) errors.push(`${file} : « ${name} » exporté sans displayName (D-568)`);
    if (!/memo\(/.test(rest)) notMemo += 1;
  }
  add("notMemo", file, notMemo);
}

const lint = new ESLint({
  overrideConfigFile: true,
  overrideConfig: [
    { files: ["src/**/*.{ts,tsx}"], languageOptions: { parser: tseslint.parser }, ...reactHooks.configs.flat["recommended-latest"] },
  ],
});
for (const r of await lint.lintFiles(files.filter((f) => !f.endsWith(".css"))))
  add("reactCompiler", r.filePath, r.messages.filter((m) => m.severity === 2).length);

const LABELS = {
  has: "sélecteurs :has() (D-569)",
  globalListeners: "écouteurs sur document ou window hors module partagé (D-569)",
  notMemo: "composants exportés hors React.memo (D-572)",
  reactCompiler: "écarts aux règles de React Compiler (D-574)",
};
const write = process.env.PERF_BASELINE === "write";
const baseline = write ? {} : JSON.parse(readFileSync(BASELINE, "utf8"));
for (const rule of write ? [] : Object.keys(LABELS)) {
  const now = counts[rule] ?? {};
  const before = baseline[rule] ?? {};
  for (const [file, n] of Object.entries(now))
    if (n > (before[file] ?? 0)) errors.push(`${file} : ${n} ${LABELS[rule]}, ${before[file] ?? 0} au relevé`);
}
if (write) {
  const sorted = Object.fromEntries(
    Object.keys(LABELS).map((rule) => [rule, Object.fromEntries(Object.entries(counts[rule] ?? {}).sort())]),
  );
  writeFileSync(BASELINE, `${JSON.stringify(sorted, null, 2)}\n`);
}
const total = (rule) => Object.values(counts[rule] ?? {}).reduce((a, b) => a + b, 0);
console.log(Object.keys(LABELS).map((r) => `${r} ${total(r)}`).join(" · "));
if (errors.length) {
  console.error(`Performance (AGENTS.md) :\n- ${errors.join("\n- ")}`);
  process.exit(1);
}
