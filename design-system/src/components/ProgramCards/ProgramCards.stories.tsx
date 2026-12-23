import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, within } from "storybook/test";
import { CheckTiles } from "../CheckTiles/CheckTiles";
import { Toggle } from "../Toggle/Toggle";
import { ProgramCards } from "./ProgramCards";

const meta: Meta<typeof ProgramCards> = { title: "Composants/ProgramCards", component: ProgramCards };
export default meta;
type Story = StoryObj<typeof ProgramCards>;

const letter = (l: string) => <span className="text-md font-semibold">{l}</span>;
const models = (id: string, list: string[]) => <CheckTiles size="sm" hideLabel label={`Modèles de ${id}`} options={list.map((m) => ({ id: m, label: m }))} value={list.slice(0, 2)} onChange={fn()} />;

export const ParDefaut: Story = {
  args: {
    label: "Programmes d'IA",
    programs: [
      { id: "a", label: "Programme A", icon: letter("A"), hue: "orange", version: "2.1.3", state: "ready", content: models("A", ["Grand 5", "Moyen 5", "Petit 4", "Ancien", "Essai"]), footer: <Toggle defaultSelected>Données secrètes</Toggle> },
      { id: "b", label: "Programme B", icon: letter("B"), hue: "steel", version: "0.169.0", state: "ready", content: models("B", ["Grand", "Rapide"]), footer: <Toggle>Données secrètes</Toggle> },
    ],
  },
  render: (args) => (
    <div style={{ width: 520 }}>
      <ProgramCards {...args} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    // Les puces de la première carte prennent deux rangées, celles de la seconde une seule.
    const [first, second] = within(canvasElement).getAllByRole("group");
    await expect(first!.getBoundingClientRect().height).toBeGreaterThan(second!.getBoundingClientRect().height);
    // Le réglage du bas s'aligne d'une carte à l'autre.
    const [a, b] = within(canvasElement).getAllByRole("switch");
    await expect(a!.getBoundingClientRect().top).toBeCloseTo(b!.getBoundingClientRect().top, 0);
  },
};

export const PasEncorePrets: Story = {
  args: {
    label: "Programmes d'IA",
    programs: [
      { id: "a", label: "Programme A", icon: letter("A"), hue: "orange", state: "checking" },
      { id: "b", label: "Programme B", icon: letter("B"), hue: "steel", state: "missing", onOpenSite: fn() },
      { id: "c", label: "Programme C", icon: letter("C"), hue: "violet", state: "setup", command: "programme-c auth login", onCheck: fn() },
      { id: "d", label: "Programme D", icon: letter("D"), hue: "green", state: "unreachable", onCheck: fn() },
    ],
  },
  play: async ({ canvasElement, args }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByRole("button", { name: "Ouvrir son site, Programme B" }));
    await expect(args.programs[1]!.onOpenSite).toHaveBeenCalledOnce();
    await userEvent.click(c.getByRole("button", { name: "Réessayer, Programme D" }));
    await expect(args.programs[3]!.onCheck).toHaveBeenCalledOnce();
  },
};
