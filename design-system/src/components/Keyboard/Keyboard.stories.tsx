import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import { SocleProvider } from "../../provider/SocleProvider";
import { KeyCaps } from "./KeyCaps";
import { Keyboard } from "./Keyboard";

const meta: Meta<typeof Keyboard> = { title: "Composants/Keyboard", component: Keyboard, parameters: { layout: "padded" } };
export default meta;
type Story = StoryObj<typeof Keyboard>;

const used = ["Alt+Space", "Mod+K", "Mod+Shift+D", "F2", "Mod+1"];
const names = (root: HTMLElement, mark: string) => [...new Set([...root.querySelectorAll(`[data-${mark}]`)].map((k) => k.getAttribute("data-key")))].sort();

/** Touches prises, et celles du raccourci montré. */
export const ParDefaut: Story = {
  render: () => (
    <SocleProvider platform="windows">
      <div className="max-w-4xl">
        <Keyboard used={used} active="Alt+Space" />
      </div>
    </SocleProvider>
  ),
  play: async ({ canvasElement }) => {
    await expect(names(canvasElement, "lit")).toEqual(["Alt", "Space"]);
    await expect(names(canvasElement, "used")).toEqual(["1", "Alt", "D", "F2", "K", "Mod", "Shift", "Space"]);
  },
};

/** Un Mac : ⌘ porte « Mod ». */
export const Mac: Story = {
  render: () => (
    <SocleProvider platform="macos">
      <div className="max-w-4xl">
        <Keyboard used={used} active="Mod+K" />
      </div>
    </SocleProvider>
  ),
  play: async ({ canvasElement }) => {
    await expect([...canvasElement.querySelectorAll("[data-lit]")].map((k) => k.textContent)).toEqual(["K", "⌘", "⌘"]);
  },
};

/** Les autres places des lettres. */
export const Langues: Story = {
  render: () => (
    <SocleProvider platform="windows">
      <div className="flex max-w-4xl flex-col gap-6">
        <Keyboard layout="qwerty" active="Mod+Z" />
        <Keyboard layout="qwertz" active="Mod+Z" />
      </div>
    </SocleProvider>
  ),
};

/** Les touches d'un raccourci, seules. */
export const Touches: Story = {
  render: () => (
    <SocleProvider platform="windows">
      <div className="flex items-center gap-6">
        <KeyCaps shortcut="Mod+Shift+D" />
        <KeyCaps shortcut="Mod+C" tone="quiet" />
      </div>
    </SocleProvider>
  ),
};
