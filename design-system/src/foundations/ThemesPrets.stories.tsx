import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { SocleProvider } from "../provider/SocleProvider";
import { themeContrastIssues, type SocleTheme, type ThemeMode, type ThemeToken } from "../provider/theme";
import { parseTheme, serializeTheme } from "../provider/themeIO";
import { SOCLE_THEMES } from "../themes";
import { contrast, parseHex } from "../lib/color";
import { themePreviewVariables } from "../patterns/ThemeEditor/ThemeEditor";
import { Sidebar } from "../patterns/Sidebar/Sidebar";
import { SegmentedControl } from "../components/SegmentedControl/SegmentedControl";
import { Tabs } from "../components/Tabs/Tabs";
import { Table } from "../components/Table/Table";
import { Button } from "../components/Button/Button";
import { TextInput } from "../components/TextInput/TextInput";

/**
 * Thèmes prêts (D-633) : `SOCLE_THEMES`. Un thème = un fichier de données dans `src/themes/`, inscrit dans
 * `src/themes/index.ts`. Les tests ci-dessous passent sur chaque thème inscrit, sans rien ajouter.
 */
const meta: Meta = {
  title: "Fondations/Thèmes prêts",
  parameters: { layout: "fullscreen" },
};
export default meta;
type Story = StoryObj;

function Demo({ initial = "neutre" }: { initial?: string }) {
  const [name, setName] = useState(initial);
  const [nav, setNav] = useState("docs");
  const [tab, setTab] = useState("all");
  const theme = SOCLE_THEMES.find((t) => t.name === name);
  return (
    <SocleProvider storageKey="themes-demo" {...(theme ? { theme } : {})}>
      <div className="flex h-[480px]">
        <div className="w-(--side-w)">
          <Sidebar selectedId={nav} onSelectionChange={setNav} account={<Sidebar.Account name="Camille Martin" detail="Admin" onSettings={() => {}} />}>
            <Sidebar.Item id="home" label="Accueil" />
            <Sidebar.Item id="docs" label="Documents" count={4} />
            <Sidebar.Item id="arch" label="Archives" />
          </Sidebar>
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-4 p-4">
          <SegmentedControl label="Thème" value={name} onChange={setName} options={SOCLE_THEMES.map((t) => ({ value: t.name, label: t.label ?? t.name }))} />
          <Tabs
            pageTitle="Documents"
            items={[
              { id: "all", label: "Tous" },
              { id: "mine", label: "Les miens" },
            ]}
            selectedId={tab}
            onSelectionChange={setTab}
          />
          <div className="flex items-end gap-2">
            <TextInput label="Recherche" width="md" />
            <Button>Enregistrer</Button>
            <Button variant="secondary">Annuler</Button>
          </div>
          <Table
            label="Documents"
            columns={[
              { id: "name", label: "Nom" },
              { id: "owner", label: "Propriétaire", width: 160 },
            ]}
            rows={[
              { id: "1", name: "Rapport annuel", owner: "Camille" },
              { id: "2", name: "Budget", owner: "Hugo" },
            ]}
          />
        </div>
      </div>
    </SocleProvider>
  );
}

/** Galerie : choisir un thème dans la rangée ; le mode suit la barre d'outils de Storybook. */
export const Galerie: Story = { render: () => <Demo /> };

/** Chaque thème en clair et en sombre, côte à côte (aperçu de ThemeEditor). */
export const Planche: Story = {
  render: () => (
    <div className="grid grid-cols-2 gap-4 p-4">
      {SOCLE_THEMES.flatMap((t) =>
        (["light", "dark"] as const).map((mode) => (
          <div
            key={`${t.name}-${mode}`}
            style={themePreviewVariables(t, mode)}
            className="flex flex-col gap-1 rounded-(--radius-lg) border border-(--line) bg-(--surface) p-3 text-(--fg)"
          >
            <span className="font-(--fw-heading)">
              {t.label} · {mode === "light" ? "Clair" : "Sombre"}
            </span>
            <span className="text-(--fg-2)">Texte secondaire</span>
            <span className="text-(--fg-3)">Texte tertiaire</span>
            <span className="text-(--accent-text)">Lien</span>
            <span className="w-fit rounded-(--radius-md) bg-(--accent) px-2 py-0.5 text-(--accent-fg)">Accent</span>
          </div>
        )),
      )}
    </div>
  ),
};

/* Paires vérifiées en plus de themeContrastIssues : textes sur les fonds où ils sont posés. */
const TEXT_PAIRS: Array<[ThemeToken, ThemeToken]> = [
  ["fg", "surface"],
  ["fg", "surface-side"],
  ["fg", "surface-raised"],
  ["fg-2", "surface"],
  ["fg-2", "surface-side"],
  ["fg-2", "selected"],
  ["fg-2", "hover"],
  ["fg-3", "surface"],
  ["fg-3", "surface-side"],
  ["accent-text", "surface"],
  ["accent-text", "surface-side"],
  ["accent-fg", "accent"],
];

function pairIssues(theme: SocleTheme, mode: ThemeMode, min: number): string[] {
  const vars = themePreviewVariables(theme, mode);
  const out: string[] = [];
  for (const [a, b] of TEXT_PAIRS) {
    const fa = parseHex(vars[`--${a}`] ?? "");
    const fb = parseHex(vars[`--${b}`] ?? "");
    if (!fa || !fb) continue;
    const r = contrast(fa, fb);
    if (r < min) out.push(`${theme.name} ${mode} : --${a} sur --${b} = ${r.toFixed(2)}:1`);
  }
  return out;
}

/** Chaque thème inscrit passe themeContrastIssues sans aucun problème, et ses textes atteignent AA (4,5:1) partout. */
export const ContrastesConformes: Story = {
  render: () => <Demo />,
  play: async () => {
    await expect(SOCLE_THEMES.length).toBeGreaterThanOrEqual(5);
    for (const theme of SOCLE_THEMES) {
      await expect(themeContrastIssues(theme)).toEqual([]);
      for (const mode of ["light", "dark"] as const) await expect(pairIssues(theme, mode, 4.5)).toEqual([]);
    }
  },
};

/* Couleur peinte : `color-mix` rend de l'oklab, on lit le pixel. */
const paint = document.createElement("canvas").getContext("2d", { willReadFrequently: true })!;
function painted(color: string): [number, number, number] {
  paint.clearRect(0, 0, 1, 1);
  paint.fillStyle = color;
  paint.fillRect(0, 0, 1, 1);
  const [r, g, b] = paint.getImageData(0, 0, 1, 1).data;
  return [r!, g!, b!];
}

/**
 * Textes et états sur chaque fond, mélanges compris (D-801) : tous les thèmes, clair et sombre, avec et sans la couleur
 * teintée. Une seule paire est permise sous AA : `--fg-3` sur `--selected`, où le socle prend `--fg-2`.
 */
export const ContrastesPeints: Story = {
  render: () => <Demo />,
  play: async () => {
    const root = document.documentElement;
    const probe = document.body.appendChild(document.createElement("i"));
    const keep = { theme: root.dataset.theme, color: root.dataset.socleColor, style: root.getAttribute("style") };
    const value = (token: string) => {
      probe.style.color = `var(${token})`;
      return painted(getComputedStyle(probe).color);
    };
    const low: string[] = [];
    try {
      for (const theme of SOCLE_THEMES)
        for (const color of ["neutral", "tinted"])
          for (const mode of ["light", "dark"] as const) {
            root.dataset.theme = mode;
            if (color === "tinted") root.dataset.socleColor = color;
            else delete root.dataset.socleColor;
            for (const [k, v] of Object.entries(theme[mode] ?? {})) root.style.setProperty(`--${k}`, v);
            const check = (texts: string[], backs: string[]) => {
              for (const t of texts)
                for (const b of backs) {
                  const r = contrast(value(t), value(b));
                  if (r < 4.5) low.push(`${theme.name} ${color} ${mode} : ${t} sur ${b} = ${r.toFixed(2)}`);
                }
            };
            check(["--fg", "--fg-2"], ["--surface", "--surface-side", "--surface-raised", "--field", "--hover", "--selected", "--soft", "--row-selected"]);
            check(["--fg-3"], ["--surface", "--surface-side", "--surface-raised", "--field", "--hover", "--soft", "--row-selected"]);
            check(["--accent-text", "--success", "--warning", "--danger", "--info", "--running"], ["--surface", "--soft", "--row-selected"]);
            check(["--primary-fg"], ["--primary"]);
            for (const k of Object.keys(theme[mode] ?? {})) root.style.removeProperty(`--${k}`);
          }
      await expect(low).toEqual([]);
    } finally {
      probe.remove();
      if (keep.theme) root.dataset.theme = keep.theme;
      else delete root.dataset.theme;
      if (keep.color) root.dataset.socleColor = keep.color;
      else delete root.dataset.socleColor;
      if (keep.style) root.setAttribute("style", keep.style);
    }
  },
};

/** Contraste élevé : textes à 7:1 au moins (AAA), traits et focus à 3:1 au moins, anneau de 2 px. */
export const ContrasteEleve: Story = {
  render: () => <Demo initial="contraste-eleve" />,
  play: async ({ canvasElement }) => {
    const theme = SOCLE_THEMES.find((t) => t.name === "contraste-eleve")!;
    for (const mode of ["light", "dark"] as const) {
      const strong = pairIssues(theme, mode, 7).filter((i) => !i.includes("--accent-fg"));
      await expect(strong).toEqual([]);
      const v = themePreviewVariables(theme, mode);
      for (const k of ["--line", "--line-strong", "--focus"])
        await expect(contrast(parseHex(v[k]!)!, parseHex(v["--surface"]!)!)).toBeGreaterThanOrEqual(3);
    }
    await waitFor(() => expect(document.documentElement.getAttribute("data-focus-ring")).toBe("thick"));
    const save = within(canvasElement).getByRole("button", { name: "Enregistrer" });
    save.focus();
    await userEvent.tab({ shift: true });
    await userEvent.tab();
    await waitFor(() => expect(getComputedStyle(save).outlineWidth).toBe("2px"));
  },
};

/** Neutre : aucune variable posée, le rendu de base. */
export const NeutreSansVariable: Story = {
  render: () => <Demo initial="neutre" />,
  play: async () => {
    await waitFor(() => expect(document.documentElement.getAttribute("data-socle-theme")).toBe("neutre"));
    await expect(document.documentElement.getAttribute("style") ?? "").not.toContain("--");
  },
};

/** Chaque thème prêt s'écrit et se relit à l'identique, sans aucun écart. */
export const AllerRetourJson: Story = {
  render: () => <Demo />,
  play: async () => {
    for (const theme of SOCLE_THEMES) {
      const { theme: back, issues } = parseTheme(JSON.parse(serializeTheme(theme)));
      await expect(issues).toEqual([]);
      await expect(back).toEqual(theme);
    }
  },
};
