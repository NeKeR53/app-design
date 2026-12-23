import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import { Calendar, FileImage, FileText, Mic, Plus, RefreshCw } from "../../icons";
import { Avatar } from "../Avatar/Avatar";
import { TileGrid } from "./TileGrid";

const meta: Meta<typeof TileGrid> = { title: "Composants/TileGrid", component: TileGrid };
export default meta;
type Story = StoryObj<typeof TileGrid>;

export const ParDefaut: Story = {
  args: {
    label: "Modules",
    tiles: [
      { id: "a", label: "Devis", icon: <FileText />, hue: "teal", onPress: fn(), action: { label: "Mettre à jour", icon: <RefreshCw />, onPress: fn() } },
      { id: "b", label: "Réunions", icon: <Mic />, hue: "violet", onPress: fn(), progress: 40 },
      { id: "c", label: "Photos", icon: <FileImage />, hue: "pink", onPress: fn() },
      { id: "d", label: "Agenda", icon: <Calendar />, hue: "orange", action: { label: "Installer", icon: <Plus />, onPress: fn() } },
    ],
  },
  play: async ({ canvasElement, args }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByRole("button", { name: "Devis" }));
    await expect(args.tiles[0]!.onPress).toHaveBeenCalledOnce();
    await userEvent.click(c.getByRole("button", { name: "Mettre à jour, Devis" }));
    await expect(args.tiles[0]!.action!.onPress).toHaveBeenCalledOnce();
    // Sans `onPress`, la tuile se lit.
    await expect(c.queryByRole("button", { name: "Agenda" })).toBeNull();
  },
};

export const Cartes: Story = {
  args: {
    label: "Agents",
    look: "cards",
    tiles: [
      { id: "a", label: "Mails", icon: null, visual: <Avatar name="Mails" />, detail: "Trie et prépare les réponses", onPress: fn() },
      { id: "b", label: "Agenda", icon: <Calendar />, hue: "orange", detail: "Tient les rendez-vous", onPress: fn() },
      { id: "c", label: "Photos", icon: <FileImage />, hue: "pink", detail: "Range l'album et le cadre", onPress: fn() },
    ],
  },
};

export const EnAttente: Story = { args: { label: "Modules", tiles: [], loading: 6 } };

export const Filtre: Story = {
  args: { label: "Modules", filterLabel: "Trouver un module", tiles: Array.from({ length: 14 }, (_, i) => ({ id: String(i), label: i === 7 ? "Médias" : `Module ${i}`, icon: <FileText />, onPress: fn() })) },
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.type(c.getByRole("searchbox", { name: "Trouver un module" }), "medias");
    await waitFor(() => expect(c.getAllByRole("listitem")).toHaveLength(1));
  },
};
