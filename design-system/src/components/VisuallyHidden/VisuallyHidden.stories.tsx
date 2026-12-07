import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";
import { VisuallyHidden } from "./VisuallyHidden";

const meta: Meta<typeof VisuallyHidden> = { title: "Composants/VisuallyHidden", component: VisuallyHidden };
export default meta;
type Story = StoryObj<typeof VisuallyHidden>;

/** Annonce polie, invisible à l'écran. */
export const Annonce: Story = {
  args: { live: true, children: "Élément déplacé en position 2." },
  play: async ({ canvasElement }) => {
    const status = within(canvasElement).getByRole("status");
    await expect(status).toHaveTextContent("Élément déplacé");
    await expect(status.getBoundingClientRect().width).toBeLessThanOrEqual(1);
  },
};
