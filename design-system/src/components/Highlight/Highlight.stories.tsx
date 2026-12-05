import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";
import { Highlight } from "./Highlight";

const meta: Meta<typeof Highlight> = {
  title: "Composants/Highlight",
  component: Highlight,
  parameters: { layout: "padded" },
};
export default meta;
type Story = StoryObj<typeof Highlight>;

/** Termes en gras, sans tenir compte de la casse ni des accents (D-518). */
export const TermesEnGras: Story = {
  args: { text: "Clé d'accès à l'API de facturation", terms: ["cle", "API"] },
  play: async ({ canvasElement }) => {
    const bold = canvasElement.querySelectorAll("b");
    await expect([...bold].map((b) => b.textContent)).toEqual(["Clé", "API"]);
    await expect(within(canvasElement).getByText(/d'accès à l'/)).toBeInTheDocument();
  },
};

/** Sans terme : le texte seul. */
export const SansTerme: Story = {
  args: { text: "Clé d'accès à l'API de facturation" },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelector("b")).toBeNull();
  },
};
