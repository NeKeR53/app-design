import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, userEvent, within } from "storybook/test";
import { BookOpen, Bot, Folder, SquareTerminal } from "../../icons";
import type { Hue } from "../../lib/hue";
import { HuePicker, IconPicker } from "./IconPicker";

const meta: Meta<typeof IconPicker> = {
  title: "Composants/IconPicker",
  component: IconPicker,
  parameters: { layout: "padded" },
};
export default meta;
type Story = StoryObj<typeof IconPicker>;

const icons = [
  { value: "book", label: "Livre", icon: <BookOpen size={16} /> },
  { value: "bot", label: "Robot", icon: <Bot size={16} /> },
  { value: "folder", label: "Dossier", icon: <Folder size={16} /> },
  { value: "terminal", label: "Terminal", icon: <SquareTerminal size={16} /> },
];

/** Icône d'un produit : une vignette choisie, les flèches déplacent et choisissent (D-567). */
export const ParDefaut: Story = {
  render: function Render() {
    const [icon, setIcon] = useState("bot");
    return <IconPicker label="Icône du produit" options={icons} value={icon} onChange={setIcon} />;
  },
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getByRole("radiogroup", { name: "Icône du produit" })).toBeInTheDocument();
    const chosen = c.getByRole("radio", { name: "Robot" });
    await expect(chosen).toBeChecked();
    await expect(chosen.closest("label")?.getBoundingClientRect().width).toBe(32);
    await userEvent.click(c.getByRole("radio", { name: "Terminal" }));
    await expect(c.getByRole("radio", { name: "Terminal" })).toBeChecked();
    await userEvent.keyboard("{ArrowLeft}");
    await expect(c.getByRole("radio", { name: "Dossier" })).toBeChecked();
  },
};

/** Teinte d'un produit : les 8 teintes d'identité, nommées en info-bulle et pour le lecteur d'écran. */
export const Teintes: Story = {
  render: function Render() {
    const [hue, setHue] = useState<Hue>("teal");
    return <HuePicker label="Couleur du produit" value={hue} onChange={setHue} />;
  },
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getAllByRole("radio")).toHaveLength(8);
    await expect(c.getByRole("radio", { name: "Sarcelle" })).toBeChecked();
    await userEvent.click(c.getByRole("radio", { name: "Violet" }));
    await expect(c.getByRole("radio", { name: "Violet" })).toBeChecked();
  },
};

/** Zone dense : vignettes de 28 px, libellé caché (le contexte le donne). */
export const Compact: Story = {
  render: () => <IconPicker label="Icône de la commande" hideLabel size="sm" options={icons} defaultValue="folder" />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getByRole("radio", { name: "Dossier" }).closest("label")?.getBoundingClientRect().width).toBe(28);
  },
};
