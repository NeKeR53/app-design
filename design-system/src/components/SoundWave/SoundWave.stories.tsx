import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import { SoundWave } from "./SoundWave";

const meta: Meta<typeof SoundWave> = { title: "Composants/SoundWave", component: SoundWave, parameters: { layout: "padded" } };
export default meta;
type Story = StoryObj<typeof SoundWave>;

/** Forme dessinée, au repos, puis de vrais niveaux : les derniers à droite. */
export const ParDefaut: Story = {
  render: () => (
    <div className="flex max-w-xl flex-col gap-6">
      <SoundWave seed="grave" />
      <SoundWave seed="grave" tone="muted" size="sm" />
      <SoundWave levels={[0.2, 0.9, 0.5, 0.7, 0.3]} label="Le micro entend" />
    </div>
  ),
  play: async ({ canvas, canvasElement }) => {
    const paths = [...canvasElement.querySelectorAll("path")].map((p) => p.getAttribute("d"));
    // Une même voix a toujours la même forme.
    await expect(paths[0]).toBe(paths[1]);
    await expect(canvas.getByRole("img", { name: "Le micro entend" })).toBeVisible();
    // Un tracé par onde : pas un élément par barre.
    await expect(paths).toHaveLength(3);
  },
};
