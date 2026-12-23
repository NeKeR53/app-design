import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import { ProgramList, type Program } from "./ProgramList";

const meta: Meta<typeof ProgramList> = { title: "Composants/ProgramList", component: ProgramList };
export default meta;
type Story = StoryObj<typeof ProgramList>;

/** « C'est fait » vérifie : le programme trouvé perd sa réparation. */
function Repair() {
  const [found, setFound] = useState(false);
  const check = () => new Promise<void>((done) => setTimeout(() => { setFound(true); done(); }, 120));
  const programs: Program[] = [found ? { id: "a", label: "exiftool", state: "ready", version: "13.10" } : { id: "a", label: "exiftool", state: "missing", command: "winget install exiftool", onCheck: check, onChoose: fn() }];
  return <ProgramList label="Programmes" programs={programs} />;
}
export const ParDefaut: Story = {
  render: () => <Repair />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getByText("Introuvable")).toBeVisible();
    await userEvent.click(c.getByRole("button", { name: "C'est fait, exiftool" }));
    await waitFor(() => expect(c.getByText("13.10")).toBeVisible());
    await expect(c.queryByRole("button")).toBeNull();
  },
};

export const Etats: Story = {
  args: {
    label: "Programmes",
    programs: [
      { id: "a", label: "pandoc", state: "ready", version: "3.6" },
      { id: "b", label: "forge", state: "ready", version: "0.9.2", onReset: fn() },
      { id: "c", label: "jq", state: "checking" },
      { id: "d", label: "ffmpeg", state: "outdated", version: "4.2", needed: "6", command: "winget upgrade ffmpeg", onCheck: fn() },
      { id: "e", label: "exiftool", state: "missing", command: "winget install exiftool", onCheck: fn(), onChoose: fn() },
    ],
  },
  play: async ({ canvasElement, args }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByRole("button", { name: "Reprendre celui de l'ordinateur" }));
    await expect(args.programs[1]!.onReset).toHaveBeenCalledOnce();
    await userEvent.click(c.getByRole("button", { name: "Choisir le programme, exiftool" }));
    await expect(args.programs[4]!.onChoose).toHaveBeenCalledOnce();
  },
};
