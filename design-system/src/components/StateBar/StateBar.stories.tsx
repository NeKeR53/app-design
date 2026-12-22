import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, fn, userEvent, within } from "storybook/test";
import { StateBar, type StateBarItem, type StateBarProps } from "./StateBar";

const euros = (value: number) => new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR", maximumFractionDigits: 0 }).format(value);
const item = (id: string, label: string, tone: StateBarItem["tone"], value: number): StateBarItem => ({ id, label, value, valueText: euros(value), ...(tone ? { tone } : {}) });
const DEVIS = [item("envoye", "Envoyés", "info", 18400), item("accepte", "Acceptés", "success", 12600), item("relancer", "À relancer", "warning", 6200), item("refuse", "Refusés", "danger", 2100), item("brouillon", "Brouillons", "neutral", 0)];

function Live({ onChange, ...props }: Omit<StateBarProps, "value">) {
  const [value, setValue] = useState<string | null>(null);
  return (
    <StateBar
      {...props}
      value={value}
      onChange={(id) => {
        setValue(id);
        onChange(id);
      }}
    />
  );
}

const meta: Meta<typeof StateBar> = {
  title: "Composants/StateBar",
  component: StateBar,
  parameters: { layout: "padded" },
};
export default meta;
type Story = StoryObj<typeof StateBar>;
const width = (el: Element) => el.getBoundingClientRect().width;
const onChange = fn();

/** Chaque part est large comme son montant ; un clic choisit, un second clic rend tout ; un état vide n'est pas montré. */
export const ParDefaut: Story = {
  render: () => <Live label="État" items={DEVIS} onChange={onChange} />,
  play: async ({ canvasElement }) => {
    onChange.mockClear();
    const c = within(canvasElement);
    const parts = c.getAllByRole("button");
    await expect(parts).toHaveLength(4);
    const sent = c.getByRole("button", { name: /^Envoyés, 18/ });
    const accepted = c.getByRole("button", { name: /^Acceptés, 12/ });
    await expect(sent.getBoundingClientRect().height).toBe(44);
    await expect(width(sent)).toBeGreaterThan(width(accepted));
    await userEvent.click(accepted);
    await expect(accepted).toHaveAttribute("aria-pressed", "true");
    await expect(sent).toHaveAttribute("aria-pressed", "false");
    await expect(onChange).toHaveBeenLastCalledWith("accepte");
    // Au clavier : Entrée enlève le choix.
    await userEvent.keyboard("{Enter}");
    await expect(onChange).toHaveBeenLastCalledWith(null);
    await expect(accepted).toHaveAttribute("aria-pressed", "false");
  },
};

/** Sans montant : le nombre d'éléments fait la part. */
export const ParNombre: Story = {
  render: () => (
    <Live
      label="État"
      onChange={onChange}
      items={[
        { id: "cours", label: "En cours", tone: "running", value: 3 },
        { id: "attente", label: "En attente", tone: "pending", value: 11 },
        { id: "fini", label: "Terminées", tone: "success", value: 42 },
      ]}
    />
  ),
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole("button", { name: "Terminées, 42" })).toBeVisible();
  },
};

/** Place étroite : une part garde 104 px, la barre passe à la ligne. */
export const Etroite: Story = {
  render: () => (
    <div className="w-[260px]">
      <Live label="État" items={DEVIS} onChange={onChange} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const parts = within(canvasElement).getAllByRole("button");
    for (const part of parts) await expect(width(part)).toBeGreaterThanOrEqual(104);
    await expect(parts[3]!.getBoundingClientRect().top).toBeGreaterThan(parts[0]!.getBoundingClientRect().top);
  },
};
