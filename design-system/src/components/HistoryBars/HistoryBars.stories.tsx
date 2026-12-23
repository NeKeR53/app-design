import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, userEvent, within } from "storybook/test";
import { Button } from "../Button/Button";
import { HistoryBars, type HistoryBar } from "./HistoryBars";

const meta: Meta<typeof HistoryBars> = { title: "Composants/HistoryBars", component: HistoryBars, parameters: { layout: "padded" } };
export default meta;
type Story = StoryObj<typeof HistoryBars>;

const day = new Intl.DateTimeFormat("fr", { weekday: "long", day: "numeric", month: "long" });
const daysOf = (n: number): HistoryBar[] =>
  Array.from({ length: n }, (_, k) => {
    const ago = n - 1 - k;
    const name = day.format(new Date(2026, 11, 23 - ago));
    return { id: String(ago), label: name.charAt(0).toUpperCase() + name.slice(1), value: Math.round(98 - ago * 0.9 + 5 * Math.sin(ago * 1.7)), ...(ago === 4 ? { mark: "avant la mise à jour de Devis" } : {}) };
  });

function Demo({ count = 30, start = null }: { count?: number; start?: string | null }) {
  const [id, setId] = useState<string | null>(start);
  const items = daysOf(count);
  return (
    <div className="max-w-3xl">
      <HistoryBars label="Revenir à" items={items} selectedId={id} onSelectionChange={setId} endLabel="aujourd'hui" detail={`${items.find((i) => i.id === id)?.value ?? 0} Mo`} actions={<Button variant="primary">Tout restaurer</Button>} />
    </div>
  );
}

/** Une barre par jour. Un clic la choisit, un autre retire le choix ; la ligne du dessous ne bouge pas. */
export const ParDefaut: Story = {
  render: () => <Demo />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const bar = c.getByRole("option", { name: "Samedi 19 décembre, avant la mise à jour de Devis" });
    await expect(c.queryByRole("button")).toBeNull();
    await userEvent.click(bar);
    await expect(bar).toHaveAttribute("aria-selected", "true");
    await expect(c.getByRole("button", { name: "Tout restaurer" })).toBeInTheDocument();
    await userEvent.click(bar);
    await expect(c.queryByRole("button")).toBeNull();
    await userEvent.keyboard("{ArrowRight}{Enter}");
    await expect(c.getByRole("option", { selected: true })).toHaveAccessibleName("Dimanche 20 décembre");
  },
};

/** Peu de jours, un jour choisi, beaucoup de jours. */
export const Quantites: Story = {
  render: () => (
    <div className="flex flex-col gap-8">
      <Demo count={2} />
      <Demo count={14} start="4" />
      <Demo count={60} />
    </div>
  ),
};
