import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, fireEvent, fn, userEvent, within } from "storybook/test";
import { RetentionBars, type RetentionBarsProps } from "./RetentionBars";

const meta: Meta<typeof RetentionBars> = { title: "Composants/RetentionBars", component: RetentionBars, parameters: { layout: "padded" } };
export default meta;
type Story = StoryObj<typeof RetentionBars>;

const WEEKS = Array.from({ length: 52 }, (_, i) => Math.max(2, Math.round(9 + 6 * Math.sin(i * 0.5) + 5 * Math.sin(i * 1.9 + 1))));
const STOPS = [
  { value: 30, label: "1 mois" },
  { value: 90, label: "3 mois" },
  { value: 180, label: "6 mois" },
  { value: 365, label: "1 an" },
];
const change = fn();

function Demo(props: Partial<RetentionBarsProps>) {
  const [value, setValue] = useState(90);
  return (
    <div className="max-w-3xl">
      <RetentionBars
        label="Textes complets gardés"
        values={WEEKS}
        span={365}
        stops={STOPS}
        value={value}
        onChange={(v) => {
          change(v);
          setValue(v);
        }}
        oldLabel="L'essentiel, pour toujours"
        recentLabel="Les textes complets"
        {...props}
      />
    </div>
  );
}
const kept = (root: HTMLElement) => root.querySelectorAll('[data-kept="true"]').length;

/** La poignée va à la durée permise la plus proche ; l'app ne l'apprend qu'au relâché. */
export const ParDefaut: Story = {
  render: () => <Demo />,
  play: async ({ canvasElement }) => {
    change.mockClear();
    const slider = within(canvasElement).getByRole("slider", { name: "Textes complets gardés" });
    await expect(slider).toHaveAttribute("aria-valuetext", "3 mois");
    await expect(kept(canvasElement)).toBe(13);
    slider.focus();
    await userEvent.keyboard("{ArrowLeft}");
    await expect(change).toHaveBeenLastCalledWith(180);
    await expect(slider).toHaveAttribute("aria-valuetext", "6 mois");
    change.mockClear();
    const box = canvasElement.querySelector("[data-bars]")!.getBoundingClientRect();
    const at = (x: number) => ({ clientX: box.left + box.width * x, clientY: box.top, button: 0, buttons: 1, pointerId: 1 });
    await fireEvent.pointerDown(slider, at(0.5));
    await fireEvent.pointerMove(window, at(0.9));
    await expect(slider).toHaveAttribute("aria-valuetext", "1 mois");
    await expect(change).not.toHaveBeenCalled();
    await fireEvent.pointerUp(window, { ...at(0.9), buttons: 0 });
    await expect(change).toHaveBeenCalledTimes(1);
    await expect(change).toHaveBeenLastCalledWith(30);
  },
};

/** Rien encore, un rangement en cours, coupé. */
export const Etats: Story = {
  render: () => (
    <div className="flex flex-col gap-10">
      <Demo values={WEEKS.map(() => 0)} />
      <Demo isWorking />
      <Demo isDisabled />
    </div>
  ),
};
