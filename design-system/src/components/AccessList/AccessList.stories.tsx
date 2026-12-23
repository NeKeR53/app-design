import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, within } from "storybook/test";
import { FileText, Folder, LinkIcon, Mic } from "../../icons";
import { Button } from "../Button/Button";
import { AccessChips } from "./AccessChips";
import { AccessList } from "./AccessList";

const meta: Meta<typeof AccessList> = { title: "Composants/AccessList", component: AccessList };
export default meta;
type Story = StoryObj<typeof AccessList>;

export const ParDefaut: Story = {
  args: {
    label: "Accès",
    owners: [
      { id: "d", label: "Devis", icon: <FileText />, hue: "teal", accesses: [{ id: "k", label: "Forge · Équipe", icon: <LinkIcon />, onRemove: fn() }, { id: "f", label: "Factures", icon: <Folder />, mode: { label: "lit et écrit", onPress: fn() }, onRemove: fn() }] },
      { id: "r", label: "Réunions", icon: <Mic />, hue: "violet", accesses: [{ id: "m", label: "Micro", icon: <Mic />, onRemove: fn() }] },
    ],
  },
  play: async ({ canvasElement, args }) => {
    const c = within(canvasElement);
    const [key, folder] = args.owners[0]!.accesses;
    await userEvent.click(c.getByRole("button", { name: "Factures, lit et écrit" }));
    await expect(folder!.mode!.onPress).toHaveBeenCalledOnce();
    await userEvent.click(c.getByRole("button", { name: "Retirer Forge · Équipe à Devis" }));
    await expect(key!.onRemove).toHaveBeenCalledOnce();
  },
};

/** `AccessChips` seul : sur la page d'un élément, son nom est déjà écrit. */
export const SurUnePage: Story = {
  render: () => (
    <AccessChips
      label="Ses comptes"
      accesses={[
        { id: "a", label: "Google · Personnel", icon: <LinkIcon />, status: { tone: "success" }, onPress: fn() },
        { id: "b", label: "Forge · Équipe", icon: <LinkIcon />, status: { tone: "danger", text: "À refaire" }, onPress: fn() },
        { id: "c", label: "Images", icon: <Folder />, mode: { label: "lit" } },
      ]}
    >
      <Button>Changer</Button>
    </AccessChips>
  ),
  play: async ({ canvasElement }) => expect(within(canvasElement).getByRole("button", { name: /Forge.*À refaire/ })).toBeVisible(),
};
