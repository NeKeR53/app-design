import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";
import { Text } from "./Text";

const meta: Meta<typeof Text> = { title: "Composants/Text", component: Text, parameters: { layout: "padded" } };
export default meta;
type Story = StoryObj<typeof Text>;

/** Tons et tailles de l'échelle (D-576). */
export const Tons: Story = {
  render: () => (
    <>
      <Text>Texte courant</Text>
      <Text tone="muted">Aide</Text>
      <Text size="meta" tone="subtle">Méta</Text>
      <Text tone="danger">Erreur</Text>
    </>
  ),
  play: async ({ canvasElement }) => {
    const p = within(canvasElement).getByText("Texte courant");
    await expect(getComputedStyle(p).marginTop).toBe("0px");
  },
};

/** Un titre d'écran sans gabarit : graisse des titres. */
export const Titre: Story = {
  args: { as: "h1", size: "title", children: "Bienvenue" },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole("heading", { level: 1 })).toBeInTheDocument();
  },
};
