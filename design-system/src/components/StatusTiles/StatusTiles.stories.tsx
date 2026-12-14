import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";
import { SocleProvider } from "../../provider/SocleProvider";
import { StatusTiles } from "./StatusTiles";

const meta: Meta<typeof StatusTiles> = {
  title: "Composants/StatusTiles",
  component: StatusTiles,
  parameters: { layout: "padded" },
  decorators: [(S) => <div className="w-[380px]">{S()}</div>],
};
export default meta;
type Story = StoryObj<typeof StatusTiles>;

const environments = [
  { id: "int", name: "Intégration", tone: "success", label: "à jour" },
  { id: "rec", name: "Recette", tone: "success", label: "à jour" },
  { id: "pre", name: "Préproduction", tone: "warning", label: "2.4.1, en retard" },
  { id: "prod", name: "Production", tone: "none", label: "rien de livré" },
] as const;

/** Trois pastilles de largeur fixe, puis un segment par environnement qui prend la place restante (D-540). */
export const ParDefaut: Story = {
  render: () => (
    <StatusTiles
      tiles={[
        { id: "ci", label: "CI", tone: "danger", size: "sm", detail: "Pipeline #18 en échec à l'étape Tests", running: "1 exécution en cours" },
        { id: "tag", label: "v1.8.2", tone: "success", mono: true, detail: "Dernier tag sur main" },
        { id: "quality", label: "Qualité", tone: "warning", detail: "Seuil de qualité non atteint" },
      ]}
      segments={{ label: "Déploiement", items: environments }}
    />
  ),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const ci = c.getByRole("img", { name: /^CI : en échec · 1 exécution en cours\. Pipeline #18/ });
    await expect(ci.getBoundingClientRect().width).toBe(72);
    await expect(ci.getBoundingClientRect().height).toBe(32);
    await expect(c.getByRole("img", { name: /^v1\.8\.2 : conforme/ }).getBoundingClientRect().width).toBe(84);
    const deploy = c.getByRole("img", { name: /^Déploiement · Intégration : à jour, Recette : à jour, Préproduction : 2\.4\.1, en retard/ });
    const parts = deploy.querySelectorAll<HTMLElement>("[data-tone]");
    await expect(parts).toHaveLength(4);
    await expect(parts[0]!.getBoundingClientRect().width).toBeCloseTo(parts[3]!.getBoundingClientRect().width, 0);
    // La rangée remplit la largeur : le dernier segment touche le bord droit.
    await expect(Math.round(deploy.getBoundingClientRect().right)).toBe(Math.round(canvasElement.querySelector(".socle-status-tiles")!.getBoundingClientRect().right));
  },
};

/** Sans environnement : un seul segment vide, nommé. Sans détail ni travail en cours : le nom dit le verdict. */
export const SansEnvironnement: Story = {
  render: () => (
    <StatusTiles
      tiles={[
        { id: "ci", label: "CI", tone: "neutral", size: "sm" },
        { id: "tag", label: "Tag", tone: "neutral" },
      ]}
      segments={{ label: "Déploiement", items: [] }}
    />
  ),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getByRole("img", { name: "CI : inconnu" })).toBeVisible();
    await expect(c.getByRole("img", { name: "Déploiement · aucun environnement" })).toBeVisible();
  },
};

/** En anglais (D-640) : le verdict lu et « aucun environnement » suivent la langue des libellés. */
export const EnAnglais: Story = {
  render: () => (
    <SocleProvider locale="en" storageKey="status-tiles-en">
      <StatusTiles
        tiles={[
          { id: "ci", label: "CI", tone: "danger", size: "sm" },
          { id: "tag", label: "Tag", tone: "success" },
        ]}
        segments={{ label: "Deployment", items: [] }}
      />
    </SocleProvider>
  ),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getByRole("img", { name: "CI: failing" })).toBeVisible();
    await expect(c.getByRole("img", { name: "Tag: passing" })).toBeVisible();
    await expect(c.getByRole("img", { name: "Deployment · no environment" })).toBeVisible();
  },
};
