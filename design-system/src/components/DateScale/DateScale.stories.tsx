import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";
import { DateScale } from "./DateScale";

const meta: Meta<typeof DateScale> = {
  title: "Composants/DateScale",
  component: DateScale,
  parameters: { layout: "padded" },
};
export default meta;
type Story = StoryObj<typeof DateScale>;

/** Le curseur est à la date du jour, entre l'envoi et l'échéance. */
export const ParDefaut: Story = {
  render: () => (
    <div className="w-[380px]">
      <DateScale start="2026-12-01" end="2026-12-11" value="2026-12-06" label="Expire dans 5 jours" />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const cursor = canvasElement.querySelector("[data-date-cursor]")!.getBoundingClientRect();
    const track = canvasElement.querySelector("[data-date-cursor]")!.parentElement!.getBoundingClientRect();
    await expect(Math.abs(cursor.left + cursor.width / 2 - (track.left + track.width / 2))).toBeLessThan(1.5);
    await expect(within(canvasElement).getByText("Expire dans 5 jours")).toBeVisible();
    await expect(within(canvasElement).getByText("1 déc.")).toBeVisible();
  },
};

/** Avant le début et après la fin, le curseur reste dans la piste. */
export const AuxBornes: Story = {
  render: () => (
    <div className="grid w-[380px] gap-8">
      <DateScale start="2026-12-10" end="2026-12-20" value="2026-12-01" label="Commence dans 9 jours" />
      <DateScale start="2026-12-01" end="2026-12-10" value="2026-12-09" label="Expire demain" tone="warning" />
      <DateScale start="2026-11-01" end="2026-11-30" value="2026-12-22" label="Expiré" tone="danger" />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const cursors = [...canvasElement.querySelectorAll("[data-date-cursor]")];
    await expect(cursors).toHaveLength(3);
    for (const el of cursors) {
      const c = el.getBoundingClientRect();
      const t = el.parentElement!.getBoundingClientRect();
      await expect(c.left).toBeGreaterThanOrEqual(t.left - 0.5);
      await expect(c.right).toBeLessThanOrEqual(t.right + 0.5);
    }
  },
};
