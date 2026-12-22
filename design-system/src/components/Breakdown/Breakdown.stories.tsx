import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { Breakdown } from "./Breakdown";

const meta: Meta<typeof Breakdown> = {
  title: "Composants/Breakdown",
  component: Breakdown,
  parameters: { layout: "padded" },
};
export default meta;
type Story = StoryObj<typeof Breakdown>;

const DEVIS = [
  { id: "fourniture", label: "Fourniture", value: 7200 },
  { id: "pose", label: "Pose", value: 3600 },
  { id: "livraison", label: "Livraison", value: 1600 },
];

/** Une barre en parts, une ligne par part ; le survol d'une ligne fait ressortir sa part. */
export const ParDefaut: Story = {
  render: () => (
    <div className="w-[380px]">
      <Breakdown label="Montant du devis" items={DEVIS} type="money" decimals={0} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const parts = [...canvasElement.querySelectorAll<HTMLElement>("[data-part]")];
    const width = (i: number) => parts[i]!.getBoundingClientRect().width;
    await expect(parts).toHaveLength(3);
    await expect(Math.abs(width(0) / width(1) - 2)).toBeLessThan(0.03);
    await expect(c.getByRole("list", { name: "Montant du devis" })).toBeVisible();
    const rows = c.getAllByRole("listitem");
    await expect(rows[1]!).toHaveTextContent(/Pose3.600.€/);
    await userEvent.hover(rows[1]!);
    await waitFor(() => expect(getComputedStyle(parts[0]!).opacity).toBe("0.25"));
    await expect(getComputedStyle(parts[1]!).opacity).toBe("1");
    await userEvent.unhover(rows[1]!);
    await waitFor(() => expect(getComputedStyle(parts[0]!).opacity).toBe("1"));
  },
};

/** Une part à zéro garde sa ligne ; elle n'est pas dans la barre. */
export const PartNulle: Story = {
  render: () => (
    <div className="w-[380px]">
      <Breakdown label="Temps passé" items={[{ id: "a", label: "Atelier", value: 6 }, { id: "b", label: "Trajet", value: 0 }]} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelectorAll("[data-part]")).toHaveLength(1);
    await expect(within(canvasElement).getAllByRole("listitem")).toHaveLength(2);
  },
};
