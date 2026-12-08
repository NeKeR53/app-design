import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import { ArtifactPreview } from "./ArtifactPreview";
import { EmptyState } from "../EmptyState/EmptyState";
import { Upload } from "../../icons";

const meta: Meta<typeof ArtifactPreview> = {
  title: "Composants/ArtifactPreview",
  component: ArtifactPreview,
  parameters: { layout: "fullscreen" },
};
export default meta;
type Story = StoryObj<typeof ArtifactPreview>;

const Frame = ({ children, height = 420, width = 900 }: { children: React.ReactNode; height?: number; width?: number }) => (
  <div style={{ height, width, display: "flex" }} className="border border-line">
    {children}
  </div>
);

const style = `<style>
  body { margin: 0; font-family: system-ui, sans-serif; }
  section { box-sizing: border-box; height: 100vh; padding: 64px; display: flex; flex-direction: column; justify-content: center; }
  h1 { font-size: 56px; margin: 0 0 16px; color: #1f2a44; }
  p { font-size: 24px; color: #4a5568; margin: 0; }
  .accent { background: linear-gradient(135deg, #1f2a44, #3b5bdb); } .accent h1, .accent p { color: #fff; }
</style>`;

const SLIDES = `<!doctype html><html lang="fr"><head><title>Bilan 2026</title>${style}</head><body>
<section class="accent"><h1>Bilan 2026</h1><p>Équipe produit, revue de fin d'année</p></section>
<section><h1>Ce qui a marché</h1><p>Trois lancements, un taux de rétention de 92 %.</p></section>
<section><h1>Pour 2027</h1><p>Deux chantiers : la recherche et le mode hors ligne.</p></section>
</body></html>`;

const frameOf = (canvas: HTMLElement) => canvas.querySelector("iframe")!;

/** Un document entier, sans découpage : il remplit la zone ; ni script ni réseau (D-596). */
export const ParDefaut: Story = {
  render: () => (
    <Frame>
      <ArtifactPreview title="Rapport" html={`<h1>Rapport</h1><p>Un paragraphe.</p><script>document.body.dataset.ran = "1"</script>`} />
    </Frame>
  ),
  play: async ({ canvasElement }) => {
    const frame = frameOf(canvasElement);
    await expect(frame.getAttribute("sandbox")).toBe("");
    await expect(frame.srcdoc).toContain("default-src 'none'");
    await expect(frame.srcdoc).not.toContain("script-src");
    await expect(frame.getBoundingClientRect().height).toBeGreaterThan(300);
    // Un seul document : pas de navigation entre pages.
    await expect(within(canvasElement).queryByRole("button", { name: "Page suivante" })).toBeNull();
    await expect(within(canvasElement).getByRole("button", { name: "Plein écran" })).toBeInTheDocument();
  },
};

/** Une présentation : chaque `<section>` est une slide, au format 16:9 réduit pour tenir ; flèches et clavier (D-596). */
export const Slides: Story = {
  render: () => (
    <Frame>
      <ArtifactPreview title="Présentation : Bilan 2026" html={SLIDES} paging="sections" aspect="16:9" />
    </Frame>
  ),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getByText("1 / 3")).toBeInTheDocument();
    await expect(c.getByRole("button", { name: "Page précédente" })).toHaveAttribute("aria-disabled", "true");
    await expect(frameOf(canvasElement).srcdoc).toContain("Équipe produit");
    await userEvent.click(c.getByRole("button", { name: "Page suivante" }));
    await expect(c.getByText("2 / 3")).toBeInTheDocument();
    await expect(frameOf(canvasElement).srcdoc).toContain("Ce qui a marché");
    await expect(frameOf(canvasElement).srcdoc).not.toContain("Équipe produit");
    // La tête du document (styles) suit chaque slide.
    await expect(frameOf(canvasElement).srcdoc).toContain("linear-gradient");
    await userEvent.keyboard("{ArrowRight}");
    await expect(c.getByText("3 / 3")).toBeInTheDocument();
    await expect(c.getByRole("button", { name: "Page suivante" })).toHaveAttribute("aria-disabled", "true");
    // La page atteinte, le bouton garde le focus : le clavier continue.
    await expect(c.getByRole("button", { name: "Page suivante" })).toHaveFocus();
    await userEvent.keyboard("{Home}");
    await expect(c.getByText("1 / 3")).toBeInTheDocument();
    // 16:9 : la slide garde 1280 × 720 et se réduit à la scène, centrée.
    const frame = frameOf(canvasElement);
    await expect(frame.style.width).toBe("1280px");
    await waitFor(() => expect(frame.style.visibility).toBe("visible"));
    const box = frame.getBoundingClientRect();
    const stage = canvasElement.querySelector("[data-artifact-stage]")!.getBoundingClientRect();
    await expect(box.width).toBeLessThanOrEqual(stage.width + 1);
    await expect(Math.abs(box.width / box.height - 16 / 9)).toBeLessThan(0.02);
  },
};

/** Un marqueur coupe le document en pages, quand il n'a pas de sections (D-596). */
export const Marqueur: Story = {
  render: () => (
    <Frame>
      <ArtifactPreview title="Notes" paging="marker" html={`<h1>Un</h1><!-- slide --><h1>Deux</h1><!-- slide -->`} />
    </Frame>
  ),
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByText("1 / 2")).toBeInTheDocument();
    await expect(frameOf(canvasElement).srcdoc).toContain("<h1>Un</h1>");
    await expect(frameOf(canvasElement).srcdoc).not.toContain("<h1>Deux</h1>");
  },
};

/** Scripts permis par l'app : le bac à sable les laisse tourner, sans jamais l'origine de l'app (D-596). */
export const ScriptsPermis: Story = {
  render: () => (
    <Frame>
      <ArtifactPreview title="Graphique" allowScripts html={`<div id="x"></div><script>document.getElementById("x").textContent = "dessiné"</script>`} />
    </Frame>
  ),
  play: async ({ canvasElement }) => {
    const frame = frameOf(canvasElement);
    await expect(frame.getAttribute("sandbox")).toBe("allow-scripts");
    await expect(frame.srcdoc).toContain("script-src 'unsafe-inline'");
    await expect(frame.srcdoc).not.toContain("https:");
  },
};

/** Les actions de l'app dans la barre : Publier, Exporter (D-596, D-111). */
export const Actions: Story = {
  args: { onActionDone: fn() },
  render: (args) => (
    <Frame>
      <ArtifactPreview
        {...args}
        title="Présentation : Bilan 2026"
        html={SLIDES}
        paging="sections"
        aspect="16:9"
        actions={[
          { id: "publier", label: "Publier", icon: <Upload />, primary: true, onPress: fn() },
          { id: "exporter", label: "Exporter en HTML", onPress: fn() },
        ]}
      />
    </Frame>
  ),
  play: async ({ canvasElement, args }) => {
    await userEvent.click(within(canvasElement).getByRole("button", { name: /Publier/ }));
    await waitFor(() => expect(args.onActionDone).toHaveBeenCalled());
  },
};

/** Document en cours d'écriture : barre de 2 px, contenu gardé (D-596, D-426). */
export const MiseAJour: Story = {
  render: () => (
    <Frame>
      <ArtifactPreview title="Présentation" html={SLIDES} paging="sections" aspect="16:9" isUpdating />
    </Frame>
  ),
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole("progressbar", { name: "Mise à jour du document…" })).toBeInTheDocument();
    await expect(canvasElement.querySelector("[data-artifact-stage]")!.getAttribute("aria-busy")).toBe("true");
    await expect(frameOf(canvasElement)).toBeInTheDocument();
  },
};

/** Rien encore produit : l'état vide de l'app, avec ses suggestions, à la place du document (D-596). */
export const Vide: Story = {
  render: () => (
    <Frame>
      <ArtifactPreview
        title="Présentation"
        html=""
        empty={
          <EmptyState
            title="Aucune présentation"
            description="Décrivez votre présentation à l'assistant."
            suggestions={[{ id: "a", label: "Un bilan d'équipe en 5 slides", onPress: fn() }]}
          />
        }
      />
    </Frame>
  ),
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByText("Aucune présentation")).toBeInTheDocument();
    await expect(canvasElement.querySelector("iframe")).toBeNull();
    await expect(within(canvasElement).queryByRole("button", { name: "Plein écran" })).toBeNull();
  },
};
