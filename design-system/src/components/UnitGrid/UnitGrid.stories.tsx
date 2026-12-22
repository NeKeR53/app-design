import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, userEvent, within } from "storybook/test";
import { Button } from "../Button/Button";
import { UnitGrid } from "./UnitGrid";

const meta: Meta<typeof UnitGrid> = {
  title: "Composants/UnitGrid",
  component: UnitGrid,
  parameters: { layout: "padded" },
};
export default meta;
type Story = StoryObj<typeof UnitGrid>;

function Devis() {
  const [n, setN] = useState(29);
  return (
    <div className="grid w-[420px] gap-4">
      <UnitGrid value={n} total={48} label={`${n} devis acceptés sur 48`}>
        <b>{n}</b> acceptés sur 48, réponse en 9 jours
      </UnitGrid>
      <Button onPress={() => setN((v) => v + 1)}>Accepter</Button>
    </div>
  );
}

/** Un carré par élément ; accepter en remplit un de plus. */
export const ParDefaut: Story = {
  render: () => <Devis />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const grid = c.getByRole("img", { name: "29 devis acceptés sur 48" });
    await expect(grid.children).toHaveLength(48);
    await expect(grid.querySelectorAll("[data-full]")).toHaveLength(29);
    const first = grid.children[0];
    await userEvent.click(c.getByRole("button", { name: "Accepter" }));
    await expect(c.getByRole("img", { name: "30 devis acceptés sur 48" }).querySelectorAll("[data-full]")).toHaveLength(30);
    // Les carrés déjà pleins ne rejouent pas leur arrivée.
    await expect(grid.children[0]).toBe(first);
  },
};

/** Au-delà de 120, un carré vaut plusieurs éléments ; la phrase garde le nombre exact. */
export const GrandNombre: Story = {
  render: () => (
    <div className="w-[420px]">
      <UnitGrid value={600} total={1200} columns={20} tone="info" label="600 envois sur 1 200">
        <b>600</b> envois sur 1 200
      </UnitGrid>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const grid = within(canvasElement).getByRole("img");
    await expect(grid.children).toHaveLength(120);
    await expect(grid.querySelectorAll("[data-full]")).toHaveLength(60);
  },
};
