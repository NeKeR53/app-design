import reactHooks from "eslint-plugin-react-hooks";
import tseslint from "typescript-eslint";

export default tseslint.config(
  { ignores: ["dist", "storybook-static", "node_modules", "docs/validation", "scripts/biome-fixtures"] },
  ...tseslint.configs.recommended,
  {
    files: ["src/**/*.{ts,tsx}"],
    // Règles de React Compiler : contrôlées par cliquet dans scripts/check-perf.js (D-574) ; le greffon est déclaré ici
    // pour que les commentaires `react-hooks/…` du code soient reconnus.
    plugins: { "react-hooks": reactHooks },
    rules: {
      // API fermée (garde-fous) : pas de className ni de style dans les props publiques.
      "no-restricted-syntax": [
        "error",
        {
          selector: "TSPropertySignature[key.name=/^(className|style)$/]",
          message: "API fermée : pas de « className » ni de « style » dans les props d'un composant Socle.",
        },
      ],
    },
  },
);
