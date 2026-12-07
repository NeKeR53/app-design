import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";
import { DescriptionList } from "./DescriptionList";

const meta: Meta<typeof DescriptionList> = { title: "Composants/DescriptionList", component: DescriptionList, parameters: { layout: "padded" } };
export default meta;
type Story = StoryObj<typeof DescriptionList>;

/** Libellés à gauche, valeurs à droite (D-577). */
export const ParDefaut: Story = {
  args: { label: "Détail", items: [{ label: "Déclencheur", value: "Chaque lundi à 8 h" }, { label: "Dernier lancement", value: "Hier" }] },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByText("Déclencheur").tagName).toBe("DT");
    await expect(within(canvasElement).getByText("Hier").tagName).toBe("DD");
  },
};
