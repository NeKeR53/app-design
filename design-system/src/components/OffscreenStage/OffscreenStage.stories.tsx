import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import { OffscreenStage } from "./OffscreenStage";

const meta: Meta<typeof OffscreenStage> = { title: "Composants/OffscreenStage", component: OffscreenStage };
export default meta;
type Story = StoryObj<typeof OffscreenStage>;

/** Hors écran et inerte ; la vue a sa taille fixe. */
export const ParDefaut: Story = {
  render: () => (
    <OffscreenStage>
      <OffscreenStage.Viewport width={1280} height={800}>
        <div data-test="vue">Vue capturée</div>
      </OffscreenStage.Viewport>
    </OffscreenStage>
  ),
  play: async ({ canvasElement }) => {
    const view = canvasElement.querySelector("[data-test=vue]") as HTMLElement;
    const stage = view.closest("[aria-hidden]") as HTMLElement;
    await expect(stage).toHaveAttribute("aria-hidden", "true");
    await expect(stage.hasAttribute("inert")).toBe(true);
    await expect((view.parentElement as HTMLElement).getBoundingClientRect().width).toBe(1280);
  },
};
