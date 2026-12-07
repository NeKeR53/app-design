import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";
import { FrameDocument, FrameView } from "./FrameView";

const page = "data:text/html;charset=utf-8," + encodeURIComponent("<p>Page servie</p>");

const meta: Meta<typeof FrameView> = { title: "Composants/FrameView", component: FrameView, parameters: { layout: "fullscreen" } };
export default meta;
type Story = StoryObj<typeof FrameView>;

/** L'iframe remplit sa zone, sans bord (D-580). */
export const ParDefaut: Story = {
  render: () => (
    <div style={{ height: 300, display: "flex" }}>
      <FrameView src={page} title="Page d'exemple" sandbox="allow-scripts" />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const frame = within(canvasElement).getByTitle("Page d'exemple");
    await expect(getComputedStyle(frame).borderTopWidth).toBe("0px");
    await expect(frame.getBoundingClientRect().height).toBe(300);
  },
};

/** Un calque de l'hôte posé sur une zone de la page. */
export const Calque: Story = {
  render: () => (
    <div style={{ height: 300, display: "flex" }}>
      <FrameView src={page} title="Page d'exemple">
        <FrameView.Layer name="conversation" rect={{ x: 20, y: 20, width: 200, height: 100 }}>
          Calque
        </FrameView.Layer>
      </FrameView>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const layer = canvasElement.querySelector("[data-layer=conversation]") as HTMLElement;
    await expect(layer.getBoundingClientRect().width).toBe(200);
  },
};

/** Le document servi marque `<html data-socle-frame>`. */
export const Document: Story = {
  render: () => <FrameDocument>Contenu</FrameDocument>,
  play: async () => {
    await expect(document.documentElement.hasAttribute("data-socle-frame")).toBe(true);
  },
};
