import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, fn, userEvent, within } from "storybook/test";
import { Calendar, FileText, MessageCircle, Mic } from "../../icons";
import { SocleProvider } from "../../provider/SocleProvider";
import { CheckTiles, type CheckTile } from "./CheckTiles";

const meta: Meta<typeof CheckTiles> = { title: "Composants/Champs/CheckTiles", component: CheckTiles, parameters: { layout: "padded" } };
export default meta;
type Story = StoryObj<typeof CheckTiles>;

const MODULES: CheckTile[] = [
  { id: "quotes", label: "Devis", icon: <FileText />, hue: "teal" },
  { id: "mail", label: "Courrier", icon: <MessageCircle />, hue: "blue" },
  { id: "agenda", label: "Agenda", icon: <Calendar />, hue: "orange" },
  { id: "calls", label: "Réunions et comptes rendus", icon: <Mic />, hue: "violet" },
];
const change = fn();

function Demo({ size, options = MODULES, start }: { size?: "sm" | "md"; options?: CheckTile[]; start: string[] }) {
  const [value, setValue] = useState(start);
  return (
    <SocleProvider color="tinted" storageKey="check-tiles">
      <CheckTiles
        label="L'assistant retient ce qui se passe dans"
        options={options}
        value={value}
        onChange={(v) => {
          change(v);
          setValue(v);
        }}
        {...(size ? { size } : {})}
      />
    </SocleProvider>
  );
}

/** Une tuile par choix ; un clic coche, un autre décoche. */
export const ParDefaut: Story = {
  render: () => <Demo start={["quotes", "mail"]} />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByRole("checkbox", { name: "Agenda" }));
    await expect(change).toHaveBeenLastCalledWith(["quotes", "mail", "agenda"]);
    await userEvent.click(c.getByRole("checkbox", { name: "Devis" }));
    await expect(change).toHaveBeenLastCalledWith(["mail", "agenda"]);
    await expect(c.getByRole("group", { name: "L'assistant retient ce qui se passe dans" })).toBeInTheDocument();
  },
};

/** `sm` : des mots courts, l'un après l'autre. */
export const Petites: Story = {
  render: () => <Demo size="sm" options={["Grand", "Moyen", "Petit"].map((label) => ({ id: label, label }))} start={["Grand", "Petit"]} />,
  play: async ({ canvasElement }) => {
    // Cocher ne change pas la largeur : les puces suivantes ne bougent pas.
    const box = within(canvasElement).getByRole("checkbox", { name: "Moyen" });
    const width = () => box.closest("label")!.getBoundingClientRect().width;
    const before = width();
    await userEvent.click(box);
    await expect(width()).toBeCloseTo(before, 0);
    await userEvent.click(box);
  },
};
