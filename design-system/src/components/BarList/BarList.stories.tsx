import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, within } from "storybook/test";
import { BarList } from "./BarList";

const meta: Meta<typeof BarList> = {
  title: "Composants/BarList",
  component: BarList,
  parameters: { layout: "padded" },
};
export default meta;
type Story = StoryObj<typeof BarList>;

const CLIENTS = [
  { id: "1", label: "Atelier Morel", value: 148000 },
  { id: "2", label: "Médiathèque intercommunale de Saint-Rémy", value: 112000 },
  { id: "3", label: "Claire Fournier", value: 74000 },
  { id: "4", label: "Café Lumière", value: 0 },
];
const onOpen = fn();

/** La plus grande valeur prend toute la place ; les autres sont à l'échelle. */
export const ParDefaut: Story = {
  render: () => (
    <div className="w-[480px]">
      <BarList label="Clients par chiffre d'affaires" items={CLIENTS} type="money" decimals={0} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const bars = [...canvasElement.querySelectorAll<HTMLElement>("li i")].map((el) => el.getBoundingClientRect().width);
    await expect(Math.abs(bars[2]! / bars[0]! - 0.5)).toBeLessThan(0.01);
    await expect(c.queryAllByRole("button")).toHaveLength(0);
    await expect(c.getAllByRole("listitem")[0]!).toHaveTextContent(/148.000.€/);
  },
};

/** Avec `onOpen`, la ligne entière est un bouton. */
export const Ouvrir: Story = {
  render: () => (
    <div className="w-[480px]">
      <BarList label="Clients" items={CLIENTS} type="money" decimals={0} onOpen={onOpen} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    onOpen.mockClear();
    const c = within(canvasElement);
    await userEvent.click(c.getByRole("button", { name: /^Claire Fournier/ }));
    await expect(onOpen).toHaveBeenLastCalledWith("3");
    await userEvent.tab({ shift: true });
    await userEvent.keyboard("{Enter}");
    await expect(onOpen).toHaveBeenLastCalledWith("2");
  },
};
