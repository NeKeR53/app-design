import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent } from "storybook/test";
import { Bot, FileArchive, Globe, Mic, Pencil, Plus, SquareTerminal } from "../../icons";
import { LinkChain } from "./LinkChain";

const meta: Meta<typeof LinkChain> = { title: "Composants/LinkChain", component: LinkChain, parameters: { layout: "padded" } };
export default meta;
type Story = StoryObj<typeof LinkChain>;

const lit = (root: HTMLElement) => [...root.querySelectorAll("[data-link]")].map((l) => l.getAttribute("data-link"));

/** Deux entrées, un passage, une arrivée. */
export const DeuxEntrees: Story = {
  render: () => (
    <div className="max-w-3xl">
      <LinkChain
        label="Votre micro et l'assistant passent par le micro virtuel jusqu'à la réunion"
        isActive
        steps={[
          [
            { id: "mic", label: "Votre micro", icon: <Mic /> },
            { id: "bot", label: "L'assistant", icon: <Bot /> },
          ],
          { id: "cable", label: "Micro virtuel", icon: <SquareTerminal /> },
          { id: "call", label: "Votre réunion", icon: <Globe /> },
        ]}
      />
    </div>
  ),
  play: async ({ canvasElement }) => {
    await expect(lit(canvasElement)).toEqual(["on", "on", "on"]);
  },
};

/** Une entrée coupée éteint son lien ; toutes coupées, plus rien ne sort. */
export const Coupee: Story = {
  render: () => (
    <div className="flex max-w-3xl flex-col gap-8">
      {([["on", "off"], ["off", "off"]] as const).map(([mic, bot]) => (
        <LinkChain
          key={mic}
          label="Ce que la réunion entend"
          steps={[
            [
              { id: "mic", label: "Votre micro", icon: <Mic />, state: mic },
              { id: "bot", label: "L'assistant", icon: <Bot />, state: bot },
            ],
            { id: "cable", label: "Micro virtuel", icon: <SquareTerminal /> },
            { id: "call", label: "Votre réunion", icon: <Globe /> },
          ]}
        />
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    await expect(lit(canvasElement)).toEqual(["on", "off", "on", "off", "off", "off"]);
  },
};

const add = fn();
const change = fn();
/** Arrivée absente (à ajouter), en panne, ou à changer. */
export const Etats: Story = {
  render: () => {
    const from = { id: "pc", label: "Cet ordinateur", icon: <SquareTerminal /> };
    return (
      <div className="flex max-w-xl flex-col gap-8">
        <LinkChain label="Pas de copie" steps={[from, { id: "disk", label: "Ajouter un disque", icon: <Plus />, state: "missing", onPress: add }]} />
        <LinkChain label="Le disque ne répond pas" steps={[from, { id: "disk", label: "Disque de la maison", icon: <FileArchive />, state: "error", action: { label: "Changer de disque", icon: <Pencil />, onPress: change } }]} />
      </div>
    );
  },
  play: async ({ canvas, canvasElement }) => {
    await expect(lit(canvasElement)).toEqual(["off", "off"]);
    await userEvent.click(canvas.getByRole("button", { name: "Ajouter un disque" }));
    await expect(add).toHaveBeenCalled();
    await userEvent.click(canvas.getByRole("button", { name: "Changer de disque" }));
    await expect(change).toHaveBeenCalled();
  },
};
