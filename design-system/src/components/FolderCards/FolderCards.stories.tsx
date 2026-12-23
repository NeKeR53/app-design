import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import { Calendar, FileImage, FileText, Folder } from "../../icons";
import { Button } from "../Button/Button";
import { IconButton } from "../IconButton/IconButton";
import { FolderCards, type FolderCard } from "./FolderCards";

const meta: Meta<typeof FolderCards> = { title: "Composants/FolderCards", component: FolderCards };
export default meta;
type Story = StoryObj<typeof FolderCards>;

const THINGS = [
  { id: "a", label: "Devis", icon: <FileText />, hue: "teal" as const },
  { id: "b", label: "Agenda", icon: <Calendar />, hue: "orange" as const },
  { id: "c", label: "Photos", icon: <FileImage />, hue: "pink" as const },
];
const actions = (
  <>
    <Button>Ouvrir</Button>
    <IconButton icon={<Folder />} label="Voir le dossier" />
  </>
);

export const ParDefaut: Story = {
  args: {
    label: "Vos espaces",
    folders: [
      { id: "a", label: "Maison", detail: "Documents", hue: "blue", contents: THINGS, isCurrent: true, onOpen: fn(), actions: <Button>Fermer</Button> },
      { id: "b", label: "Association", detail: "Documents", hue: "green", contents: THINGS.slice(1), onOpen: fn(), actions },
      { id: "c", label: "Essais", detail: "Bureau", contents: [], onOpen: fn(), actions },
    ],
  },
  play: async ({ canvasElement, args }) => {
    const c = within(canvasElement);
    await expect(c.getByRole("img", { name: "Contient Devis, Agenda et Photos" })).toBeVisible();
    // L'onglet et l'anneau tiennent dans la place de la carte : une zone qui défile ne les coupe pas (D-863).
    for (const card of canvasElement.querySelectorAll<HTMLElement>("[data-folder]")) {
      const body = card.querySelector(".socle-folder") as HTMLElement;
      await expect(body.getBoundingClientRect().top - card.getBoundingClientRect().top).toBeGreaterThanOrEqual(15);
    }
    // L'onglet du dossier ouvert porte le même anneau que son corps.
    const open = canvasElement.querySelector("[data-current] > .socle-folder") as HTMLElement;
    await expect(getComputedStyle(open, "::before").boxShadow).toBe(getComputedStyle(open).boxShadow);
    await userEvent.click(c.getByRole("button", { name: "Ouvrir Association" }));
    await expect(args.folders[1]!.onOpen).toHaveBeenCalledOnce();
  },
};

/** Un dossier qu'on vient de créer : son nom est déjà ouvert à la saisie. */
function Created() {
  const [name, setName] = useState("Nouvel espace");
  const [isRenaming, setRenaming] = useState(true);
  const folder: FolderCard = { id: "n", label: name, detail: "Documents", hue: "steel", contents: [], onOpen: fn(), onRename: setName, isRenaming, onRenamingChange: setRenaming, actions };
  return <FolderCards label="Vos espaces" folders={[folder]} />;
}
export const VientDEtreCree: Story = {
  render: () => <Created />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const field = await c.findByRole("textbox");
    await waitFor(() => expect(field).toHaveFocus());
    await userEvent.clear(field);
    await userEvent.type(field, "Atelier{Enter}");
    await waitFor(() => expect(c.getByRole("button", { name: "Ouvrir Atelier" })).toBeVisible());
  },
};
