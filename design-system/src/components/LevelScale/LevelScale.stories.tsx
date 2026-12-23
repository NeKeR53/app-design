import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, fn, userEvent, within } from "storybook/test";
import { LevelScale } from "./LevelScale";

const meta: Meta<typeof LevelScale> = { title: "Composants/LevelScale", component: LevelScale, parameters: { layout: "padded" } };
export default meta;
type Story = StoryObj<typeof LevelScale>;

const levels = [
  { value: "low", label: "Faible" },
  { value: "medium", label: "Moyenne" },
  { value: "high", label: "Élevée" },
  { value: "xhigh", label: "Très élevée" },
  { value: "max", label: "Maximale" },
];
const changed = fn();

function Live() {
  const [value, setValue] = useState<string | null>("high");
  return (
    <LevelScale
      label="Réflexion"
      levels={levels}
      value={value}
      onChange={(v) => {
        setValue(v);
        changed(v);
      }}
    />
  );
}

/** Les barres montent jusqu'au choix ; le texte le nomme. Un clic, ou les flèches. */
export const ParDefaut: Story = {
  render: () => <Live />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const on = () => canvasElement.querySelectorAll("[data-on]").length;
    await expect(c.getByText("Réflexion élevée")).toBeVisible();
    await expect(on()).toBe(3);
    await userEvent.click(c.getByTitle("Maximale"));
    await expect(changed).toHaveBeenLastCalledWith("max");
    await expect(on()).toBe(5);
    await userEvent.keyboard("{ArrowLeft}");
    await expect(changed).toHaveBeenLastCalledWith("xhigh");
    await expect(c.getByRole("radio", { name: "Très élevée" })).toBeChecked();
  },
};

/** Sans valeur : aucune barre pleine, aucun texte. Désactivée : 40 %. */
export const Etats: Story = {
  render: () => (
    <div className="flex flex-col gap-4">
      <LevelScale label="Réflexion" levels={levels} value={null} onChange={fn()} />
      <LevelScale label="Réflexion" levels={levels.slice(0, 3)} value="low" onChange={fn()} isDisabled />
      <LevelScale label="Détail" levels={levels.slice(0, 3)} value="medium" onChange={fn()} formatValue={(l) => l.label} />
    </div>
  ),
};
