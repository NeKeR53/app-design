import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";
import { BulletList } from "./BulletList";

const meta: Meta<typeof BulletList> = { title: "Composants/BulletList", component: BulletList, parameters: { layout: "padded" } };
export default meta;
type Story = StoryObj<typeof BulletList>;

/** Une puce par élément (D-577). */
export const ParDefaut: Story = {
  args: { label: "Pages", items: [{ key: "a", content: "Tableau de bord" }, { key: "b", content: "Clients" }] },
  play: async ({ canvasElement }) => {
    const list = within(canvasElement).getByRole("list", { name: "Pages" });
    await expect(within(list).getAllByRole("listitem")).toHaveLength(2);
    await expect(getComputedStyle(list).listStyleType).toBe("disc");
  },
};
