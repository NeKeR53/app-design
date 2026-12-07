import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, within } from "storybook/test";
import { RegionPicker } from "./RegionPicker";

/** Une capture factice : un dégradé SVG de 800 × 500. */
const shot =
  "data:image/svg+xml;utf8," +
  encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="800" height="500"><rect width="800" height="500" fill="#ddd"/><rect x="40" y="40" width="300" height="80" fill="#999"/></svg>');

const meta: Meta<typeof RegionPicker> = {
  title: "Composants/RegionPicker",
  component: RegionPicker,
  parameters: { layout: "fullscreen" },
  args: { src: shot, width: 800, height: 500, label: "Encadrer l'élément à corriger", hint: "Encadrez l'élément à corriger", wholeLabel: "Toute la fenêtre", onConfirm: fn(), onCancel: fn() },
};
export default meta;
type Story = StoryObj<typeof RegionPicker>;

/** Le calque couvre la fenêtre ; « Toute la fenêtre » rend `null`. */
export const Trace: Story = {
  play: async ({ args }) => {
    const body = within(document.body);
    const layer = body.getByRole("application", { name: "Encadrer l'élément à corriger" });
    await expect(getComputedStyle(layer).position).toBe("fixed");
    await userEvent.click(body.getByRole("button", { name: "Toute la fenêtre" }));
    await expect(args.onConfirm).toHaveBeenCalledWith(null);
  },
};

/** Échap annule. */
export const Clavier: Story = {
  play: async ({ args }) => {
    await userEvent.keyboard("{Escape}");
    await expect(args.onCancel).toHaveBeenCalled();
  },
};
