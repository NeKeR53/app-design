import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { DecisionList, type DecisionListItem } from "./DecisionList";

const meta: Meta<typeof DecisionList> = {
  title: "Composants/DecisionList",
  component: DecisionList,
  parameters: { layout: "padded" },
};
export default meta;
type Story = StoryObj<typeof DecisionList>;

function Attente({ width = 720, slow = false }: { width?: number; slow?: boolean }) {
  const [done, setDone] = useState<Record<string, string>>({});
  const answer = (id: string, text: string) => async () => {
    if (slow) await new Promise((r) => setTimeout(r, 300));
    setDone((d) => ({ ...d, [id]: text }));
  };
  const item = (id: string, title: string, detail: string, tone: "warning" | "info", value: number, verb: string, text: string): DecisionListItem => ({
    id,
    title,
    detail,
    tone,
    value,
    actions: [{ label: verb, primary: tone === "info", onPress: answer(id, text) }],
    ...(done[id] ? { done: done[id] } : {}),
  });
  return (
    <div style={{ width }}>
      <DecisionList
        label="Devis en attente"
        type="money"
        decimals={0}
        items={[item("a", "Claire Fournier", "Mobilier de la médiathèque", "warning", 12400, "Relancer", "Relance envoyée"), item("b", "Atelier Morel", "Comptoir en chêne", "info", 6200, "Accepter", "Accepté")]}
      />
    </div>
  );
}

/** La réponse se donne sur la ligne ; la ligne reste à sa place et dit la réponse. */
export const ParDefaut: Story = {
  render: () => <Attente />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByRole("button", { name: "Accepter Atelier Morel" }));
    await waitFor(() => expect(c.getByText("Accepté")).toBeVisible());
    await expect(c.getAllByRole("listitem")).toHaveLength(2);
    await expect(c.queryByRole("button", { name: "Accepter Atelier Morel" })).toBeNull();
    await expect(c.getByRole("button", { name: "Relancer Claire Fournier" })).toBeVisible();
  },
};

/** Une promesse montre l'attente sur le bouton ; un second clic ne part pas. */
export const Attendre: Story = {
  render: () => <Attente slow />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const button = c.getByRole("button", { name: /Relancer Claire Fournier/ });
    await userEvent.click(button);
    await expect(c.queryByText("Relance envoyée")).toBeNull();
    await waitFor(() => expect(c.getByText("Relance envoyée")).toBeVisible());
  },
};

/** Place étroite : rien ne dépasse, les boutons passent à la ligne. */
export const Etroite: Story = {
  render: () => <Attente width={280} />,
  play: async ({ canvasElement }) => {
    const list = within(canvasElement).getByRole("list", { name: "Devis en attente" });
    await expect(list.scrollWidth).toBeLessThanOrEqual(list.clientWidth);
    for (const b of within(list).getAllByRole("button")) await expect(b.getBoundingClientRect().right).toBeLessThanOrEqual(list.getBoundingClientRect().right);
  },
};
