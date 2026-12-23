import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, waitFor } from "storybook/test";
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

/** Icône de l'app : un dessin à elle, en `svg` (il suit la couleur du texte) ou en `img` (il garde les siennes). */
const Own = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M12 2 22 20H2z" />
  </svg>
);
const OWN_SRC = `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 24 24"><path fill="#7c3aed" d="M12 2 22 20H2z"/></svg>')}`;

/** L'icône de l'app a la taille des autres, en `svg` comme en `img` (D-854). */
export const IconeDeLApp: Story = {
  render: () => (
    <div className="max-w-3xl">
      <LinkChain
        label="L'assistant passe par le micro virtuel jusqu'à la réunion"
        steps={[
          [
            { id: "svg", label: "L'assistant", icon: <Own /> },
            { id: "img", label: "Son image", icon: <img src={OWN_SRC} alt="" /> },
          ],
          { id: "cable", label: "Micro virtuel", icon: <SquareTerminal /> },
          { id: "call", label: "Votre réunion", icon: <Globe /> },
        ]}
      />
    </div>
  ),
  play: async ({ canvasElement }) => {
    await waitFor(() => expect(canvasElement.querySelector("img")?.complete).toBe(true));
    const sizes = [...canvasElement.querySelectorAll("[data-point] :is(svg, img)")].map((el) => el.getBoundingClientRect()).map((r) => [r.width, r.height]);
    await expect(sizes).toEqual([[28, 28], [28, 28], [28, 28], [28, 28]]);
  },
};
