import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import { CopyCommand } from "./CopyCommand";

const meta: Meta<typeof CopyCommand> = { title: "Composants/CopyCommand", component: CopyCommand };
export default meta;
type Story = StoryObj<typeof CopyCommand>;

export const ParDefaut: Story = {
  args: { command: "winget install exiftool" },
  beforeEach: () => {
    const original = navigator.clipboard;
    Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText: fn().mockResolvedValue(undefined) } });
    return () => Object.defineProperty(navigator, "clipboard", { configurable: true, value: original });
  },
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const button = c.getByRole("button", { name: "Copier winget install exiftool" });
    const before = button.getBoundingClientRect().width;
    await userEvent.click(button);
    await waitFor(() => expect(c.getByRole("status")).toHaveTextContent("Copié"));
    await expect(navigator.clipboard.writeText).toHaveBeenCalledWith("winget install exiftool");
    // Le bouton garde sa largeur : ce qui le suit ne bouge pas.
    await expect(button.getBoundingClientRect().width).toBe(before);
  },
};

/** Une longue commande se coupe ; elle se copie en entier. */
export const Longue: Story = {
  render: () => (
    <div style={{ width: 260 }}>
      <CopyCommand command="npm install --global un-programme-au-nom-tres-long@latest --registry https://registre.example" />
    </div>
  ),
  play: async ({ canvasElement }) => expect(within(canvasElement).getByRole("button").getBoundingClientRect().width).toBeLessThanOrEqual(260),
};
