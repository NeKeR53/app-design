import path from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";
import { storybookTest } from "@storybook/addon-vitest/vitest-plugin";
import { playwright } from "@vitest/browser-playwright";
import tailwindcss from "@tailwindcss/vite";

const dirname = path.dirname(fileURLToPath(import.meta.url));

// Les tests sont les stories : chaque fonction `play` est un test d'interaction,
// exécuté dans Chromium sans interface. Tailwind est chargé ici aussi :
// sans lui, les utilitaires ne seraient pas générés pendant les tests.
export default defineConfig({
  plugins: [tailwindcss()],
  // Le virtualiseur de React Aria lit `process.env.NODE_ENV` : sans valeur, il plante dans Chromium ; à « test »,
  // il rendrait toutes les lignes. Les stories le testent comme l'app le voit (D-474).
  define: { "process.env.NODE_ENV": JSON.stringify("development"), "process.env.VIRT_ON": "undefined" },
  // Sous-modules de React Aria déclarés d'avance : évite un rechargement pendant les tests.
  optimizeDeps: {
    include: [
      "react-aria-components",
      "react-aria-components/Button",
      "react-aria-components/Menu",
      "react-aria-components/Popover",
      "react-aria-components/ToggleButton",
      "react-aria-components/ToggleButtonGroup",
      "react-aria-components/Autocomplete",
      "react-aria-components/Input",
      "react-aria-components/SearchField",
      "react-aria-components/ListBox",
      "react-aria-components/useDragAndDrop",
      // Sous-entrée socle-ui/mermaid : chargée par import() dans les stories.
      "mermaid",
      "react-aria-components/Tooltip",
      "react-aria-components/Tabs",
      "react-aria-components/Tree",
      "react-aria-components/useDragAndDrop",
      "react-aria-components/Table",
      "react-aria-components/Virtualizer",
      "react-aria-components/GridList",
      "react-aria-components/SearchField",
      "react-aria-components/ComboBox",
      "react-aria-components/CheckboxGroup",
      "react-aria-components/FieldError",
      "react-aria-components/Label",
      "react-aria-components/RadioGroup",
      "react-aria-components/SelectionIndicator",
      "react-aria-components/Select",
      "react-aria-components/Text",
      "react-aria-components/TextField",
      "react-aria-components/ListBox",
      "react-aria-components/TagGroup",
      "react-aria-components/Checkbox",
      "react-aria-components/Switch",
      "react-aria-components/ProgressBar",
      "react-aria-components/Separator",
      "react-aria-components/Link",
      "react-aria-components/Focusable",
      "react-aria-components/Dialog",
      "react-aria-components/Modal",
      "react-aria-components/Toast",
      "@xterm/xterm",
      "@xterm/addon-fit",
      "pdfjs-dist",
      // Moteur Office (D-646) : chargé par import() dans les stories.
      "jszip",
      "docx-preview",
      "react-aria-components/Toolbar",
      "react-markdown",
      "remark-gfm",
      "@codemirror/state",
      "@codemirror/view",
      "@codemirror/commands",
      "@codemirror/language",
      "@codemirror/lang-markdown",
      "@lezer/highlight",
      "react-aria-components/DatePicker",
      "react-aria-components/DateRangePicker",
      "react-aria-components/Calendar",
      "react-aria-components/RangeCalendar",
      "react-aria-components/I18nProvider",
      "react-aria-components/NumberField",
      "react-aria-components/Group",
      "@internationalized/date",
      "react-aria-components/DropZone",
      "react-aria-components/FileTrigger",
      "react-aria-components/Slider",
      "react-aria-components/ColorSwatch",
      "react-aria-components/ColorSwatchPicker",
      "react-aria-components/ColorField",
      "react-aria-components/Meter",
      "react-aria/PortalProvider",
    ],
  },
  test: {
    projects: [
      {
        extends: true,
        plugins: [storybookTest({ configDir: path.join(dirname, ".storybook") })],
        test: {
          name: "storybook",
          browser: {
            enabled: true,
            headless: true,
            // Barres de défilement réelles : Playwright les masque par défaut en headless, et un test d'alignement
            // avec une barre classique (Windows) ne prouverait rien (D-647).
            // Navigateur en français, comme les postes des apps : nombres et dates d'un document Office suivent la
            // langue du navigateur (DocumentViewer > Classeur). Sans cela, Chromium sans interface est en anglais.
            // Un son lancé par l'app (D-903) part sans geste de confiance, comme dans les apps ; et il ne s'entend pas.
            provider: playwright({ launchOptions: { ignoreDefaultArgs: ["--hide-scrollbars"], args: ["--autoplay-policy=no-user-gesture-required", "--mute-audio"] }, contextOptions: { locale: "fr-FR" } }),
            // Fenêtre de bureau : sans elle, Vitest ouvre 414 × 896 (un téléphone) et la barre d'AppShell replie
            // toutes ses actions (AppShell > ActionsDePage).
            viewport: { width: 1280, height: 800 },
            instances: [{ browser: "chromium" }],
          },
        },
      },
    ],
  },
});
